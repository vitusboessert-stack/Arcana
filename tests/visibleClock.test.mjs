import {test} from 'node:test';
import assert from 'node:assert/strict';
import {visibleClock} from '../src/engine/visibleClock.ts';

test('visible clock aligns to deadlines, sleeps in background and catches up without replay', t => {
  const timers = new Map();
  const win = Object.assign(new EventTarget(), {
    setTimeout(fn, delay) { timers.set(fn, delay); return fn; },
    clearTimeout(id) { timers.delete(id); },
  });
  const doc = new EventTarget();
  globalThis.window = win;
  globalThis.document = doc;
  t.after(() => { delete globalThis.window; delete globalThis.document; });
  let now = 1400;
  t.mock.method(Date, 'now', () => now);
  const calls = [];
  const stop = visibleClock(() => calls.push(Date.now()), 1000, 5150);
  assert.deepEqual([...timers.values()], [750]);
  now = 2160;
  [...timers.keys()][0]();
  assert.deepEqual([...timers.values()], [990]);
  doc.hidden = true;
  doc.dispatchEvent(new Event('visibilitychange'));
  win.dispatchEvent(new Event('focus'));
  assert.equal(timers.size, 0);
  now = 70000;
  doc.hidden = false;
  doc.dispatchEvent(new Event('visibilitychange'));
  assert.deepEqual(calls, [2160, 70000]);
  assert.deepEqual([...timers.values()], [150]);
  stop();
  win.dispatchEvent(new Event('pageshow'));
  assert.equal(timers.size, 0);
  assert.equal(calls.length, 2);
});
