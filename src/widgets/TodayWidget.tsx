'use no memo';
import {
  FlexWidget,
  ListWidget,
  SvgWidget,
  TextWidget,
} from 'react-native-android-widget';
import type { TodayWidgetModel } from './model';
import { TaskWidgetRow } from './TaskWidgetRow';
import { RoutineWidgetRow } from './RoutineWidgetRow';
import { WidgetSection } from './WidgetSection';
import type { WidgetView } from './viewState';

const chevron = (next: boolean) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="28" viewBox="0 0 24 28"><path d="${next ? 'M8 5l9 9-9 9' : 'M16 5l-9 9 9 9'}" fill="none" stroke="#202020" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const openSvg =
  '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M10 5H5v14h14v-5" fill="none" stroke="#bd315b" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

export function TodayWidget({
  model,
  notice,
  height = 260,
}: {
  model: TodayWidgetModel;
  notice?: string;
  height?: number;
  view?: WidgetView;
}) {
  const headerHeight = 44;
  const noticeHeight = notice ? (height < 150 ? 18 : 24) : 0;
  // Every collection row must fit even in the launcher's minimum 110dp height.
  const rowHeight = Math.max(
    1,
    Math.min(40, height - headerHeight - 1 - noticeHeight),
  );
  const sectionHeight = Math.min(28, rowHeight);
  return (
    <FlexWidget
      style={{ width: 'match_parent', height: 'match_parent' }}
      accessibilityLabel={
        model.isToday ? 'RoutineLog today' : `RoutineLog ${model.label}`
      }
    >
      <FlexWidget
        style={{
          width: 'match_parent',
          height,
          backgroundColor: '#f7f8fa',
          borderRadius: 22,
          overflow: 'hidden',
        }}
      >
        <FlexWidget
          style={{
            width: 'match_parent',
            height: headerHeight,
            flexDirection: 'row',
            alignItems: 'center',
            paddingLeft: 12,
          }}
        >
          <FlexWidget
            style={{
              flex: 1,
              width: 0,
              height: 'match_parent',
              justifyContent: 'center',
            }}
            clickAction="today"
            clickActionData={model.navigation}
            accessibilityLabel={
              model.isToday
                ? "Today. Refresh today's routines"
                : 'Return to today'
            }
          >
            <TextWidget
              text={
                model.isToday
                  ? `Today · ${model.label.split(' ').slice(1).join(' ')}`
                  : model.label
              }
              maxLines={1}
              truncate="END"
              style={{ fontSize: 14, color: '#242831' }}
            />
          </FlexWidget>
          {(['previous_day', 'next_day'] as const).map((action) => (
            <FlexWidget
              key={action}
              style={{
                width: 40,
                height: headerHeight,
                alignItems: 'center',
                justifyContent: 'center',
              }}
              clickAction={action}
              clickActionData={model.navigation}
              accessibilityLabel={
                action === 'previous_day' ? 'Previous day' : 'Next day'
              }
            >
              <SvgWidget
                svg={chevron(action === 'next_day')}
                style={{ width: 18, height: 22 }}
              />
            </FlexWidget>
          ))}
          <FlexWidget
            style={{
              width: 44,
              height: headerHeight,
              alignItems: 'center',
              justifyContent: 'center',
              borderLeftWidth: 1,
              borderLeftColor: '#dfe1e6',
            }}
            clickAction="OPEN_URI"
            clickActionData={{ uri: model.openDayUrl }}
            accessibilityLabel={`Open ${model.date} in app`}
          >
            <SvgWidget svg={openSvg} style={{ width: 19, height: 19 }} />
          </FlexWidget>
        </FlexWidget>
        <FlexWidget
          style={{
            width: 'match_parent',
            height: 1,
            backgroundColor: '#e1e3e7',
          }}
        />
        {!!notice && (
          <TextWidget
            text={notice}
            maxLines={height < 150 ? 1 : 2}
            style={{
              height: noticeHeight,
              fontSize: 10,
              color: '#666666',
              paddingHorizontal: 12,
            }}
          />
        )}
        <FlexWidget style={{ width: 'match_parent', flex: 1 }}>
          <ListWidget>
            <WidgetSection
              title="Routines"
              count={`${model.done}/${model.items.length}`}
              addUrl={model.canAddTask ? model.addRoutineUrl : undefined}
              height={sectionHeight}
            />
            {model.items.map((item, index) => (
              <RoutineWidgetRow
                key={item.id}
                item={item}
                showDivider={index < model.items.length - 1}
                model={model}
                height={rowHeight}
              />
            ))}
            {!model.items.length && (
              <TextWidget
                text="No routines for this day"
                style={{
                  height: Math.min(22, rowHeight),
                  fontSize: 11,
                  color: '#808793',
                  paddingHorizontal: 12,
                }}
              />
            )}
            <WidgetSection
              title="Tasks"
              count={`${model.tasks.filter((task) => task.done).length}/${model.tasks.length}`}
              addUrl={model.canAddTask ? model.addTaskUrl : undefined}
              height={sectionHeight}
            />
            {model.tasks.map((task, index) => (
              <TaskWidgetRow
                key={task.id}
                task={task}
                showDivider={index < model.tasks.length - 1}
                height={rowHeight}
                isToday={model.isToday}
              />
            ))}
            {!model.tasks.length && (
              <TextWidget
                text="No tasks for this day"
                style={{
                  height: Math.min(22, rowHeight),
                  fontSize: 11,
                  color: '#808793',
                  paddingHorizontal: 12,
                }}
              />
            )}
            <FlexWidget
              style={{
                width: 'match_parent',
                height: rowHeight,
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: '#f0f1f3',
                paddingLeft: 12,
              }}
            >
              <SvgWidget
                svg={
                  '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"><path d="M5 3h14v18H5Zm3 5h8m-8 4h8m-8 4h5" fill="none" stroke="#757e8b" stroke-width="1.8"/></svg>'
                }
                style={{ width: 15, height: 15, marginRight: 8 }}
              />
              <FlexWidget
                style={{
                  flex: 1,
                  width: 0,
                  height: 'match_parent',
                  justifyContent: 'center',
                }}
                clickAction="OPEN_URI"
                clickActionData={{ uri: model.note.openUrl }}
                accessibilityLabel={
                  model.note.preview
                    ? `Open daily note: ${model.note.preview}`
                    : 'Add daily note'
                }
              >
                <TextWidget
                  text="Daily note"
                  maxLines={1}
                  style={{ fontSize: 10, color: '#68717c', fontWeight: '600' }}
                />
                <TextWidget
                  text={model.note.preview || 'Tap to add a daily note'}
                  maxLines={1}
                  truncate="END"
                  style={{
                    fontSize: 12,
                    color: model.note.preview ? '#303641' : '#808793',
                  }}
                />
              </FlexWidget>
              <FlexWidget
                style={{
                  width: 44,
                  height: 'match_parent',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                clickAction="OPEN_URI"
                clickActionData={{ uri: model.note.addUrl }}
                accessibilityLabel="Add daily note"
              >
                <TextWidget
                  text="+"
                  style={{ fontSize: 23, color: '#bd315b' }}
                />
              </FlexWidget>
            </FlexWidget>
          </ListWidget>
        </FlexWidget>
      </FlexWidget>
    </FlexWidget>
  );
}
