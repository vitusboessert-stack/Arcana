import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as game from '../src/engine/game.ts';
import {depart, collect} from '../src/engine/village.ts';

function joined(...ids) {
  const save = game.defaultSave();
  for (const [prefix, state] of [['dc', save.dailyChallenges], ['wc', save.weeklyChallenges]]) {
    state.entries = ids.filter(id => id.startsWith(prefix)).map(id => ({
      id, joined: true, done: false, claimed: false, progress: 0,
    }));
  }
  return save;
}

test('expedition trials credit only collected rewards and persist across reloads', () => {
  let save = joined('dc-explore-1', 'wc-explore-4');
  for (let i = 0; i < 4; i++) {
    depart(save, 0);
    const end = save.village.trip.end;
    collect(save, end - 1);
    assert.equal(save.weeklyChallenges.entries[0].progress, i);
    collect(save, end);
    collect(save, end);
    save = game.hydrate(JSON.parse(JSON.stringify(save)));
    assert.equal(save.weeklyChallenges.entries[0].progress, i + 1);
  }
  assert.ok(save.weeklyChallenges.entries[0].done);
  assert.ok(game.claimDailyChallenge(save, 'dc-explore-1').ok);
  assert.ok(!game.claimDailyChallenge(save, 'dc-explore-1').ok);
});

test('Camp preparation counts real completions once for each matching trial', () => {
  const save = joined('dc-habit-3','dc-priority-a','dc-todo-2','wc-focus-100','wc-clean-5','wc-boss-dmg-260');
  game.addHabit(save, 'Read', 'good', 'daily', 1, []);
  const h = save.habits[0];
  h.priority = 'A';
  save.todos.push({id:'write', title:'Write', priority:'A', done:false});
  for (let i = 0; i < 2; i++) {
    game.completeHabit(save, h.id);
    game.completeTodo(save, 'write');
  }
  game.startFocusSession(save, 25, 'free', '', 'Read', 'Knowledge');
  save.focus.active.startedAt -= 1500001;
  game.completeFocusSession(save);
  assert.deepEqual(save.dailyChallenges.entries.map(e => e.progress), [1,2,1]);
  const [minutes, sessions, attack] = save.weeklyChallenges.entries;
  assert.equal(minutes.progress,25);
  assert.equal(sessions.progress,1);
  assert.ok(attack.progress > 0);
});
