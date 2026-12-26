<script lang="ts">
  import ControlChartModal from './lib/ControlChartModal.svelte';
  import TimePointTable from './lib/TimePointTable.svelte';
  import TimelineView from './lib/TimelineView.svelte';
  import { BTCUSDT_5M_SAMPLE } from './lib/btcSample';
  import { buildControlSpec, type ControlChartSpec, type ControlHistoryPoint } from './lib/controlChart';
  import { CONTROL_HISTORY_SERIES } from './lib/controlHistory';
  import { buildOhlcAnchoredPoint, type ComputedPriceRow, type ComputedTimePoint } from './lib/footprint';

  const computedPoint = buildOhlcAnchoredPoint(BTCUSDT_5M_SAMPLE);

  function readRoute(): 'single' | 'timeline' {
    return window.location.pathname === '/timeline' ? 'timeline' : 'single';
  }

  let route = $state<'single' | 'timeline'>(readRoute());
  let bookMode = $state(false);
  const mode = $derived<'book' | 'executed'>(bookMode ? 'book' : 'executed');
  let activeControlSpec = $state<ControlChartSpec | null>(null);
  let modalHistory = $state<ControlHistoryPoint[]>(CONTROL_HISTORY_SERIES);

  function handleInspectRow(row: ComputedPriceRow, point: ComputedTimePoint) {
    activeControlSpec = buildControlSpec(row, point);
  }

  function navigate(next: 'single' | 'timeline', event: MouseEvent) {
    event.preventDefault();
    const targetPath = next === 'timeline' ? '/timeline' : '/';
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    route = next;
  }

  $effect(() => {
    const onPopState = () => {
      route = readRoute();
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  });
</script>

<div class="shell">
  <nav class="top-nav" aria-label="Vistas">
    <a href="/" class={{ active: route === 'single' }} onclick={(e) => navigate('single', e)}>
      Vista 1 punto
    </a>
    <a
      href="/timeline"
      class={{ active: route === 'timeline' }}
      onclick={(e) => navigate('timeline', e)}
    >
      Línea de tiempo
    </a>
    <label class="mode-toggle">
      <input type="checkbox" bind:checked={bookMode} />
      <span>Mostrar libro disponible (% ejecutado / disponible)</span>
    </label>
  </nav>

  {#if route === 'timeline'}
    <main class="timeline-layout">
      <TimelineView
        {mode}
        onInspectRow={handleInspectRow}
        onHistoryChange={(pts) => (modalHistory = pts)}
      />
    </main>
  {:else}
    <main class="layout">
      <TimePointTable point={computedPoint} {mode} onInspectRow={handleInspectRow} />

      <aside class="legend" aria-label="Leyenda del gráfico">
        <h2>Cómo leer este punto</h2>

        <div class="legend-block">
          <h3>Estructura</h3>
          <ul>
            <li><strong>Izquierda:</strong> Flujo A</li>
            <li><strong>Centro:</strong> Piso del escalón (Δ {computedPoint.step?.toFixed(2)}, rango <code>[piso, techo)</code>: incluye piso, excluye techo)</li>
            <li><strong>Derecha:</strong> Flujo B</li>
          </ul>
        </div>

        <div class="legend-block">
          <h3>Barras (por celda)</h3>
          {#if mode === 'executed'}
            <ul>
              <li><span class="swatch exec"></span> <strong>Relleno sólido:</strong> proporción frente al máximo ejecutado de la vela (ambas columnas; la celda mayor ocupa el 100%)</li>
              <li><strong>Número:</strong> volumen absoluto realmente ejecutado en el escalón</li>
            </ul>
          {:else}
            <ul>
              <li><span class="swatch avail"></span> <strong>Ancho total (100%):</strong> total disponible</li>
              <li><span class="swatch exec"></span> <strong>Relleno sólido:</strong> % ejecutado sobre lo disponible</li>
              <li><strong>% y número:</strong> porcentaje ejecutado y volumen disponible en el escalón</li>
            </ul>
          {/if}
        </div>

        <div class="legend-block">
          <h3>Límites del intervalo</h3>
          <ul>
            <li><span class="swatch bear"></span> <strong>Bloque rojo (descendente):</strong> inicio arriba, fin abajo</li>
            <li><span class="swatch bull"></span> <strong>Bloque verde (ascendente):</strong> inicio abajo, fin arriba</li>
            <li><span class="swatch wick"></span> <strong>Línea vertical:</strong> extremos hacia máximo y mínimo</li>
          </ul>
        </div>

        <div class="ohlc-values">
          <span>Inicio: {computedPoint.open.toFixed(2)}</span>
          <span>Máx: {computedPoint.high.toFixed(2)}</span>
          <span>Mín: {computedPoint.low.toFixed(2)}</span>
          <span>Fin: {computedPoint.close.toFixed(2)}</span>
        </div>
      </aside>
    </main>
  {/if}

  {#if activeControlSpec}
    <ControlChartModal
      spec={activeControlSpec}
      history={modalHistory}
      onClose={() => (activeControlSpec = null)}
    />
  {/if}
</div>

<style>
  :global(body) {
    margin: 0;
    background: #080b10;
    color: #e6edf3;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  }

  .shell {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
  }

  .top-nav {
    display: flex;
    justify-content: center;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    padding: 14px 20px 0;
  }

  .mode-toggle {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin-left: 8px;
    padding: 6px 10px;
    border-radius: 6px;
    border: 1px solid #21262d;
    background: #0d1117;
    color: #c9d1d9;
    font-size: 12px;
    cursor: pointer;
    user-select: none;
  }

  .mode-toggle input {
    accent-color: #388bfd;
    cursor: pointer;
  }

  .top-nav a {
    color: #8b949e;
    text-decoration: none;
    font-size: 12px;
    font-weight: 600;
    padding: 6px 12px;
    border-radius: 6px;
    border: 1px solid #21262d;
    background: #0d1117;
  }

  .top-nav a.active {
    color: #f0f6fc;
    border-color: #388bfd;
    background: rgba(56, 139, 253, 0.14);
  }

  .layout {
    display: flex;
    justify-content: center;
    align-items: flex-start;
    gap: 24px;
    flex-wrap: wrap;
    padding: 28px 20px 40px;
  }

  .timeline-layout {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    padding: 20px 20px 40px;
  }

  .legend {
    background: #0d1117;
    border: 1px solid #21262d;
    border-radius: 8px;
    padding: 16px;
    width: 310px;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  .legend h2 {
    margin: 0;
    font-size: 14px;
    color: #f0f6fc;
    border-bottom: 1px solid #21262d;
    padding-bottom: 8px;
  }

  .legend-block h3 {
    margin: 0 0 6px;
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: #8b949e;
  }

  .legend-block ul {
    margin: 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 5px;
    font-size: 12px;
    color: #c9d1d9;
    line-height: 1.4;
  }

  .swatch {
    display: inline-block;
    width: 10px;
    height: 10px;
    border-radius: 2px;
    vertical-align: middle;
    margin-right: 4px;
  }

  .swatch.avail {
    background: #1b222c;
    border: 1px solid #30363d;
  }

  .swatch.exec {
    background: #3b4656;
  }

  .swatch.bear {
    background: rgba(248, 81, 73, 0.35);
    border: 1px solid #f85149;
  }

  .swatch.bull {
    background: rgba(46, 160, 67, 0.35);
    border: 1px solid #2ea043;
  }

  .swatch.wick {
    width: 2px;
    height: 12px;
    margin: 0 8px 0 4px;
    background: rgba(248, 81, 73, 0.75);
  }

  code {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 11px;
    color: #f0f6fc;
  }

  .ohlc-values {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6px;
    padding-top: 10px;
    border-top: 1px solid #21262d;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 11px;
    color: #8b949e;
  }
</style>
