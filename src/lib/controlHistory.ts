import type { ControlHistoryPoint } from './controlChart';
import { buildTimelinePoints } from './timelineSample';

const timelineOHLC: ControlHistoryPoint[] = buildTimelinePoints().map(({ point }) => ({
  timeLabel: point.timeLabel,
  open: point.open,
  high: point.high,
  low: point.low,
  close: point.close
}));

const beforeHistory: ControlHistoryPoint[] = [
  { timeLabel: '17:50 UTC', open: 49618.0, high: 49630.5, low: 49610.2, close: 49626.4 },
  { timeLabel: '17:55 UTC', open: 49626.4, high: 49636.0, low: 49619.8, close: 49632.1 },
  { timeLabel: '18:00 UTC', open: 49632.1, high: 49642.8, low: 49624.0, close: 49627.5 },
  { timeLabel: '18:05 UTC', open: 49627.5, high: 49633.2, low: 49614.0, close: 49617.8 },
  { timeLabel: '18:10 UTC', open: 49617.8, high: 49625.4, low: 49605.5, close: 49608.6 },
  { timeLabel: '18:15 UTC', open: 49608.6, high: 49622.0, low: 49601.0, close: 49619.4 },
  { timeLabel: '18:20 UTC', open: 49619.4, high: 49638.5, low: 49616.2, close: 49635.0 },
  { timeLabel: '18:25 UTC', open: 49635.0, high: 49654.2, low: 49631.5, close: 49649.8 },
  { timeLabel: '18:30 UTC', open: 49649.8, high: 49664.0, low: 49644.1, close: 49658.4 },
  { timeLabel: '18:35 UTC', open: 49658.4, high: 49674.0, low: 49655.0, close: 49671.6 }
];

const afterHistory: ControlHistoryPoint[] = [
  { timeLabel: '19:00 UTC', open: 49607.0, high: 49621.4, low: 49602.5, close: 49618.2 },
  { timeLabel: '19:05 UTC', open: 49618.2, high: 49634.0, low: 49615.0, close: 49630.6 },
  { timeLabel: '19:10 UTC', open: 49630.6, high: 49643.5, low: 49622.1, close: 49625.0 },
  { timeLabel: '19:15 UTC', open: 49625.0, high: 49629.8, low: 49611.2, close: 49614.5 },
  { timeLabel: '19:20 UTC', open: 49614.5, high: 49624.0, low: 49604.0, close: 49621.8 },
  { timeLabel: '19:25 UTC', open: 49621.8, high: 49639.2, low: 49618.4, close: 49636.9 },
  { timeLabel: '19:30 UTC', open: 49636.9, high: 49648.0, low: 49629.0, close: 49632.4 },
  { timeLabel: '19:35 UTC', open: 49632.4, high: 49637.5, low: 49617.0, close: 49620.1 },
  { timeLabel: '19:40 UTC', open: 49620.1, high: 49628.6, low: 49608.5, close: 49611.4 },
  { timeLabel: '19:45 UTC', open: 49611.4, high: 49626.0, low: 49609.0, close: 49623.7 }
];

export const CONTROL_HISTORY_SERIES: ControlHistoryPoint[] = [
  ...beforeHistory,
  ...timelineOHLC,
  ...afterHistory
];
