import { localDate } from './dates';
import type { ChecklistResult, Routine, RoutineLog } from './models';

export function createLog(
  routine: Routine,
  date: string,
  status: RoutineLog['status'],
  now = new Date(),
  _legacyChecklist: ChecklistResult[] = [],
): RoutineLog {
  if (date > localDate(now)) throw new Error('Cannot record a future day.');
  return {
    id: `${routine.id}:${date}`,
    routineId: routine.id,
    scheduledFor: date,
    status,
    completedAt: status === 'done' ? now.toISOString() : null,
    value: null,
    note: '',
    source: 'app',
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
    routineName: routine.name,
    routineIcon: routine.icon,
  };
}
