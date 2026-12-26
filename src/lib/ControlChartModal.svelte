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
  const pointStepX = $derived(Math.max(12, Math.round(BASE_STEP_X * zoom)));
  const candleWidth = $derived(Math.max(5, Math.min(18, Math.round(pointStepX * 0.45))));
  const svgWidth = $derived(
    Math.max(540, PAD_LEFT * 2 + Math.max(0, analysis.points.length - 1) * pointStepX + 24)
  );

  const yDomain = $derived.by(() => {
    const vals = [
      spec.candleHigh,
      spec.upperLimit,
      spec.lowerLimit,
      spec.candleLow,
      spec.centerHigh,
      spec.centerLow
    ];
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const pad = Math.max(0.5, (max - min) * 0.06);
    return { min: min - pad, max: max + pad };
  });

  function yFor(price: number): number {
    const span = Math.max(0.01, yDomain.max - yDomain.min);
    const usable = SVG_HEIGHT - PAD_TOP - PAD_BOTTOM;
    return PAD_TOP + ((yDomain.max - price) / span) * usable;
  }

  function xFor(index: number): number {
    return PAD_LEFT + index * pointStepX;
  }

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

    const factor = event.deltaY < 0 ? 1.2 : 0.83;
    const nextZoom = Math.min(6, Math.max(0.25, Number((zoom * factor).toFixed(3))));
    if (nextZoom === zoom) return;

    zoom = nextZoom;
    const nextStep = Math.max(12, Math.round(BASE_STEP_X * nextZoom));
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
    aria-label="Gráfica de control"
    tabindex="-1"
    onclick={(e) => e.stopPropagation()}
  >
    <div class="modal-top-bar">
      <span class="touch-pill">
        Toques al rango central: <strong>{analysis.touchedCenterCount}</strong> / {analysis.points.length}
      </span>
      <button type="button" class="close-btn" onclick={onClose} aria-label="Cerrar modal">×</button>
    </div>

    <div class="chart-box">
      <div class="y-labels" style:height={`${SVG_HEIGHT}px`}>
        <span class="y-tag extreme" style:top={`${yFor(spec.candleHigh)}px`}>
          Máx {spec.candleHigh.toFixed(2)}
        </span>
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
        <span class="y-tag extreme" style:top={`${yFor(spec.candleLow)}px`}>
          Mín {spec.candleLow.toFixed(2)}
        </span>
      </div>

      <div
        class="control-viewport"
        bind:this={viewportEl}
        use:dragScroll
        onwheel={onWheelZoom}
      >
        <svg width={svgWidth} height={SVG_HEIGHT} class="control-svg">
          <defs>
            <clipPath id="control-plot-clip">
              <rect x="0" y="0" width={svgWidth} height={SVG_HEIGHT - PAD_BOTTOM + 6} />
            </clipPath>
          </defs>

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

          <!-- 6 líneas horizontales: High/Low (rojas), Cuerpo (ámbar) y Centro (azules) -->
          <line
            x1="0"
            x2={svgWidth}
            y1={yFor(spec.candleHigh)}
            y2={yFor(spec.candleHigh)}
            stroke="#f85149"
            stroke-width="1.25"
            stroke-dasharray="3 3"
          />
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
          <line
            x1="0"
            x2={svgWidth}
            y1={yFor(spec.candleLow)}
            y2={yFor(spec.candleLow)}
            stroke="#f85149"
            stroke-width="1.25"
            stroke-dasharray="3 3"
          />

          <g clip-path="url(#control-plot-clip)">
            <!-- Velas OHLC convencionales -->
            {#each analysis.points as p, idx (p.timeLabel)}
              {@const cx = xFor(idx)}
              {@const isSource = p.timeLabel === spec.sourceTimeLabel}
              {@const isBull = p.close >= p.open}
              {@const color = isBull ? '#2ea043' : '#f85149'}
              {@const bodyTop = yFor(Math.max(p.open, p.close))}
              {@const bodyBottom = yFor(Math.min(p.open, p.close))}
              {@const bodyHeight = Math.max(2, bodyBottom - bodyTop)}
              <g opacity={isSource || p.touchedCenter ? 1 : 0.32}>
                <line
                  x1={cx}
                  x2={cx}
                  y1={yFor(p.high)}
                  y2={yFor(p.low)}
                  stroke={color}
                  stroke-width={isSource ? '2' : '1.3'}
                />
                <rect
                  x={cx - candleWidth / 2}
                  y={bodyTop}
                  width={candleWidth}
                  height={bodyHeight}
                  rx="1"
                  fill={color}
                  stroke={isSource ? '#f0f6fc' : p.touchedCenter ? '#58a6ff' : 'none'}
                  stroke-width={isSource ? '1.3' : p.touchedCenter ? '0.9' : '0'}
                />
              </g>
            {/each}
          </g>

          {#each analysis.points as p, idx (p.timeLabel)}
            {@const cx = xFor(idx)}
            {@const isSource = p.timeLabel === spec.sourceTimeLabel}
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
    position: relative;
    background: #0d1117;
    border: 1px solid #30363d;
    border-radius: 10px;
    width: min(860px, 100%);
    padding: 12px;
    color: #e6edf3;
    box-shadow: 0 18px 48px rgba(0, 0, 0, 0.55);
  }

  .modal-top-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
  }

  .touch-pill {
    font-size: 11px;
    color: #8b949e;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  }

  .touch-pill strong {
    color: #58a6ff;
  }

  .close-btn {
    background: rgba(13, 17, 23, 0.85);
    border: 1px solid #30363d;
    color: #c9d1d9;
    border-radius: 6px;
    width: 24px;
    height: 24px;
    font-size: 16px;
    line-height: 1;
    cursor: pointer;
  }

  .close-btn:hover {
    color: #f0f6fc;
    border-color: #8b949e;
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

  .y-tag.extreme {
    color: #f85149;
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
</style>
