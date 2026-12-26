<script lang="ts">
  import TimePointTable from './lib/TimePointTable.svelte';
  import { BTCUSDT_5M_SAMPLE } from './lib/btcSample';
  import { buildOhlcAnchoredPoint } from './lib/footprint';

  const computedPoint = buildOhlcAnchoredPoint(BTCUSDT_5M_SAMPLE);
</script>

<main class="layout">
  <TimePointTable point={computedPoint} />

  <aside class="legend" aria-label="Leyenda del gráfico">
    <h2>Cómo leer este punto (Vela 5m)</h2>

    <div class="legend-block">
      <h3>Estructura</h3>
      <ul>
        <li><strong>Izquierda:</strong> Demanda (Bid)</li>
        <li><strong>Centro:</strong> Nivel de precio (escalón Δ ${computedPoint.step?.toFixed(2)})</li>
        <li><strong>Derecha:</strong> Oferta (Ask)</li>
      </ul>
    </div>

    <div class="legend-block">
      <h3>Barras (por celda)</h3>
      <ul>
        <li><span class="swatch avail"></span> <strong>Ancho total (100%):</strong> liquidez disponible en libro</li>
        <li><span class="swatch exec"></span> <strong>Relleno sólido:</strong> % ejecutado sobre lo disponible</li>
        <li><strong>#1 / %:</strong> puesto independiente por columna según volumen realmente ejecutado (el <code>#1</code> va resaltado)</li>
      </ul>
    </div>

    <div class="legend-block">
      <h3>Límites de la vela (OHLC)</h3>
      <ul>
        <li><span class="swatch bear"></span> <strong>Cuerpo rojo (bajista):</strong> apertura arriba, cierre abajo</li>
        <li><span class="swatch bull"></span> <strong>Cuerpo verde (alcista):</strong> apertura abajo, cierre arriba</li>
        <li><span class="swatch wick"></span> <strong>Línea vertical:</strong> mechas hacia máximo (H) y mínimo (L)</li>
      </ul>
    </div>

    <div class="ohlc-values">
      <span>O: {computedPoint.open.toFixed(2)}</span>
      <span>H: {computedPoint.high.toFixed(2)}</span>
      <span>L: {computedPoint.low.toFixed(2)}</span>
      <span>C: {computedPoint.close.toFixed(2)}</span>
    </div>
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
