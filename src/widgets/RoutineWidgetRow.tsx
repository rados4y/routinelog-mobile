'use no memo';
import { FlexWidget, SvgWidget, TextWidget } from 'react-native-android-widget';
import type { TodayWidgetModel, WidgetRoutine } from './model';
import { nextActionLabel, statusLabels } from '../domain/status';
import { statusSvg, statusIconSize } from '../theme/habitStatus';

export function RoutineWidgetRow({
  item,
  model,
  height,
  showDivider,
}: {
  item: WidgetRoutine;
  model: TodayWidgetModel;
  height: number;
  showDivider: boolean;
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
        style={{
          flex: 1,
          width: 0,
          height: 'match_parent',
          flexDirection: 'row',
          alignItems: 'center',
          paddingLeft: 12,
          paddingRight: 6,
        }}
        clickAction="OPEN_URI"
        clickActionData={{ uri: item.openUrl }}
        accessibilityLabel={`Open routine: ${item.name}`}
      >
        <FlexWidget
          style={{
            width: 3,
            height: Math.min(20, Math.max(16, height - 16)),
            borderRadius: 1.5,
            backgroundColor: item.color,
            marginRight: 10,
          }}
        />
        <FlexWidget style={{ flex: 1, width: 0 }}>
          <TextWidget
            text={item.name}
            maxLines={height < 40 ? 1 : 2}
            truncate="END"
            style={{
              fontSize: 13,
              color: item.status === 'done' ? '#858a92' : '#242831',
            }}
          />
        </FlexWidget>
      </FlexWidget>
      <FlexWidget
        style={{
          width: 44,
          height: 'match_parent',
          alignItems: 'center',
          justifyContent: 'center',
        }}
        clickAction={model.isToday ? 'cycle' : undefined}
        clickActionData={item.click}
        accessibilityLabel={`${item.name}. ${statusLabels[item.status]}. ${!model.isToday ? 'View only' : nextActionLabel(item.status)}${item.status === 'pending' ? `. Priority: ${item.priority === 'suggested' ? 'Optional' : 'Required'}` : ''}`}
      >
        <SvgWidget
          svg={statusSvg(item.status, {
            optional: item.priority === 'suggested',
          })}
          style={{ width: size, height: size }}
        />
      </FlexWidget>
    </FlexWidget>
  );
}
