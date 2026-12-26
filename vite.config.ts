import { resolve } from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { defineConfig, type Plugin } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { getPaginatedCandles, openCandleCacheDb } from './src/server/binanceCache';

function binanceCachePlugin(): Plugin {
  const dbPath = resolve(process.cwd(), 'data/candles.db');
  const db = openCandleCacheDb(dbPath);

  const attachMiddleware = (middlewares: {
    use: (path: string, fn: (req: IncomingMessage, res: ServerResponse) => void) => void;
  }) => {
    middlewares.use('/api/candles', async (req, res) => {
      try {
        const url = new URL(req.url ?? '/', 'http://localhost');
        const symbol = url.searchParams.get('symbol') ?? 'BTCUSDT';
        const interval = url.searchParams.get('interval') ?? '5m';
        const limit = Number(url.searchParams.get('limit') ?? '24');
        const endTimeRaw = url.searchParams.get('endTime');
        const endTime = endTimeRaw ? Number(endTimeRaw) : undefined;

        const result = await getPaginatedCandles({
          db,
          symbol,
          interval,
          limit: Number.isFinite(limit) ? limit : 24,
          endTime: endTime && Number.isFinite(endTime) ? endTime : undefined
        });

        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify(result));
      } catch (err) {
        res.statusCode = 502;
        res.setHeader('Content-Type', 'application/json');
        res.end(
          JSON.stringify({
            error: err instanceof Error ? err.message : 'Error consultando Binance Futures'
          })
        );
      }
    });
  };

  return {
    name: 'binance-sqlite-cache',
    configureServer(server) {
      attachMiddleware(server.middlewares);
    },
    configurePreviewServer(server) {
      attachMiddleware(server.middlewares);
    }
  };
}

export default defineConfig({
  plugins: [svelte(), binanceCachePlugin()]
});
