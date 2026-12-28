import { test } from 'node:test';
import assert from 'node:assert/strict';
import { defaultSave, hydrate } from '../src/engine/game.ts';
import { unlock, depart, collect, prices, reward } from '../src/engine/village.ts';

test('expeditions survive reload, block concurrent trips and grant one reward', () => {
  let save = defaultSave();
  depart(save, 1);
  depart(save, 3);
  assert.equal(save.village, undefined);
  depart(save, 0, 100);
  depart(save, 0, 200);
  save = hydrate(JSON.parse(JSON.stringify(save)));
  const end = save.village.trip.end;
  assert.equal(end, 300100);
  const gold = save.gold;
  collect(save, end - 1);
  assert.equal(save.gold, gold);
  collect(save, end);
  collect(save, end);
  assert.equal(save.gold, gold + reward(0).gold);
  assert.deepEqual(save.village.cleared, [0]);
  depart(save, 1);
  assert.equal(save.village.trip.route, 1);
});

test('locked regions require gold once and begin at their first route', () => {
  const save = defaultSave();
  save.gold = prices[1] - 1;
  unlock(save, 1);
  assert.equal(save.village, undefined);
  save.gold = 2 * prices[1];
  unlock(save, 1);
  unlock(save, 1);
  assert.equal(save.gold, prices[1]);
  depart(save, 4);
  assert.equal(save.village.trip, undefined);
  depart(save, 3);
  assert.equal(save.village.trip.route, 3);
});

test('house finishes persist without changing room levels or older homes', () => {
  const save = defaultSave();
  const rooms = { ...save.home.rooms };
  assert.equal(hydrate(JSON.parse(JSON.stringify(save))).home.finishes, undefined);
  save.home.finishes = { decor: 1, wall: 2, light: 1, vase: 2, shelf: 1, furniture: 2, floor: 1 };
  const loaded = hydrate(JSON.parse(JSON.stringify(save)));
  assert.deepEqual(loaded.home.finishes, save.home.finishes);
  assert.deepEqual(loaded.home.rooms, rooms);
});

test('weekly wins cannot pay a tavern bounty, camp victory pays exactly once', async () => {
  const { discoverBoss, ensureWeeklyBoss, evaluateWeeklyBoss, today, useClassSkill } = await import('../src/engine/game.ts');
  const { acceptBounty, claimBounty } = await import('../src/engine/village.ts');
  let save = defaultSave();
  acceptBounty(save);
  const name = save.village.bounty.name;
  ensureWeeklyBoss(save).hp = 0;
  assert.equal(evaluateWeeklyBoss(save).victory, true);
  assert.equal(claimBounty(save), false);
  save.village.bounty = { name, wins: 0 };
  save = hydrate(JSON.parse(JSON.stringify(save)));
  assert.equal(claimBounty(save), false);
  save.level = 10;
  save.mp = 20;
  discoverBoss(save);
  save.encounter.started = today();
  save.bossHp = 1;
  assert(useClassSkill(save, 1).ok);
  save = hydrate(JSON.parse(JSON.stringify(save)));
  const gold = save.gold;
  assert.equal(claimBounty(save), true);
  assert.equal(claimBounty(save), false);
  assert.equal(save.gold, gold + 50);
});
