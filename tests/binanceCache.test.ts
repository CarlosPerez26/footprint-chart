import { describe, expect, it } from 'vitest';
import {
  DEFAULT_INTERVAL_MS,
  getPaginatedCandles,
  latestClosedWindowEnd,
  openCandleCacheDb,
  type FetchLike
} from '../src/server/binanceCache';

describe('binanceCache (SQLite + Binance pagination)', () => {
  it('computes the latest closed 5m window end excluding the open candle', () => {
    // 2026-12-26 18:47:12 UTC -> latest closed is 18:44:59.999 UTC
    const now = Date.UTC(2026, 11, 26, 18, 47, 12);
    const closedEnd = latestClosedWindowEnd(now, DEFAULT_INTERVAL_MS);
    expect(closedEnd).toBe(Date.UTC(2026, 11, 26, 18, 45, 0) - 1);
  });

  it('fetches 24 closed candles on cold cache, stores them in SQLite, and serves 24/24 from cache on repeat', async () => {
    const db = openCandleCacheDb(':memory:');
    const baseOpen = Date.UTC(2026, 11, 26, 16, 0, 0);
    const nowMs = baseOpen + 24 * DEFAULT_INTERVAL_MS + 30_000;
    let networkCalls = 0;

    const mockFetch: FetchLike = async (url) => {
      networkCalls++;
      if (url.includes('/fapi/v1/klines')) {
        const klines = Array.from({ length: 24 }, (_, i) => {
          const openTime = baseOpen + i * DEFAULT_INTERVAL_MS;
          const closeTime = openTime + DEFAULT_INTERVAL_MS - 1;
          return [
            openTime,
            '49500.0',
            '49510.0',
            '49495.0',
            '49505.0',
            '10',
            closeTime
          ];
        });
        return { ok: true, status: 200, json: async () => klines };
      }
      return {
        ok: true,
        status: 200,
        json: async () => [{ p: '49502.4', q: '2.5', T: baseOpen + 1000, m: true }]
      };
    };

    const first = await getPaginatedCandles({
      db,
      limit: 24,
      nowMs,
      fetchFn: mockFetch
    });

    expect(first.candles.length).toBe(24);
    expect(first.candles[0].ticks[0].price).toBe(49502.4);
    expect(first.fetchedCount).toBe(24);
    expect(first.cacheHits).toBe(0);
    expect(first.nextEndTime).toBe(baseOpen - 1);
    expect(networkCalls).toBe(25); // 1 klines + 24 aggTrades

    const second = await getPaginatedCandles({
      db,
      limit: 24,
      nowMs,
      fetchFn: mockFetch
    });

    expect(second.candles.length).toBe(24);
    expect(second.fetchedCount).toBe(0);
    expect(second.cacheHits).toBe(24);
    expect(networkCalls).toBe(25); // Zero extra network calls
  });
});
