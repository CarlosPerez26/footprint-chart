<script lang="ts">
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
  const minStep = Math.min(...entries.map((e) => e.point.step ?? 1));
  const PX_PER_UNIT = Math.max(5, Math.ceil(24 / minStep));
  const CARD_TOP_PAD = 16;

  function topEdgePrice(point: (typeof entries)[number]['point']): number {
    const first = point.rows[0];
    return first ? first.price + (point.step ?? 0) : point.high;
  }

  function rowHeightFor(point: (typeof entries)[number]['point']): number {
    return Math.max(22, Math.round((point.step ?? 1) * PX_PER_UNIT));
  }

  const globalHigh = Math.max(...entries.map((e) => topEdgePrice(e.point)), ...entries.map((e) => e.point.high));
  const globalLow = Math.min(...entries.map((e) => e.point.low));
  const yTickStep = globalHigh - globalLow > 150 ? 25 : 10;
  const maxContentHeight = Math.max(
    ...entries.map(
      (e) => topOffsetPx(topEdgePrice(e.point)) + e.point.rows.length * rowHeightFor(e.point) + 48
    )
  );
  const plotHeightPx = Math.max(Math.ceil((globalHigh - globalLow) * PX_PER_UNIT) + 32, maxContentHeight);

  const yTicks = Array.from(
    { length: Math.floor((globalHigh - globalLow) / yTickStep) + 1 },
    (_, i) => {
      const val = globalHigh - i * yTickStep;
      return {
        topPx: Math.round((globalHigh - val) * PX_PER_UNIT) + CARD_TOP_PAD,
        value: val.toFixed(2)
      };
    }
  );

  function topOffsetPx(price: number): number {
    return Math.max(0, Math.round((globalHigh - price) * PX_PER_UNIT));
  }
</script>

<section
  class={{ 'chart-frame': true, 'executed-mode': mode === 'executed' }}
  aria-label="Gráfico footprint con ejes de tiempo y nivel"
  use:dragScroll
>
  <div class="plot-area">
    <div class="plot-canvas" style:min-height={`${plotHeightPx}px`}>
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

    <aside class="y-axis" aria-label="Eje vertical de nivel" style:min-height={`${plotHeightPx}px`}>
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
  }

  .plot-canvas {
    position: relative;
    padding: 8px 12px 12px 4px;
    border-bottom: 1px solid #30363d;
    border-right: 1px solid #30363d;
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
    position: relative;
    width: 78px;
    flex-shrink: 0;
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
