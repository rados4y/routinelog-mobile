import { describe, expect, it } from 'vitest';
import { createLog } from '../log';
import { routine } from '../../test/fixtures';
import { occurrencesForDate } from './index';
import { scheduleSchema } from '../models';
import { historyForRange } from '../history';

const at = (date: string) => new Date(`${date}T12:00:00`);
describe('the four frequency rules', () => {
  it('daily is Must on every day and selected weekdays are Must only on those days', () => {
    for (const date of ['2026-10-12', '2026-10-13', '2026-10-18'])
      expect(
        occurrencesForDate([routine()], [], date, at(date))[0]?.priority,
      ).toBe('must');
    const r = routine({ kind: 'weekdays', days: [6, 7] });
    expect(occurrencesForDate([r], [], '2026-10-16', at('2026-10-16'))).toEqual(
      [],
    );
    for (const date of ['2026-10-17', '2026-10-18'])
      expect(occurrencesForDate([r], [], date, at(date))[0]?.priority).toBe(
        'must',
      );
  });
  it('one weekend completion is Suggested on Saturday and Must on Sunday', () => {
    const r = routine({ kind: 'weeklyTarget', days: [6, 7], count: 1 });
    expect(occurrencesForDate([r], [], '2026-10-16', at('2026-10-16'))).toEqual(
      [],
    );
    expect(
      occurrencesForDate([r], [], '2026-10-17', at('2026-10-17'))[0]?.priority,
    ).toBe('suggested');
    expect(
      occurrencesForDate([r], [], '2026-10-18', at('2026-10-18'))[0]?.priority,
    ).toBe('must');
    const logs = [createLog(r, '2026-10-17', 'done', at('2026-10-17'))];
    expect(
      occurrencesForDate([r], logs, '2026-10-18', at('2026-10-18')),
    ).toEqual([]);
    expect(
      occurrencesForDate([r], logs, '2026-10-17', at('2026-10-17'))[0]?.status,
    ).toBe('done');
    expect(
      occurrencesForDate([r], logs, '2026-10-24', at('2026-10-24'))[0]
        ?.priority,
    ).toBe('suggested');
  });
  it('two completions on three eligible days become Must on the last two days', () => {
    const r = routine({ kind: 'weeklyTarget', days: [5, 6, 7], count: 2 });
    for (const [date, expected] of [
      ['2026-10-16', 'suggested'],
      ['2026-10-17', 'must'],
      ['2026-10-18', 'must'],
    ] as const)
      expect(occurrencesForDate([r], [], date, at(date))[0]?.priority).toBe(
        expected,
      );
    const logs = [createLog(r, '2026-10-16', 'done', at('2026-10-16'))];
    expect(
      occurrencesForDate([r], logs, '2026-10-17', at('2026-10-17'))[0]
        ?.priority,
    ).toBe('suggested');
    expect(
      occurrencesForDate([r], logs, '2026-10-18', at('2026-10-18'))[0]
        ?.priority,
    ).toBe('must');
  });
  it('skipping is not execution, off-day manual logs do not satisfy the selected-days goal, and undo restores it', () => {
    const r = routine({ kind: 'weeklyTarget', days: [6, 7], count: 1 });
    const skipped = [createLog(r, '2026-10-17', 'skipped', at('2026-10-17'))];
    expect(
      occurrencesForDate([r], skipped, '2026-10-18', at('2026-10-18'))[0]
        ?.priority,
    ).toBe('must');
    const offDay = [createLog(r, '2026-10-16', 'done', at('2026-10-16'))];
    expect(
      occurrencesForDate([r], offDay, '2026-10-18', at('2026-10-18'))[0]
        ?.windowProgress?.done,
    ).toBe(0);
    expect(
      occurrencesForDate([r], [], '2026-10-18', at('2026-10-18'))[0]?.priority,
    ).toBe('must');
  });
  it('evaluates a weekly deficit only once the week has ended', () => {
    const r = routine({ kind: 'weeklyTarget', days: [6, 7], count: 1 });
    expect(
      historyForRange([r], [], '2026-10-12', '2026-10-18', at('2026-10-18')),
    ).toEqual([]);
    expect(
      historyForRange([r], [], '2026-10-12', '2026-10-18', at('2026-10-19')),
    ).toEqual([
      expect.objectContaining({
        status: 'missed',
        scheduledFor: '2026-10-18',
        missingCount: 1,
      }),
    ]);
  });
  it('rejects duplicate or empty selected days and impossible weekly counts', () => {
    for (const days of [[], [6, 6], [6]])
      expect(
        scheduleSchema.safeParse({ kind: 'weeklyTarget', count: 2, days })
          .success,
      ).toBe(false);
  });
});
