import { z } from 'zod';
import { dateSchema } from './models';
import { addDays, daysBetween } from './dates';

export const maxTaskLength = 2000;
export const taskSchema = z.object({
  id: z.string().min(1),
  date: dateSchema,
  description: z.string().trim().min(1).max(maxTaskLength),
  done: z.boolean(),
  deletedAt: z.iso.datetime().nullable(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});
export type DailyTask = z.infer<typeof taskSchema>;

export function taskDelayDays(task: DailyTask, today: string): number {
  return task.done || task.deletedAt || task.date >= today
    ? 0
    : daysBetween(task.date, today);
}

export function postponedTaskDate(date: string, today: string): string {
  return addDays(date > today ? date : today, 1);
}

export function taskHighlights(tasks: readonly DailyTask[], today: string) {
  const missedTaskDates = new Set<string>();
  const doneTaskDates = new Set<string>();
  for (const task of tasks) {
    if (task.deletedAt) continue;
    if (task.done) doneTaskDates.add(task.date);
    else if (task.date < today) missedTaskDates.add(task.date);
  }
  return { missedTaskDates, doneTaskDates };
}

export function tasksForDate(tasks: readonly DailyTask[], date: string) {
  return tasks
    .filter(
      (task) =>
        !task.deletedAt &&
        (task.date === date || (!task.done && task.date < date)),
    )
    .sort(
      (a, b) =>
        a.date.localeCompare(b.date) ||
        a.createdAt.localeCompare(b.createdAt) ||
        a.id.localeCompare(b.id),
    );
}

export function createTask(
  id: string,
  date: string,
  description: string,
  now = new Date(),
): DailyTask {
  return taskSchema.parse({
    id,
    date,
    description,
    done: false,
    deletedAt: null,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
  });
}
