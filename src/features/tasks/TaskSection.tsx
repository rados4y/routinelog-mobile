import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { taskDelayDays, tasksForDate, type DailyTask } from '../../domain/task';
import { useRoutines } from '../../store/useRoutines';
import { common, colors } from '../../theme';
import { TaskEditor } from './TaskEditor';
import { DailySection, dailyStyles } from '../today/DailySection';
import { Icon } from '../../components/Icon';
import { useTaskPostpone } from './useTaskPostpone';
import { Button } from '../../components/Button';
import { dateLabel } from '../../domain/dates';

export function TaskSection({
  date,
  today,
  openRequest,
  taskId,
}: {
  date: string;
  today: string;
  openRequest?: number;
  taskId?: string;
}) {
  const undo = useTaskPostpone((state) => state.undo);
  const restore = useTaskPostpone((state) => state.restore);
  const tasks = useRoutines((state) => state.tasks);
  const saving = useRoutines((state) => state.saving);
  const setTaskDone = useRoutines((state) => state.setTaskDone);
  const selected = tasksForDate(tasks, date);
  const requestedTask = taskId
    ? selected.find((item) => item.id === taskId)
    : undefined;
  const [unavailable] = useState(
    openRequest !== undefined && Boolean(taskId) && !requestedTask,
  );
  const expiredNewRequest =
    openRequest !== undefined && !taskId && date < today;
  // Today keys this section by navigation request. Opening initializes once;
  // incoming sync data never resets the draft while the user is typing.
  const [editor, setEditor] = useState<{ task?: DailyTask } | null>(
    openRequest !== undefined && !unavailable && !expiredNewRequest
      ? { task: requestedTask }
      : null,
  );
  return (
    <DailySection
      title="Tasks"
      count={`${selected.filter((task) => task.done).length}/${selected.length}`}
      addLabel="Add task"
      onAdd={() => setEditor({})}
      disabled={date < today}
    >
      {unavailable && (
        <Text accessibilityRole="alert" style={common.small}>
          That task is no longer available.
        </Text>
      )}
      {expiredNewRequest && (
        <Text accessibilityRole="alert" style={common.small}>
          Select today or a future day to add a task.
        </Text>
      )}
      {!selected.length && (
        <Text style={common.small}>
          {date < today
            ? 'No tasks for this day.'
            : 'No tasks yet. Tap + to add one.'}
        </Text>
      )}
      {selected.map((task) => {
        const delay = taskDelayDays(task, today);
        return (
          <View
            key={task.id}
            testID={`task-${task.id}`}
            style={{
              flexDirection: 'column',
              alignItems: 'stretch',
              borderBottomWidth: 1,
              borderBottomColor: colors.border,
              minHeight: 48,
            }}
          >
            <View style={dailyStyles.row}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Edit task: ${task.description}`}
                accessibilityHint={
                  delay ? `Overdue. Due ${dateLabel(task.date)}` : undefined
                }
                accessibilityState={{ expanded: editor?.task?.id === task.id }}
                onPress={() =>
                  setEditor(editor?.task?.id === task.id ? null : { task })
                }
                style={dailyStyles.body}
              >
                <Icon
                  name={delay ? 'history' : 'notes'}
                  color={delay ? colors.warning : colors.muted}
                  size={20}
                />
                <Text
                  numberOfLines={1}
                  style={[
                    dailyStyles.name,
                    { flex: 1 },
                    task.done && {
                      color: colors.muted,
                      textDecorationLine: 'line-through',
                    },
                  ]}
                >
                  {task.description}
                </Text>
                {delay > 0 && (
                  <Text
                    accessibilityLabel={`Overdue by ${delay} ${delay === 1 ? 'day' : 'days'}`}
                    style={[common.small, { color: colors.warning }]}
                  >
                    {delay}d late
                  </Text>
                )}
                <Icon name="chevronDown" size={14} />
              </Pressable>
              <Pressable
                accessibilityRole="checkbox"
                accessibilityLabel={`Task status: ${task.description}`}
                accessibilityHint={
                  delay ? `Overdue. Due ${dateLabel(task.date)}` : undefined
                }
                accessibilityState={{
                  checked: task.done,
                  disabled: saving || date > today,
                }}
                aria-checked={task.done}
                disabled={saving || date > today}
                onPress={() => void setTaskDone(task.id, !task.done)}
                style={{
                  width: 44,
                  height: 44,
                  alignItems: 'center',
                  justifyContent: 'center',
                  opacity: date > today ? 0.4 : 1,
                }}
              >
                <View
                  style={{
                    width: 27,
                    height: 27,
                    borderRadius: 8,
                    borderWidth: 1,
                    borderColor: task.done
                      ? colors.success
                      : delay
                        ? colors.warning
                        : '#686e78',
                    backgroundColor: task.done
                      ? colors.success
                      : colors.panelSecondary,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text style={{ color: colors.text, fontWeight: '700' }}>
                    {task.done ? '✓' : ''}
                  </Text>
                </View>
              </Pressable>
            </View>
            {editor?.task?.id === task.id && (
              <TaskEditor
                inline
                key={task.id}
                date={task.date}
                task={editor.task}
                onClose={() => setEditor(null)}
              />
            )}
          </View>
        );
      })}
      {editor && !editor.task && (
        <TaskEditor
          inline
          date={date}
          task={editor.task}
          onClose={() => setEditor(null)}
        />
      )}
      {undo && (
        <View style={{ gap: 6, paddingVertical: 8 }}>
          <Text accessibilityRole="alert" style={common.small}>
            Moved to{' '}
            {dateLabel(undo.task.date, {
              weekday: 'short',
              day: 'numeric',
              month: 'short',
            })}
          </Text>
          <Button
            compact
            label="Undo postpone"
            icon="undo"
            onPress={() => void restore()}
            disabled={saving}
          />
        </View>
      )}
    </DailySection>
  );
}
