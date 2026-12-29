import {test} from 'node:test';
import assert from 'node:assert/strict';
import {activeNotes,accents} from '../src/engine/preferences.ts';
import {hydrate,defaultSave} from '../src/engine/game.ts';
import {villageClimate} from '../src/engine/village.ts';

const note={text:'A little reminder',paper:2,pin:1,seal:3,days:0,expires:0};
test('palette and customized notice survive a save round trip',()=>{
  for(const accent of Object.keys(accents)){
    const raw={...defaultSave(),accent,boardNotes:[note]};
    const saved=hydrate(JSON.parse(JSON.stringify(raw)));
    assert.equal(saved.accent,accent);
    assert.deepEqual(saved.boardNotes,[note]);
  }
});
test('expiry boundary, permanent notes and invalid backups',()=>{
  const timed={...note,days:1,expires:1000};
  assert.deepEqual(activeNotes([timed,note],999),[timed,note]);
  assert.deepEqual(activeNotes([timed,note],1000),[note]);
  const save=hydrate({...defaultSave(),accent:'unknown',boardNotes:[null,{...note,seal:42},timed]});
  assert.equal(save.accent,'Arcane Lavender');
  assert.deepEqual(save.boardNotes,[]);
});
test('Gazette seasons follow village calendar',()=>{
  assert.deepEqual(['03','06','09','12'].map(m=>villageClimate('2026-'+m+'-01').season),['spring','summer','autumn','winter']);
});
