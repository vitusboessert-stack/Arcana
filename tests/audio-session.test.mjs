import { test } from 'node:test';
import assert from 'node:assert/strict';

test('game audio requests mixing before startup and after an iOS interruption', async () => {
  const events = [];
  let mode = 'auto';
  const session = {
    get type() { return mode; },
    set type(value) { mode = value; events.push(value); },
  };
  let context;
  const browser = new EventTarget();
  browser.AudioContext = class {
    state = 'suspended';
    constructor() { context = this; events.push('create'); }
    async resume() { events.push('resume'); this.state = 'running'; }
    createBufferSource() { events.push('silent sound'); }
  };
  globalThis.window = browser;
  Object.defineProperty(navigator, 'audioSession', {value:session, configurable:true});
  try {
    const {unlockAudio, playSfx} = await import('../src/engine/sound.ts');
    browser.dispatchEvent(new Event('pointerdown'));
    playSfx('navigate', false);
    assert.deepEqual(events, []);
    unlockAudio();
    assert.deepEqual(events, ['ambient', 'create', 'resume']);
    context.state = 'interrupted';
    mode = 'auto';
    browser.dispatchEvent(new Event('click'));
    browser.dispatchEvent(new Event('pointerdown'));
    assert.deepEqual(events, ['ambient', 'create', 'resume', 'ambient', 'resume']);
  } finally {
    delete navigator.audioSession;
    delete globalThis.window;
  }
});
