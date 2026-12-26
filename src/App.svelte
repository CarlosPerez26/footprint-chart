<script lang="ts">
  import TimePointTable from './lib/TimePointTable.svelte';
  import TimelineView from './lib/TimelineView.svelte';
  import { BTCUSDT_5M_SAMPLE } from './lib/btcSample';
  import { buildOhlcAnchoredPoint } from './lib/footprint';

  const computedPoint = buildOhlcAnchoredPoint(BTCUSDT_5M_SAMPLE);

  function readRoute(): 'single' | 'timeline' {
    return window.location.pathname === '/timeline' ? 'timeline' : 'single';
  }

  let route = $state<'single' | 'timeline'>(readRoute());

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
  </nav>

  {#if route === 'timeline'}
    <main class="timeline-layout">
      <TimelineView />
    </main>
  {:else}
    <main class="layout">
      <TimePointTable point={computedPoint} />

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
          <ul>
            <li><span class="swatch avail"></span> <strong>Ancho total (100%):</strong> total disponible</li>
            <li><span class="swatch exec"></span> <strong>Relleno sólido:</strong> % ejecutado sobre lo disponible</li>
            <li><strong>#1 / %:</strong> puesto independiente por columna según volumen realmente ejecutado (el <code>#1</code> va resaltado)</li>
          </ul>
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
    gap: 8px;
    padding: 14px 20px 0;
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
    justify-content: center;
    padding: 28px 20px 40px;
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
