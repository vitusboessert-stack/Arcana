import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clearSave, defaultSave, ensureDailyRecord, loadSave, persistSave, shiftDate, today } from '../src/engine/game.ts';
import { STORE_KEY } from '../src/types/arcana.ts';
import { draftSave } from '../src/engine/saveDraft.ts';

test('large saves persist journal edits, task changes, undo and recovery', () => {
  const data = new Map();
  const writes = [];
  globalThis.localStorage = {
    getItem: key => data.get(key) ?? null,
    setItem(key, value) { data.set(key, value); writes.push(key); },
    removeItem: key => data.delete(key),
  };
  const save = defaultSave();
  const date = today();
  for (let i = 0; i < 365; i++) ensureDailyRecord(save, shiftDate(date, -i));
  save.todos = ['a', 'b'].map(id => ({id, title:id, priority:'B', done:false, dueDate:date}));
  persistSave(save);
  writes.length = 0;
  const edited = draftSave(save);
  ensureDailyRecord(edited, date).note = 'New 🪶';
  edited.todos.pop();
  edited.todos[0].title = 'Updated';
  persistSave(edited);
  assert.deepEqual(writes, [STORE_KEY+'-changes', STORE_KEY+'-backup-changes']);
  assert.equal(loadSave().todos.length, 1);
  assert.equal(loadSave().todos[0].title, 'Updated');
  assert.equal(loadSave().dailyHistory[date].note, 'New 🪶');
  data.set(STORE_KEY+'-changes', '{');
  assert.equal(loadSave().todos[0].title, 'Updated');
  persistSave(save);
  assert.deepEqual(loadSave().todos.map(t => t.title), ['a','b']);
  assert.equal(loadSave().dailyHistory[date].note, save.dailyHistory[date].note);
  clearSave();
  assert.equal(data.size, 0);
});
