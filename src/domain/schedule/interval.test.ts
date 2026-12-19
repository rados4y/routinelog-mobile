import { describe, expect, it } from 'vitest';
import { routine } from '../../test/fixtures';
import { createLog } from '../log';
import { occurrencesForDate } from './index';
import { intervalDueDate } from './interval';
import { historyForRange } from '../history';
import { getStats } from '../insights';
import { todayWidgetModel } from '../../widgets/model';

const at = (date: string) => new Date(`${date}T12:00:00`);
const habit = (every = 15) =>
  routine({
    kind: 'interval',
    every,
    anchor: '2026-10-12',
    afterCompletion: true,
  });
const view = (r: ReturnType<typeof routine>, dates: string[], date: string) =>
  occurrencesForDate(
    [r],
    dates.map((day) => createLog(r, day, 'done', at(date))),
    date,
    at(date),
  );
describe('Every X days after completion', () => {
  it('is Must on its first due date and remains Must while unfinished', () => {
    const r = habit();
    expect(view(r, [], '2026-10-12')[0]?.priority).toBe('must');
    expect(view(r, [], '2026-10-20')[0]).toMatchObject({
      status: 'pending',
      priority: 'must',
      dueDate: '2026-10-12',
    });
  });
  it('hides for the whole interval and becomes Must exactly X days after completion', () => {
    const r = habit();
    expect(view(r, ['2026-10-20'], '2026-10-20')[0]?.status).toBe('done');
    for (const date of ['2026-10-21', '2026-10-31', '2026-11-03'])
      expect(view(r, ['2026-10-20'], date)).toEqual([]);
    expect(view(r, ['2026-10-20'], '2026-11-04')[0]).toMatchObject({
      priority: 'must',
      status: 'pending',
      dueDate: '2026-11-04',
    });
    expect(view(r, ['2026-10-20'], '2026-11-09')[0]?.priority).toBe('must');
    expect(view(r, ['2026-10-20', '2026-11-09'], '2026-11-10')).toEqual([]);
    expect(
      view(r, ['2026-10-20', '2026-11-09'], '2026-11-24')[0]?.priority,
    ).toBe('must');
  });
  it('handles month ends, leap days, year boundaries and DST as calendar days', () => {
    const r = habit(30);
    for (const [done, due] of [
      ['2026-12-20', '2027-01-19'],
      ['2028-02-01', '2028-03-02'],
      ['2027-03-15', '2027-04-14'],
    ]) {
      expect(view(r, [done!], due!)[0]?.priority).toBe('must');
      expect(
        intervalDueDate(r, [createLog(r, done!, 'done', at(due!))], due!),
      ).toBe(due);
    }
  });
  it('skip and not-done do not reset the clock, while undo immediately restores eligibility', () => {
    const r = habit();
    for (const status of ['skipped', 'missed'] as const) {
      const logs = [createLog(r, '2026-10-20', status, at('2026-10-20'))];
      expect(
        occurrencesForDate([r], logs, '2026-10-21', at('2026-10-21'))[0]
          ?.priority,
      ).toBe('must');
    }
    expect(view(r, ['2026-10-20'], '2026-10-21')).toEqual([]);
    expect(view(r, [], '2026-10-21')[0]?.priority).toBe('must');
  });
  it('uses the assigned date of a backdated completion and ignores later logs for earlier dates', () => {
    const r = habit();
    const logs = [createLog(r, '2026-10-20', 'done', at('2026-11-10'))];
    expect(
      occurrencesForDate([r], logs, '2026-11-03', at('2026-11-10')),
    ).toEqual([]);
    expect(
      occurrencesForDate([r], logs, '2026-11-04', at('2026-11-10'))[0]?.status,
    ).toBe('missed');
    expect(
      occurrencesForDate([r], logs, '2026-11-05', at('2026-11-10')),
    ).toEqual([]);
  });
  it('infers one missed deadline rather than a failure on every overdue day', () => {
    const r = habit();
    const entries = historyForRange(
      [r],
      [],
      '2026-10-12',
      '2026-10-20',
      at('2026-10-20'),
    );
    expect(entries).toEqual([
      expect.objectContaining({ status: 'missed', scheduledFor: '2026-10-12' }),
    ]);
    expect(getStats([r], [], at('2026-10-16')).missed).toBe(1);
  });
  it('projects exactly the same priority and rest period into the widget', () => {
    const r = habit();
    const logs = [createLog(r, '2026-10-20', 'done', at('2026-10-20'))];
    expect(todayWidgetModel([r], logs, at('2026-11-03')).items).toEqual([]);
    expect(
      todayWidgetModel([r], logs, at('2026-11-04')).items[0]?.priority,
    ).toBe('must');
  });
});
