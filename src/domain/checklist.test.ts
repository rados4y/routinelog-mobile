import { describe, expect, it } from 'vitest';
import { createLog } from './log';
import { historyForRange } from './history';
import { getStats } from './insights';
import { monday, routine } from '../test/fixtures';

describe('completion without retired checklist gates', () => {
  it('completes a legacy routine directly without copying obsolete steps', () => {
    const r = { ...routine(), checklist: [{ id: 'old', text: 'Old step' }] };
    const log = createLog(r, monday, 'done', new Date(`${monday}T12:00:00`));
    expect(log.status).toBe('done');
    expect(log.checklist).toBeUndefined();
  });
  it.each([1, 3])(
    'counts explicit missed once within a closed weekly target of %s',
    (count) => {
      const r = routine({ kind: 'weeklyTarget', count });
      const logs = [
        createLog(r, monday, 'missed', new Date('2026-10-19T12:00:00')),
      ];
      const history = historyForRange(
        [r],
        logs,
        monday,
        '2026-10-18',
        new Date('2026-10-19T12:00:00'),
      );
      expect(
        history
          .filter((entry) => entry.status === 'missed')
          .reduce((sum, entry) => sum + entry.missingCount, 0),
      ).toBe(count);
      expect(getStats([r], logs, new Date('2026-10-18T12:00:00')).missed).toBe(
        1,
      );
    },
  );
});
