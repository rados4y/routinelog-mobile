import { describe, expect, it, vi } from 'vitest';
import {
  parseQuickEntryUri,
  quickEntrySchema,
  quickEntryUrl,
  saveQuickEntry,
  type QuickEntryWriter,
} from './model';
const now = new Date('2026-11-02T12:00:00');
const task = { kind: 'task', date: '2026-11-02' } as const;
const note = { kind: 'note', date: '2026-11-02' } as const;
function writer(current = ''): QuickEntryWriter {
  return {
    currentNote: () => current,
    task: vi.fn().mockResolvedValue(true),
    note: vi.fn().mockResolvedValue(true),
  };
}
describe('quick composer entry', () => {
  it('round-trips only the explicit compose route and valid dates/kinds', () => {
    expect(parseQuickEntryUri(quickEntryUrl(task))).toEqual(task);
    expect(parseQuickEntryUri(quickEntryUrl(note))).toEqual(note);
    for (const uri of [
      'https://compose?kind=task&date=2026-11-02',
      'routinelog://other?kind=task&date=2026-11-02',
      'routinelog://compose?kind=task&date=2026-11-02',
      'routinelog-composer://compose?kind=log&date=2026-11-02',
      'routinelog-composer://compose?kind=note&date=2026-02-30',
      'bad',
    ])
      expect(parseQuickEntryUri(uri)).toBeNull();
    expect(
      quickEntrySchema.safeParse({ kind: ['task'], date: task.date }).success,
    ).toBe(false);
  });
  it('does not save empty tasks or stale dates, including crossing local midnight', async () => {
    const w = writer();
    expect(await saveQuickEntry(w, task, '   ', '', false, now)).toBe('empty');
    expect(
      await saveQuickEntry(
        w,
        { ...task, date: '2026-11-01' },
        'Task',
        '',
        false,
        now,
      ),
    ).toBe('past');
    expect(w.task).not.toHaveBeenCalled();
  });
  it('saves tasks to the selected future day without changing any note', async () => {
    const w = writer();
    expect(
      await saveQuickEntry(
        w,
        { ...task, date: '2026-11-03' },
        'Collect parcel',
        '',
        false,
        now,
      ),
    ).toBe('saved');
    expect(w.task).toHaveBeenCalledExactlyOnceWith(
      '2026-11-03',
      'Collect parcel',
    );
    expect(w.note).not.toHaveBeenCalled();
  });
  it('does not overwrite a newer note without an explicit user choice', async () => {
    const w = writer('A newer note');
    expect(
      await saveQuickEntry(w, note, 'My text', 'Original', false, now),
    ).toBe('conflict');
    expect(w.note).not.toHaveBeenCalled();
    expect(
      await saveQuickEntry(w, note, 'My text', 'Original', true, now),
    ).toBe('saved');
    expect(w.note).toHaveBeenCalledExactlyOnceWith(note.date, 'My text');
  });
  it('accepts a note matching the latest draft and permits a deliberate clear of an existing note', async () => {
    const w = writer('My text');
    expect(
      await saveQuickEntry(w, note, 'My text', 'Original', false, now),
    ).toBe('saved');
    const clear = writer('Original');
    expect(await saveQuickEntry(clear, note, '', 'Original', false, now)).toBe(
      'saved',
    );
    expect(clear.note).toHaveBeenCalledExactlyOnceWith(note.date, '');
  });
  it('does not create empty new notes, while allowing notes for past days', async () => {
    const w = writer();
    expect(await saveQuickEntry(w, note, '  ', '', false, now)).toBe('empty');
    expect(w.note).not.toHaveBeenCalled();
    expect(
      await saveQuickEntry(
        w,
        { ...note, date: '2026-11-01' },
        'Yesterday',
        '',
        false,
        now,
      ),
    ).toBe('saved');
  });
  it('reports failed or throwing writes, without pretending that the form can close', async () => {
    const w = writer();
    vi.mocked(w.task).mockResolvedValue(false);
    expect(await saveQuickEntry(w, task, 'Text', '', false, now)).toBe('error');
    vi.mocked(w.note).mockRejectedValue(new Error('Disk unavailable'));
    expect(await saveQuickEntry(w, note, 'Text', '', false, now)).toBe('error');
  });
});
