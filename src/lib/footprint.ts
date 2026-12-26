export interface CellInput {
  volume: number;
  executed: number;
  available: number;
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
  available: number;
  /** Percentage of executed vs available (0..100). */
  executedPct: number;
  /** Outer bar width (0..100) normalized against max available in the time point. */
  availableBarPct: number;
  /** Inner executed bar width (0..100) inside the available bar. */
  executedInnerPct: number;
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
  maxAvailable: number;
  rows: ComputedPriceRow[];
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function computeCellMetrics(cell: CellInput, maxAvailable: number): CellMetrics {
  const safeVolume = Math.max(0, Number.isFinite(cell.volume) ? cell.volume : 0);
  const safeAvailable = Math.max(0, Number.isFinite(cell.available) ? cell.available : 0);
  const safeExecuted = clamp(Number.isFinite(cell.executed) ? cell.executed : 0, 0, safeAvailable);

  const executedPct = safeAvailable > 0 ? Math.round((safeExecuted / safeAvailable) * 1000) / 10 : 0;
  const availableBarPct = maxAvailable > 0 ? clamp((safeAvailable / maxAvailable) * 100, 0, 100) : 0;
  const executedInnerPct = safeAvailable > 0 ? clamp((safeExecuted / safeAvailable) * 100, 0, 100) : 0;

  return {
    volume: safeVolume,
    executed: safeExecuted,
    available: safeAvailable,
    executedPct,
    availableBarPct,
    executedInnerPct
  };
}

/** Computes sorted price rows (descending) and normalized two-tone bar metrics for one time point. */
export function computeTimePoint(input: TimePointInput): ComputedTimePoint {
  const sortedRows = [...input.rows].sort((a, b) => b.price - a.price);
  let maxAvailable = 0;

  for (const row of sortedRows) {
    if (Number.isFinite(row.left.available)) {
      maxAvailable = Math.max(maxAvailable, row.left.available);
    }
    if (Number.isFinite(row.right.available)) {
      maxAvailable = Math.max(maxAvailable, row.right.available);
    }
  }

  return {
    timeLabel: input.timeLabel,
    leftLabel: input.leftLabel,
    rightLabel: input.rightLabel,
    maxAvailable,
    rows: sortedRows.map((row) => ({
      price: row.price,
      left: computeCellMetrics(row.left, maxAvailable),
      right: computeCellMetrics(row.right, maxAvailable)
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
      left: { volume: 320, executed: 140, available: 400 },
      right: { volume: 680, executed: 510, available: 850 }
    },
    {
      price: 102.25,
      left: { volume: 740, executed: 620, available: 900 },
      right: { volume: 910, executed: 820, available: 1000 }
    },
    {
      price: 102.0,
      left: { volume: 1250, executed: 1020, available: 1200 },
      right: { volume: 540, executed: 270, available: 750 }
    },
    {
      price: 101.75,
      left: { volume: 890, executed: 712, available: 890 },
      right: { volume: 410, executed: 164, available: 620 }
    },
    {
      price: 101.5,
      left: { volume: 460, executed: 230, available: 700 },
      right: { volume: 210, executed: 63, available: 420 }
    }
  ]
};
