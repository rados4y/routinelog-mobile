import type { OccurrenceStatus } from '../domain/models';

// Shared by React Native and Android RemoteViews: shape identifies the item,
// outline identifies pending priority, fill identifies a recorded result.
export const statusPalette = {
  pending: '#8b96a4',
  optional: '#9276cf',
  done: '#2eae79',
  skipped: '#d59c2e',
  missed: '#dc6363',
  overdue: '#b98b38',
} as const;

export function statusSvg(
  status: OccurrenceStatus,
  options: { task?: boolean; optional?: boolean; overdue?: boolean } = {},
): string {
  const pending = status === 'pending';
  const optional = pending && !options.task && options.optional;
  const color = pending
    ? optional
      ? statusPalette.optional
      : options.overdue
        ? statusPalette.overdue
        : statusPalette.pending
    : statusPalette[status];
  const attributes = `fill="${pending ? 'none' : color}" stroke="${color}" stroke-width="1.7"${optional ? ' stroke-dasharray="3 3"' : ''}`;
  const shape = options.task
    ? `<rect x="2" y="2" width="24" height="24" rx="5" ${attributes}/>`
    : `<circle cx="14" cy="14" r="12" ${attributes}/>`;
  const path =
    status === 'done'
      ? 'M8 14l4 4 8-8'
      : status === 'skipped'
        ? 'M9 14h10'
        : status === 'missed'
          ? 'M9 9l10 10M19 9 9 19'
          : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 28 28">${shape}${path ? `<path d="${path}" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>` : ''}</svg>`;
}
