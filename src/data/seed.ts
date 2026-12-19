import { createRoutine, updateRoutine } from '../domain/routine';
import type { Repositories } from './repositories';
import { referencePresets } from './presets';
import { localDate } from '../domain/dates';

export const seedKey = '@routinelog/seed-version';
export const seedVersion = '2';

// One-time, resumable replacement explicitly requested by the owner. Existing
// logs and historical revisions are retained; later launches never reseed edits.
export async function seedOnce(
  repos: Repositories,
  now = new Date(),
): Promise<void> {
  const version = await repos.storage.getItem(seedKey);
  if (version === seedVersion) return;
  if (version !== null && version !== '1')
    throw new Error('Unsupported initial data version.');
  const existing = await repos.routines.list();
  const presetIds = new Set(referencePresets.map((item) => item.id));
  for (const routine of existing) {
    if (presetIds.has(routine.id) || routine.deletedAt) continue;
    await repos.routines.save({
      ...updateRoutine(routine, { ...routine, active: false }, now),
      deletedAt: now.toISOString(),
    });
  }
  for (const { id, input } of referencePresets) {
    if (!existing.some((routine) => routine.id === id)) {
      const routine = createRoutine(
        {
          ...input,
          schedule:
            input.schedule.kind === 'interval'
              ? { ...input.schedule, anchor: localDate(now) }
              : input.schedule,
        },
        id,
        now,
      );
      routine.sortOrder = referencePresets.findIndex((item) => item.id === id);
      await repos.routines.save(routine);
    }
  }
  await repos.storage.setItem(seedKey, seedVersion);
}
