import { BTCUSDT_5M_SAMPLE } from './btcSample';
import { buildOhlcAnchoredPoint, type ComputedTimePoint } from './footprint';

export interface TimelineEntry {
  id: string;
  point: ComputedTimePoint;
}

/**
 * Genera 4 intervalos consecutivos lado a lado (incluyendo 18:45 UTC real)
 * usando el mismo paso de agrupacion para alinear visualmente la serie en el tiempo.
 */
export function buildTimelinePoints(): TimelineEntry[] {
  const p1 = buildOhlcAnchoredPoint({
    timeLabel: '18:35 UTC',
    open: 49630.5,
    high: 49662.3,
    low: 49625.2,
    close: 49657.0,
    targetStep: 5.3,
    ticks: [
      { price: 49659.0, left: { volume: 6.4, executed: 2.1 }, right: { volume: 8.2, executed: 5.9 } },
      { price: 49653.0, left: { volume: 11.2, executed: 7.8 }, right: { volume: 14.5, executed: 11.6 } },
      { price: 49648.0, left: { volume: 18.0, executed: 12.4 }, right: { volume: 22.1, executed: 19.2 } },
      { price: 49642.0, left: { volume: 15.5, executed: 10.1 }, right: { volume: 17.8, executed: 13.4 } },
      { price: 49637.0, left: { volume: 9.8, executed: 4.9 }, right: { volume: 12.0, executed: 8.7 } },
      { price: 49632.0, left: { volume: 13.4, executed: 9.2 }, right: { volume: 10.5, executed: 6.1 } },
      { price: 49627.0, left: { volume: 7.1, executed: 2.5 }, right: { volume: 5.6, executed: 1.8 } }
    ]
  });

  const p2 = buildOhlcAnchoredPoint({
    timeLabel: '18:40 UTC',
    open: 49662.3,
    high: 49672.9,
    low: 49641.1,
    close: 49641.1,
    targetStep: 5.3,
    ticks: [
      { price: 49669.0, left: { volume: 5.2, executed: 1.6 }, right: { volume: 7.4, executed: 4.9 } },
      { price: 49664.0, left: { volume: 8.9, executed: 4.4 }, right: { volume: 10.1, executed: 6.8 } },
      { price: 49658.0, left: { volume: 24.5, executed: 20.1 }, right: { volume: 16.2, executed: 9.4 } },
      { price: 49653.0, left: { volume: 19.3, executed: 14.2 }, right: { volume: 14.0, executed: 7.1 } },
      { price: 49648.0, left: { volume: 14.8, executed: 11.1 }, right: { volume: 11.3, executed: 5.2 } },
      { price: 49642.5, left: { volume: 12.1, executed: 8.9 }, right: { volume: 9.5, executed: 4.1 } }
    ]
  });

  const p3 = buildOhlcAnchoredPoint(BTCUSDT_5M_SAMPLE);

  const p4 = buildOhlcAnchoredPoint({
    timeLabel: '18:50 UTC',
    open: 49609.3,
    high: 49635.8,
    low: 49604.0,
    close: 49630.5,
    targetStep: 5.3,
    ticks: [
      { price: 49633.0, left: { volume: 6.2, executed: 2.8 }, right: { volume: 8.9, executed: 6.4 } },
      { price: 49627.0, left: { volume: 10.4, executed: 5.1 }, right: { volume: 15.8, executed: 12.9 } },
      { price: 49622.0, left: { volume: 14.1, executed: 8.2 }, right: { volume: 26.4, executed: 22.8 } },
      { price: 49616.0, left: { volume: 11.8, executed: 6.3 }, right: { volume: 18.2, executed: 14.1 } },
      { price: 49611.0, left: { volume: 9.2, executed: 4.1 }, right: { volume: 13.5, executed: 9.6 } },
      { price: 49606.0, left: { volume: 5.4, executed: 1.9 }, right: { volume: 4.8, executed: 1.4 } }
    ]
  });

  return [
    { id: '18:35', point: p1 },
    { id: '18:40', point: p2 },
    { id: '18:45', point: p3 },
    { id: '18:50', point: p4 }
  ];
}
