import type { OccurrenceStatus } from '../domain/models';

// Shared by React Native and Android RemoteViews: shape identifies the item,
// corner marker adds pending context, fill identifies a recorded result.
export const statusPalette = {
  pending: '#8b96a4',
  optional: '#9276cf',
  done: '#2eae79',
  skipped: '#d59c2e',
  missed: '#dc6363',
  overdue: '#b98b38',
} as const;

// Extra canvas space keeps corner markers inside the SVG without shrinking
// the original 28-unit status shape or increasing its touch target.
export const statusIconSize = (baseSize: number) =>
  Math.round((baseSize * 34) / 28);

export function statusSvg(
  status: OccurrenceStatus,
  options: {
    task?: boolean;
    optional?: boolean;
    overdue?: boolean;
    background?: string;
  } = {},
): string {
  const pending = status === 'pending';
  const optional = pending && !options.task && options.optional;
  const overdue = pending && options.task && options.overdue;
  const color = pending
    ? overdue
      ? statusPalette.overdue
      : statusPalette.pending
    : statusPalette[status];
  const attributes = `fill="${pending ? 'none' : color}" stroke="${color}" stroke-width="1.7"`;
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
  const marker = optional
    ? `<path d="M25 20l5 5-5 5-5-5Z" fill="${statusPalette.optional}"/>`
    : overdue
      ? `<circle cx="25" cy="25" r="5" fill="none" stroke="${statusPalette.overdue}" stroke-width="1.4"/><path d="M25 22.5V25l1.8 1.2" fill="none" stroke="${statusPalette.overdue}" stroke-width="1.4" stroke-linecap="round"/>`
      : '';
  const corner = marker
    ? `<circle cx="25" cy="25" r="6" fill="${options.background ?? '#f7f8fa'}"/>${marker}`
    : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="34" height="34" viewBox="-3 -3 34 34">${shape}${path ? `<path d="${path}" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>` : ''}${corner}</svg>`;
}
