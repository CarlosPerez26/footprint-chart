<script lang="ts">
  import TimePointTable from './lib/TimePointTable.svelte';
  import { computeTimePoint, SAMPLE_TIME_POINT, type TimePointInput } from './lib/footprint';

  let rawPoint = $state<TimePointInput>(structuredClone(SAMPLE_TIME_POINT));
  let selectedPrice = $state<number | null>(102.0);

  const computedPoint = $derived(computeTimePoint(rawPoint));
  const selectedRow = $derived(
    computedPoint.rows.find((r) => r.price === selectedPrice) ?? computedPoint.rows[0]
  );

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
  <div class="intro">
    <h1>Boceto de 1 Punto (Tiempo × Precio)</h1>
    <p>
      Cada fila ubica un precio y muestra dos columnas con volumen, % ejecutado vs. disponible
      y barra de dos tonos (tono claro = disponible, tono sólido = ejecutado).
    </p>
  </div>

  <div class="workspace">
    <TimePointTable
      point={computedPoint}
      {selectedPrice}
      onSelectPrice={(price) => (selectedPrice = price)}
    />

    {#if selectedRow}
      <aside class="inspector">
        <h2>Nivel {selectedRow.price.toFixed(2)}</h2>

        <label>
          <span>{computedPoint.leftLabel} ejecutado ({selectedRow.left.executed} / {selectedRow.left.available})</span>
          <input
            type="range"
            min="0"
            max={selectedRow.left.available}
            value={selectedRow.left.executed}
            oninput={(e) => updateSelectedExecuted('left', Number((e.currentTarget as HTMLInputElement).value))}
          />
        </label>

        <label>
          <span>{computedPoint.rightLabel} ejecutado ({selectedRow.right.executed} / {selectedRow.right.available})</span>
          <input
            type="range"
            min="0"
            max={selectedRow.right.available}
            value={selectedRow.right.executed}
            oninput={(e) => updateSelectedExecuted('right', Number((e.currentTarget as HTMLInputElement).value))}
          />
        </label>

        <button type="button" onclick={resetSample}>Restablecer ejemplo</button>
      </aside>
    {/if}
  </div>
</main>

<style>
  :global(body) {
    margin: 0;
    background: #0b0e14;
    color: #e6edf3;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  }

  .layout {
    max-width: 960px;
    margin: 0 auto;
    padding: 32px 20px;
  }

  .intro h1 {
    margin: 0 0 8px;
    font-size: 22px;
  }

  .intro p {
    margin: 0 0 24px;
    color: #8b949e;
    line-height: 1.5;
  }

  .workspace {
    display: flex;
    gap: 24px;
    flex-wrap: wrap;
    align-items: flex-start;
  }

  .inspector {
    background: #11161f;
    border: 1px solid #263042;
    border-radius: 10px;
    padding: 16px;
    width: 280px;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  .inspector h2 {
    margin: 0;
    font-size: 16px;
  }

  label {
    display: flex;
    flex-direction: column;
    gap: 6px;
    font-size: 13px;
    color: #c9d1d9;
  }

  button {
    background: #1f6feb;
    color: #ffffff;
    border: none;
    border-radius: 6px;
    padding: 8px 12px;
    font-weight: 600;
    cursor: pointer;
  }

  button:hover {
    background: #388bfd;
  }
</style>
