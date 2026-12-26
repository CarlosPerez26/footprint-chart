<script lang="ts">
  import TimePointTable from './lib/TimePointTable.svelte';
  import { BTCUSDT_5M_SAMPLE } from './lib/btcSample';
  import {
    buildOhlcAnchoredPoint,
    computeTimePoint,
    SAMPLE_TIME_POINT,
    type AnchoredCandleInput,
    type TimePointInput
  } from './lib/footprint';

  let mode = $state<'btcusdt' | 'manual'>('btcusdt');
  let btcCandle = $state<AnchoredCandleInput>(structuredClone(BTCUSDT_5M_SAMPLE));
  let manualPoint = $state<TimePointInput>(structuredClone(SAMPLE_TIME_POINT));
  let selectedPrice = $state<number | null>(49619.9);

  const computedPoint = $derived(
    mode === 'btcusdt' ? buildOhlcAnchoredPoint(btcCandle) : computeTimePoint(manualPoint)
  );
  const selectedRow = $derived(
    computedPoint.rows.find((r) => r.price === selectedPrice) ?? computedPoint.rows[0]
  );

  function switchMode(next: 'btcusdt' | 'manual') {
    mode = next;
    selectedPrice = next === 'btcusdt' ? 49619.9 : 102.0;
  }

  function toggleDirection() {
    if (mode === 'btcusdt') {
      const prevOpen = btcCandle.open;
      btcCandle.open = btcCandle.close;
      btcCandle.close = prevOpen;
    } else {
      const prevOpen = manualPoint.open;
      manualPoint.open = manualPoint.close;
      manualPoint.close = prevOpen;
    }
  }

  function resetSample() {
    if (mode === 'btcusdt') {
      btcCandle = structuredClone(BTCUSDT_5M_SAMPLE);
      selectedPrice = 49619.9;
    } else {
      manualPoint = structuredClone(SAMPLE_TIME_POINT);
      selectedPrice = 102.0;
    }
  }

  function updateManualExecuted(side: 'left' | 'right', value: number) {
    const idx = manualPoint.rows.findIndex((r) => r.price === selectedRow?.price);
    if (idx >= 0) {
      manualPoint.rows[idx][side].executed = value;
    }
  }
</script>

<main class="layout">
  <TimePointTable
    point={computedPoint}
    {selectedPrice}
    onSelectPrice={(price) => (selectedPrice = price)}
  />

  <aside class="controls">
    <div class="row-actions">
      <button
        type="button"
        class={{ secondary: mode !== 'btcusdt' }}
        onclick={() => switchMode('btcusdt')}
      >
        BTCUSDT 5m
      </button>
      <button
        type="button"
        class={{ secondary: mode !== 'manual' }}
        onclick={() => switchMode('manual')}
      >
        Ejemplo 0.25
      </button>
    </div>

    <div class="row-actions">
      <button type="button" onclick={toggleDirection}>
        {computedPoint.isBullish ? 'Vela Alcista (Verde)' : 'Vela Bajista (Roja)'}
      </button>
      <button type="button" class="secondary" onclick={resetSample}>Reiniciar</button>
    </div>

    {#if mode === 'btcusdt'}
      <label>
        <span>Paso objetivo: ${btcCandle.targetStep} (real: ${computedPoint.step?.toFixed(2)})</span>
        <input
          type="range"
          min="3"
          max="12"
          step="1"
          value={btcCandle.targetStep}
          oninput={(e) => (btcCandle.targetStep = Number((e.currentTarget as HTMLInputElement).value))}
        />
      </label>
      <div class="ohlc-summary">
        <span>O: {computedPoint.open.toFixed(2)}</span>
        <span>H: {computedPoint.high.toFixed(2)}</span>
        <span>L: {computedPoint.low.toFixed(2)}</span>
        <span>C: {computedPoint.close.toFixed(2)}</span>
      </div>
    {:else if selectedRow}
      <label>
        <span>Izquierda · {selectedRow.price.toFixed(2)} ({selectedRow.left.executed} / {selectedRow.left.volume})</span>
        <input
          type="range"
          min="0"
          max={selectedRow.left.volume}
          value={selectedRow.left.executed}
          oninput={(e) => updateManualExecuted('left', Number((e.currentTarget as HTMLInputElement).value))}
        />
      </label>

      <label>
        <span>Derecha · {selectedRow.price.toFixed(2)} ({selectedRow.right.executed} / {selectedRow.right.volume})</span>
        <input
          type="range"
          min="0"
          max={selectedRow.right.volume}
          value={selectedRow.right.executed}
          oninput={(e) => updateManualExecuted('right', Number((e.currentTarget as HTMLInputElement).value))}
        />
      </label>
    {/if}
  </aside>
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
    width: 280px;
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

  .ohlc-summary {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6px;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 11px;
    color: #c9d1d9;
    padding-top: 6px;
    border-top: 1px solid #21262d;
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
