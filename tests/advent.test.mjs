import {test} from 'node:test';
import assert from 'node:assert/strict';
import {defaultSave,hydrate} from '../src/engine/game.ts';
import {unwrapGift,hangOrnament,ornamentCount} from '../src/engine/village.ts';

test('one gift daily, no duplicate ornaments and continued gold after completion',()=>{
  const s=defaultSave();
  const gold=s.gold;
  for(let day=1;day<=25;day++){
    const date='2026-12-'+String(day).padStart(2,'0');
    unwrapGift(s,date,.42);
    unwrapGift(s,date,.6);
    assert.equal(s.gold,gold+10*day);
  }
  assert.equal(new Set(s.village.ornaments).size,ornamentCount);
  assert.equal(s.village.ornaments.length,ornamentCount);
});
test('ornaments move, swap and return to collection',()=>{
  const s=defaultSave();
  unwrapGift(s,'2026-12-01',0);
  unwrapGift(s,'2026-12-02',0);
  hangOrnament(s,1,0);
  hangOrnament(s,2,1);
  hangOrnament(s,2,0);
  hangOrnament(s,1,4);
  assert.deepEqual(s.village.branches,{1:1,2:0});
  hangOrnament(s,1,undefined);
  hangOrnament(s,3,0);
  assert.deepEqual(s.village.branches,{3:0});
  assert.deepEqual(s.village.ornaments,[0,1]);
  assert.deepEqual(hydrate(JSON.parse(JSON.stringify(s))).village,s.village);
});
