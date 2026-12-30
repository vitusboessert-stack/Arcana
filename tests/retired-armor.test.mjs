import { test } from 'node:test';
import assert from 'node:assert/strict';
import { defaultSave, hydrate } from '../src/engine/game.ts';
import { EQUIP_SLOTS, ITEMS } from '../src/types/arcana.ts';

test('removed armor is refunded once and does not displace eyewear', () => {
  const raw = defaultSave();
  raw.owned.push('greentabard', 'royaltabard', 'glasses');
  raw.equipped = { Tabard: 'greentabard', Eyewear: 'glasses' };
  raw.costume = { Tabard: 'royaltabard' };
  const save = hydrate(raw);
  assert.equal(save.gold, raw.gold + 127);
  assert.equal(hydrate(save).gold, save.gold);
  assert.equal(save.equipped.Eyewear, 'glasses');
  assert.ok(!('Tabard' in save.equipped) && !('Tabard' in save.costume));
  assert.ok(!save.owned.some(id => id.endsWith('tabard')));
  assert.ok(!ITEMS.some(item => item.slot === 'Tabard'));
  assert.equal(EQUIP_SLOTS.filter(slot => slot === 'Eyewear').length, 1);
});
