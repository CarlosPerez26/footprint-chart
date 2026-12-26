import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type { AnchoredCandleInput, PriceRowInput } from '../lib/footprint';

export const DEFAULT_INTERVAL_MS = 5 * 60 * 1000;

export interface CachedCandleRecord extends AnchoredCandleInput {
  symbol: string;
  interval: string;
  openTime: number;
  closeTime: number;
}

export interface PaginatedCandlesResult {
  symbol: string;
  interval: string;
  candles: CachedCandleRecord[];
  nextEndTime: number | null;
  cacheHits: number;
  fetchedCount: number;
  tradesUnavailableCount: number;
  truncatedCount: number;
}

interface RawDbRow {
  symbol: string;
  interval: string;
  open_time: number;
  close_time: number;
  time_label: string;
  open: number;
  high: number;
  low: number;
  close: number;
  target_step: number;
  ticks_json: string;
}

interface RawAggTrade {
  a: number;
  p: string;
  q: string;
  T: number;
  m: boolean;
}

interface AggTradesFetchResult {
  ticks: PriceRowInput[];
  truncated: boolean;
  tradesUnavailable: boolean;
}

export type FetchLike = (input: string) => Promise<{
  ok: boolean;
  status: number;
  json: () => Promise<unknown>;
}>;

/** Devuelve el closeTime exacto de la vela cerrada más reciente para el intervalo dado. */
export function latestClosedWindowEnd(
  nowMs = Date.now(),
  intervalMs = DEFAULT_INTERVAL_MS
): number {
  return Math.floor(nowMs / intervalMs) * intervalMs - 1;
}

export function openCandleCacheDb(dbPath: string): DatabaseSync {
  if (dbPath !== ':memory:') {
    mkdirSync(dirname(dbPath), { recursive: true });
  }
  const db = new DatabaseSync(dbPath);
  db.exec(`
    CREATE TABLE IF NOT EXISTS candles (
      symbol TEXT NOT NULL,
      interval TEXT NOT NULL,
      open_time INTEGER NOT NULL,
      close_time INTEGER NOT NULL,
      time_label TEXT NOT NULL,
      open REAL NOT NULL,
      high REAL NOT NULL,
      low REAL NOT NULL,
      close REAL NOT NULL,
      target_step REAL NOT NULL,
      ticks_json TEXT NOT NULL,
      PRIMARY KEY (symbol, interval, open_time)
    );
    CREATE INDEX IF NOT EXISTS idx_candles_lookup
      ON candles (symbol, interval, close_time DESC);
  `);
  return db;
}

function formatUtcLabel(openTimeMs: number): string {
  const dt = new Date(openTimeMs);
  const hh = String(dt.getUTCHours()).padStart(2, '0');
  const mm = String(dt.getUTCMinutes()).padStart(2, '0');
  return `${hh}:${mm} UTC`;
}

function mapDbRow(row: RawDbRow): CachedCandleRecord {
  return {
    symbol: row.symbol,
    interval: row.interval,
    openTime: row.open_time,
    closeTime: row.close_time,
    timeLabel: row.time_label,
    open: row.open,
    high: row.high,
    low: row.low,
    close: row.close,
    targetStep: row.target_step,
    ticks: JSON.parse(row.ticks_json) as PriceRowInput[]
  };
}

function isContiguousDescendingWindow(
  rows: CachedCandleRecord[],
  expectedLastOpenTime: number,
  limit: number,
  intervalMs: number
): boolean {
  if (rows.length !== limit) return false;
  if (rows[rows.length - 1].openTime !== expectedLastOpenTime) return false;
  for (let i = 1; i < rows.length; i++) {
    if (rows[i].openTime - rows[i - 1].openTime !== intervalMs) return false;
  }
  return true;
}

