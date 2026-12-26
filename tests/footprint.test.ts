import { describe, expect, it } from 'vitest';
import { computeCellMetrics, computeTimePoint, SAMPLE_TIME_POINT } from '../src/lib/footprint';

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
});
