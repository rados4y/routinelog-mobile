import { createElement } from 'react';
import { describe, expect, it, vi } from 'vitest';
import {
  buildWidgetTree,
  type WidgetTree,
} from 'react-native-android-widget/src/api/build-widget-tree';
import { TodayWidget } from './TodayWidget';
import { todayWidgetModel } from './model';
import { routine } from '../test/fixtures';
import { createTask } from '../domain/task';
import { suggestionColor, suggestionPath } from '../theme/suggestion';
import { categoryColors } from '../theme/colors';
import { createLog } from '../domain/log';

// Use the real widget serializer and primitives, without loading the RN runtime.
vi.mock('react-native-android-widget', async () => ({
  ...(await import('react-native-android-widget/src/widgets/FlexWidget')),
  ...(await import('react-native-android-widget/src/widgets/ListWidget')),
  ...(await import('react-native-android-widget/src/widgets/TextWidget')),
  ...(await import('react-native-android-widget/src/widgets/SvgWidget')),
}));
vi.mock('react-native', () => ({ Image: { resolveAssetSource: vi.fn() } }));

function widgetNodes(tree: WidgetTree): WidgetTree[] {
  return [tree, ...(tree.children ?? []).flatMap(widgetNodes)];
}
function widgetProps(tree: WidgetTree): Record<string, unknown>[] {
  return widgetNodes(tree)
    .map((node) => node.props)
    .filter(
      (value): value is Record<string, unknown> =>
        typeof value === 'object' && value !== null,
    );
}

