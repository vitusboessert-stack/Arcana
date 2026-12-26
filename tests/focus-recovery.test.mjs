import { test } from 'node:test';
import assert from 'node:assert/strict';
import { defaultSave, hydrate, startFocusSession, persistSave, loadSave } from '../src/engine/game.ts';

test('active focus and paused time survive reload and a corrupted primary save', () => {
  const store = new Map();
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: key => store.get(key), setItem: (key, value) => store.set(key, value)
  }});
  const save = defaultSave();
  startFocusSession(save, 45, 'free', '', 'Study', 'Knowledge');
  persistSave(save);
  assert.deepEqual(loadSave().focus.active, save.focus.active);
  save.focus.active.pausedAt = Date.now();
  persistSave(save);
  store.set('arcana-v2-save', '{}');
  assert.deepEqual(loadSave().focus.active, save.focus.active);
});

test('breaks survive reload, expire by wall clock and cannot overlap focus', () => {
  const save = defaultSave();
  save.focus.breakUntil = Date.now() - 1;
  assert.equal(hydrate(save).focus.breakUntil, undefined);
  save.focus.breakUntil = Date.now() + 300000;
  assert.equal(hydrate(save).focus.breakUntil, save.focus.breakUntil);
  startFocusSession(save, 15, 'free', '', 'Study', 'Knowledge');
  assert.equal(save.focus.breakUntil, undefined);
});
