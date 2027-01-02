'use no memo';
import { FlexWidget, SvgWidget, TextWidget } from 'react-native-android-widget';
import type { TodayWidgetModel } from './model';
import { statusSvg } from '../theme/habitStatus';
const clock =
  '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="#975f0a" stroke-width="1.8"/><path d="M12 6v6l4 2" fill="none" stroke="#975f0a" stroke-width="1.8"/></svg>';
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
  const size = Math.min(24, Math.max(18, height - 14));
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
            maxLines={1}
            truncate="END"
            style={{
              fontSize: 13,
              color: task.done ? '#858a92' : '#242831',
            }}
          />
        </FlexWidget>
        {task.delayDays > 0 && (
          <FlexWidget
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: '#f6ead1',
              borderRadius: 5,
              paddingHorizontal: 5,
              paddingVertical: 2,
              marginLeft: 5,
            }}
            accessibilityLabel={`Overdue by ${task.delayDays} days`}
          >
            <SvgWidget
              svg={clock}
              style={{ width: 11, height: 11, marginRight: 3 }}
            />
            <TextWidget
              text={`${task.delayDays}d late`}
              style={{ fontSize: 10, fontWeight: '600', color: '#975f0a' }}
            />
          </FlexWidget>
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
