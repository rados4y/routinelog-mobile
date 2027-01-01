'use no memo';
import { FlexWidget, SvgWidget, TextWidget } from 'react-native-android-widget';

export function WidgetSection({
  title,
  count,
  addUrl,
  height,
}: {
  title: string;
  count: string;
  addUrl?: string;
  height: number;
}) {
  return (
    <FlexWidget
      style={{
        width: 'match_parent',
        height,
        flexDirection: 'row',
        alignItems: 'center',
        paddingLeft: 12,
        backgroundColor: title === 'Routines' ? '#eeebf6' : '#e8eef5',
      }}
    >
      <SvgWidget
        svg={`<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"><g fill="none" stroke="${title === 'Routines' ? '#625573' : '#506680'}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${title === 'Routines' ? '<path d="M4 10V5h5m-5 5a8 8 0 0 1 14-4M20 14v5h-5m5-5a8 8 0 0 1-14 4"/>' : '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="m8 12 3 3 5-6"/>'}</g></svg>`}
        style={{ width: 15, height: 15, marginRight: 8 }}
      />
      <FlexWidget style={{ flex: 1, width: 0 }}>
        <TextWidget
          text={title}
          maxLines={1}
          style={{
            fontSize: 11,
            fontWeight: '600',
            color: title === 'Routines' ? '#625573' : '#506680',
          }}
        />
      </FlexWidget>
      <TextWidget
        text={count}
        maxLines={1}
        style={{
          fontSize: 10,
          color: title === 'Routines' ? '#625573' : '#506680',
          marginRight: 6,
        }}
      />
      <FlexWidget
        clickAction={addUrl ? 'OPEN_URI' : undefined}
        clickActionData={{ uri: addUrl }}
        accessibilityLabel={`Add ${title === 'Routines' ? 'routine' : title === 'Tasks' ? 'task' : 'daily note'}`}
        style={{
          width: 44,
          height,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <TextWidget
          text="+"
          style={{ fontSize: 23, color: addUrl ? '#c7355c' : '#bbbbbb' }}
        />
      </FlexWidget>
    </FlexWidget>
  );
}
