import { describe, expect, it, vi } from 'vitest';
import { MemoryStorage, routine } from '../test/fixtures';
import { repositories } from './repositories';
import {
  migrateFrequencies,
  frequencyMigrationKey,
} from './migrateFrequencies';
import { routineOn } from '../domain/routine';
import { createLog } from '../domain/log';

const now = new Date('2026-12-19T12:00:00');
describe('frequency simplification migration', () => {
  it('applies the confirmed 30/15/15-day conversions without changing IDs, history or inactive state', async () => {
    const repos = repositories(new MemoryStorage());
    const original = routine({
      kind: 'monthlyDays',
      days: [15],
      lastDay: true,
      flexible: true,
    });
    for (const id of ['preset-piotrek', 'preset-pawel', 'preset-parents'])
      await repos.routines.save({
        ...original,
        id,
        active: id !== 'preset-parents',
      });
    const log = createLog(
      { ...original, id: 'preset-pawel' },
      '2026-11-20',
      'done',
      now,
    );
    await repos.logs.save(log);
    await migrateFrequencies(repos, now);
    const migrated = await repos.routines.list();
    for (const [id, every] of [
      ['preset-piotrek', 30],
      ['preset-pawel', 15],
      ['preset-parents', 15],
    ] as const) {
      const r = migrated.find((item) => item.id === id)!;
      expect(r.schedule).toMatchObject({
        kind: 'interval',
        every,
        afterCompletion: true,
      });
      expect(routineOn(r, '2026-11-01')?.schedule).toEqual(original.schedule);
    }
    expect(migrated.find((r) => r.id === 'preset-parents')?.active).toBe(false);
    expect(await repos.logs.list()).toEqual([log]);
  });
  it('does not reapply conversion after edits, and resumes an interrupted migration', async () => {
    const repos = repositories(new MemoryStorage());
    const r = routine({ kind: 'weeklyTarget', count: 1 });
    await repos.routines.save({ ...r, id: 'a' });
    await repos.routines.save({ ...r, id: 'b' });
    const save = repos.routines.save.bind(repos.routines);
    const spy = vi
      .spyOn(repos.routines, 'save')
      .mockImplementationOnce(save)
      .mockRejectedValueOnce(new Error('disk full'));
    await expect(migrateFrequencies(repos, now)).rejects.toThrow('disk full');
    expect(await repos.storage.getItem(frequencyMigrationKey)).toBeNull();
    spy.mockImplementation(save);
    await migrateFrequencies(repos, now);
    const changed = {
      ...(await repos.routines.list())[0]!,
      schedule: { kind: 'daily' as const },
    };
    await repos.routines.save(changed);
    await migrateFrequencies(repos, now);
    expect(
      (await repos.routines.list()).find((item) => item.id === changed.id)
        ?.schedule,
    ).toEqual({ kind: 'daily' });
    expect(
      (await repos.routines.list()).find((item) => item.id === 'b')?.schedule,
    ).toMatchObject({ days: [1, 2, 3, 4, 5, 6, 7] });
  });
});