async function fetchAggTradesForWindow(
  symbol: string,
  startTime: number,
  endTime: number,
  fetchFn: FetchLike,
  nowMs = Date.now()
): Promise<AggTradesFetchResult> {
  const buckets = new Map<number, { leftExec: number; rightExec: number }>();
  let nextFromId: number | null = null;
  let truncated = false;
  const maxPages = 200;

  for (let page = 0; page < maxPages; page++) {
    const url =
      nextFromId !== null
        ? `https://fapi.binance.com/fapi/v1/aggTrades?symbol=${encodeURIComponent(
            symbol
          )}&fromId=${nextFromId}&limit=1000`
        : `https://fapi.binance.com/fapi/v1/aggTrades?symbol=${encodeURIComponent(
            symbol
          )}&startTime=${startTime}&endTime=${endTime}&limit=1000`;

    const res = await fetchFn(url);
    if (!res.ok) {
      const olderThan48h = endTime < nowMs - 47 * 3600 * 1000;
      if (olderThan48h && res.status >= 400 && res.status < 500) {
        return { ticks: [], truncated: false, tradesUnavailable: true };
      }
      throw new Error(`Binance aggTrades HTTP ${res.status}`);
    }

    const batch = (await res.json()) as RawAggTrade[];
    if (!Array.isArray(batch) || batch.length === 0) break;

    let reachedWindowEnd = false;
    for (const tr of batch) {
      if (tr.T > endTime) {
        reachedWindowEnd = true;
        break;
      }
      if (tr.T < startTime) continue;
      const price = Math.round(Number(tr.p) * 100) / 100;
      const qty = Number(tr.q);
      if (!Number.isFinite(price) || !Number.isFinite(qty) || qty <= 0) continue;
      let entry = buckets.get(price);
      if (!entry) {
        entry = { leftExec: 0, rightExec: 0 };
        buckets.set(price, entry);
      }
      if (tr.m) {
        entry.leftExec += qty;
      } else {
        entry.rightExec += qty;
      }
    }

    if (reachedWindowEnd || batch.length < 1000) break;

    const lastTrade = batch[batch.length - 1];
    if (typeof lastTrade.a !== 'number' || !Number.isFinite(lastTrade.a)) break;
    if (page === maxPages - 1) {
      truncated = true;
      break;
    }
    nextFromId = lastTrade.a + 1;
  }

  const ticks = Array.from(buckets.entries())
    .sort((a, b) => b[0] - a[0])
    .map(([price, b]) => {
      const le = Math.round(b.leftExec * 1000) / 1000;
      const re = Math.round(b.rightExec * 1000) / 1000;
      return {
        price,
        left: { volume: le > 0 ? Math.round((le * 1.25 + 1.5) * 1000) / 1000 : 1.5, executed: le },
        right: { volume: re > 0 ? Math.round((re * 1.25 + 1.2) * 1000) / 1000 : 1.2, executed: re }
      };
    });

  return { ticks, truncated, tradesUnavailable: false };
}

async function mapWithConcurrency<T, R>(
  items: T[],
  concurrency: number,
  worker: (item: T) => Promise<R>
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let cursor = 0;

  async function runWorker() {
    while (cursor < items.length) {
      const idx = cursor++;
      results[idx] = await worker(items[idx]);
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(concurrency, Math.max(1, items.length)) }, () => runWorker())
  );
  return results;
}

export interface GetPaginatedCandlesOptions {
  db: DatabaseSync;
  symbol?: string;
  interval?: string;
  intervalMs?: number;
  limit?: number;
  endTime?: number;
  targetStep?: number;
  nowMs?: number;
  fetchFn?: FetchLike;
}

/**
 * Obtiene una página de `limit` velas cerradas desde SQLite y consulta a Binance Futures
 * únicamente las velas faltantes, guardándolas en caché para futuras paginaciones.
 */
