import { useRef, useState } from 'react';
import { Keyboard } from 'react-native';
import { useRoutines } from '../../store/useRoutines';
import { saveQuickEntry, type QuickEntry } from './model';
import { composerDrafts, composerKey } from './store';
import { quickEntryWriter } from './writer';
import { flushWidgetRefresh } from '../../widgets/WidgetAutoRefresh';
import { useNotion } from '../../integrations/notion/useNotion';

export function useComposerSession(entry: QuickEntry, onClose: () => void) {
  const key = composerKey(entry);
  const [initial] = useState(() => {
    const baseline =
      entry.kind === 'note' ? quickEntryWriter.currentNote(entry.date) : '';
    return composerDrafts.get(key) ?? { text: baseline, baseline };
  });
  const [text, setText] = useState(initial.text);
  const [baseline, setBaseline] = useState(initial.baseline);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState<'close' | 'clear' | 'conflict' | null>(
    null,
  );
  const [attempted, setAttempted] = useState(false);
  const busy = useRoutines((state) => state.saving);
  const lock = useRef(false);
  const change = (value: string) => {
    setText(value);
    composerDrafts.set(key, { text: value, baseline });
    setError(null);
  };
  const close = () => {
    if (saving || busy) return;
    if (text !== baseline) setConfirm('close');
    else {
      composerDrafts.delete(key);
      onClose();
    }
  };
  const submit = async (value = text, force = false, clearing = false) => {
    if (lock.current || busy) return;
    if (entry.kind === 'note' && baseline && !value.trim() && !clearing) {
      setConfirm('clear');
      return;
    }
    lock.current = true;
    setSaving(true);
    setAttempted(true);
    setConfirm(null);
    change(value);
    const result = await saveQuickEntry(
      quickEntryWriter,
      entry,
      value,
      baseline,
      force,
    );
    if (result === 'saved') {
      composerDrafts.delete(key);
      await flushWidgetRefresh();
      Keyboard.dismiss();
      // Best effort only: local success never depends on network availability.
      void useNotion
        .getState()
        .initialize()
        .then(() => useNotion.getState().sync())
        .catch(() => {});
      onClose();
    } else {
      lock.current = false;
      setSaving(false);
      if (result === 'conflict') setConfirm('conflict');
      else
        setError(
          result === 'past'
            ? 'This day has ended. Select today or a future day for a new task.'
            : result === 'empty'
              ? entry.kind === 'task'
                ? 'Enter a task description.'
                : 'Write a note before saving.'
              : 'Could not save. Your text is still here. Try again.',
        );
    }
  };
  return {
    text,
    canSubmit:
      Boolean(text.trim()) || (entry.kind === 'note' && Boolean(baseline)),
    change,
    error,
    saving: saving || busy,
    confirm,
    attempted,
    close,
    submit,
    cancelConfirm: () => setConfirm(null),
    discard: () => {
      composerDrafts.delete(key);
      onClose();
    },
    keepDraftAndClose: onClose,
    useLatest: () => {
      const current = quickEntryWriter.currentNote(entry.date);
      setBaseline(current);
      setText(current);
      composerDrafts.delete(key);
      setConfirm(null);
    },
  };
}
