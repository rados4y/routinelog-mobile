import { routineStore } from '../../store/useRoutines';
import { noteDraftStore } from '../../store/useNoteDrafts';
import type { QuickEntryWriter } from './model';

export const quickEntryWriter: QuickEntryWriter = {
  currentNote: (date) =>
    noteDraftStore.getState().drafts[date]?.content ??
    routineStore.getState().notes.find((note) => note.date === date)?.content ??
    '',
  currentTask: (id) =>
    routineStore
      .getState()
      .tasks.find((task) => task.id === id && !task.deletedAt),
  task: (date, text, id) => routineStore.getState().saveTask(date, text, id),
  note: (date, text) => {
    // Use the existing revision-aware note queue; incoming sync cannot overwrite
    // the submitted draft and failed writes retain it for retry in the app.
    noteDraftStore.getState().edit(date, text);
    return noteDraftStore.getState().save(date);
  },
};
