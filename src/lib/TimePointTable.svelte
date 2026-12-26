<script lang="ts">
  import { groupVisibleRows, type ComputedTimePoint } from './footprint';

  interface Props {
    point: ComputedTimePoint;
    mode?: 'book' | 'executed';
    compact?: boolean;
    showTime?: boolean;
  }

  let {
    point,
    mode = 'executed',
    compact = false,
    showTime = true
  }: Props = $props();

  let hiddenPrices = $state<number[]>([]);

  const visibleItems = $derived(groupVisibleRows(point.rows, new Set(hiddenPrices)));

  function hidePrice(price: number): void {
    if (!hiddenPrices.includes(price)) {
      hiddenPrices = [...hiddenPrices, price];
    }
  }

  function revealTopFromGap(prices: number[]): void {
    const target = prices[0];
    if (target !== undefined) {
      hiddenPrices = hiddenPrices.filter((p) => p !== target);
    }
  }

  function formatNumber(n: number): string {
    return n.toLocaleString('es-ES');
  }

  const leftTotal = $derived(
    mode === 'executed' ? point.totals.leftExecuted : point.totals.leftVolume
  );
  const rightTotal = $derived(
    mode === 'executed' ? point.totals.rightExecuted : point.totals.rightVolume
  );
</script>

<section
  class={{
    'footprint-point': true,
    compact,
    'executed-mode': mode === 'executed',
    bullish: point.isBullish,
    bearish: !point.isBullish
  }}
  aria-label={`Vela ${point.timeLabel}`}
