// node --expose-gc --import tsx scripts/stress-save.mjs
import assert from 'node:assert/strict';
import {defaultSave, today, shiftDate, ensureDailyRecord, completeTodo, persistSave, loadSave} from '../src/engine/game.ts';
import {draftSave} from '../src/engine/saveDraft.ts';
import {STORE_KEY} from '../src/types/arcana.ts';

const store = new Map();
let written = 0;
globalThis.localStorage = {
  getItem: key => store.get(key) ?? null,
  setItem(key, value) { written += value.length; store.set(key, value); },
  removeItem: key => store.delete(key),
};
let save = defaultSave();
for (let i = 1; i <= 1095; i++) {
  const day = ensureDailyRecord(save, shiftDate(today(), -i));
  day.entries = Array.from({length: 6}, (_,n) => ({title:'Task '+n}));
  day.completedTasks = 6;
}
save.todos = Array.from({length:500}, (_, i) => ({
  id:'t'+i, title:'Task '+i, dueDate:today(), priority:'B', done:false, domain:'Knowledge',
}));
persistSave(save);
const base = store.get(STORE_KEY);
console.log('Checkpoint characters', base.length);
written = 0;
let fullWrites = 0;
for (let i = 0; i <= 500; i++) {
  if (i % 100 === 0) {
    global.gc?.();
    console.log('Completed', i, 'heap MiB', (process.memoryUsage().heapUsed/1048576).toFixed(2));
  }
  if (i === 500) break;
  save = draftSave(save);
  assert.ok(completeTodo(save, 't'+i).ok);
  persistSave(save);
  fullWrites += 2 * JSON.stringify(save).length;
}
assert.equal(store.get(STORE_KEY), base);
console.log('Mean characters written per completion including backup', written / 500);
console.log('Reduction vs two full JSON writes (%)', (100*(1-written/fullWrites)).toFixed(1));
for (const corrupt of [false, true]) {
  if (corrupt) store.set(STORE_KEY, '{}');
  const restored = loadSave();
  assert.equal(restored.todos.filter(t => t.done).length, 500);
  assert.equal(restored.gold, save.gold);
  assert.deepEqual(restored.dailyHistory, JSON.parse(JSON.stringify(save.dailyHistory)));
}
console.log('Primary and backup recovery OK');
