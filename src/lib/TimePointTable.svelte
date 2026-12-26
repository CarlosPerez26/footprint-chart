<script lang="ts">
  import type { ComputedTimePoint } from './footprint';

  interface Props {
    point: ComputedTimePoint;
    selectedPrice?: number | null;
    onSelectPrice?: (price: number) => void;
  }

  let { point, selectedPrice = null, onSelectPrice }: Props = $props();

  function formatNumber(n: number): string {
    return n.toLocaleString('es-ES');
  }
</script>

<section class="point-card" aria-label={`Punto de tiempo ${point.timeLabel}`}>
  <header class="point-header">
    <span class="axis-tag">Tiempo (X)</span>
    <strong class="time-label">{point.timeLabel}</strong>
  </header>

  <div class="table-wrap">
    <table class="footprint-table">
      <thead>
        <tr>
          <th class="col-side">{point.leftLabel}</th>
          <th class="col-price">Precio (Y)</th>
          <th class="col-side">{point.rightLabel}</th>
        </tr>
      </thead>
      <tbody>
        {#each point.rows as row (row.price)}
          <tr
            class={{ selected: selectedPrice === row.price }}
            onclick={() => onSelectPrice?.(row.price)}
          >
            <td class="cell cell-left">
              <div
                class="bar-track bar-track-left"
                title={`Ejecutado: ${row.left.executed} / Disponible: ${row.left.volume} (${row.left.executedPct}%)`}
              >
                <div
                  class="bar-available bar-available-left"
                  style:width={row.left.volume > 0 ? '100%' : '0%'}
                >
                  <div class="bar-executed bar-executed-left" style:width={`${row.left.executedPct}%`}></div>
                </div>
              </div>
              <div class="cell-values">
                <span class="vol">{formatNumber(row.left.volume)}</span>
                <span class="pct">{row.left.executedPct}%</span>
              </div>
            </td>

            <td class="price-cell">{row.price.toFixed(2)}</td>

            <td class="cell cell-right">
              <div
                class="bar-track bar-track-right"
                title={`Ejecutado: ${row.right.executed} / Disponible: ${row.right.volume} (${row.right.executedPct}%)`}
              >
                <div
                  class="bar-available bar-available-right"
                  style:width={row.right.volume > 0 ? '100%' : '0%'}
                >
                  <div class="bar-executed bar-executed-right" style:width={`${row.right.executedPct}%`}></div>
                </div>
              </div>
              <div class="cell-values">
                <span class="vol">{formatNumber(row.right.volume)}</span>
                <span class="pct">{row.right.executedPct}%</span>
              </div>
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
</section>

<style>
  .point-card {
    background: #11161f;
    border: 1px solid #263042;
    border-radius: 10px;
    padding: 16px;
    color: #e6edf3;
    max-width: 560px;
    width: 100%;
  }

  .point-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12px;
    padding-bottom: 10px;
    border-bottom: 1px solid #263042;
  }

  .axis-tag {
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: #8b949e;
  }

  .time-label {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 14px;
    color: #f0f6fc;
  }

  .table-wrap {
    overflow-x: auto;
  }

  .footprint-table {
    width: 100%;
    border-collapse: collapse;
    font-variant-numeric: tabular-nums;
  }

  th {
    font-size: 12px;
    font-weight: 600;
    color: #8b949e;
    padding: 6px 8px;
    border-bottom: 1px solid #263042;
    text-align: center;
  }

  .col-side {
    width: 40%;
  }

  .col-price {
    width: 20%;
  }

  tbody tr {
    cursor: pointer;
    border-bottom: 1px solid #1b2230;
  }

  tbody tr:hover {
    background: rgba(255, 255, 255, 0.03);
  }

  tbody tr.selected {
    background: rgba(56, 139, 253, 0.12);
  }

  .price-cell {
    text-align: center;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 13px;
    font-weight: 600;
    color: #c9d1d9;
    padding: 8px 6px;
    border-left: 1px solid #263042;
    border-right: 1px solid #263042;
  }

  .cell {
    padding: 6px 8px;
    vertical-align: middle;
  }

  .bar-track {
    height: 10px;
    background: #1a212e;
    border-radius: 4px;
    overflow: hidden;
    display: flex;
    margin-bottom: 4px;
  }

  .bar-track-left {
    justify-content: flex-end;
  }

  .bar-track-right {
    justify-content: flex-start;
  }

  .bar-available {
    height: 100%;
    display: flex;
    border-radius: 4px;
    overflow: hidden;
  }

  /* Tono claro: 100% del volumen disponible en esa celda */
  .bar-available-left {
    background: rgba(46, 160, 67, 0.28);
    justify-content: flex-end;
  }

  .bar-available-right {
    background: rgba(248, 81, 73, 0.28);
    justify-content: flex-start;
  }

  /* Tono sólido: porcentaje ejecutado dentro del 100% disponible */
  .bar-executed {
    height: 100%;
  }

  .bar-executed-left {
    background: #2ea043;
  }

  .bar-executed-right {
    background: #f85149;
  }

  .cell-values {
    display: flex;
    justify-content: space-between;
    font-size: 12px;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  }

  .vol {
    color: #f0f6fc;
    font-weight: 600;
  }

  .pct {
    color: #8b949e;
  }
</style>
