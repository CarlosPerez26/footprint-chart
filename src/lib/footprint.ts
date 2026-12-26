export interface CellInput {
  /** Volumen disponible en el libro de órdenes para este nivel. */
  volume: number;
  /** Volumen realmente ejecutado dentro del disponible. */
  executed: number;
}

export interface PriceRowInput {
  price: number;
  rangeLabel?: string;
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

export interface AnchoredCandleInput {
  timeLabel: string;
  open: number;
  high: number;
  low: number;
  close: number;
  targetStep: number;
  ticks: PriceRowInput[];
}

export interface CellMetrics {
  volume: number;
  executed: number;
  /** Porcentaje ejecutado respecto al volumen disponible de la propia celda (0..100). */
  executedPct: number;
  /** Participación porcentual de lo ejecutado en esta celda respecto al total ejecutado de su columna (0..100). */
  executedSharePct: number;
  /** Proporción porcentual de lo ejecutado respecto al máximo ejecutado de la vela (ambas columnas, 0..100). */
  executedMaxPct: number;
  /** Puesto independiente en su columna ordenado por volumen realmente ejecutado. */
  rank: number | null;
}

export type CandleZone = 'upper_wick' | 'body' | 'lower_wick';

export interface ComputedPriceRow {
  price: number;
  rangeLabel: string;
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
  step?: number;
  isBullish: boolean;
  totals: {
    leftVolume: number;
    rightVolume: number;
    leftExecuted: number;
    rightExecuted: number;
  };
  rows: ComputedPriceRow[];
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function roundTo(value: number, decimals = 4): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

export function computeCellMetrics(cell: CellInput): CellMetrics {
  const safeVolume = Math.max(0, Number.isFinite(cell.volume) ? cell.volume : 0);
  const safeExecuted = clamp(Number.isFinite(cell.executed) ? cell.executed : 0, 0, safeVolume);
  const executedPct = safeVolume > 0 ? Math.round((safeExecuted / safeVolume) * 1000) / 10 : 0;

  return {
    volume: roundTo(safeVolume, 3),
    executed: roundTo(safeExecuted, 3),
    executedPct,
    executedSharePct: 0,
    executedMaxPct: 0,
    rank: null
  };
}

function assignColumnStats(leftCells: CellMetrics[], rightCells: CellMetrics[]): void {
  const allCells = [...leftCells, ...rightCells];
  const candleMaxExecuted = allCells.reduce((acc, c) => Math.max(acc, c.executed), 0);

  for (const column of [leftCells, rightCells]) {
    const totalExecuted = column.reduce((acc, c) => acc + c.executed, 0);
    for (const cell of column) {
      cell.executedSharePct =
        totalExecuted > 0 ? Math.round((cell.executed / totalExecuted) * 1000) / 10 : 0;
      cell.executedMaxPct =
        candleMaxExecuted > 0 ? Math.round((cell.executed / candleMaxExecuted) * 1000) / 10 : 0;
    }
  }
}

function computeColumnTotals(rows: ComputedPriceRow[]) {
  let leftVolume = 0;
  let rightVolume = 0;
  let leftExecuted = 0;
  let rightExecuted = 0;
  for (const r of rows) {
    leftVolume += r.left.volume;
    rightVolume += r.right.volume;
    leftExecuted += r.left.executed;
    rightExecuted += r.right.executed;
  }
  return {
    leftVolume: roundTo(leftVolume, 2),
    rightVolume: roundTo(rightVolume, 2),
    leftExecuted: roundTo(leftExecuted, 2),
    rightExecuted: roundTo(rightExecuted, 2)
  };
}

function assignColumnRanks(cells: CellMetrics[]): void {
  const active = cells.filter((c) => c.executed > 0).sort((a, b) => b.executed - a.executed);
  let currentRank = 0;
  let prevExecuted = -1;

  for (let i = 0; i < active.length; i++) {
    if (active[i].executed !== prevExecuted) {
      currentRank = i + 1;
      prevExecuted = active[i].executed;
    }
    active[i].rank = currentRank;
  }
}

/** Agrupa ticks crudos en escalones uniformes anclados exactamente a open y close. */
export function buildOhlcAnchoredPoint(input: AnchoredCandleInput): ComputedTimePoint {
  const bodyHigh = Math.max(input.open, input.close);
  const bodyLow = Math.min(input.open, input.close);
  const bodyDiff = bodyHigh - bodyLow;
  const safeTarget = Math.max(0.01, input.targetStep);

  const isNearDoji = bodyDiff > 1e-9 && bodyDiff < safeTarget * 0.6;
  const nBody = bodyDiff > 1e-9 ? (isNearDoji ? 1 : Math.max(1, Math.round(bodyDiff / safeTarget))) : 0;
  const step = nBody > 0 ? (isNearDoji ? safeTarget : bodyDiff / nBody) : safeTarget;
  const upperWickSteps =
    input.high > bodyHigh + 1e-9 ? Math.ceil((input.high - bodyHigh - 1e-9) / step) : 0;
  const lowerWickSteps = input.low < bodyLow - 1e-9 ? Math.ceil((bodyLow - input.low - 1e-9) / step) : 0;
  const isRangeLessDoji = nBody === 0 && upperWickSteps === 0 && lowerWickSteps === 0;

  interface BucketAcc {
    k: number;
    lowEdge: number;
    highEdge: number;
    zone: CandleZone;
    leftVol: number;
    leftExec: number;
    rightVol: number;
    rightExec: number;
  }

  const map = new Map<number, BucketAcc>();
  if (isRangeLessDoji) {
    map.set(0, {
      k: 0,
      lowEdge: bodyLow,
      highEdge: bodyLow + step,
      zone: 'body',
      leftVol: 0,
      leftExec: 0,
      rightVol: 0,
      rightExec: 0
    });
  } else if (isNearDoji) {
    for (let k = upperWickSteps; k >= 1; k--) {
      const lowEdge = bodyHigh + (k - 1) * step;
      map.set(k, {
        k,
        lowEdge,
        highEdge: lowEdge + step,
        zone: 'upper_wick',
        leftVol: 0,
        leftExec: 0,
        rightVol: 0,
        rightExec: 0
      });
    }
    map.set(0, {
      k: 0,
      lowEdge: bodyLow,
      highEdge: bodyHigh,
      zone: 'body',
      leftVol: 0,
      leftExec: 0,
      rightVol: 0,
      rightExec: 0
    });
    for (let k = -1; k >= -lowerWickSteps; k--) {
      const lowEdge = bodyLow + k * step;
      map.set(k, {
        k,
        lowEdge,
        highEdge: lowEdge + step,
        zone: 'lower_wick',
        leftVol: 0,
        leftExec: 0,
        rightVol: 0,
        rightExec: 0
      });
    }
  } else {
    for (let k = nBody + upperWickSteps - 1; k >= -lowerWickSteps; k--) {
      const lowEdge = bodyLow + k * step;
      const highEdge = lowEdge + step;
      const zone: CandleZone = k >= nBody ? 'upper_wick' : k >= 0 ? 'body' : 'lower_wick';
      map.set(k, {
        k,
        lowEdge,
        highEdge,
        zone,
        leftVol: 0,
        leftExec: 0,
        rightVol: 0,
        rightExec: 0
      });
    }
  }

  for (const tick of input.ticks) {
    let k: number;
    if (isRangeLessDoji) {
      if (tick.price >= bodyLow - 1e-9 && tick.price < bodyLow + step - 1e-9) {
        k = 0;
      } else if (isNearDoji) {
    for (let k = upperWickSteps; k >= 1; k--) {
      const lowEdge = bodyHigh + (k - 1) * step;
      map.set(k, {
        k,
        lowEdge,
        highEdge: lowEdge + step,
        zone: 'upper_wick',
        leftVol: 0,
        leftExec: 0,
        rightVol: 0,
        rightExec: 0
      });
    }
    map.set(0, {
      k: 0,
      lowEdge: bodyLow,
      highEdge: bodyHigh,
      zone: 'body',
      leftVol: 0,
      leftExec: 0,
      rightVol: 0,
      rightExec: 0
    });
    for (let k = -1; k >= -lowerWickSteps; k--) {
      const lowEdge = bodyLow + k * step;
      map.set(k, {
        k,
        lowEdge,
        highEdge: lowEdge + step,
        zone: 'lower_wick',
        leftVol: 0,
        leftExec: 0,
        rightVol: 0,
        rightExec: 0
      });
    }
  } else {
        continue;
      }
    } else if (isNearDoji) {
      if (tick.price >= bodyHigh - 1e-9 && upperWickSteps > 0) {
        const offset = Math.floor((tick.price - bodyHigh + 1e-9) / step);
        k = 1 + clamp(offset, 0, upperWickSteps - 1);
      } else if (tick.price > bodyHigh + 1e-9) {
        continue;
      } else if (tick.price < bodyLow - 1e-9) {
        if (lowerWickSteps === 0) continue;
        const offset = Math.floor((bodyLow - tick.price - 1e-9) / step);
        k = -1 - clamp(offset, 0, lowerWickSteps - 1);
      } else {
        k = 0;
      }
    } else if (tick.price >= bodyHigh - 1e-9 && upperWickSteps > 0) {
      const offset = Math.floor((tick.price - bodyHigh + 1e-9) / step);
      k = nBody + clamp(offset, 0, upperWickSteps - 1);
    } else if (tick.price > bodyHigh + 1e-9) {
      continue;
    } else if (tick.price < bodyLow - 1e-9) {
      if (lowerWickSteps === 0) continue;
      const offset = Math.floor((bodyLow - tick.price - 1e-9) / step);
      k = -1 - clamp(offset, 0, lowerWickSteps - 1);
    } else if (nBody > 0) {
      const offset = Math.floor((tick.price - bodyLow + 1e-9) / step);
      k = clamp(offset, 0, nBody - 1);
    } else if (isNearDoji) {
    for (let k = upperWickSteps; k >= 1; k--) {
      const lowEdge = bodyHigh + (k - 1) * step;
      map.set(k, {
        k,
        lowEdge,
        highEdge: lowEdge + step,
        zone: 'upper_wick',
        leftVol: 0,
        leftExec: 0,
        rightVol: 0,
        rightExec: 0
      });
    }
    map.set(0, {
      k: 0,
      lowEdge: bodyLow,
      highEdge: bodyHigh,
      zone: 'body',
      leftVol: 0,
      leftExec: 0,
      rightVol: 0,
      rightExec: 0
    });
    for (let k = -1; k >= -lowerWickSteps; k--) {
      const lowEdge = bodyLow + k * step;
      map.set(k, {
        k,
        lowEdge,
        highEdge: lowEdge + step,
        zone: 'lower_wick',
        leftVol: 0,
        leftExec: 0,
        rightVol: 0,
        rightExec: 0
      });
    }
  } else {
      continue;
    }

    const bucket = map.get(k);
    if (!bucket) continue;
    bucket.leftVol += Math.max(0, tick.left.volume);
    bucket.leftExec += clamp(tick.left.executed, 0, Math.max(0, tick.left.volume));
    bucket.rightVol += Math.max(0, tick.right.volume);
    bucket.rightExec += clamp(tick.right.executed, 0, Math.max(0, tick.right.volume));
  }

  const computedRows: ComputedPriceRow[] = Array.from(map.values()).map((b) => ({
    price: roundTo(b.lowEdge, 2),
    rangeLabel: `${b.lowEdge.toFixed(2)} – ${b.highEdge.toFixed(2)}`,
    zone: b.zone,
    isBodyTop: b.zone === 'body' && (isRangeLessDoji ? b.k === 0 : b.k === nBody - 1),
    isBodyBottom: b.zone === 'body' && b.k === 0,
    left: computeCellMetrics({ volume: b.leftVol, executed: b.leftExec }),
    right: computeCellMetrics({ volume: b.rightVol, executed: b.rightExec })
  }));

  const leftCells = computedRows.map((r) => r.left);
  const rightCells = computedRows.map((r) => r.right);
  assignColumnStats(leftCells, rightCells);
  assignColumnRanks(leftCells);
  assignColumnRanks(rightCells);

  return {
    timeLabel: input.timeLabel,
    open: input.open,
    high: input.high,
    low: input.low,
    close: input.close,
    step: roundTo(step, 2),
    isBullish: input.close >= input.open,
    totals: computeColumnTotals(computedRows),
    rows: computedRows
  };
}

/** Ordena los niveles de precio de mayor a menor, clasifica cuerpo/mechas y asigna ranking independiente por columna. */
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
      rangeLabel: row.rangeLabel ?? row.price.toFixed(2),
      zone,
      isBodyTop: zone === 'body' && prevZone !== 'body',
      isBodyBottom: zone === 'body' && nextZone !== 'body',
      left: computeCellMetrics(row.left),
      right: computeCellMetrics(row.right)
    };
  });

  const leftCells = computedRows.map((r) => r.left);
  const rightCells = computedRows.map((r) => r.right);
  assignColumnStats(leftCells, rightCells);
  assignColumnRanks(leftCells);
  assignColumnRanks(rightCells);

  return {
    timeLabel: input.timeLabel,
    open: input.open,
    high: input.high,
    low: input.low,
    close: input.close,
    isBullish,
    totals: computeColumnTotals(computedRows),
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
