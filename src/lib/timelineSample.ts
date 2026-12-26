import { buildOhlcAnchoredPoint, type AnchoredCandleInput, type ComputedTimePoint } from './footprint';
import rawCandles from './timelineData.json';

export interface TimelineEntry {
  id: string;
  point: ComputedTimePoint;
}

/**
 * Construye los 53 intervalos consecutivos (17:00–21:20 UTC)
 * con OHLC y aggTrades reales consultados de Binance Futures.
 */
export function buildTimelinePoints(): TimelineEntry[] {
  const candles = rawCandles as AnchoredCandleInput[];
  return candles.map((candle) => ({
    id: candle.timeLabel,
    point: buildOhlcAnchoredPoint(candle)
  }));
}
