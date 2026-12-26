<script lang="ts">
  import { onMount, tick } from 'svelte';
  import TimePointTable from './TimePointTable.svelte';
  import type { ControlHistoryPoint } from './controlChart';
  import {
    buildOhlcAnchoredPoint,
    formatTimeLabel,
    type AnchoredCandleInput,
    type ComputedPriceRow,
    type ComputedTimePoint
  } from './footprint';
  import { dragScroll } from './panDrag';
  import { buildTimelinePoints, type TimelineEntry } from './timelineSample';

  interface Props {
    mode?: 'book' | 'executed';
    onInspectRow?: (row: ComputedPriceRow, point: ComputedTimePoint) => void;
    onHistoryChange?: (points: ControlHistoryPoint[]) => void;
  }

  interface ApiCandlesResponse {
    symbol: string;
    interval: string;
    candles: (AnchoredCandleInput & { openTime: number })[];
    nextEndTime: number | null;
    cacheHits: number;
    fetchedCount: number;
    tradesUnavailableCount?: number;
    truncatedCount?: number;
  }

  let { mode = 'executed', onInspectRow, onHistoryChange }: Props = $props();

  let entries = $state<TimelineEntry[]>(buildTimelinePoints());
  let nextEndTime = $state<number | null>(null);
  let loading = $state(false);
  let statusText = $state('Cargando 24 velas cerradas...');
  let loadedOpenTimes = new Set<number>();
  let lastSeenClosedEnd = $state<number | null>(null);
  let selectedDateTime = $state('');
  let historicalMode = $state(false);

  const INTERVAL_MS = 5 * 60 * 1000;
  const CLOSE_GRACE_MS = 2500;

  function latestClosedEndMs(nowMs = Date.now()): number {
    return Math.floor((nowMs - CLOSE_GRACE_MS) / INTERVAL_MS) * INTERVAL_MS - 1;
  }

  function formatCountdown(nowMs = Date.now()): string {
    const nextBoundary = Math.floor(nowMs / INTERVAL_MS) * INTERVAL_MS + INTERVAL_MS + CLOSE_GRACE_MS;
    const sec = Math.max(0, Math.ceil((nextBoundary - nowMs) / 1000));
    const mm = String(Math.floor(sec / 60)).padStart(2, '0');
    const ss = String(sec % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  }

  let countdownText = $state(formatCountdown());

  const CARD_TOP_PAD = 16;
  const minStep = $derived(Math.min(...entries.map((e) => e.point.step ?? 5)));
  const PX_PER_UNIT = $derived(Math.max(4.6, Math.ceil((20 / Math.max(1, minStep)) * 10) / 10));

  let frameEl: HTMLElement | undefined = $state();

  function topEdgePrice(point: ComputedTimePoint): number {
    const first = point.rows[0];
    return first ? first.price + (point.step ?? 0) : point.high;
  }

  function bottomEdgePrice(point: ComputedTimePoint): number {
    const last = point.rows[point.rows.length - 1];
    return last ? last.price : point.low;
  }

  function rowHeightFor(point: ComputedTimePoint): number {
    return Math.max(20, Math.round((point.step ?? 1) * PX_PER_UNIT));
  }

  const globalHigh = $derived(
    Math.max(
      ...entries.map((e) => topEdgePrice(e.point)),
      ...entries.map((e) => e.point.high)
    )
  );
  const globalLow = $derived(
    Math.min(
      ...entries.map((e) => bottomEdgePrice(e.point)),
      ...entries.map((e) => e.point.low)
    )
  );

  const yTickStep = $derived(globalHigh - globalLow > 160 ? 25 : 10);

  function topOffsetPx(price: number): number {
    return Math.max(0, Math.round((globalHigh - price) * PX_PER_UNIT));
  }

  const maxContentHeight = $derived(
    Math.max(
      ...entries.map(
        (e) => topOffsetPx(topEdgePrice(e.point)) + e.point.rows.length * rowHeightFor(e.point) + 48
      )
    )
  );

  const plotHeightPx = $derived(
    Math.max(Math.ceil((globalHigh - globalLow) * PX_PER_UNIT) + 32, maxContentHeight)
  );

  const yTicks = $derived.by(() => {
    const topTick = Math.floor(globalHigh / yTickStep) * yTickStep;
    const bottomTick = Math.ceil(globalLow / yTickStep) * yTickStep;
    const ticks: { topPx: number; value: string }[] = [];
    for (let val = topTick; val >= bottomTick - 1e-6; val -= yTickStep) {
      ticks.push({
        topPx: Math.round((globalHigh - val) * PX_PER_UNIT) + CARD_TOP_PAD,
        value: val.toFixed(2)
      });
    }
    return ticks;
  });

  function syncModalHistory(list: TimelineEntry[]) {
    onHistoryChange?.(
      list.map(({ point }) => ({
        timeLabel: point.timeLabel,
        openTime: point.openTime,
        open: point.open,
        high: point.high,
        low: point.low,
        close: point.close
      }))
    );
  }

  async function focusLatestCandle() {
    await tick();
    if (!frameEl) return;
    frameEl.scrollLeft = Math.max(0, frameEl.scrollWidth - frameEl.clientWidth);
    const latest = entries[entries.length - 1];
    if (latest) {
      const latestTop = topOffsetPx(topEdgePrice(latest.point));
      frameEl.scrollTop = Math.max(0, latestTop - 40);
    }
  }

  async function loadPage(endTime?: number, replaceAll = false) {
    if (loading) return;
    loading = true;
    try {
      const params = new URLSearchParams({ symbol: 'BTCUSDT', interval: '5m', limit: '24' });
      if (endTime) params.set('endTime', String(endTime));
      const res = await fetch(`/api/candles?${params.toString()}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as ApiCandlesResponse;

      if (!endTime || replaceAll) {
        loadedOpenTimes = new Set(data.candles.map((c) => c.openTime));
        entries = data.candles.map((c) => ({
          id: `${c.openTime}`,
          point: buildOhlcAnchoredPoint(c)
        }));
        nextEndTime = data.nextEndTime;
        historicalMode = Boolean(replaceAll && endTime);
        lastSeenClosedEnd =
          data.candles[data.candles.length - 1]?.closeTime ?? latestClosedEndMs();
        const warnParts: string[] = [];
        if (data.tradesUnavailableCount) warnParts.push(`sin aggTrades (>48h) en ${data.tradesUnavailableCount}`);
        if (data.truncatedCount) warnParts.push(`truncadas: ${data.truncatedCount}`);
        const warnSuffix = warnParts.length > 0 ? ` · ${warnParts.join(' · ')}` : '';
        statusText = `${data.symbol} ${data.interval} · ${entries.length} velas (SQLite: ${data.cacheHits} | Binance: ${data.fetchedCount})${warnSuffix}`;
        syncModalHistory(entries);
        await focusLatestCandle();
      } else {
        const fresh = data.candles.filter((c) => !loadedOpenTimes.has(c.openTime));
        for (const c of fresh) loadedOpenTimes.add(c.openTime);
        const prepended: TimelineEntry[] = fresh.map((c) => ({
          id: `${c.openTime}`,
          point: buildOhlcAnchoredPoint(c)
        }));
        const colStride = (mode === 'executed' ? 240 : 360) + 14;
        const prevScrollLeft = frameEl?.scrollLeft ?? 0;
        entries = [...prepended, ...entries];
        nextEndTime = data.nextEndTime;
        const warnParts: string[] = [];
        if (data.tradesUnavailableCount) warnParts.push(`sin aggTrades (>48h) en ${data.tradesUnavailableCount}`);
        if (data.truncatedCount) warnParts.push(`truncadas: ${data.truncatedCount}`);
        const warnSuffix = warnParts.length > 0 ? ` · ${warnParts.join(' · ')}` : '';
        statusText = `${data.symbol} ${data.interval} · ${entries.length} velas (SQLite: ${data.cacheHits} | Binance: ${data.fetchedCount})${warnSuffix}`;
        syncModalHistory(entries);
        await tick();
        if (frameEl && prepended.length > 0) {
          frameEl.scrollLeft = prevScrollLeft + prepended.length * colStride;
        }
      }
    } catch {
      statusText = `Modo local (${entries.length} velas sin conexión a Binance)`;
    } finally {
      loading = false;
    }
  }

  function jumpToDate() {
    if (!selectedDateTime) return;
    const ms = new Date(selectedDateTime).getTime();
    if (!Number.isFinite(ms)) return;
    void loadPage(ms, true);
  }

  function returnToLive() {
    selectedDateTime = '';
    historicalMode = false;
    void loadPage(undefined, true);
  }

  async function refreshLatestClosed() {
    if (loading) return;
    loading = true;
    try {
      const res = await fetch('/api/candles?symbol=BTCUSDT&interval=5m&limit=24');
      if (!res.ok) return;
      const data = (await res.json()) as ApiCandlesResponse;
      const fresh = data.candles.filter((c) => !loadedOpenTimes.has(c.openTime));
      if (fresh.length === 0) {
        lastSeenClosedEnd = latestClosedEndMs();
        return;
      }

      const wasNearRight = frameEl
        ? frameEl.scrollWidth - frameEl.clientWidth - frameEl.scrollLeft < 80
        : false;

      for (const c of fresh) loadedOpenTimes.add(c.openTime);
      const appended: TimelineEntry[] = fresh.map((c) => ({
        id: `${c.openTime}`,
        point: buildOhlcAnchoredPoint(c)
      }));
      entries = [...entries, ...appended];
      lastSeenClosedEnd =
        data.candles[data.candles.length - 1]?.closeTime ?? latestClosedEndMs();
      statusText = `BTCUSDT 5m · ${entries.length} velas (SQLite: ${data.cacheHits} | Binance: ${data.fetchedCount})`;
      syncModalHistory(entries);

      if (wasNearRight) {
        await tick();
        if (frameEl) {
          frameEl.scrollLeft = Math.max(0, frameEl.scrollWidth - frameEl.clientWidth);
        }
      }
    } finally {
      loading = false;
    }
  }

  $effect(() => {
    const timer = setInterval(() => {
      const now = Date.now();
      countdownText = formatCountdown(now);
      const currentClosed = latestClosedEndMs(now);
      if (!historicalMode && lastSeenClosedEnd !== null && currentClosed > lastSeenClosedEnd && !loading) {
        void refreshLatestClosed();
      }
    }, 1000);

    return () => clearInterval(timer);
  });

  onMount(() => {
    void focusLatestCandle();
    void loadPage();
  });
</script>

<div class="timeline-toolbar">
  <div class="toolbar-controls">
    <button
      type="button"
      class="load-more-btn"
      disabled={loading || !nextEndTime}
      onclick={() => nextEndTime && loadPage(nextEndTime)}
    >
      {loading ? 'Cargando...' : '← Cargar 24 anteriores'}
    </button>

    <form
      class="date-picker-form"
      onsubmit={(e) => {
        e.preventDefault();
        jumpToDate();
      }}
    >
      <input
        type="datetime-local"
        class="date-input"
        bind:value={selectedDateTime}
        aria-label="Seleccionar fecha y hora histórica"
      />
      <button type="submit" class="load-more-btn" disabled={loading || !selectedDateTime}>
        Ir a fecha
      </button>
      {#if historicalMode}
        <button type="button" class="load-more-btn" disabled={loading} onclick={returnToLive}>
          Volver a actual
        </button>
      {/if}
    </form>
  </div>

  <div class="toolbar-meta">
    {#if !historicalMode}
      <span class="countdown-tag">Próximo cierre: {countdownText}</span>
    {/if}
    <span class="cache-status">{statusText}</span>
  </div>
</div>

<section
  bind:this={frameEl}
  class={{ 'chart-frame': true, 'executed-mode': mode === 'executed' }}
  aria-label="Gráfico footprint con ejes de tiempo y nivel"
  use:dragScroll
>
  <div class="plot-area">
    <div class="plot-canvas" style:height={`${plotHeightPx}px`}>
      <div class="grid-lines" aria-hidden="true">
        {#each yTicks as tick (tick.value)}
          <div class="grid-line" style:top={`${tick.topPx}px`}></div>
        {/each}
      </div>

      <div class="columns-row">
        {#each entries as entry (entry.id)}
          <div
            class="timeline-col"
            style:margin-top={`${topOffsetPx(topEdgePrice(entry.point))}px`}
          >
            <TimePointTable
              point={entry.point}
              compact={true}
              showTime={false}
              rowHeightPx={rowHeightFor(entry.point)}
              {mode}
              {onInspectRow}
            />
          </div>
        {/each}
      </div>
    </div>
  </div>

  <div class="x-axis-row">
    <div class="x-axis">
      {#each entries as entry (entry.id)}
        <div class="x-tick">
          <span class="x-mark"></span>
          <span>{formatTimeLabel(entry.point.timeLabel, entry.point.openTime)}</span>
        </div>
      {/each}
    </div>
  </div>
</section>

<style>
  .timeline-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 12px;
    width: 100%;
    margin-bottom: 10px;
  }

  .toolbar-controls {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
  }

  .date-picker-form {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .date-input {
    background: #0d1117;
    border: 1px solid #30363d;
    color: #e6edf3;
    border-radius: 6px;
    padding: 4px 8px;
    font-size: 12px;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    color-scheme: dark;
  }

  .load-more-btn {
    background: #0d1117;
    border: 1px solid #30363d;
    color: #e6edf3;
    border-radius: 6px;
    padding: 5px 10px;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
  }

  .load-more-btn:hover:not(:disabled) {
    border-color: #388bfd;
    background: rgba(56, 139, 253, 0.14);
  }

  .load-more-btn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  .toolbar-meta {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
  }

  .countdown-tag {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 11px;
    color: #58a6ff;
  }

  .cache-status {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 11px;
    color: #8b949e;
  }

  .chart-frame {
    background: #0b0f15;
    border: 1px solid #21262d;
    border-radius: 10px;
    padding: 16px;
    max-width: 100%;
    max-height: calc(100vh - 96px);
    overflow: auto;
    user-select: none;
  }

  .chart-frame:global(.drag-scrollable) {
    cursor: grab;
  }

  .chart-frame:global(.is-grabbing) {
    cursor: grabbing;
  }

  .plot-area {
    display: flex;
    align-items: stretch;
    width: max-content;
  }

  .plot-canvas {
    position: relative;
    padding: 8px 12px 12px 4px;
    border-bottom: 1px solid #30363d;
    overflow: hidden;
  }

  .grid-lines {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }

  .grid-line {
    position: absolute;
    left: 0;
    right: 0;
    height: 1px;
    background: rgba(48, 54, 61, 0.45);
  }

  .columns-row {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: flex-start;
    gap: 14px;
  }

  .timeline-col {
    flex-shrink: 0;
  }

  .x-axis-row {
    position: sticky;
    bottom: 0;
    z-index: 4;
    display: flex;
    align-items: stretch;
    width: max-content;
    background: #0b0f15;
  }

  .x-axis {
    display: flex;
    gap: 14px;
    padding: 0 12px 0 4px;
  }

  .x-tick {
    width: 360px;
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 11px;
    color: #8b949e;
  }

  .chart-frame.executed-mode .x-tick {
    width: 240px;
  }

  .x-mark {
    width: 1px;
    height: 5px;
    background: #484f58;
  }
</style>
