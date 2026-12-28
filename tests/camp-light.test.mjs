import test from 'node:test';
import assert from 'node:assert/strict';
import { campLight } from '../src/engine/campLight.ts';

test('camp lighting is continuous across midnight and the seven phase boundaries', () => {
  assert.deepEqual(campLight(0),campLight(24));
  for (const hour of [5,7,10,15,17,19,21]) {
    const before = campLight(hour - 1/60);
    const after = campLight(hour + 1/60);
    for (const key of ['brightness','lantern','stars','flies','mist']) {
      assert.ok(Math.abs(after[key] - before[key]) < .05, key);
    }
  }
});

test('camp mist, stars, fireflies and lantern follow local time', () => {
  assert.ok(campLight(6).mist > campLight(8).mist);
  assert.equal(campLight(12).mist,0);
  assert.equal(campLight(12).lantern,0);
  assert.ok(campLight(18).lantern < campLight(20).lantern);
  assert.ok(campLight(20).flies > campLight(23).flies);
  assert.ok(campLight(20).stars < campLight(23).stars);
  assert.equal(campLight(12).stars,0);
});
