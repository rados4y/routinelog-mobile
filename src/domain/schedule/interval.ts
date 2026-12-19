import { addDays } from '../dates';
import type { Routine, RoutineLog, Schedule } from '../models';
import { routineStartDate } from '../routine';

export const isCompletionInterval = (
  schedule: Schedule,
): schedule is Extract<Schedule, { kind: 'interval' }> =>
  schedule.kind === 'interval' && schedule.afterCompletion === true;

// Only an actual completion resets the clock. Backdated entries use their
// assigned local date, never the time at which they were entered or synced.
export function intervalDueDate(
  routine: Routine,
  logs: RoutineLog[],
  date: string,
): string {
  if (!isCompletionInterval(routine.schedule))
    throw new Error('Not a completion interval.');
  const start = routineStartDate(routine);
  const last = logs
    .filter(
      (log) =>
        log.routineId === routine.id &&
        log.status === 'done' &&
        log.scheduledFor >= start &&
        log.scheduledFor < date,
    )
    .map((log) => log.scheduledFor)
    .sort()
    .at(-1);
  return last
    ? addDays(last, routine.schedule.every)
    : [start, routine.schedule.anchor].sort().at(-1)!;
}
