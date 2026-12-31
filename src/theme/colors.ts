import type { RoutineInput } from '../domain/models';
export const colors = {
  background: '#111214',
  panel: '#1c1e21',
  panelSecondary: '#27292d',
  border: '#303238',
  text: '#f4f5f7',
  muted: '#adb2bb',
  accent: '#d04770',
  accentLight: '#e15478',
  success: '#35c46a',
  warning: '#f2a93b',
  danger: '#ef5b5b',
} as const;
export const categoryColors = {
  Zdrowie: '#da6180',
  Sport: '#d97134',
  Dom: '#5b99d1',
  Rozwój: '#9c61e7',
  Rodzina: '#34ad8b',
  Inne: '#c28c4c',
} as const satisfies Record<RoutineInput['category'], `#${string}`>;
