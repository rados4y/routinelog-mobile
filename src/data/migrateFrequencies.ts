import type { Repositories } from './repositories';
import { updateRoutine, routineStartDate } from '../domain/routine';
import { simplifySchedule } from '../domain/schedule/simplify';

export const frequencyMigrationKey = '@routinelog/migration/frequencies-v3';
// Resumable, one-time conversion. Retired records and historical revisions are
// preserved. A later launch must never reset a frequency the user has edited.
export async function migrateFrequencies(
  repos: Repositories,
  now: Date,
): Promise<void> {
  if ((await repos.storage.getItem(frequencyMigrationKey)) === 'complete')
    return;
  for (const routine of await repos.routines.list()) {
    if (routine.deletedAt) continue;
    const schedule = simplifySchedule(
      routine.schedule,
      routineStartDate(routine),
      routine.id,
    );
    if (
      JSON.stringify(schedule) === JSON.stringify(routine.schedule) &&
      !routine.checklist?.length
    )
      continue;
    await repos.routines.save(
      updateRoutine(routine, { ...routine, schedule, checklist: [] }, now),
    );
  }
  await repos.storage.setItem(frequencyMigrationKey, 'complete');
}
