import type { ControlHistoryPoint } from './controlChart';
import rawHistory from './controlHistory.json';

/**
 * 53 velas 5m reales consecutivas de Binance Futures (BTCUSDT Perpetuo, 2026-12-26 17:00–21:20 UTC).
 */
export const CONTROL_HISTORY_SERIES: ControlHistoryPoint[] = rawHistory as ControlHistoryPoint[];
