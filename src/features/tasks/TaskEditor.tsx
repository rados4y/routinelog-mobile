import { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { Text, TextInput, View } from 'react-native';
import { Sheet } from '../../components/Sheet';
import { Button } from '../../components/Button';
import { localDate, dateLabel } from '../../domain/dates';
import {
  maxTaskLength,
  postponedTaskDate,
  type DailyTask,
} from '../../domain/task';
import { useRoutines } from '../../store/useRoutines';
import { colors, common } from '../../theme';
import {
  useRevealInput,
  useRevealSection,
} from '../../components/KeyboardAwareScrollView';
import { useTaskPostpone } from './useTaskPostpone';
import { create } from 'zustand';
import { TaskActionRow, type TaskEditorAction } from './TaskActionRow';
import { TaskTiming } from './TaskTiming';

// Inline editors can unmount on a date/section change. Keep unsubmitted text
// in UI state until Save or an explicit discard; it is never synchronized.
const useTaskEditorDrafts = create<{
  values: Record<string, string>;
  edit(key: string, value: string): void;
  clear(key: string): void;
}>((set) => ({
  values: {},
  edit: (key, value) =>
    set((state) => ({ values: { ...state.values, [key]: value } })),
  clear: (key) =>
    set((state) => {
      const values = { ...state.values };
      delete values[key];
      return { values };
    }),
}));

function DescriptionInput({
  value,
  onChangeText,
  onSubmit,
  disabled,
}: {
  value: string;
  onChangeText(value: string): void;
  onSubmit(value: string): void;
  disabled: boolean;
}) {
  const input = useRef<TextInput>(null);
  const section = useRef<View>(null);
  const reveal = useRevealInput();
  const revealSection = useRevealSection();
  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      let timer: ReturnType<typeof setTimeout> | undefined;
      let attempts = 0;
      const activate = () => {
        if (cancelled) return;
        revealSection(section.current, () => {
          if (cancelled) return;
          input.current?.focus();
          timer = setTimeout(() => {
            if (!cancelled && !input.current?.isFocused() && ++attempts < 6)
              activate();
          }, 150);
        });
      };
      const frame = requestAnimationFrame(activate);
      return () => {
        cancelled = true;
        cancelAnimationFrame(frame);
        clearTimeout(timer);
      };
    }, [revealSection]),
  );
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      // Native autofocus can precede the JS onFocus handler inside a Modal.
      if (input.current?.isFocused()) reveal(input.current);
    });
    return () => cancelAnimationFrame(frame);
  }, [reveal]);
  return (
    <View ref={section}>
      <TextInput
        ref={input}
        multiline={false}
        returnKeyType="done"
        submitBehavior="submit"
        accessibilityLabel="Task description"
        accessibilityHint="Press Enter or Done to save."
        placeholder="Type a task and press Enter"
        placeholderTextColor={colors.muted}
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={(event) => onSubmit(event.nativeEvent.text)}
        editable={!disabled}
        maxLength={maxTaskLength}
        textAlignVertical="center"
        onFocus={() => reveal(input.current)}
        onSelectionChange={() => reveal(input.current)}
        onContentSizeChange={() => reveal(input.current)}
        onBlur={() => reveal(null, input.current)}
        style={{
          color: colors.text,
          backgroundColor: colors.panelSecondary,
          borderRadius: 10,
          paddingHorizontal: 10,
          paddingVertical: 8,
          height: 44,
          fontSize: 15,
        }}
      />
    </View>
  );
}

