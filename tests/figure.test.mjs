import { test } from 'node:test';
import assert from 'node:assert/strict';
import { standing, lowerBody } from '../src/sprites/figure.ts';
import { traveller } from '../src/sprites/traveller.ts';

const colors = {
  skin: '#ca8651',
  hair: '#231c23',
  iris: '#321b27',
  coat: '#513752',
  cloak: '#51334a',
  trousers: '#332331',
  boot: '#513531',
};
const look = {
  ...colors,
  style: 0,
  eyes: 0,
  beard: 1,
  accessory: 1,
  hood: false,
  halo: true,
  headgear: '',
  eyewear: '',
  weapon: '',
  raised: false,
  offhand: '',
  details: '',
  badge: '',
};

test('standing layers preserve animation pivots and grip order', () => {
  const art = standing({ ...look, raised: true, weapon: '<g id="test-weapon"/>' });
  assert.match(art, /data-rpg-grounded/);
  assert.match(art, /rpg-breath/);
  assert.match(
    art,
    /data-grip-part="palm".*data-grip-part="shaft".*test-weapon.*data-grip-part="fingers"/s,
  );
  assert.doesNotMatch(art, /data-avatar-stubble/);
  assert.notEqual(art, standing({ ...look, eyes: 5, raised: true, weapon: '<g id="test-weapon"/>' }));
  assert.doesNotMatch(standing(look), /data-grip-part/);
});

test('portal faces away from the viewer and sitting changes mantle length', () => {
  const { skin, hair, cloak, coat, trousers, boot } = colors;
  const poses = ['portal', 'camp', 'study'].map((p) =>
    traveller(skin, hair, 0, cloak, coat, trousers, p, 'traveler', boot),
  );
  assert.equal(new Set(poses.map((p) => p.cape)).size, 3);
  assert.notEqual(poses[0].boots, lowerBody(trousers, boot));
  assert.ok(poses[0].boots.includes(boot));
  assert.ok(standing(look).includes(lowerBody(trousers, boot)));
});
