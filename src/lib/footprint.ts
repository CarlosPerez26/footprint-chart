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
  leftLabel: string;
  rightLabel: string;
  rows: PriceRowInput[];
}

export interface CellMetrics {
  volume: number;
  executed: number;
  /** Porcentaje ejecutado respecto al volumen disponible de la propia celda (0..100). */
  executedPct: number;
}

export interface ComputedPriceRow {
  price: number;
  left: CellMetrics;
  right: CellMetrics;
}

export interface ComputedTimePoint {
  timeLabel: string;
  leftLabel: string;
  rightLabel: string;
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
    executedPct
  };
}

/** Ordena los niveles de precio de mayor a menor y calcula el % ejecutado por celda. */
export function computeTimePoint(input: TimePointInput): ComputedTimePoint {
  const sortedRows = [...input.rows].sort((a, b) => b.price - a.price);

  return {
    timeLabel: input.timeLabel,
    leftLabel: input.leftLabel,
    rightLabel: input.rightLabel,
    rows: sortedRows.map((row) => ({
      price: row.price,
      left: computeCellMetrics(row.left),
      right: computeCellMetrics(row.right)
    }))
  };
}

export const SAMPLE_TIME_POINT: TimePointInput = {
  timeLabel: '10:30:00 — 10:35:00',
  leftLabel: 'Demanda (Bid)',
  rightLabel: 'Oferta (Ask)',
  rows: [
    {
      price: 102.5,
      left: { volume: 320, executed: 140 },
      right: { volume: 680, executed: 510 }
    },
    {
      price: 102.25,
      left: { volume: 740, executed: 620 },
      right: { volume: 910, executed: 820 }
    },
    {
      price: 102.0,
      left: { volume: 1250, executed: 1020 },
      right: { volume: 540, executed: 270 }
    },
    {
      price: 101.75,
      left: { volume: 890, executed: 712 },
      right: { volume: 410, executed: 164 }
    },
    {
      price: 101.5,
      left: { volume: 460, executed: 230 },
      right: { volume: 210, executed: 63 }
    }
  ]
};