describe('native widget rendering', () => {
  it('keeps all sections and items in one scrolling list at every widget height, without tabs', () => {
    const now = new Date(2026, 10, 4, 12);
    const task = createTask('compact-task', '2026-11-04', 'Compact task', now);
    const model = todayWidgetModel(
      [routine()],
      [],
      now,
      '2026-11-04',
      [{ date: '2026-11-04', content: 'Compact note' }],
      [task],
    );
    for (const height of [110, 145, 176, 260, 399, 400, 500]) {
      const tree = buildWidgetTree(
        createElement(TodayWidget, {
          model,
          height,
          view: { date: model.date, viewedOn: model.navigation.viewedOn },
        }),
      );
      const props = widgetProps(tree);
      expect(props.filter((p) => p.clickAction === 'section')).toHaveLength(0);
      expect(props.find((p) => p.backgroundColor === '#f1f1f1')).toMatchObject({
        height,
      });
      const lists = widgetNodes(tree).filter(
        (node) => node.type === 'ListWidget',
      );
      expect(lists).toHaveLength(1);
      const content = widgetProps(lists[0]!);
      expect(
        content
          .map((p) => p.text)
          .filter((text) =>
            ['Routines', 'Tasks', 'Daily note'].includes(String(text)),
          ),
      ).toEqual(['Routines', 'Tasks', 'Daily note']);
      for (const label of [
        `Open routine: ${model.items[0]!.name}`,
        'Open task: Compact task',
        'Open daily note: Compact note',
      ])
        expect(content.some((p) => p.accessibilityLabel === label)).toBe(true);
      for (const label of ['Add task', 'Add daily note'])
        expect(
          content.find((p) => p.accessibilityLabel === label),
        ).toMatchObject({ clickAction: 'OPEN_URI' });
      expect(content.some((p) => p.clickAction === 'cycle')).toBe(true);
      expect(content.some((p) => p.clickAction === 'task_toggle')).toBe(true);
      expect(content.some((p) => p.clickAction === 'previous_day')).toBe(false);
      expect(props.some((p) => p.clickAction === 'previous_day')).toBe(true);
    }
  });
  it('uses a purple solid line and diamond before suggested names, without written priority labels', () => {
    const now = new Date('2026-10-17T12:00:00');
    const must = { ...routine(), id: 'required', name: 'Required routine' };
    const should = {
      ...routine({ kind: 'weeklyTarget', days: [6, 7], count: 1 }),
      id: 'suggested',
      name: 'Suggested routine',
    };
    const model = todayWidgetModel([must, should], [], now);
    const tree = buildWidgetTree(
      createElement(TodayWidget, { model, height: 500 }),
    );
    const props = widgetProps(tree);
    expect(model.items.find((item) => item.id === must.id)?.color).toBe(
      categoryColors[must.category],
    );
    expect(model.items.find((item) => item.id === should.id)?.color).toBe(
      suggestionColor,
    );
    const optionalRow = widgetNodes(tree).find(
      (node) =>
        typeof node.props === 'object' &&
        node.props !== null &&
        'accessibilityLabel' in node.props &&
        node.props.accessibilityLabel === `Open routine: ${should.name}`,
    );
    const content = widgetProps(optionalRow!);
    expect(
      content.some(
        (item) => item.width === 3 && item.backgroundColor === suggestionColor,
      ),
    ).toBe(true);
    const diamondIndex = content.findIndex(
      (item) =>
        typeof item.svgString === 'string' &&
        item.svgString.includes(suggestionPath),
    );
    expect(diamondIndex).toBeGreaterThan(-1);
    expect(diamondIndex).toBeLessThan(
      content.findIndex((item) => item.text === should.name),
    );
    expect(
      props.filter(
        (item) =>
          typeof item.svgString === 'string' &&
          item.svgString.includes(suggestionPath),
      ),
    ).toHaveLength(1);
    const text = props
      .map((item) => item.text)
      .filter((value): value is string => typeof value === 'string');
    expect(text).toContain(must.name);
    expect(text).toContain(should.name);
    expect(text.some((value) => /^(Must|Should)\b/.test(value))).toBe(false);
    expect(model.addTaskUrl).toBe(
      'routinelog-composer://compose?kind=task&date=2026-10-17',
    );
  });
  it('restores category colours and removes the suggestion mark after a result or when a weekly goal becomes required', () => {
    const now = new Date('2026-10-17T12:00:00');
    const habit = routine({ kind: 'weeklyTarget', days: [6, 7], count: 1 });
    for (const status of ['done', 'skipped', 'missed'] as const) {
      const log = createLog(habit, '2026-10-17', status, now);
      const model = todayWidgetModel([habit], [log], now);
      expect(model.items[0]?.color).toBe(categoryColors[habit.category]);
      const props = widgetProps(
        buildWidgetTree(createElement(TodayWidget, { model, height: 500 })),
      );
      expect(
        props.some(
          (item) =>
            typeof item.svgString === 'string' &&
            item.svgString.includes(suggestionPath),
        ),
      ).toBe(false);
    }
    const required = todayWidgetModel(
      [habit],
      [],
      new Date('2026-10-18T12:00:00'),
    );
    expect(required.items[0]).toMatchObject({
      priority: 'must',
      color: categoryColors[habit.category],
    });
  });
  it('expands items to Edit in app and offers postpone only for unfinished tasks today', () => {
    const now = new Date(2026, 10, 4, 12);
    const task = createTask('one-off', '2026-11-04', 'Buy bread', now);
    for (const date of ['2026-11-03', '2026-11-04', '2026-11-05']) {
      for (const height of [110, 145, 260, 420]) {
        const model = todayWidgetModel(
          [],
          [],
          now,
          date,
          [],
          [{ ...task, date }],
        );
        const props = widgetProps(
          buildWidgetTree(
            createElement(TodayWidget, {
              model,
              height,
              view: {
                date,
                viewedOn: '2026-11-04',
                expanded: { kind: 'task', id: task.id },
              },
            }),
          ),
        );
        expect(
          props.find((p) => p.accessibilityLabel === 'Edit in app'),
        ).toMatchObject({
          clickAction: 'OPEN_URI',
          clickActionData: { uri: model.tasks[0]!.openUrl },
        });
        expect(props.some((p) => p.clickAction === 'task_postpone')).toBe(
          date === '2026-11-04',
        );
        expect(
          props.filter((p) => p.accessibilityLabel === 'Previous day'),
        ).toHaveLength(1);
        expect(
          props.filter((p) => p.accessibilityLabel === 'Next day'),
        ).toHaveLength(1);
      }
    }
  });
  it('renders separate task add, edit and guarded completion actions at every widget height', () => {
    const now = new Date(2026, 10, 4, 12);
    const task = createTask('one-off', '2026-11-04', 'Buy bread', now);
    for (const height of [110, 145, 260, 420]) {
      const model = todayWidgetModel([], [], now, '2026-11-04', [], [task]);
      const props = widgetProps(
        buildWidgetTree(
          createElement(TodayWidget, {
            model,
            height,
            view: {
              date: model.date,
              viewedOn: model.navigation.viewedOn,
            },
          }),
        ),
      );
      expect(
        props.find((item) => item.accessibilityLabel === 'Add task'),
      ).toMatchObject({
        clickAction: 'OPEN_URI',
        clickActionData: { uri: model.addTaskUrl },
      });
      expect(
        props.find(
          (item) => item.accessibilityLabel === 'Open task: Buy bread',
        ),
      ).toMatchObject({
        clickAction: 'expand',
        clickActionData: { ...model.navigation, kind: 'task', id: task.id },
      });
      expect(
        props.find((item) => item.clickAction === 'task_toggle'),
      ).toMatchObject({
        clickActionData: {
          taskId: task.id,
          date: task.date,
          expectedDone: false,
        },
      });
    }
    for (const date of ['2026-11-03', '2026-11-05']) {
      const model = todayWidgetModel(
        [],
        [],
        now,
        date,
        [],
        [{ ...task, date }],
      );
      const props = widgetProps(
        buildWidgetTree(createElement(TodayWidget, { model, height: 500 })),
      );
      expect(props.some((item) => item.clickAction === 'task_toggle')).toBe(
        false,
      );
      expect(
        props.find((item) => item.accessibilityLabel === 'Add task')
          ?.clickAction,
      ).toBe(date > '2026-11-04' ? 'OPEN_URI' : undefined);
    }
  });
  it('shows an amber overdue label for carried tasks at every height with independent, date-guarded actions', () => {
    const now = new Date(2026, 10, 4, 12);
    const task = createTask('late', '2026-11-02', 'Late task', now);
    const model = todayWidgetModel([], [], now, '2026-11-04', [], [task]);
    for (const height of [110, 145, 260, 420]) {
      const props = widgetProps(
        buildWidgetTree(createElement(TodayWidget, { model, height })),
      );
      expect(props.find((p) => p.text === 'Overdue · 2 Nov')).toMatchObject({
        color: '#a46608',
      });
      expect(props.find((p) => p.clickAction === 'task_toggle')).toMatchObject({
        clickActionData: {
          taskId: task.id,
          date: '2026-11-04',
          taskDate: task.date,
          expectedDone: false,
        },
      });
      expect(
        props.find((p) => p.accessibilityLabel === 'Open task: Late task'),
      ).toMatchObject({ clickAction: 'expand' });
    }
    const done = todayWidgetModel(
      [],
      [],
      now,
      '2026-11-04',
      [],
      [{ ...task, done: true }],
    );
    expect(done.tasks).toEqual([]);
    const historical = todayWidgetModel(
      [],
      [],
      now,
      task.date,
      [],
      [{ ...task, done: true }],
    );
    expect(historical.tasks).toHaveLength(1);
    expect(historical.tasks[0]?.delayDays).toBe(0);
  });
  it('fills the same launcher height with zero, one and many routines on every date', () => {
    const now = new Date(2026, 10, 4, 12);
    for (const height of [110, 145, 260, 420]) {
      for (const count of [0, 1, 12]) {
        for (const date of ['2026-11-03', '2026-11-04', '2026-11-05']) {
          const routines = Array.from({ length: count }, (_, index) => ({
            ...routine(),
            id: `routine-${index}`,
          }));
          const model = todayWidgetModel(routines, [], now, date);
          const tree = buildWidgetTree(
            createElement(TodayWidget, {
              model,
              height,
              view: {
                date: model.date,
                viewedOn: model.navigation.viewedOn,
              },
            }),
          );
          const props = widgetProps(tree);
          const panel = props.find((p) => p.backgroundColor === '#f1f1f1');
          expect(panel).toMatchObject({ height });
        }
      }
    }
  });

  it('serializes today, empty and error views with the native widget renderer', () => {
    const now = new Date(2026, 10, 4, 12);
    const model = todayWidgetModel([routine()], [], now);
    for (const props of [
      { model },
      { model: todayWidgetModel([], [], now) },
      { model, notice: 'Could not refresh' },
      { model, height: 110, notice: 'Could not refresh' },
    ]) {
      const tree = buildWidgetTree(createElement(TodayWidget, props));
      expect(JSON.stringify(tree)).toContain('RoutineLog');
    }
  });
  it('keeps date navigation available while historical and future rows are read-only', () => {
    const now = new Date(2026, 10, 4, 12);
    for (const date of ['2026-11-03', '2026-11-05']) {
      const model = todayWidgetModel([routine()], [], now, date);
      const tree = buildWidgetTree(
        createElement(TodayWidget, { model, height: 500 }),
      );
      const json = JSON.stringify(tree);
      expect(json).toContain('previous_day');
      expect(json).toContain('next_day');
      expect(json).toContain('Return to today');
      expect(json).not.toContain('"clickAction":"cycle"');
      expect(json).toContain('Open routine:');
      expect(json).toContain('Add daily note');
    }
  });
  it('gives routine names, status controls and notes separate actions in the actual native tree', () => {
    const now = new Date(2026, 10, 4, 12);
    const r = routine();
    const model = todayWidgetModel([r], [], now, '2026-11-04', [
      { date: '2026-11-04', content: 'Remember this day' },
    ]);
    const props = widgetProps(
      buildWidgetTree(createElement(TodayWidget, { model, height: 500 })),
    );
    expect(
      props.find((p) => p.accessibilityLabel === `Open routine: ${r.name}`),
    ).toMatchObject({
      clickAction: 'expand',
      clickActionData: { ...model.navigation, kind: 'routine', id: r.id },
    });
    expect(props.find((p) => p.clickAction === 'cycle')).toMatchObject({
      clickActionData: model.items[0]!.click,
    });
    expect(
      props.find(
        (p) => p.accessibilityLabel === 'Open daily note: Remember this day',
      ),
    ).toMatchObject({
      clickAction: 'expand',
      clickActionData: { ...model.navigation, kind: 'note', id: 'note' },
    });
    for (const height of [110, 145, 260]) {
      expect(() =>
        buildWidgetTree(
          createElement(TodayWidget, {
            model,
            height,
            notice: 'Saving changes',
          }),
        ),
      ).not.toThrow();
    }
  });
});
