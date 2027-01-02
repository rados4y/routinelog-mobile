'use no memo';
import { FlexWidget, SvgWidget, TextWidget } from 'react-native-android-widget';
import type { TodayWidgetModel } from './model';
import { statusSvg, statusIconSize } from '../theme/habitStatus';
export function TaskWidgetRow({
  task,
  height,
  showDivider,
  isToday,
}: {
  task: TodayWidgetModel['tasks'][number];
  height: number;
  showDivider: boolean;
  isToday: boolean;
}) {
  const size = statusIconSize(Math.min(24, Math.max(18, height - 14)));
  return (
    <FlexWidget
      style={{
        width: 'match_parent',
        height,
        flexDirection: 'row',
        alignItems: 'center',
        borderBottomWidth: showDivider ? 1 : 0,
        borderBottomColor: '#e1e3e7',
      }}
    >
      <FlexWidget
        clickAction="OPEN_URI"
        clickActionData={{ uri: task.openUrl }}
        accessibilityLabel={`Open task: ${task.description}`}
        style={{
          flex: 1,
          width: 0,
          height: 'match_parent',
          flexDirection: 'row',
          alignItems: 'center',
          paddingLeft: 12,
          paddingRight: 6,
        }}
      >
        <FlexWidget style={{ flex: 1, width: 0 }}>
          <TextWidget
            text={task.description}
            maxLines={height >= 40 ? 2 : 1}
            truncate="END"
            style={{
              fontSize: 13,
              color: task.done ? '#858a92' : '#242831',
            }}
          />
        </FlexWidget>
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
        <SvgWidget
          svg={statusSvg(task.done ? 'done' : 'pending', {
            task: true,
            overdue: task.delayDays > 0,
          })}
          style={{ width: size, height: size }}
        />
      </FlexWidget>
    </FlexWidget>
  );
}
