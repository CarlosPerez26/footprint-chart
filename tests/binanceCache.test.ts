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

  it('paginates aggTrades via fromId without dropping trades sharing the same millisecond', async () => {
    const db = openCandleCacheDb(':memory:');
    const baseOpen = Date.UTC(2026, 11, 26, 18, 0, 0);
    const nowMs = baseOpen + DEFAULT_INTERVAL_MS + 10_000;
    const sharedTs = baseOpen + 1234;
    const seenUrls: string[] = [];

    const mockFetch: FetchLike = async (url) => {
      seenUrls.push(url);
      if (url.includes('/fapi/v1/klines')) {
        return {
          ok: true,
          status: 200,
          json: async () => [
            [baseOpen, '49500.0', '49510.0', '49495.0', '49505.0', '10', baseOpen + DEFAULT_INTERVAL_MS - 1]
          ]
        };
      }
      if (!url.includes('fromId=')) {
        const page1 = Array.from({ length: 1000 }, (_, i) => ({
          a: 1000 + i,
          p: '49502.5',
          q: '1',
          T: sharedTs,
          m: false
        }));
        return { ok: true, status: 200, json: async () => page1 };
      }
      const page2 = Array.from({ length: 20 }, (_, i) => ({
        a: 2000 + i,
        p: '49502.5',
        q: '1',
        T: sharedTs,
        m: false
      }));
      return { ok: true, status: 200, json: async () => page2 };
    };

    const res = await getPaginatedCandles({ db, limit: 1, nowMs, fetchFn: mockFetch });
    expect(res.candles[0].ticks[0].right.executed).toBe(1020);
    expect(seenUrls.some((u) => u.includes('fromId=2000'))).toBe(true);
  });

  it('returns OHLC with tradesUnavailableCount when aggTrades is older than 48h', async () => {
    const db = openCandleCacheDb(':memory:');
    const oldOpen = Date.UTC(2026, 11, 20, 12, 0, 0);
    const nowMs = Date.UTC(2026, 11, 26, 18, 0, 0);

    const mockFetch: FetchLike = async (url) => {
      if (url.includes('/fapi/v1/klines')) {
        return {
          ok: true,
          status: 200,
          json: async () => [
            [oldOpen, '48000.0', '48100.0', '47950.0', '48050.0', '10', oldOpen + DEFAULT_INTERVAL_MS - 1]
          ]
        };
      }
      return { ok: false, status: 400, json: async () => ({ code: -1130, msg: 'older than 48h' }) };
    };

    const res = await getPaginatedCandles({
      db,
      limit: 1,
      endTime: oldOpen + DEFAULT_INTERVAL_MS - 1,
      nowMs,
      fetchFn: mockFetch
    });

    expect(res.candles.length).toBe(1);
    expect(res.candles[0].ticks).toEqual([]);
    expect(res.tradesUnavailableCount).toBe(1);
  });
});
