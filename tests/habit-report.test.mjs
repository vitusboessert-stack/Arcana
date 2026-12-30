import { test } from 'node:test';
import assert from 'node:assert/strict';
import { habitRecord } from '../src/engine/habitHistory.ts';

const h = {
  id: 'a',
  createdDate: '2026-12-01',
  rhythm: 'daily',
  kind: 'bad',
  slips: ['2026-12-03'],
  doneDates: [],
  skippedDates: ['2026-12-05'],
};
const save = { dailyHistory: {} };

test('clean streak ignores skips and unfinished today, resets immediately on a slip', () => {
  const r = habitRecord(save, h, '2026-12-07');
  assert.deepEqual(
    r.days.map((d) => d.state),
    ['active', 'active', 'slip', 'active', 'skip', 'active', 'open'],
  );
  assert.deepEqual([r.current, r.best, r.success, r.failed], [2, 2, 4, 1]);
  const slip = habitRecord(
    save,
    { ...h, slips: [...h.slips, '2026-12-07', '2026-12-07'] },
    '2026-12-07',
  );
  assert.deepEqual([slip.current, slip.failed], [0, 2]);
});
test('good habit respects historical schedules and pending today', () => {
  const r = habitRecord(
    { dailyHistory: { '2026-12-03': { habitPlan: [] } } },
    { ...h, kind: 'good', slips: [], doneDates: ['2026-12-02', '2026-12-04'] },
    '2026-12-06',
  );
  assert.deepEqual([r.current, r.best, r.success, r.failed], [2, 2, 2, 1]);
});
