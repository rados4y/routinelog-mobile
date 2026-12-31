import { z } from 'zod';
import { addDays, localDate, dateLabel } from '../domain/dates';
import type { Routine, RoutineLog, OccurrenceStatus } from '../domain/models';
import { occurrencesForDate } from '../domain/schedule';
import { categoryColors } from '../theme/colors';
import type { DailyNote } from '../domain/note';
import { widgetFocusUrl } from './focus';
import { taskDelayDays, tasksForDate, type DailyTask } from '../domain/task';
import { suggestionColor } from '../theme/suggestion';
import { quickEntryUrl } from '../features/quickEntry/model';

export const widgetName = 'RoutineLogToday';
export const widgetClickSchema = z.object({
  routineId: z.string().min(1),
  date: z.iso.date(),
  expectedStatus: z.enum(['pending', 'done', 'missed', 'skipped']),
});
export type WidgetClick = z.infer<typeof widgetClickSchema>;
export const taskClickSchema = z.object({
  taskId: z.string().min(1),
  date: z.iso.date(),
  expectedDone: z.boolean(),
  taskDate: z.iso.date().optional(),
});
export interface WidgetRoutine {
  id: string;
  name: string;
  icon: string;
  time: string;
  status: OccurrenceStatus;
  priority: 'must' | 'suggested';
  color: `#${string}`;
  requiresChecklist: boolean;
  click: WidgetClick;
  checklistUrl: string;
  openUrl: string;
}
export function todayWidgetModel(
  routines: Routine[],
  logs: RoutineLog[],
  now = new Date(),
  date = localDate(now),
  notes: readonly Pick<DailyNote, 'date' | 'content'>[] = [],
  tasks: readonly DailyTask[] = [],
) {
  const today = localDate(now);
  const isToday = date === today;
  const items: WidgetRoutine[] = occurrencesForDate(
    routines,
    logs,
    date,
    now,
  ).map((occurrence) => {
    const routine = occurrence.routine;
    const status =
      occurrence.log?.status ??
      (date < today && occurrence.status === 'missed' ? 'missed' : 'pending');
    return {
      id: routine.id,
      name: routine.name,
      icon: routine.icon,
      time: routine.reminderTime,
      status,
      priority: occurrence.priority ?? 'must',
      color:
        status === 'pending' && occurrence.priority === 'suggested'
          ? suggestionColor
          : categoryColors[routine.category],
      requiresChecklist: false,
      click: { routineId: routine.id, date, expectedStatus: status },
      checklistUrl: `routinelog://widget-action?routineId=${encodeURIComponent(routine.id)}&date=${date}&expectedStatus=${status}`,
      openUrl: widgetFocusUrl({
        focus: 'routine',
        date,
        routineId: routine.id,
      }),
    };
  });
  return {
    date,
    isToday,
    title: isToday
      ? 'Today'
      : date === addDays(today, -1)
        ? 'Yesterday'
        : date === addDays(today, 1)
          ? 'Tomorrow'
          : dateLabel(date, { day: 'numeric', month: 'short' }),
    navigation: { date, viewedOn: today },
    label: dateLabel(date, {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    }),
    items,
    canAddTask: date >= today,
    addRoutineUrl: 'routinelog://routine-editor',
    addTaskUrl: quickEntryUrl({ kind: 'task', date }),
    tasks: tasksForDate(tasks, date).map((task) => ({
      ...task,
      delayDays: taskDelayDays(task, today),
      openUrl: widgetFocusUrl({ focus: 'task', date, taskId: task.id }),
      click: {
        taskId: task.id,
        date,
        expectedDone: task.done,
        ...(task.date !== date ? { taskDate: task.date } : {}),
      },
    })),
    note: {
      addUrl: quickEntryUrl({ kind: 'note', date }),
      preview: Array.from(
        notes
          .find((note) => note.date === date)
          ?.content.trim()
          .replace(/\s+/g, ' ') ?? '',
      )
        .slice(0, 240)
        .join(''),
      openUrl: widgetFocusUrl({ focus: 'note', date }),
    },
    done: items.filter((item) => item.status === 'done').length,
  };
}
export type TodayWidgetModel = ReturnType<typeof todayWidgetModel>;
