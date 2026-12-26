import { describe, expect, it } from 'vitest';
import { BTCUSDT_5M_SAMPLE } from '../src/lib/btcSample';
import { analyzeControlHistory, buildControlSpec } from '../src/lib/controlChart';
import { buildTimelinePoints } from '../src/lib/timelineSample';
import {
  buildOhlcAnchoredPoint,
  computeCellMetrics,
  computeTimePoint,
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

  it('emits a single [Open, Open + targetStep) representation bucket for a range-less doji', () => {
    const point = buildOhlcAnchoredPoint({
      timeLabel: '19:00 UTC',
      open: 100,
      high: 100,
      low: 100,
      close: 100,
      targetStep: 2.5,
      ticks: [{ price: 100, left: { volume: 40, executed: 25 }, right: { volume: 30, executed: 15 } }]
    });

    expect(point.rows.length).toBe(1);
    expect(point.rows[0].price).toBe(100);
    expect(point.rows[0].rangeLabel).toBe('100.00 – 102.50');
    expect(point.rows[0].zone).toBe('body');
    expect(point.rows[0].isBodyTop).toBe(true);
    expect(point.rows[0].isBodyBottom).toBe(true);
    expect(point.rows[0].left.executed).toBe(25);
    expect(point.rows[0].right.executed).toBe(15);
  });

  it('uses targetStep for near-doji wicks while preserving exact [bodyLow, bodyHigh] body bounds', () => {
    const point = buildOhlcAnchoredPoint({
      timeLabel: '20:15 UTC',
      open: 49367.4,
      high: 49376.9,
      low: 49332.7,
      close: 49368.0,
      targetStep: 5.0,
      ticks: [
        { price: 49367.5, left: { volume: 12, executed: 6 }, right: { volume: 14, executed: 7 } },
        { price: 49368.0, left: { volume: 20, executed: 10 }, right: { volume: 20, executed: 12 } },
        { price: 49370.0, left: { volume: 15, executed: 8 }, right: { volume: 10, executed: 5 } }
      ]
    });

    const bodyRows = point.rows.filter((r) => r.zone === 'body');
    const upperWickRows = point.rows.filter((r) => r.zone === 'upper_wick');
    expect(point.step).toBe(5);
    expect(bodyRows.length).toBe(1);
    expect(bodyRows[0].rangeLabel).toBe('49367.40 – 49368.00');
    expect(bodyRows[0].left.executed).toBe(6);
    expect(upperWickRows[upperWickRows.length - 1].price).toBe(49368);
    expect(upperWickRows[upperWickRows.length - 1].left.executed).toBe(18);
    expect(point.totals.leftExecuted).toBe(24);
    expect(point.totals.rightExecuted).toBe(24);
  });

  it('conserves all tick volume on doji with lower wick only, upper wick only, and both wicks', () => {
    const lowerOnly = buildOhlcAnchoredPoint({
      timeLabel: 'doji-lower',
      open: 100,
      high: 100,
      low: 95,
      close: 100,
      targetStep: 5,
      ticks: [
        { price: 100, left: { volume: 20, executed: 10 }, right: { volume: 20, executed: 15 } },
        { price: 96, left: { volume: 10, executed: 5 }, right: { volume: 10, executed: 5 } }
      ]
    });
    expect(lowerOnly.totals.leftExecuted).toBe(15);
    expect(lowerOnly.totals.rightExecuted).toBe(20);

    const upperOnly = buildOhlcAnchoredPoint({
      timeLabel: 'doji-upper',
      open: 100,
      high: 105,
      low: 100,
      close: 100,
      targetStep: 5,
      ticks: [
        { price: 100, left: { volume: 15, executed: 8 }, right: { volume: 15, executed: 9 } },
        { price: 104, left: { volume: 10, executed: 4 }, right: { volume: 10, executed: 6 } }
      ]
    });
    expect(upperOnly.totals.leftExecuted).toBe(12);
    expect(upperOnly.totals.rightExecuted).toBe(15);

    const bothWicks = buildOhlcAnchoredPoint({
      timeLabel: 'doji-both',
      open: 100,
      high: 105,
      low: 95,
      close: 100,
      targetStep: 5,
      ticks: [
        { price: 96, left: { volume: 10, executed: 3 }, right: { volume: 10, executed: 4 } },
        { price: 100, left: { volume: 20, executed: 10 }, right: { volume: 20, executed: 11 } },
        { price: 104, left: { volume: 10, executed: 5 }, right: { volume: 10, executed: 2 } }
      ]
    });
    expect(bothWicks.totals.leftExecuted).toBe(18);
    expect(bothWicks.totals.rightExecuted).toBe(17);
  });
});

describe('controlChart', () => {
  it('builds 4 horizontal bounds and counts limits + central step touches', () => {
    const point = buildOhlcAnchoredPoint(BTCUSDT_5M_SAMPLE);
    const targetRow = point.rows.find((r) => r.price === 49619.9)!;
    const spec = buildControlSpec(targetRow, point);

    expect(spec.candleHigh).toBe(49641.1);
    expect(spec.upperLimit).toBe(49641.1);
    expect(spec.lowerLimit).toBe(49609.3);
    expect(spec.candleLow).toBe(49609.2);
    expect(spec.centerLow).toBe(49619.9);
    expect(spec.centerHigh).toBe(49625.2);

    const analysis = analyzeControlHistory(
      [
        { timeLabel: 't1', open: 49620, high: 49624, low: 49618, close: 49622 },
        { timeLabel: 't2', open: 49630, high: 49640, low: 49628, close: 49635 },
        { timeLabel: 't3', open: 49650, high: 49660, low: 49645, close: 49655 }
      ],
      spec
    );

    expect(analysis.withinLimitsCount).toBe(2);
    expect(analysis.touchedCenterCount).toBe(1);
    expect(analysis.inRangeAndTouchedCount).toBe(1);
  });
});

describe('buildTimelinePoints', () => {
  it('builds 53 consecutive real intervals from timelineData.json', () => {
    const entries = buildTimelinePoints();
    expect(entries.length).toBe(53);
    expect(entries[0].id).toBe('17:00 UTC');
    expect(entries[entries.length - 1].id).toBe('21:20 UTC');
    expect(entries.map((e) => e.id)).toContain('18:45 UTC');
    for (const entry of entries) {
      expect(entry.point.step).toBeGreaterThan(0);
      expect(entry.point.rows.length).toBeGreaterThan(0);
    }
  });
});
