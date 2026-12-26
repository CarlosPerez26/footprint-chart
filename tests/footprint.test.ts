import { describe, expect, it } from 'vitest';
import { computeCellMetrics, computeTimePoint, SAMPLE_TIME_POINT } from '../src/lib/footprint';

describe('computeCellMetrics', () => {
  it('calculates executed percentage and two-tone bar ratios accurately', () => {
    const metrics = computeCellMetrics({ volume: 500, executed: 300, available: 600 }, 1200);
    expect(metrics.executedPct).toBe(50);
    expect(metrics.availableBarPct).toBe(50);
    expect(metrics.executedInnerPct).toBe(50);
  });

  it('handles zero available without NaN and clamps executed above available', () => {
    const zero = computeCellMetrics({ volume: 100, executed: 50, available: 0 }, 1000);
    expect(zero.executed).toBe(0);
    expect(zero.executedPct).toBe(0);
    expect(zero.availableBarPct).toBe(0);
    expect(zero.executedInnerPct).toBe(0);

    const over = computeCellMetrics({ volume: 100, executed: 500, available: 200 }, 400);
    expect(over.executed).toBe(200);
    expect(over.executedPct).toBe(100);
    expect(over.executedInnerPct).toBe(100);
  });
});

describe('computeTimePoint', () => {
  it('sorts price levels descending and derives maxAvailable across both columns', () => {
    const computed = computeTimePoint(SAMPLE_TIME_POINT);
    expect(computed.maxAvailable).toBe(1200);
    expect(computed.rows.map((r) => r.price)).toEqual([102.5, 102.25, 102.0, 101.75, 101.5]);
    expect(computed.rows[2].left.availableBarPct).toBe(100);
    expect(computed.rows[2].left.executedPct).toBe(85);
  });
});
