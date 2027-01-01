import { z } from 'zod';
import { dateSchema } from '../../domain/models';
import { localDate } from '../../domain/dates';
import { maxTaskLength } from '../../domain/task';
import type { DailyTask } from '../../domain/task';
import { maxNoteLength } from '../../domain/note';

export const quickEntrySchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('task'),
    date: dateSchema,
    taskId: z.string().min(1).optional(),
  }),
  z.object({ kind: z.literal('note'), date: dateSchema }),
]);
export type QuickEntry = z.infer<typeof quickEntrySchema>;
export const quickEntryUrl = (entry: QuickEntry) =>
  `routinelog-composer://compose?kind=${entry.kind}&date=${entry.date}${entry.kind === 'task' && entry.taskId ? `&taskId=${encodeURIComponent(entry.taskId)}` : ''}`;
export const canOpenQuickEntry = (entry: QuickEntry, today = localDate()) =>
  entry.kind === 'note' || Boolean(entry.taskId) || entry.date >= today;
export function parseQuickEntryUri(uri: string): QuickEntry | null {
  try {
    const url = new URL(uri);
    if (url.protocol !== 'routinelog-composer:' || url.hostname !== 'compose')
      return null;
    const parsed = quickEntrySchema.safeParse(
      Object.fromEntries(url.searchParams),
    );
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
export interface QuickEntryWriter {
  currentNote(date: string): string;
  currentTask(id: string): DailyTask | undefined;
  task(date: string, text: string, id?: string): Promise<boolean>;
  note(date: string, text: string): Promise<boolean>;
}
export async function saveQuickEntry(
  writer: QuickEntryWriter,
  entry: QuickEntry,
  text: string,
  baseline: string,
  overwrite = false,
  now = new Date(),
): Promise<'saved' | 'empty' | 'past' | 'conflict' | 'unavailable' | 'error'> {
  if (!canOpenQuickEntry(entry, localDate(now))) return 'past';
  if (entry.kind === 'task' && entry.taskId) {
    const task = writer.currentTask(entry.taskId);
    if (!task || task.deletedAt || task.date !== entry.date)
      return 'unavailable';
    if (
      !overwrite &&
      task.description !== baseline &&
      task.description !== text
    )
      return 'conflict';
  }
  if (entry.kind === 'task' && (!text.trim() || text.length > maxTaskLength))
    return 'empty';
  if (entry.kind === 'note' && !text.trim() && !baseline.trim()) return 'empty';
  if (entry.kind === 'note' && text.length > maxNoteLength) return 'error';
  if (
    entry.kind === 'note' &&
    !overwrite &&
    writer.currentNote(entry.date) !== baseline &&
    writer.currentNote(entry.date) !== text
  )
    return 'conflict';
  try {
    return (await (entry.kind === 'task'
      ? entry.taskId
        ? writer.task(entry.date, text, entry.taskId)
        : writer.task(entry.date, text)
      : writer.note(entry.date, text)))
      ? 'saved'
      : 'error';
  } catch {
    return 'error';
  }
}
