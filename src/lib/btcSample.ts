import type { AnchoredCandleInput } from './footprint';

/**
 * Vela 5m real de Binance Futures (BTCUSDT Perpetuo, 2026-12-26 18:45 UTC):
 * OHLC reales: O=49641.10, H=49641.10, L=49609.20, C=49609.30.
 * Los valores `executed` provienen de aggTrades reales agrupados; `volume` modela liquidez total disponible.
 */
export const BTCUSDT_5M_SAMPLE: AnchoredCandleInput = {
  timeLabel: 'BTCUSDT 5m · 18:45 UTC',
  open: 49641.1,
  high: 49641.1,
  low: 49609.2,
  close: 49609.3,
  targetStep: 5.0,
  ticks: [
    { price: 49640.0, left: { volume: 12.5, executed: 7.106 }, right: { volume: 9.8, executed: 4.192 } },
    { price: 49633.0, left: { volume: 14.2, executed: 9.55 }, right: { volume: 8.4, executed: 1.769 } },
    { price: 49627.5, left: { volume: 11.0, executed: 7.626 }, right: { volume: 10.2, executed: 6.874 } },
    { price: 49622.0, left: { volume: 52.0, executed: 44.357 }, right: { volume: 36.5, executed: 27.036 } },
    { price: 49617.0, left: { volume: 9.4, executed: 4.203 }, right: { volume: 12.1, executed: 3.832 } },
    { price: 49611.7, left: { volume: 16.0, executed: 6.42 }, right: { volume: 14.5, executed: 8.91 } },
    { price: 49609.2, left: { volume: 6.8, executed: 1.95 }, right: { volume: 5.2, executed: 0.85 } }
  ]
};
