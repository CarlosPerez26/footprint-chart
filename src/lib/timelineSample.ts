import { buildOhlcAnchoredPoint, type AnchoredCandleInput, type ComputedTimePoint } from './footprint';
import rawCandles from './timelineData.json';

export interface TimelineEntry {
  id: string;
  point: ComputedTimePoint;
}

/**
 * Construye los 4 intervalos consecutivos (18:40, 18:45, 18:50, 18:55 UTC)
 * con OHLC y aggTrades reales consultados de Binance Futures.
 */
export function buildTimelinePoints(): TimelineEntry[] {
  const candles = rawCandles as AnchoredCandleInput[];
  return candles.map((candle) => ({
    id: candle.timeLabel,
    point: buildOhlcAnchoredPoint(candle)
  }));
}
