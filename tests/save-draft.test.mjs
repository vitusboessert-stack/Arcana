import { test } from 'node:test';
import assert from 'node:assert/strict';
import { draftSave, serializeSave } from '../src/engine/saveDraft.ts';
import { STORE_KEY } from '../src/types/arcana.ts';
import {
  defaultSave,
  ensureDailyRecord,
  completeHabit,
  completeTodo,
  resolveDays,
  loadSave,
  persistSave,
  shiftDate,
  today,
} from '../src/engine/game.ts';

const storage = new Map();
globalThis.localStorage = {
  getItem: (key) => storage.get(key),
  setItem: (key, value) => storage.set(key, value),
};

function checkCommit(save) {
  persistSave(save);
  const primary = storage.get(STORE_KEY);
  assert.equal(primary, storage.get(STORE_KEY + '-backup'));
  assert.deepEqual(JSON.parse(primary), JSON.parse(JSON.stringify(save)));
}

test('unchanged days share storage, editing a past journal entry isolates nested records', () => {
  const source = defaultSave();
  const date = shiftDate(today(), -12);
  const past = ensureDailyRecord(source, date);
  past.note = 'A "quote" and a newline\n🌒';
  past.entries = [{ title: 'Read' }];
  ensureDailyRecord(source);
  const toggle = draftSave(source);
  toggle.soundEnabled = !source.soundEnabled;
  checkCommit(toggle);
  assert.equal(toggle.dailyHistory, source.dailyHistory);
  const edit = draftSave(toggle);
  const record = ensureDailyRecord(edit, date);
  record.note = 'Revised';
  record.entries.push({ title: 'Write' });
  assert.equal(ensureDailyRecord(edit, date), record);
  assert.equal(edit.dailyHistory[today()], source.dailyHistory[today()]);
  assert.equal(past.entries.length, 1);
  assert.notEqual(record.note, past.note);
  checkCommit(edit);
  storage.set(STORE_KEY, '{}');
  assert.equal(loadSave().dailyHistory[date].note, 'Revised');
  ensureDailyRecord(edit, date).note = 'Again';
  checkCommit(edit);
  assert.equal(loadSave().dailyHistory[date].note, 'Again');
});

test('habit and todo completion leave previous save usable for undo', () => {
  const s = defaultSave();
  s.habits = [
    {
      id: 'h',
      kind: 'good',
      title: 'Read',
      createdDate: today(),
      rhythm: 'daily',
      doneDates: [],
      slips: [],
      streak: 0,
      priority: 'B',
    },
  ];
  s.todos = [{ id: 't', title: 'Plan', done: false, priority: 'B', dueDate: today() }];
  checkCommit(s);
  const before = JSON.parse(JSON.stringify(s));
  const habit = draftSave(s);
  assert.ok(completeHabit(habit, 'h').ok);
  checkCommit(habit);
  const todo = draftSave(habit);
  assert.ok(completeTodo(todo, 't').ok);
  checkCommit(todo);
  assert.equal(todo.dailyHistory[today()].completedTasks, 2);
  assert.equal(habit.dailyHistory[today()].completedTasks, 1);
  assert.deepEqual(JSON.parse(serializeSave(s)), before);
  checkCommit(draftSave(habit));
  assert.equal(loadSave().dailyHistory[today()].completedTasks, 1);
});

test('rollover can write multiple dates without changing the previous snapshot', () => {
  const s = defaultSave();
  s.lastDay = shiftDate(today(), -3);
  ensureDailyRecord(s, s.lastDay).note = 'Keep';
  const next = draftSave(s);
  resolveDays(next);
  checkCommit(next);
  assert.equal(next.dailyHistory[s.lastDay].note, 'Keep');
  assert.ok(next.dailyHistory[s.lastDay].resolved);
  assert.ok(!s.dailyHistory[s.lastDay].resolved);
  assert.equal(Object.keys(s.dailyHistory).length, 1);
});

test('large completion histories and nested steps remain isolated for undo', () => {
  const source = defaultSave();
  source.habits = Array.from({length: 100}, (_, index) => ({
    id: String(index), title: 'Read', kind: 'good', rhythm: 'daily',
    doneDates: Array.from({length: 365}, (_, i) => shiftDate(today(), -i-1)),
    steps: [{title: 'Chapter'}], slips: [], weekdays: [],
  }));
  const before = JSON.stringify(source);
  const draft = draftSave(source);
  draft.habits[99].doneDates.push(today());
  draft.habits[0].doneDates.pop();
  draft.habits[0].steps[0].checkedOn = today();
  assert.equal(JSON.stringify(source), before);
  assert.deepEqual(JSON.parse(serializeSave(draft)), JSON.parse(JSON.stringify(draft)));
});