>
  <table class="fp-table">
    <tbody>
      {#each visibleItems as item (item.type === 'row' ? item.row.price : item.key)}
        {#if item.type === 'gap'}
          <tr class="gap-row">
            <td colspan="4" class="gap-cell">
              <button
                type="button"
                class="gap-btn"
                onclick={() => revealTopFromGap(item.hiddenPrices)}
                aria-label={`Mostrar escalón oculto (${item.hiddenPrices.length} ocultos)`}
              >
                <span class="gap-line"></span>
              </button>
            </td>
          </tr>
        {:else}
          {@const row = item.row}
          <tr
            class={{
              'zone-body': row.zone === 'body',
              'zone-wick': row.zone !== 'body',
              'body-top': row.isBodyTop,
              'body-bottom': row.isBodyBottom
            }}
          >
            <td class="cell">
              <div class={{ bar: true, 'bar-left': true }}>
                <div
                  class="bar-fill"
                  style:width={`${mode === 'executed' ? row.left.executedMaxPct : row.left.executedPct}%`}
                ></div>
                <div class={{ 'bar-text': true, 'executed-only': mode === 'executed' }}>
                  {#if mode === 'executed'}
                    <span class="vol">{formatNumber(row.left.executed)}</span>
                  {:else}
                    <span class="pct">{row.left.executedPct}%</span>
                    <span class="vol">{formatNumber(row.left.volume)}</span>
                  {/if}
                </div>
              </div>
            </td>

            <td class="price-col">
              <span class="wick-line"></span>
              <span class="price-val">{row.price.toFixed(2)}</span>
            </td>

            <td class="cell">
              <div class={{ bar: true, 'bar-right': true }}>
                <div
                  class="bar-fill"
                  style:width={`${mode === 'executed' ? row.right.executedMaxPct : row.right.executedPct}%`}
                ></div>
                <div class={{ 'bar-text': true, 'executed-only': mode === 'executed' }}>
                  {#if mode === 'executed'}
                    <span class="vol">{formatNumber(row.right.executed)}</span>
                  {:else}
                    <span class="vol">{formatNumber(row.right.volume)}</span>
                    <span class="pct">{row.right.executedPct}%</span>
                  {/if}
                </div>
              </div>
            </td>

            <td class="eye-col">
              <button
                type="button"
                class="eye-btn"
                onclick={() => hidePrice(row.price)}
                aria-label={`Ocultar escalón ${row.price.toFixed(2)}`}
              >
                <svg viewBox="0 0 16 16" width="12" height="12" fill="none" aria-hidden="true">
                  <path
                    d="M1.5 8s2.3-4 6.5-4 6.5 4 6.5 4-2.3 4-6.5 4-6.5-4-6.5-4Z"
                    stroke="currentColor"
                    stroke-width="1.3"
                  />
                  <circle cx="8" cy="8" r="1.8" stroke="currentColor" stroke-width="1.3" />
                </svg>
              </button>
            </td>
          </tr>
        {/if}
      {/each}
    </tbody>
  </table>

  <footer class="time-axis">
    {#if showTime}
      <span>{point.timeLabel}</span>
    {/if}
    <span
      class="totals-tag"
      title={mode === 'executed'
        ? 'Acumulado ejecutado (izq / der)'
        : 'Acumulado disponible (izq / der)'}
    >
      {formatNumber(leftTotal)} / {formatNumber(rightTotal)}
    </span>
    {#if point.step}
      <span class="step-tag">Δ {point.step.toFixed(2)}</span>
    {/if}
  </footer>
</section>

<style>
  .footprint-point {
    --candle: #f85149;
    --candle-bg: rgba(248, 81, 73, 0.22);
    --candle-wick: rgba(248, 81, 73, 0.55);
    --bar-avail: #1b222c;
    --bar-exec: #3b4656;

    background: #0d1117;
    border: 1px solid #21262d;
    border-radius: 8px;
    padding: 10px;
    width: 400px;
    flex-shrink: 0;
    color: #e6edf3;
    user-select: none;
  }

  .footprint-point.compact {
    width: 360px;
    padding: 8px;
  }

  .footprint-point.executed-mode {
    width: 260px;
  }

  .footprint-point.compact.executed-mode {
    width: 240px;
  }

  .footprint-point.executed-mode .cell {
    width: 34%;
  }

  .footprint-point.executed-mode .price-col {
    width: 26%;
  }

  .footprint-point.bullish {
    --candle: #2ea043;
    --candle-bg: rgba(46, 160, 67, 0.22);
    --candle-wick: rgba(46, 160, 67, 0.55);
  }

  .fp-table {
    width: 100%;
    border-collapse: collapse;
    table-layout: fixed;
    font-variant-numeric: tabular-nums;
  }

  .cell {
    padding: 2px 0;
    width: 38%;
  }

  .eye-col {
    width: 20px;
    padding: 0 0 0 4px;
    text-align: center;
    vertical-align: middle;
  }

  .eye-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 18px;
    height: 18px;
    padding: 0;
    border: none;
    border-radius: 3px;
    background: transparent;
    color: #6e7681;
    cursor: pointer;
  }

  .eye-btn:hover {
    color: #e6edf3;
    background: rgba(110, 118, 129, 0.18);
  }

  .gap-cell {
    padding: 1px 0;
  }

  .gap-btn {
    display: flex;
    align-items: center;
    width: 100%;
    height: 10px;
    padding: 0;
    border: none;
    background: transparent;
    cursor: pointer;
  }

  .gap-line {
    display: block;
    width: 100%;
    height: 4px;
    border-radius: 2px;
    background: #484f58;
  }

  .gap-btn:hover .gap-line {
    background: #8b949e;
  }

  .bar {
    position: relative;
    height: 22px;
    background: var(--bar-avail);
    border-radius: 3px;
    overflow: hidden;
    display: flex;
    align-items: center;
  }

  .bar-left {
    justify-content: flex-end;
  }

  .bar-right {
    justify-content: flex-start;
  }

  .bar-fill {
    position: absolute;
    top: 0;
    bottom: 0;
    background: var(--bar-exec);
    transition: width 80ms linear;
  }

  .bar-left .bar-fill {
    right: 0;
  }

  .bar-right .bar-fill {
    left: 0;
  }

  .bar-text {
    position: relative;
    z-index: 1;
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 6px;
    padding: 0 6px;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 11px;
    line-height: 1;
    white-space: nowrap;
  }

  .bar-left .bar-text.executed-only {
    justify-content: flex-end;
  }

  .bar-right .bar-text.executed-only {
    justify-content: flex-start;
  }

  .vol {
    color: #f0f6fc;
    font-weight: 600;
  }

  .pct {
    color: #b1bac4;
    font-size: 10px;
  }

  .price-col {
    position: relative;
    width: 20%;
    text-align: center;
    padding: 2px 4px;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 11px;
    font-weight: 600;
    color: #8b949e;
  }

  .wick-line {
    position: absolute;
    left: 50%;
    top: 0;
    bottom: 0;
    width: 2px;
    transform: translateX(-50%);
    background: var(--candle-wick);
    z-index: 0;
  }

  .price-val {
    position: relative;
    z-index: 1;
    padding: 1px 4px;
    border-radius: 2px;
    white-space: nowrap;
  }

  tr.zone-wick .price-val {
    background: #0d1117;
  }

  tr.zone-body .price-col {
    background: var(--candle-bg);
    color: #f0f6fc;
    border-left: 2px solid var(--candle);
    border-right: 2px solid var(--candle);
  }

  tr.zone-body .wick-line {
    display: none;
  }

  tr.body-top .price-col {
    border-top: 2px solid var(--candle);
  }

  tr.body-bottom .price-col {
    border-bottom: 2px solid var(--candle);
  }

  .time-axis {
    margin-top: 8px;
    padding-top: 6px;
    border-top: 1px solid #21262d;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 11px;
    color: #8b949e;
  }

  .step-tag {
    color: #6e7681;
    font-size: 10px;
  }

  .totals-tag {
    color: #c9d1d9;
    font-size: 10px;
    font-weight: 600;
  }
</style>
