import type { Schedule } from '../models';
export const allWeekdays = [1, 2, 3, 4, 5, 6, 7];
export const targetDays = (
  schedule: Extract<Schedule, { kind: 'weeklyTarget' }>,
) => schedule.days ?? allWeekdays;

// Explicit owner choices apply only while converting a legacy definition;
// subsequent edits to an already converted frequency are never overridden.
const selectedIntervals: Record<string, number> = {
  'preset-piotrek': 30,
  'preset-pawel': 15,
  'preset-parents': 15,
};
export function simplifySchedule(
  schedule: Schedule,
  anchor = '1970-01-01',
  routineId?: string,
): Schedule {
  const interval = (every: number): Schedule => ({
    kind: 'interval',
    every: Math.max(1, Math.min(3650, every)),
    anchor,
    afterCompletion: true,
  });
  switch (schedule.kind) {
    case 'daily':
      return schedule;
    case 'weekdays':
      return {
        kind: 'weekdays',
        days: [...new Set(schedule.days)].sort((a, b) => a - b),
      };
    case 'weeklyTarget':
      return { ...schedule, days: [...targetDays(schedule)] };
    case 'interval':
      return schedule.afterCompletion
        ? schedule
        : { ...schedule, afterCompletion: true };
    case 'monthlyTarget':
      return interval(
        selectedIntervals[routineId ?? ''] ??
          Math.max(1, Math.floor(30 / schedule.count)),
      );
    case 'monthlyDays':
      return interval(
        selectedIntervals[routineId ?? ''] ??
          Math.max(
            1,
            Math.floor(
              30 / (new Set(schedule.days).size + Number(schedule.lastDay)),
            ),
          ),
      );
    case 'monthlyWeekdays':
      return interval(
        Math.max(
          1,
          Math.floor(
            30 /
              ((schedule.weeks.length + Number(schedule.lastWeek)) *
                schedule.days.length),
          ),
        ),
      );
    case 'yearlyDates':
      return interval(Math.max(1, Math.floor(365 / schedule.dates.length)));
  }
}