export async function getPaginatedCandles(
  options: GetPaginatedCandlesOptions
): Promise<PaginatedCandlesResult> {
  const symbol = (options.symbol ?? 'BTCUSDT').toUpperCase();
  const interval = options.interval ?? '5m';
  const intervalMs = options.intervalMs ?? DEFAULT_INTERVAL_MS;
  const limit = Math.min(100, Math.max(1, options.limit ?? 24));
  const targetStep = options.targetStep ?? 5.0;
  const fetchFn: FetchLike = options.fetchFn ?? ((url) => fetch(url));

  const latestClosedEnd = latestClosedWindowEnd(options.nowMs ?? Date.now(), intervalMs);
  const rawEnd = options.endTime ?? latestClosedEnd;
  const alignedEnd = Math.min(rawEnd, latestClosedEnd);
  const expectedLastOpenTime =
    Math.floor((alignedEnd + 1 - intervalMs) / intervalMs) * intervalMs;

  const selectStmt = options.db.prepare(`
    SELECT * FROM candles
    WHERE symbol = ? AND interval = ? AND close_time <= ?
    ORDER BY open_time DESC
    LIMIT ?
  `);

  const cachedDesc = selectStmt.all(symbol, interval, alignedEnd, limit) as unknown as RawDbRow[];
  const cachedAsc = cachedDesc.map(mapDbRow).reverse();

  if (isContiguousDescendingWindow(cachedAsc, expectedLastOpenTime, limit, intervalMs)) {
    return {
      symbol,
      interval,
      candles: cachedAsc,
      nextEndTime: cachedAsc[0].openTime - 1,
      cacheHits: cachedAsc.length,
      fetchedCount: 0,
      tradesUnavailableCount: 0,
      truncatedCount: 0
    };
  }

  const klinesUrl = `https://fapi.binance.com/fapi/v1/klines?symbol=${encodeURIComponent(
    symbol
  )}&interval=${encodeURIComponent(interval)}&endTime=${alignedEnd}&limit=${limit}`;
  const klinesRes = await fetchFn(klinesUrl);
  if (!klinesRes.ok) {
    throw new Error(`Binance klines HTTP ${klinesRes.status}`);
  }
  const rawKlines = (await klinesRes.json()) as unknown[][];
  const closedKlines = rawKlines.filter((k) => Number(k[6]) <= latestClosedEnd);

  const byOpenTime = new Map<number, CachedCandleRecord>();
  for (const c of cachedAsc) {
    byOpenTime.set(c.openTime, c);
  }

  const missingKlines = closedKlines.filter((k) => !byOpenTime.has(Number(k[0])));
  const cacheHits = closedKlines.length - missingKlines.length;

  const insertStmt = options.db.prepare(`
    INSERT OR REPLACE INTO candles (
      symbol, interval, open_time, close_time, time_label,
      open, high, low, close, target_step, ticks_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const nowMs = options.nowMs ?? Date.now();
  let tradesUnavailableCount = 0;
  let truncatedCount = 0;

  const fetchedItems = await mapWithConcurrency(missingKlines, 4, async (k) => {
    const openTime = Number(k[0]);
    const closeTime = Number(k[6]);
    const agg = await fetchAggTradesForWindow(symbol, openTime, closeTime, fetchFn, nowMs);
    if (agg.tradesUnavailable) tradesUnavailableCount++;
    if (agg.truncated) truncatedCount++;
    const record: CachedCandleRecord = {
      symbol,
      interval,
      openTime,
      closeTime,
      timeLabel: formatUtcLabel(openTime),
      open: Number(k[1]),
      high: Number(k[2]),
      low: Number(k[3]),
      close: Number(k[4]),
      targetStep,
      ticks: agg.ticks
    };
    return { record, persist: !agg.tradesUnavailable };
  });

  for (const { record, persist } of fetchedItems) {
    if (persist) {
      insertStmt.run(
        record.symbol,
        record.interval,
        record.openTime,
        record.closeTime,
        record.timeLabel,
        record.open,
        record.high,
        record.low,
        record.close,
        record.targetStep,
        JSON.stringify(record.ticks)
      );
    }
    byOpenTime.set(record.openTime, record);
  }

  const candles = closedKlines
    .map((k) => byOpenTime.get(Number(k[0])))
    .filter((c): c is CachedCandleRecord => Boolean(c))
    .sort((a, b) => a.openTime - b.openTime);

  return {
    symbol,
    interval,
    candles,
    nextEndTime: candles.length > 0 ? candles[0].openTime - 1 : null,
    cacheHits,
    fetchedCount: fetchedItems.length,
    tradesUnavailableCount,
    truncatedCount
  };
}
