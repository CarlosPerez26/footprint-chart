import type { ComputedPriceRow, ComputedTimePoint } from './footprint';

export interface ControlHistoryPoint {
  timeLabel: string;
  openTime?: number;
  open: number;
  high: number;
  low: number;
  close: number;
}

export interface ControlChartSpec {
  sourceTimeLabel: string;
  candleHigh: number;
  upperLimit: number;
  centerHigh: number;
  centerLow: number;
  lowerLimit: number;
  candleLow: number;
}

export interface AnalyzedControlPoint extends ControlHistoryPoint {
  inLimits: boolean;
  touchedCenter: boolean;
  inRangeAndTouched: boolean;
}

export interface ControlChartAnalysis {
  spec: ControlChartSpec;
  withinLimitsCount: number;
  touchedCenterCount: number;
  inRangeAndTouchedCount: number;
  points: AnalyzedControlPoint[];
}

export function buildControlSpec(row: ComputedPriceRow, point: ComputedTimePoint): ControlChartSpec {
  const step = point.step && point.step > 0 ? point.step : 1;
  const bodyHigh = Math.max(point.open, point.close);
  const bodyLow = Math.min(point.open, point.close);
  const hasBody = bodyHigh - bodyLow > 1e-9;

  return {
    sourceTimeLabel: point.timeLabel,
    candleHigh: point.high,
    upperLimit: hasBody ? bodyHigh : point.high,
    centerHigh: Number((row.price + step).toFixed(2)),
    centerLow: row.price,
    lowerLimit: hasBody ? bodyLow : point.low,
    candleLow: point.low
  };
}

export function analyzeControlHistory(
  history: ControlHistoryPoint[],
  spec: ControlChartSpec
): ControlChartAnalysis {
  let withinLimitsCount = 0;
  let touchedCenterCount = 0;
  let inRangeAndTouchedCount = 0;

  const points: AnalyzedControlPoint[] = history.map((p) => {
    const inLimits = p.close >= spec.lowerLimit - 1e-9 && p.close <= spec.upperLimit + 1e-9;
    const touchedCenter = p.low < spec.centerHigh - 1e-9 && p.high >= spec.centerLow - 1e-9;
    const inRangeAndTouched = inLimits && touchedCenter;

    if (inLimits) withinLimitsCount++;
    if (touchedCenter) touchedCenterCount++;
    if (inRangeAndTouched) inRangeAndTouchedCount++;

    return {
      ...p,
      inLimits,
      touchedCenter,
      inRangeAndTouched
    };
  });

  return {
    spec,
    withinLimitsCount,
    touchedCenterCount,
    inRangeAndTouchedCount,
    points
  };
}
