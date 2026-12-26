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
  it('sorts price levels descending and computes per-cell execution percentages', () => {
    const computed = computeTimePoint(SAMPLE_TIME_POINT);
    expect(computed.rows.map((r) => r.price)).toEqual([102.5, 102.25, 102.0, 101.75, 101.5]);
    expect(computed.rows[2].left.volume).toBe(1250);
    expect(computed.rows[2].left.executedPct).toBe(81.6);
  });
});
