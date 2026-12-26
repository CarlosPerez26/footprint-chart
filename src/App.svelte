<script lang="ts">
  import TimePointTable from './lib/TimePointTable.svelte';
  import { computeTimePoint, SAMPLE_TIME_POINT, type TimePointInput } from './lib/footprint';

  let rawPoint = $state<TimePointInput>(structuredClone(SAMPLE_TIME_POINT));
  let selectedPrice = $state<number | null>(102.0);

  const computedPoint = $derived(computeTimePoint(rawPoint));
  const selectedRow = $derived(
    computedPoint.rows.find((r) => r.price === selectedPrice) ?? computedPoint.rows[0]
  );

  function toggleDirection() {
    const prevOpen = rawPoint.open;
    rawPoint.open = rawPoint.close;
    rawPoint.close = prevOpen;
  }

  function resetSample() {
    rawPoint = structuredClone(SAMPLE_TIME_POINT);
    selectedPrice = 102.0;
  }

  function updateSelectedExecuted(side: 'left' | 'right', value: number) {
    const idx = rawPoint.rows.findIndex((r) => r.price === selectedRow?.price);
    if (idx >= 0) {
      rawPoint.rows[idx][side].executed = value;
    }
  }
</script>

<main class="layout">
  <TimePointTable
    point={computedPoint}
    {selectedPrice}
    onSelectPrice={(price) => (selectedPrice = price)}
  />

  {#if selectedRow}
    <aside class="controls">
      <div class="row-actions">
        <button type="button" onclick={toggleDirection}>
          {computedPoint.isBullish ? 'Vela Alcista (Verde)' : 'Vela Bajista (Roja)'}
        </button>
        <button type="button" class="secondary" onclick={resetSample}>Reiniciar</button>
      </div>

      <label>
        <span>Izquierda · {selectedRow.price.toFixed(2)} ({selectedRow.left.executed} / {selectedRow.left.volume})</span>
        <input
          type="range"
          min="0"
          max={selectedRow.left.volume}
          value={selectedRow.left.executed}
          oninput={(e) => updateSelectedExecuted('left', Number((e.currentTarget as HTMLInputElement).value))}
        />
      </label>

      <label>
        <span>Derecha · {selectedRow.price.toFixed(2)} ({selectedRow.right.executed} / {selectedRow.right.volume})</span>
        <input
          type="range"
          min="0"
          max={selectedRow.right.volume}
          value={selectedRow.right.executed}
          oninput={(e) => updateSelectedExecuted('right', Number((e.currentTarget as HTMLInputElement).value))}
        />
      </label>
    </aside>
  {/if}
</main>

<style>
  :global(body) {
    margin: 0;
    background: #080b10;
    color: #e6edf3;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  }

  .layout {
    min-height: 100vh;
    display: flex;
    justify-content: center;
    align-items: flex-start;
    gap: 24px;
    flex-wrap: wrap;
    padding: 40px 20px;
  }

  .controls {
    background: #0d1117;
    border: 1px solid #21262d;
    border-radius: 8px;
    padding: 14px;
    width: 260px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .row-actions {
    display: flex;
    gap: 8px;
  }

  label {
    display: flex;
    flex-direction: column;
    gap: 6px;
    font-size: 12px;
    color: #8b949e;
  }

  button {
    flex: 1;
    background: #1f6feb;
    color: #ffffff;
    border: none;
    border-radius: 6px;
    padding: 7px 10px;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
  }

  button.secondary {
    flex: 0 0 auto;
    background: #21262d;
    color: #c9d1d9;
  }
</style>