export function TaskEditor({
  date,
  task,
  onClose,
  inline = false,
}: {
  date: string;
  task?: DailyTask;
  onClose(): void;
  inline?: boolean;
}) {
  const draftKey = task?.id ?? `new-${date}`;
  const description =
    useTaskEditorDrafts((state) => state.values[draftKey]) ??
    task?.description ??
    '';
  const setDescription = (value: string) =>
    useTaskEditorDrafts.getState().edit(draftKey, value);
  const finish = () => {
    useTaskEditorDrafts.getState().clear(draftKey);
    onClose();
  };
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [discard, setDiscard] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submitLock = useRef(false);
  const [submitting, setSubmitting] = useState(false);
  const saving = useRoutines((state) => state.saving);
  const saveTask = useRoutines((state) => state.saveTask);
  const deleteTask = useRoutines((state) => state.deleteTask);
  const postpone = useTaskPostpone((state) => state.postpone);
  const close = () =>
    description !== (task?.description ?? '') ? setDiscard(true) : finish();
  const submit = async (value = description) => {
    if (submitLock.current || saving || !value.trim()) return;
    submitLock.current = true;
    setSubmitting(true);
    setDescription(value);
    setError(null);
    if (await saveTask(date, value, task?.id)) finish();
    else {
      submitLock.current = false;
      setSubmitting(false);
      setError('Could not save this task. Your text is still here. Try again.');
    }
  };
  const actions: TaskEditorAction[] = [
    {
      label: task ? 'Save task' : 'Add task',
      caption: task ? 'Save' : 'Add task',
      icon: 'check',
      tone: 'primary',
      disabled: saving || !description.trim(),
      onPress: () => void submit(),
    },
    ...(inline
      ? ([
          {
            label: 'Close',
            icon: 'close',
            disabled: saving,
            onPress: close,
          },
        ] satisfies TaskEditorAction[])
      : []),
    ...(task && !task.done
      ? ([
          {
            label: `Postpone → ${dateLabel(postponedTaskDate(task.date, localDate()), { weekday: 'short', day: 'numeric' })}`,
            caption: 'Postpone',
            disabled: saving,
            onPress: () =>
              void (async () => {
                if (
                  description !== task.description &&
                  !(await saveTask(date, description, task.id))
                )
                  return;
                if (await postpone(task.id, task.date)) finish();
              })(),
          },
        ] satisfies TaskEditorAction[])
      : []),
    ...(task
      ? ([
          {
            label: 'Delete task',
            icon: 'trash',
            tone: 'danger',
            disabled: saving,
            onPress: () => setConfirmDelete(true),
          },
        ] satisfies TaskEditorAction[])
      : []),
  ];
  const content = (
    <>
      {task && <TaskTiming taskId={task.id} date={task.date} />}
      {!inline && (
        <Text style={common.small}>
          {dateLabel(date, { weekday: 'long', day: 'numeric', month: 'long' })}
        </Text>
      )}
      <DescriptionInput
        value={description}
        disabled={submitting}
        onSubmit={(value) => void submit(value)}
        onChangeText={(value) => {
          setDescription(value);
          setError(null);
        }}
      />
      {error && (
        <Text accessibilityRole="alert" style={common.small}>
          {error}
        </Text>
      )}
      <TaskActionRow actions={actions} />
      {confirmDelete && (
        <View style={{ gap: 8 }}>
          <Text style={common.text}>
            Delete this task? It will be archived in Notion.
          </Text>
          <Button
            label="Confirm delete task"
            tone="danger"
            disabled={saving}
            onPress={() =>
              void (async () => {
                if (await deleteTask(task!.id)) finish();
                else setError('Could not delete the task. Try again.');
              })()
            }
          />
          <Button label="Keep task" onPress={() => setConfirmDelete(false)} />
        </View>
      )}
      {discard && (
        <View style={{ gap: 8 }}>
          <Text style={common.text}>Discard unsaved task changes?</Text>
          <Button label="Discard changes" onPress={finish} />
          <Button label="Keep editing" onPress={() => setDiscard(false)} />
        </View>
      )}
    </>
  );
  return inline ? (
    <View style={{ gap: 6, paddingBottom: 6 }}>{content}</View>
  ) : (
    <Sheet visible title={task ? 'Edit task' : 'Add task'} onClose={close}>
      {content}
    </Sheet>
  );
}
