import { test } from 'node:test';
import assert from 'node:assert/strict';
import { defaultSave, hydrate } from '../src/engine/game.ts';
import { recovery, deliver, sunday } from '../src/engine/letters.ts';

test('Sunday post uses only closed days, survives reload, and never duplicates on return', () => {
  const save = defaultSave();
  save.language = 'en';
  assert.equal(sunday('2026-12-30'), '2026-12-27');
  deliver(save, '2026-12-27');
  assert.ok(!save.letters?.length);
  save.dailyHistory['2026-12-26'] = { date: '2026-12-26', completedTasks: 4, focusMinutes: 25 };
  save.dailyHistory['2026-12-27'] = { date: '2026-12-27', completedTasks: 99, focusMinutes: 300 };
  deliver(save, '2026-12-27');
  assert.match(save.letters[0].lines.join(' '), /4 completions/);
  assert.doesNotMatch(save.letters[0].lines.join(' '), /300/);
  save.letters[0].read = true;
  const restored = hydrate(save);
  deliver(restored, '2026-12-30');
  assert.equal(restored.letters.length, 1);
  assert.ok(restored.letters[0].read);
});
test('recovery counts missed runs once, ignores skips and unfinished days', () => {
  const s = defaultSave();
  s.language = 'en';
  s.habits = [
    {
      id: 'a',
      title: 'Read',
      kind: 'good',
      createdDate: '2026-12-01',
      rhythm: 'daily',
      doneDates: ['2026-12-03', '2026-12-06', '2026-12-08'],
      skippedDates: ['2026-12-02'],
      slips: [],
    },
  ];
  assert.equal(recovery(s, '2026-12-08'), '');
  assert.match(recovery(s, '2026-12-10'), /2 of 3 breaks \(67%\)/);
  s.routines = [{ id: '1', name: 'AM', ids: ['a'] }];
  s.habits[0].slips = ['2026-12-01'];
  s.habits[0].slipNotes = { '2026-12-01': { cause: 2, note: 'Long day' } };
  const restored = hydrate(s);
  assert.deepEqual(restored.habits[0].slipNotes, s.habits[0].slipNotes);
  assert.deepEqual(restored.routines, s.routines);
});
test('a partial previous week cannot produce a weekly gain', () => {
  const s = defaultSave();
  s.language = 'en';
  s.dailyHistory['2026-12-25'] = { completedTasks: 12, focusMinutes: 25 };
  s.dailyHistory['2026-12-18'] = { completedTasks: 1, focusMinutes: 15 };
  deliver(s, '2026-12-27');
  assert.doesNotMatch(s.letters[0].lines.join(' '), /more .*last week/);
});
