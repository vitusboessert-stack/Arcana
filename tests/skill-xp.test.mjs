import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  defaultSave,
  hydrate,
  completeHabit,
  completeTodo,
  allocateSkillXp,
  today,
} from '../src/engine/game.ts';

test('one banked XP per successful task, including saves without a bank', () => {
  const raw = defaultSave();
  delete raw.skillTree.waitingXp;
  const s = hydrate(raw);
  assert.equal(s.skillTree.waitingXp, 0);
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
  assert.ok(completeHabit(s, 'h').ok);
  assert.ok(!completeHabit(s, 'h').ok);
  assert.ok(completeTodo(s, 't').ok);
  assert.equal(hydrate(s).skillTree.waitingXp, 2);
});

test('assign XP up to the next level and keep the remainder', () => {
  const s = defaultSave();
  const tree = s.skillTree;
  tree.domainXp.Strength = 37;
  tree.waitingXp = 10;
  const before = tree.skillPoints;
  allocateSkillXp(s, 'Strength');
  assert.equal(tree.skillPoints, before + 1);
  assert.equal(tree.domainXp.Strength, 0);
  assert.equal(tree.waitingXp, 7);
  allocateSkillXp(s, 'Knowledge');
  allocateSkillXp(s, 'Knowledge');
  assert.equal(tree.domainXp.Knowledge, 7);
  assert.equal(tree.waitingXp, 0);
});
