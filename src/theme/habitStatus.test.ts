import { describe, expect, it } from 'vitest';
import { statusSvg, statusPalette } from './habitStatus';

describe('shared app and widget status grammar', () => {
  it('distinguishes optional routines using a diamond without changing the solid primary circle', () => {
    const required = statusSvg('pending');
    const optional = statusSvg('pending', { optional: true });
    const circle = `<circle cx="14" cy="14" r="12" fill="none" stroke="${statusPalette.pending}"`;
    expect(required).toContain(circle);
    expect(optional).toContain(circle);
    expect(required).not.toContain(statusPalette.optional);
    expect(optional).toContain(`fill="${statusPalette.optional}"`);
    expect(optional).not.toContain('stroke-dasharray');
  });
  it('uses a clock on overdue task squares, never a routine diamond', () => {
    const task = statusSvg('pending', {
      task: true,
      overdue: true,
      optional: true,
    });
    expect(task).toContain('<rect');
    expect(task).toContain('M25 22.5V25l1.8 1.2');
    expect(task).toContain(statusPalette.overdue);
    expect(task).not.toContain(statusPalette.optional);
    expect(statusSvg('pending', { overdue: true })).not.toContain(
      statusPalette.overdue,
    );
    expect(statusSvg('pending', { task: true })).not.toContain('cx="25"');
  });
  it('gives recorded results precedence over all pending context markers', () => {
    for (const status of ['done', 'skipped', 'missed'] as const) {
      for (const task of [false, true]) {
        const svg = statusSvg(status, { task, optional: true, overdue: true });
        expect(svg).toContain(`fill="${statusPalette[status]}"`);
        expect(svg).not.toContain('cx="25"');
        expect(svg).not.toContain(statusPalette.optional);
        expect(svg).not.toContain(statusPalette.overdue);
      }
    }
  });
  it('keeps marker cutouts legible on both light widgets and dark app panels', () => {
    for (const background of ['#f7f8fa', '#1c1e21']) {
      const svg = statusSvg('pending', { optional: true, background });
      expect(svg).toContain(`cx="25" cy="25" r="6" fill="${background}"`);
      expect(svg).toContain('viewBox="-3 -3 34 34"');
    }
  });
});
