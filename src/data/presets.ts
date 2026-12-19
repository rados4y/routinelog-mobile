import type { RoutineInput } from '../domain/models';

const base = {
  active: true,
  target: null,
  unit: null,
  note: '',
  reminderTime: '08:00',
};
export const referencePresets: { id: string; input: RoutineInput }[] = [
  {
    id: 'preset-book',
    input: {
      ...base,
      name: 'Book: umysł ponad nastrojem',
      icon: '🎓',
      category: 'Rozwój',
      schedule: { kind: 'weekdays', days: [7] },
    },
  },
  {
    id: 'preset-pawel',
    input: {
      ...base,
      name: 'Rozmowa z Pawłem jak u niego jest',
      icon: '💬',
      category: 'Rodzina',
      schedule: {
        kind: 'interval',
        every: 15,
        anchor: '2026-11-02',
        afterCompletion: true,
      },
    },
  },
  {
    id: 'preset-piotrek',
    input: {
      ...base,
      name: 'Rozmowa z Piotrkiem jak u niego jest',
      icon: '💬',
      category: 'Rodzina',
      schedule: {
        kind: 'interval',
        every: 30,
        anchor: '2026-11-02',
        afterCompletion: true,
      },
    },
  },
  {
    id: 'preset-parents',
    input: {
      ...base,
      name: 'Rozmowa z rodzicami jak u nich jest',
      icon: '💬',
      category: 'Rodzina',
      schedule: {
        kind: 'interval',
        every: 15,
        anchor: '2026-11-02',
        afterCompletion: true,
      },
    },
  },
  {
    id: 'preset-dog',
    input: {
      ...base,
      name: 'Wyjście na spacer z psem',
      icon: '🥾',
      category: 'Sport',
      schedule: { kind: 'weeklyTarget', count: 1, days: [1, 2, 3, 4, 5, 6, 7] },
    },
  },
];
