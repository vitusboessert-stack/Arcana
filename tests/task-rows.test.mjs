import test from 'node:test';
import assert from 'node:assert/strict';
import {sameRow} from '../src/components/taskRows.ts';

test('rows survive equivalent drafts and refresh on nested or visible changes', () => {
  const task = {id:'h', title:'Study', steps:[{title:'Read'}], doneDates:['2027-01-01']};
  const check = () => {};
  const before = {task, check, pinned:false};
  const draft = () => ({...before, task:structuredClone(task)});
  assert.ok(sameRow(before, draft()));
  for (const change of [
    row => {row.pinned = true},
    row => {row.check = () => {}},
    row => {row.task.doneDates.push('2027-01-02')},
    row => {row.task.steps[0].checkedOn = '2027-01-02'},
    row => {row.task.steps[0].title = 'Write'},
    row => {row.task.title = 'Sleep'},
  ]) {
    const next = draft();
    change(next);
    assert.equal(sameRow(before, next), false);
  }
});
