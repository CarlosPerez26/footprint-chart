<script lang="ts">
  import { onMount } from 'svelte';
  import TimePointTable from './TimePointTable.svelte';
  import type { ComputedPriceRow, ComputedTimePoint } from './footprint';
  import { dragScroll } from './panDrag';
  import { buildTimelinePoints } from './timelineSample';

  interface Props {
    mode?: 'book' | 'executed';
    onInspectRow?: (row: ComputedPriceRow, point: ComputedTimePoint) => void;
  }

  let { mode = 'executed', onInspectRow }: Props = $props();

  const entries = buildTimelinePoints();
  const CARD_TOP_PAD = 16;
  const COL_GAP = 14;

  let frameEl: HTMLElement | undefined = $state();
  let scrollLeft = $state(0);
  let viewportWidth = $state(1100);

  const colWidth = $derived(mode === 'executed' ? 240 : 360);
  const colStride = $derived(colWidth + COL_GAP);

  const visibleRange = $derived.by(() => {
    const usableWidth = Math.max(colWidth, viewportWidth - 110);
    const first = Math.max(0, Math.floor(scrollLeft / colStride));
    const last = Math.min(
      entries.length - 1,
      Math.max(first, Math.floor((scrollLeft + usableWidth - 1) / colStride))
    );
    return { first, last };
  });

  const visibleEntries = $derived(entries.slice(visibleRange.first, visibleRange.last + 1));

  function topEdgePrice(point: ComputedTimePoint): number {
    const first = point.rows[0];
    return first ? first.price + (point.step ?? 0) : point.high;
  }

  function bottomEdgePrice(point: ComputedTimePoint): number {
    const last = point.rows[point.rows.length - 1];
    return last ? last.price : point.low;
  }

  const viewHigh = $derived(
    Math.max(
      ...visibleEntries.map((e) => topEdgePrice(e.point)),
      ...visibleEntries.map((e) => e.point.high)
    )
  );
  const viewLow = $derived(
    Math.min(
      ...visibleEntries.map((e) => bottomEdgePrice(e.point)),
      ...visibleEntries.map((e) => e.point.low)
    )
  );

  const pxPerUnit = $derived.by(() => {
    const span = Math.max(40, viewHigh - viewLow);
    return Math.min(5.2, Math.max(3.0, 520 / span));
  });

  function rowHeightFor(point: ComputedTimePoint): number {
    return Math.max(20, Math.round((point.step ?? 1) * pxPerUnit));
  }

  const yTickStep = $derived.by(() => {
    const span = viewHigh - viewLow;
    if (span > 160) return 25;
    if (span > 60) return 10;
    return 5;
  });

  function topOffsetPx(price: number): number {
    return Math.round((viewHigh - price) * pxPerUnit);
  }

  const maxVisibleHeight = $derived(
    Math.max(
      ...visibleEntries.map(
        (e) =>
          Math.max(0, topOffsetPx(topEdgePrice(e.point))) +
          e.point.rows.length * rowHeightFor(e.point) +
          48
      )
    )
  );

  const plotHeightPx = $derived(
    Math.max(Math.ceil((viewHigh - viewLow) * pxPerUnit) + 32, maxVisibleHeight)
  );

  const yTicks = $derived.by(() => {
    const topTick = Math.floor(viewHigh / yTickStep) * yTickStep;
    const bottomTick = Math.ceil(viewLow / yTickStep) * yTickStep;
    const ticks: { topPx: number; value: string }[] = [];
    for (let val = topTick; val >= bottomTick - 1e-6; val -= yTickStep) {
      ticks.push({
        topPx: Math.round((viewHigh - val) * pxPerUnit) + CARD_TOP_PAD,
        value: val.toFixed(2)
      });
    }
    return ticks;
  });

  onMount(() => {
    if (!frameEl) return;
    viewportWidth = frameEl.clientWidth;
    frameEl.scrollLeft = Math.max(0, frameEl.scrollWidth - frameEl.clientWidth);
    scrollLeft = frameEl.scrollLeft;
    const ro = new ResizeObserver(() => {
      if (frameEl) viewportWidth = frameEl.clientWidth;
    });
    ro.observe(frameEl);
    return () => ro.disconnect();
  });

  function onScroll() {
    if (frameEl) {
      scrollLeft = frameEl.scrollLeft;
    }
  }
</script>

<section
  bind:this={frameEl}
  class={{ 'chart-frame': true, 'executed-mode': mode === 'executed' }}
  aria-label="Gráfico footprint con ejes de tiempo y nivel"
  use:dragScroll
  onscroll={onScroll}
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

    <aside class="y-axis" aria-label="Eje vertical de nivel" style:height={`${plotHeightPx}px`}>
      {#each yTicks as tick (tick.value)}
        <div class="y-tick" style:top={`${tick.topPx}px`}>
          <span class="y-mark"></span>
          <span>{tick.value}</span>
        </div>
      {/each}
    </aside>
  </div>

  <div class="x-axis-row">
    <div class="x-axis">
      {#each entries as entry (entry.id)}
        <div class="x-tick">
          <span class="x-mark"></span>
          <span>{entry.point.timeLabel}</span>
        </div>
      {/each}
    </div>
    <div class="x-corner"></div>
  </div>
</section>

<style>
  .chart-frame {
    background: #0b0f15;
    border: 1px solid #21262d;
    border-radius: 10px;
    padding: 16px;
    max-width: 100%;
    overflow-x: auto;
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
    border-right: 1px solid #30363d;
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

  .y-axis {
    position: sticky;
    right: 0;
    z-index: 4;
    width: 78px;
    flex-shrink: 0;
    background: #0b0f15;
    border-left: 1px solid #30363d;
    border-bottom: 1px solid #30363d;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 11px;
    color: #8b949e;
  }

  .y-tick {
    position: absolute;
    left: 0;
    transform: translateY(-50%);
    display: flex;
    align-items: center;
    gap: 6px;
    white-space: nowrap;
  }

  .y-mark {
    width: 5px;
    height: 1px;
    background: #484f58;
  }

  .x-axis-row {
    display: flex;
    align-items: stretch;
    width: max-content;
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

  .x-corner {
    width: 78px;
    flex-shrink: 0;
  }
</style>
