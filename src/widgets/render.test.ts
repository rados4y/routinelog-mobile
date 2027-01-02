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
import { statusPalette } from '../theme/habitStatus';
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
      expect(props.find((p) => p.backgroundColor === '#f7f8fa')).toMatchObject({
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
  it('keeps category rails invariant and uses corner diamonds only for pending optional habits', () => {
    const now = new Date('2026-10-17T12:00:00');
    const habit = routine({ kind: 'weeklyTarget', days: [6, 7], count: 1 });
    for (const status of ['pending', 'done', 'skipped', 'missed'] as const) {
      const model = todayWidgetModel(
        [habit],
        status === 'pending'
          ? []
          : [createLog(habit, '2026-10-17', status, now)],
        now,
      );
      expect(model.items[0]?.color).toBe(categoryColors[habit.category]);
      const props = widgetProps(
        buildWidgetTree(createElement(TodayWidget, { model, height: 500 })),
      );
      const svg = props
        .map((p) => p.svgString)
        .filter((value): value is string => typeof value === 'string')
        .join('');
      expect(svg.includes('fill="' + statusPalette.optional + '"')).toBe(
        status === 'pending',
      );
      expect(svg).not.toContain('stroke-dasharray');
      expect(svg).toContain('<circle');
      expect(svg).toContain(
        status === 'pending' ? statusPalette.optional : statusPalette[status],
      );
      const texts = props
        .map((p) => p.text)
        .filter((value): value is string => typeof value === 'string');
      expect(
        texts.some((value) => /^(Must|Should|Required|Optional)\b/.test(value)),
      ).toBe(false);
    }
    const required = todayWidgetModel(
      [habit],
      [],
      new Date('2026-10-18T12:00:00'),
    );
    const props = widgetProps(
      buildWidgetTree(
        createElement(TodayWidget, { model: required, height: 500 }),
      ),
    );
    expect(required.items[0]?.priority).toBe('must');
    expect(
      props.some(
        (p) =>
          typeof p.svgString === 'string' &&
          p.svgString.includes('fill="' + statusPalette.optional + '"'),
      ),
    ).toBe(false);
  });
  it('opens the displayed day, statistics and editing overlays directly, without expanded actions or Postpone', () => {
    const now = new Date(2026, 10, 4, 12);
    const task = createTask('one-off', '2026-11-04', 'Buy bread', now);
    for (const date of ['2026-11-03', '2026-11-04', '2026-11-05']) {
      const model = todayWidgetModel(
        [routine()],
        [],
        now,
        date,
        [{ date, content: 'A note' }],
        [{ ...task, date }],
      );
      for (const height of [110, 145, 260, 420]) {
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
          props.find((p) => p.accessibilityLabel === `Open ${date} in app`),
        ).toMatchObject({
          clickAction: 'OPEN_URI',
          clickActionData: { uri: model.openDayUrl },
        });
        expect(
          props.some(
            (p) =>
              p.clickAction === 'expand' ||
              p.clickAction === 'task_postpone' ||
              p.clickAction === 'task_undo_postpone',
          ),
        ).toBe(false);
        expect(
          props.find((p) => p.accessibilityLabel === 'Open task: Buy bread'),
        ).toMatchObject({
          clickAction: 'OPEN_URI',
          clickActionData: { uri: model.tasks[0]!.openUrl },
        });
        expect(
          props.find((p) => p.accessibilityLabel === 'Open daily note: A note'),
        ).toMatchObject({
          clickAction: 'OPEN_URI',
          clickActionData: { uri: model.note.openUrl },
        });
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
        clickAction: 'OPEN_URI',
        clickActionData: { uri: model.tasks[0]!.openUrl },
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
  it('shows an amber corner clock for carried tasks at every height with independent, date-guarded actions', () => {
    const now = new Date(2026, 10, 4, 12);
    const task = createTask('late', '2026-11-02', 'Late task', now);
    const model = todayWidgetModel([], [], now, '2026-11-04', [], [task]);
    for (const height of [110, 145, 260, 420]) {
      const props = widgetProps(
        buildWidgetTree(createElement(TodayWidget, { model, height })),
      );
      expect(props.some((p) => p.text === '2d late')).toBe(false);
      expect(props.find((p) => p.text === 'Late task')).toMatchObject({
        maxLines: 2,
      });
      expect(
        props.some(
          (p) =>
            typeof p.svgString === 'string' &&
            p.svgString.includes('M25 22.5V25l1.8 1.2'),
        ),
      ).toBe(true);
      expect(
        props.some(
          (p) =>
            typeof p.accessibilityLabel === 'string' &&
            p.accessibilityLabel.includes('Overdue by 2 days'),
        ),
      ).toBe(true);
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
      ).toMatchObject({ clickAction: 'OPEN_URI' });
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
          const panel = props.find((p) => p.backgroundColor === '#f7f8fa');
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
      clickAction: 'OPEN_URI',
      clickActionData: { uri: model.items[0]!.openUrl },
    });
    expect(props.find((p) => p.clickAction === 'cycle')).toMatchObject({
      clickActionData: model.items[0]!.click,
    });
    expect(
      props.find(
        (p) => p.accessibilityLabel === 'Open daily note: Remember this day',
      ),
    ).toMatchObject({
      clickAction: 'OPEN_URI',
      clickActionData: { uri: model.note.openUrl },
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

describe('widget row separators', () => {
  it('draws separators only between routines and between tasks, never after a singleton or final row', () => {
    const now = new Date(2026, 10, 4, 12);
    for (const routineCount of [0, 1, 2, 3]) {
      for (const taskCount of [0, 1, 2, 3]) {
        const routines = Array.from({ length: routineCount }, (_, index) => ({
          ...routine(),
          id: `routine-${index}`,
        }));
        const tasks = Array.from({ length: taskCount }, (_, index) =>
          createTask(`task-${index}`, '2026-11-04', `Task ${index}`, now),
        );
        const model = todayWidgetModel(
          routines,
          [],
          now,
          '2026-11-04',
          [],
          tasks,
        );
        for (const height of [110, 260, 480]) {
          const props = widgetProps(
            buildWidgetTree(createElement(TodayWidget, { model, height })),
          );
          expect(
            props.filter(
              (p) =>
                typeof p.borderWidth === 'object' &&
                p.borderWidth !== null &&
                'bottom' in p.borderWidth &&
                p.borderWidth.bottom === 1,
            ),
          ).toHaveLength(
            Math.max(0, routineCount - 1) + Math.max(0, taskCount - 1),
          );
          expect(
            props.find((p) => p.backgroundColor === '#f7f8fa'),
          ).toMatchObject({ height });
        }
      }
    }
  });
});
