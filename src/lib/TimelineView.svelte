<script lang="ts">
  import TimePointTable from './TimePointTable.svelte';
  import { buildTimelinePoints } from './timelineSample';

  const entries = buildTimelinePoints();
  const ROW_HEIGHT_PX = 26;
  const globalHigh = Math.max(...entries.map((e) => e.point.high));

  function topOffsetPx(pointHigh: number, step = 5.3): number {
    const stepsBelow = Math.max(0, Math.round((globalHigh - pointHigh) / step));
    return stepsBelow * ROW_HEIGHT_PX;
  }
</script>

<section class="timeline-strip" aria-label="Línea de tiempo footprint">
  {#each entries as entry (entry.id)}
    <div
      class="timeline-col"
      style:margin-top={`${topOffsetPx(entry.point.high, entry.point.step)}px`}
    >
      <TimePointTable point={entry.point} compact={true} />
    </div>
  {/each}
</section>

<style>
  .timeline-strip {
    display: flex;
    align-items: flex-start;
    gap: 14px;
    overflow-x: auto;
    padding: 8px 4px 20px;
    max-width: 100%;
  }

  .timeline-col {
    flex-shrink: 0;
  }
</style>
