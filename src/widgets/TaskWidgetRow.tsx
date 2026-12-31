'use no memo';

import { FlexWidget, TextWidget } from 'react-native-android-widget';
import type { TodayWidgetModel } from './model';
import { dateLabel } from '../domain/dates';

export function TaskWidgetRow({
  task,
  height,
  isToday,
  navigation,
}: {
  task: TodayWidgetModel['tasks'][number];
  height: number;
  isToday: boolean;
  navigation: TodayWidgetModel['navigation'];
}) {
  const size = Math.min(24, Math.max(18, height - 14));
  return (
    <FlexWidget
      style={{
        width: 'match_parent',
        height,
        flexDirection: 'row',
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: '#e4e4e4',
      }}
    >
      <FlexWidget
        clickAction="expand"
        clickActionData={{ ...navigation, kind: 'task', id: task.id }}
        accessibilityLabel={`Open task: ${task.description}`}
        style={{
          flex: 1,
          width: 0,
          height: 'match_parent',
          paddingHorizontal: 12,
          justifyContent: 'center',
        }}
      >
        <TextWidget
          text={task.description}
          maxLines={height < 44 || task.delayDays ? 1 : 2}
          truncate="END"
          style={{ fontSize: 13, color: task.done ? '#777777' : '#171717' }}
        />
        {task.delayDays > 0 && (
          <TextWidget
            text={`Overdue · ${dateLabel(task.date, { day: 'numeric', month: 'short' })}`}
            maxLines={1}
            style={{ fontSize: 10, color: '#a46608' }}
          />
        )}
      </FlexWidget>
      <FlexWidget
        clickAction={isToday ? 'task_toggle' : undefined}
        clickActionData={task.click}
        accessibilityLabel={`Task: ${task.description}. ${task.done ? 'Done' : 'Pending'}. ${isToday ? (task.done ? 'Undo task' : 'Complete task') : 'View only'}${task.delayDays ? `. Overdue by ${task.delayDays} ${task.delayDays === 1 ? 'day' : 'days'}` : ''}`}
        style={{
          width: 44,
          height: 'match_parent',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <TextWidget
          text={task.done ? '✓' : ''}
          style={{
            width: size,
            height: size,
            borderRadius: 6,
            textAlign: 'center',
            fontSize: 16,
            color: '#ffffff',
            backgroundColor: task.done ? '#35b67d' : '#dddddd',
          }}
        />
      </FlexWidget>
    </FlexWidget>
  );
}
