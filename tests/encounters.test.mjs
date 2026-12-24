// node --import tsx --test tests/encounters.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as game from '../src/engine/game.ts';
import { discover, phase, power, recordWork } from '../src/engine/encounters.ts';

test('Camp progress survives reload, travel and week changes, and is archived once', () => {
  let save = game.defaultSave();
  function focus() {
    game.startFocusSession(save, 25, 'free', '', 'Read', 'Knowledge');
    save.focus.active.startedAt -= 1500001;
    assert(game.completeFocusSession(save).ok);
  }
  function habit() {
    game.addHabit(save, 'Read', 'good', 'daily', 1, []);
    const id = save.habits[0].id;
    assert(game.completeHabit(save, id).ok);
    assert(!game.completeHabit(save, id).ok);
  }
  function task() {
    const id = crypto.randomUUID();
    save.todos.push({ id, title: 'Submit', done: false, priority: 'B' });
    assert(game.completeTodo(save, id).ok);
    assert(!game.completeTodo(save, id).ok);
  }
  focus();
  habit();
  task();
  assert.equal(save.damageQueued, 0);
  game.discoverBoss(save);
  for (let i = 0; i < 3; i++) focus();
  for (let i = 0; i < 10; i++) habit();
  for (let i = 0; i < 4; i++) task();
  assert(!save.encounter.started);
  save = game.hydrate(JSON.parse(JSON.stringify(save)));
  task();
  assert.equal(save.encounter.started, game.today());
  assert.equal(save.damageQueued, 0);
  focus();
  assert.equal(save.encounter.progress, 1);
  assert(save.damageQueued > 0);
  save.level = 99;
  assert(game.selectStoryArc(save, 'map-2').ok);
  assert(!save.encounter);
  assert(!save.damageQueued);
  assert(game.selectStoryArc(save, 'map-1').ok);
  assert(save.damageQueued > 0);
  assert.equal(save.encounter.progress, 1);
  save.bossHp = 2;
  save.bossWeekKey = '2020-W01';
  save = game.hydrate(JSON.parse(JSON.stringify(save)));
  assert.equal(save.bossHp, 2);
  game.resolveDays(save, game.today(), true);
  assert(!game.resolveDays(save, game.today(), true));
  save = game.hydrate(JSON.parse(JSON.stringify(save)));
  assert.equal(save.bossHistory.length, 1);
  const [win] = save.bossHistory;
  assert.deepEqual([win.minutes, win.tasks, win.habits, win.days], [100, 5, 10, 1]);
  assert(!save.encounter);
});

test('phase boundaries and armor change damage', () => {
  const name = 'The Stone Guardian';
  const work = discover({}, '2026-12-24');
  work.started = work.discovered;
  assert.deepEqual([100, 61, 60, 26, 25, 1].map(hp => phase(hp,100)), [1,1,2,2,3,3]);
  for (let i = 0; i < 3; i++) {
    const before = power(name, work.progress, 1);
    recordWork(work, name, work.started, '2026-12-23', {source:'focus', minutes:25});
    assert(power(name, work.progress, 1) > before);
  }
  assert.deepEqual([1,2,3].map(p => power(name,work.progress,p)), [120,135,150]);
});

test('Hollow King counts unique consecutive days and resets a broken streak', () => {
  const work = discover({}, '2026-12-20');
  work.started = work.discovered;
  for (const [day, progress] of [[20,1],[20,1],[21,2],[23,1],[24,2],[25,3]]) {
    recordWork(work, 'The Hollow King', '2026-12-'+day, '2026-12-'+(day-1), {source:'habit'});
    assert.equal(work.progress, progress);
  }
});
