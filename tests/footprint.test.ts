import { describe, expect, it } from 'vitest';
import { BTCUSDT_5M_SAMPLE } from '../src/lib/btcSample';
import { buildTimelinePoints } from '../src/lib/timelineSample';
import {
  buildOhlcAnchoredPoint,
  computeCellMetrics,
  computeTimePoint,
  groupVisibleRows,
  SAMPLE_TIME_POINT
} from '../src/lib/footprint';

describe('computeCellMetrics', () => {
  it('calculates executed percentage relative to the cell available volume', () => {
    const metrics = computeCellMetrics({ volume: 600, executed: 300 });
    expect(metrics.volume).toBe(600);
    expect(metrics.executed).toBe(300);
    expect(metrics.executedPct).toBe(50);
  });

  it('handles zero volume without NaN and clamps executed above volume', () => {
    const zero = computeCellMetrics({ volume: 0, executed: 50 });
    expect(zero.executed).toBe(0);
    expect(zero.executedPct).toBe(0);

    const over = computeCellMetrics({ volume: 200, executed: 500 });
    expect(over.executed).toBe(200);
    expect(over.executedPct).toBe(100);
  });
});

describe('computeTimePoint', () => {
  it('sorts price levels descending and classifies OHLC body and wicks', () => {
    const computed = computeTimePoint(SAMPLE_TIME_POINT);
    expect(computed.isBullish).toBe(false);
    expect(computed.rows.map((r) => r.price)).toEqual([
      102.75, 102.5, 102.25, 102.0, 101.75, 101.5, 101.25
    ]);
    expect(computed.rows[0].zone).toBe('upper_wick');
    expect(computed.rows[2].zone).toBe('body');
    expect(computed.rows[2].isBodyTop).toBe(true);
    expect(computed.rows[4].zone).toBe('body');
    expect(computed.rows[4].isBodyBottom).toBe(true);
    expect(computed.rows[6].zone).toBe('lower_wick');
    expect(computed.rows[3].left.executedPct).toBe(81.6);
    expect(computed.rows[3].left.rank).toBe(1);
    expect(computed.rows[2].right.rank).toBe(1);
  });

  it('ranks each column independently by executed volume rather than available volume', () => {
    const point = computeTimePoint({
      timeLabel: '10:35',
      open: 100,
      high: 101,
      low: 100,
      close: 101,
      rows: [
        { price: 101, left: { volume: 1000, executed: 100 }, right: { volume: 400, executed: 360 } },
        { price: 100, left: { volume: 500, executed: 250 }, right: { volume: 300, executed: 240 } }
      ]
    });

    expect(point.rows[0].left.rank).toBe(2);
    expect(point.rows[1].left.rank).toBe(1);
    expect(point.rows[0].right.rank).toBe(1);
    expect(point.rows[1].right.rank).toBe(2);
  });

  it('calculates executedSharePct per column and executedMaxPct across both columns of the candle', () => {
    const point = computeTimePoint({
      timeLabel: '10:40',
      open: 100,
      high: 101,
      low: 100,
      close: 101,
      rows: [
        { price: 101, left: { volume: 1000, executed: 50 }, right: { volume: 500, executed: 300 } },
        { price: 100, left: { volume: 500, executed: 150 }, right: { volume: 500, executed: 100 } }
      ]
    });

    expect(point.rows[0].left.executedSharePct).toBe(25);
    expect(point.rows[1].left.executedSharePct).toBe(75);
    expect(point.rows[0].right.executedSharePct).toBe(75);
    expect(point.rows[1].right.executedSharePct).toBe(25);

    expect(point.rows[0].left.executedMaxPct).toBe(16.7);
    expect(point.rows[1].left.executedMaxPct).toBe(50);
    expect(point.rows[0].right.executedMaxPct).toBe(100);
    expect(point.rows[1].right.executedMaxPct).toBe(33.3);

    expect(point.totals).toEqual({
      leftVolume: 1500,
      rightVolume: 1000,
      leftExecuted: 200,
      rightExecuted: 400
    });
  });
});

describe('buildOhlcAnchoredPoint', () => {
  it('anchors BTCUSDT 5m body buckets exactly to open and close without mixing wicks', () => {
    const point = buildOhlcAnchoredPoint(BTCUSDT_5M_SAMPLE);
    expect(point.isBullish).toBe(false);
    expect(point.step).toBe(5.3);

    const bodyRows = point.rows.filter((r) => r.zone === 'body');
    expect(bodyRows.length).toBe(6);
    expect(bodyRows[0].isBodyTop).toBe(true);
    expect(bodyRows[bodyRows.length - 1].isBodyBottom).toBe(true);
    expect(bodyRows[bodyRows.length - 1].price).toBe(49609.3);

    const lowerWick = point.rows.filter((r) => r.zone === 'lower_wick');
    expect(lowerWick.length).toBe(1);
    expect(lowerWick[0].left.executed).toBe(1.95);
    expect(bodyRows[3].left.rank).toBe(1);
    expect(bodyRows[3].right.rank).toBe(1);
  });

  it('applies half-open [low, high) rule routing exact bodyHigh tick to upper bucket when upper wick exists', () => {
    const point = buildOhlcAnchoredPoint({
      timeLabel: '18:50 UTC',
      open: 100,
      high: 105,
      low: 100,
      close: 102,
      targetStep: 2,
      ticks: [
        { price: 100, left: { volume: 10, executed: 5 }, right: { volume: 10, executed: 5 } },
        { price: 102, left: { volume: 20, executed: 10 }, right: { volume: 20, executed: 10 } }
      ]
    });

    const bodyRow = point.rows.find((r) => r.zone === 'body')!;
    const firstUpperWick = point.rows.find((r) => r.price === 102)!;
    expect(bodyRow.left.volume).toBe(10);
    expect(firstUpperWick.zone).toBe('upper_wick');
    expect(firstUpperWick.left.volume).toBe(20);
  });
});

describe('groupVisibleRows', () => {
  it('groups contiguous hidden rows into a gap and reveals them top-to-bottom', () => {
    const point = computeTimePoint(SAMPLE_TIME_POINT);
    const hidden = new Set([102.5, 102.25, 102.0]);
    const items = groupVisibleRows(point.rows, hidden);

    expect(items.map((i) => i.type)).toEqual(['row', 'gap', 'row', 'row', 'row']);
    const gap = items[1];
    expect(gap.type).toBe('gap');
    if (gap.type === 'gap') {
      expect(gap.hiddenPrices).toEqual([102.5, 102.25, 102.0]);
      hidden.delete(gap.hiddenPrices[0]);
      const next = groupVisibleRows(point.rows, hidden);
      const nextGap = next[2];
      expect(nextGap.type).toBe('gap');
      if (nextGap.type === 'gap') {
        expect(nextGap.hiddenPrices).toEqual([102.25, 102.0]);
      }
    }
  });
});

describe('buildTimelinePoints', () => {
  it('builds 4 consecutive real intervals from timelineData.json', () => {
    const entries = buildTimelinePoints();
    expect(entries.map((e) => e.id)).toEqual(['18:40 UTC', '18:45 UTC', '18:50 UTC', '18:55 UTC']);
    for (const entry of entries) {
      expect(entry.point.step).toBeGreaterThan(0);
      expect(entry.point.rows.length).toBeGreaterThan(0);
    }
  });
});
