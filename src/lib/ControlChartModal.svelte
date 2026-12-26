<script lang="ts">
  import { onMount } from 'svelte';
  import { analyzeControlHistory, type ControlChartSpec, type ControlHistoryPoint } from './controlChart';
  import { dragScroll } from './panDrag';

  interface Props {
    spec: ControlChartSpec;
    history: ControlHistoryPoint[];
    onClose: () => void;
  }

  let { spec, history, onClose }: Props = $props();

  const analysis = $derived(analyzeControlHistory(history, spec));

  const SVG_HEIGHT = 270;
  const PAD_TOP = 20;
  const PAD_BOTTOM = 34;
  const PAD_LEFT = 18;
  const BASE_STEP_X = 64;

  let zoom = $state(1);
  const pointStepX = $derived(Math.max(22, Math.round(BASE_STEP_X * zoom)));
  const svgWidth = $derived(
    Math.max(540, PAD_LEFT * 2 + Math.max(0, analysis.points.length - 1) * pointStepX + 24)
  );

  const yDomain = $derived.by(() => {
    const vals = [
      spec.upperLimit,
      spec.lowerLimit,
      spec.centerHigh,
      spec.centerLow,
      ...analysis.points.flatMap((p) => [p.high, p.low])
    ];
    const rawMin = Math.min(...vals);
    const rawMax = Math.max(...vals);
    const baseSpan = Math.max(4, rawMax - rawMin);
    const centerMid = (spec.centerLow + spec.centerHigh) / 2;
    const zoomedHalfSpan = (baseSpan * 1.24) / 2 / zoom;
    return { min: centerMid - zoomedHalfSpan, max: centerMid + zoomedHalfSpan };
  });

  function yFor(price: number): number {
    const span = Math.max(0.01, yDomain.max - yDomain.min);
    const usable = SVG_HEIGHT - PAD_TOP - PAD_BOTTOM;
    return PAD_TOP + ((yDomain.max - price) / span) * usable;
  }

  function xFor(index: number): number {
    return PAD_LEFT + index * pointStepX;
  }

  const curvePath = $derived.by(() => {
    if (analysis.points.length === 0) return '';
    return analysis.points
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${xFor(idx).toFixed(1)} ${yFor(p.close).toFixed(1)}`)
      .join(' ');
  });

  let viewportEl: HTMLDivElement | undefined = $state();

  onMount(() => {
    if (!viewportEl) return;
    const targetIdx = analysis.points.findIndex((p) => p.timeLabel === spec.sourceTimeLabel);
    if (targetIdx >= 0) {
      const targetX = xFor(targetIdx);
      viewportEl.scrollLeft = Math.max(0, targetX - viewportEl.clientWidth / 2);
    }
  });

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      onClose();
    }
  }

  function onWheelZoom(event: WheelEvent) {
    event.preventDefault();
    if (!viewportEl) return;

    const rect = viewportEl.getBoundingClientRect();
    const cursorOffset = event.clientX - rect.left;
    const prevStep = pointStepX;
    const worldX = viewportEl.scrollLeft + cursorOffset;

    const factor = event.deltaY < 0 ? 1.15 : 0.87;
    const nextZoom = Math.min(4, Math.max(0.4, Number((zoom * factor).toFixed(3))));
    if (nextZoom === zoom) return;

    zoom = nextZoom;
    const nextStep = Math.max(22, Math.round(BASE_STEP_X * nextZoom));
    const ratio = nextStep / prevStep;
    requestAnimationFrame(() => {
      if (viewportEl) {
        viewportEl.scrollLeft = Math.max(0, worldX * ratio - cursorOffset);
      }
    });
  }
</script>

<svelte:window onkeydown={onKeyDown} />

<div class="modal-backdrop" role="presentation" onclick={onClose}>
  <div
    class="modal-card"
    role="dialog"
    aria-modal="true"
    aria-label="Gráfica de control de nivel"
    tabindex="-1"
    onclick={(e) => e.stopPropagation()}
  >
    <header class="modal-header">
      <div>
        <h2>Gráfica de control · {spec.sourceTimeLabel}</h2>
        <p class="subtitle">
          Centro: <code>[{spec.centerLow.toFixed(2)}, {spec.centerHigh.toFixed(2)})</code> ·
          Límites: <code>{spec.lowerLimit.toFixed(2)} – {spec.upperLimit.toFixed(2)}</code>
        </p>
      </div>
      <button type="button" class="close-btn" onclick={onClose} aria-label="Cerrar modal">×</button>
    </header>

    <div class="kpis">
      <div class="kpi">
        <span class="kpi-label">Dentro de límites</span>
        <strong>{analysis.withinLimitsCount} / {analysis.points.length}</strong>
      </div>
      <div class="kpi">
        <span class="kpi-label">Tocando centro</span>
        <strong>{analysis.touchedCenterCount}</strong>
      </div>
      <div class="kpi">
        <span class="kpi-label">En rango + centro</span>
        <strong>{analysis.inRangeAndTouchedCount}</strong>
      </div>
    </div>

    <div class="chart-box">
      <div class="y-labels" style:height={`${SVG_HEIGHT}px`}>
        <span class="y-tag limit" style:top={`${yFor(spec.upperLimit)}px`}>
          Sup {spec.upperLimit.toFixed(2)}
        </span>
        <span class="y-tag center" style:top={`${yFor(spec.centerHigh)}px`}>
          C+ {spec.centerHigh.toFixed(2)}
        </span>
        <span class="y-tag center" style:top={`${yFor(spec.centerLow)}px`}>
          C- {spec.centerLow.toFixed(2)}
        </span>
        <span class="y-tag limit" style:top={`${yFor(spec.lowerLimit)}px`}>
          Inf {spec.lowerLimit.toFixed(2)}
        </span>
      </div>

      <div
        class="control-viewport"
        bind:this={viewportEl}
        use:dragScroll
        onwheel={onWheelZoom}
      >
        <svg width={svgWidth} height={SVG_HEIGHT} class="control-svg">
          <!-- Banda exterior (LCL - UCL) -->
          <rect
            x="0"
            y={yFor(spec.upperLimit)}
            width={svgWidth}
            height={Math.max(1, yFor(spec.lowerLimit) - yFor(spec.upperLimit))}
            fill="rgba(210, 153, 34, 0.06)"
          />

          <!-- Banda central [piso, techo) -->
          <rect
            x="0"
            y={yFor(spec.centerHigh)}
            width={svgWidth}
            height={Math.max(1, yFor(spec.centerLow) - yFor(spec.centerHigh))}
            fill="rgba(56, 139, 253, 0.14)"
          />

          <!-- 4 líneas horizontales -->
          <line
            x1="0"
            x2={svgWidth}
            y1={yFor(spec.upperLimit)}
            y2={yFor(spec.upperLimit)}
            stroke="#d29922"
            stroke-width="1.25"
            stroke-dasharray="5 4"
          />
          <line
            x1="0"
            x2={svgWidth}
            y1={yFor(spec.centerHigh)}
            y2={yFor(spec.centerHigh)}
            stroke="#388bfd"
            stroke-width="1.25"
          />
          <line
            x1="0"
            x2={svgWidth}
            y1={yFor(spec.centerLow)}
            y2={yFor(spec.centerLow)}
            stroke="#388bfd"
            stroke-width="1.25"
          />
          <line
            x1="0"
            x2={svgWidth}
            y1={yFor(spec.lowerLimit)}
            y2={yFor(spec.lowerLimit)}
            stroke="#d29922"
            stroke-width="1.25"
            stroke-dasharray="5 4"
          />

          <!-- Curva de cierre histórico -->
          {#if curvePath}
            <path d={curvePath} fill="none" stroke="#e6edf3" stroke-width="2" stroke-linejoin="round" />
          {/if}

          <!-- Rango [low, high] y puntos por vela -->
          {#each analysis.points as p, idx (p.timeLabel)}
            {@const cx = xFor(idx)}
            {@const isSource = p.timeLabel === spec.sourceTimeLabel}
            <line
              x1={cx}
              x2={cx}
              y1={yFor(p.high)}
              y2={yFor(p.low)}
              stroke={p.touchedCenter ? 'rgba(56, 139, 253, 0.55)' : 'rgba(139, 148, 158, 0.3)'}
              stroke-width={isSource ? '2.5' : '1.5'}
            />
            <circle
              cx={cx}
              cy={yFor(p.close)}
              r={isSource ? 4.5 : p.touchedCenter ? 3.5 : 2.5}
              fill={isSource ? '#f0f6fc' : p.touchedCenter ? '#388bfd' : p.inLimits ? '#8b949e' : '#f85149'}
              stroke={isSource ? '#388bfd' : 'none'}
              stroke-width="2"
            />
            <text
              x={cx}
              y={SVG_HEIGHT - 10}
              text-anchor="middle"
              class={{ 'x-label': true, 'x-source': isSource }}
            >
              {p.timeLabel.replace(' UTC', '')}
            </text>
          {/each}
        </svg>
      </div>
    </div>

    <p class="drag-hint">
      Arrastra horizontalmente con el clic presionado para recorrer el historial · Rueda del ratón para acercar o alejar ({Math.round(zoom * 100)}%).
    </p>
  </div>
</div>

<style>
  .modal-backdrop {
    position: fixed;
    inset: 0;
    z-index: 50;
    background: rgba(4, 7, 11, 0.72);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
  }

  .modal-card {
    background: #0d1117;
    border: 1px solid #30363d;
    border-radius: 10px;
    width: min(860px, 100%);
    padding: 16px;
    color: #e6edf3;
    box-shadow: 0 18px 48px rgba(0, 0, 0, 0.55);
  }

  .modal-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 12px;
    margin-bottom: 12px;
  }

  .modal-header h2 {
    margin: 0;
    font-size: 15px;
    color: #f0f6fc;
  }

  .subtitle {
    margin: 4px 0 0;
    font-size: 12px;
    color: #8b949e;
  }

  .close-btn {
    background: transparent;
    border: 1px solid #30363d;
    color: #c9d1d9;
    border-radius: 6px;
    width: 28px;
    height: 28px;
    font-size: 18px;
    line-height: 1;
    cursor: pointer;
  }

  .close-btn:hover {
    color: #f0f6fc;
    border-color: #8b949e;
  }

  .kpis {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
    margin-bottom: 12px;
  }

  .kpi {
    background: #161b22;
    border: 1px solid #21262d;
    border-radius: 6px;
    padding: 6px 10px;
    display: flex;
    align-items: baseline;
    gap: 8px;
    font-size: 12px;
  }

  .kpi-label {
    color: #8b949e;
  }

  .kpi strong {
    color: #f0f6fc;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  }

  .chart-box {
    display: flex;
    border: 1px solid #21262d;
    border-radius: 8px;
    background: #080b10;
    overflow: hidden;
  }

  .y-labels {
    position: relative;
    width: 96px;
    flex-shrink: 0;
    border-right: 1px solid #21262d;
    background: #0b0f15;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 10px;
  }

  .y-tag {
    position: absolute;
    right: 6px;
    transform: translateY(-50%);
    white-space: nowrap;
  }

  .y-tag.limit {
    color: #d29922;
  }

  .y-tag.center {
    color: #58a6ff;
  }

  .control-viewport {
    flex: 1;
    overflow-x: auto;
    user-select: none;
  }

  .control-viewport:global(.drag-scrollable) {
    cursor: grab;
  }

  .control-viewport:global(.is-grabbing) {
    cursor: grabbing;
  }

  .control-svg {
    display: block;
  }

  .x-label {
    fill: #8b949e;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 10px;
  }

  .x-label.x-source {
    fill: #f0f6fc;
    font-weight: 700;
  }

  .drag-hint {
    margin: 8px 0 0;
    font-size: 11px;
    color: #6e7681;
  }
</style>
