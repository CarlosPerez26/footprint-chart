export interface CellInput {
  /** Volumen disponible en el libro de órdenes para este nivel. */
  volume: number;
  /** Volumen realmente ejecutado dentro del disponible. */
  executed: number;
}

export interface PriceRowInput {
  price: number;
  left: CellInput;
  right: CellInput;
}

export interface TimePointInput {
  timeLabel: string;
  open: number;
  high: number;
  low: number;
  close: number;
  rows: PriceRowInput[];
}

export interface CellMetrics {
  volume: number;
  executed: number;
  /** Porcentaje ejecutado respecto al volumen disponible de la propia celda (0..100). */
  executedPct: number;
  /** Puesto en la vela ordenado por volumen realmente ejecutado (1 = mayor ejecutado). */
  rank: number | null;
}

export type CandleZone = 'upper_wick' | 'body' | 'lower_wick';

export interface ComputedPriceRow {
  price: number;
  zone: CandleZone;
  isBodyTop: boolean;
  isBodyBottom: boolean;
  left: CellMetrics;
  right: CellMetrics;
}

export interface ComputedTimePoint {
  timeLabel: string;
  open: number;
  high: number;
  low: number;
  close: number;
  isBullish: boolean;
  rows: ComputedPriceRow[];
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function computeCellMetrics(cell: CellInput): CellMetrics {
  const safeVolume = Math.max(0, Number.isFinite(cell.volume) ? cell.volume : 0);
  const safeExecuted = clamp(Number.isFinite(cell.executed) ? cell.executed : 0, 0, safeVolume);
  const executedPct = safeVolume > 0 ? Math.round((safeExecuted / safeVolume) * 1000) / 10 : 0;

  return {
    volume: safeVolume,
    executed: safeExecuted,
    executedPct,
    rank: null
  };
}

/** Ordena los niveles de precio de mayor a menor, clasifica cuerpo/mechas y asigna ranking por ejecutado. */
export function computeTimePoint(input: TimePointInput): ComputedTimePoint {
  const sortedRows = [...input.rows].sort((a, b) => b.price - a.price);
  const bodyHigh = Math.max(input.open, input.close);
  const bodyLow = Math.min(input.open, input.close);
  const isBullish = input.close >= input.open;

  const zones: CandleZone[] = sortedRows.map((row) => {
    if (row.price > bodyHigh) return 'upper_wick';
    if (row.price < bodyLow) return 'lower_wick';
    return 'body';
  });

  const computedRows: ComputedPriceRow[] = sortedRows.map((row, idx) => {
    const zone = zones[idx];
    const prevZone = idx > 0 ? zones[idx - 1] : null;
    const nextZone = idx < zones.length - 1 ? zones[idx + 1] : null;

    return {
      price: row.price,
      zone,
      isBodyTop: zone === 'body' && prevZone !== 'body',
      isBodyBottom: zone === 'body' && nextZone !== 'body',
      left: computeCellMetrics(row.left),
      right: computeCellMetrics(row.right)
    };
  });

  const rankedCells: CellMetrics[] = [];
  for (const row of computedRows) {
    if (row.left.executed > 0) rankedCells.push(row.left);
    if (row.right.executed > 0) rankedCells.push(row.right);
  }
  rankedCells.sort((a, b) => b.executed - a.executed);

  let currentRank = 0;
  let prevExecuted = -1;
  for (let i = 0; i < rankedCells.length; i++) {
    if (rankedCells[i].executed !== prevExecuted) {
      currentRank = i + 1;
      prevExecuted = rankedCells[i].executed;
    }
    rankedCells[i].rank = currentRank;
  }

  return {
    timeLabel: input.timeLabel,
    open: input.open,
    high: input.high,
    low: input.low,
    close: input.close,
    isBullish,
    rows: computedRows
  };
}

export const SAMPLE_TIME_POINT: TimePointInput = {
  timeLabel: '10:30',
  open: 102.25,
  high: 102.75,
  low: 101.25,
  close: 101.75,
  rows: [
    { price: 102.75, left: { volume: 180, executed: 65 }, right: { volume: 290, executed: 210 } },
    { price: 102.5, left: { volume: 320, executed: 140 }, right: { volume: 680, executed: 510 } },
    { price: 102.25, left: { volume: 740, executed: 620 }, right: { volume: 910, executed: 820 } },
    { price: 102.0, left: { volume: 1250, executed: 1020 }, right: { volume: 540, executed: 270 } },
    { price: 101.75, left: { volume: 890, executed: 712 }, right: { volume: 410, executed: 164 } },
    { price: 101.5, left: { volume: 460, executed: 230 }, right: { volume: 210, executed: 63 } },
    { price: 101.25, left: { volume: 220, executed: 88 }, right: { volume: 150, executed: 45 } }
  ]
};
