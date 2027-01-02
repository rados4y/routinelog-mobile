import { Text } from 'react-native';
import { localDate, dateLabel } from '../../domain/dates';
import { taskDelayDays } from '../../domain/task';
import { useRoutines } from '../../store/useRoutines';
import { useNow } from '../../utils/useNow';
import { common, colors } from '../../theme';

export function TaskTiming({ taskId, date }: { taskId: string; date: string }) {
  const now = useNow();
  const task = useRoutines((state) =>
    state.tasks.find((item) => item.id === taskId && item.date === date),
  );
  const delay = task ? taskDelayDays(task, localDate(now)) : 0;
  if (!task || !delay) return null;
  return (
    <Text
      testID="task-overdue-details"
      style={[common.small, { color: colors.warning }]}
    >
      {delay} {delay === 1 ? 'day' : 'days'} overdue · Due{' '}
      {dateLabel(task.date, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })}
    </Text>
  );
}
