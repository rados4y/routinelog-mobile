import { create } from 'zustand';
import type { QuickEntry } from './model';

export const useQuickEntry = create<{
  request: (QuickEntry & { id: number }) | null;
  sequence: number;
  open(entry: QuickEntry): void;
  close(): void;
}>((set) => ({
  request: null,
  sequence: 0,
  open: (entry) =>
    set((state) => ({
      sequence: state.sequence + 1,
      request: { ...entry, id: state.sequence + 1 },
    })),
  close: () => set({ request: null }),
}));

// Unsubmitted UI text is separate from durable tasks/notes and Notion records.
export const composerDrafts = new Map<
  string,
  { text: string; baseline: string }
>();
export const composerKey = (entry: QuickEntry) =>
  `${entry.kind}:${entry.date}${entry.kind === 'task' && entry.taskId ? `:${entry.taskId}` : ''}`;
