import {test} from 'node:test';
import assert from 'node:assert/strict';
import {defaultSave,hydrate,shiftDate} from '../src/engine/game.ts';
import {travelerQuest,meetTraveler} from '../src/engine/village.ts';
import {recordWork} from '../src/engine/encounters.ts';

test('traveler counts new work, expires and pays once',()=>{
  const s=defaultSave();
  const day=['2026-12-24','2026-12-25','2026-12-26'].find(d=>travelerQuest(s,d).visiting);
  const gold=s.gold;
  s.todoChecks=10;
  meetTraveler(s,day);
  s.habitChecks+=2;
  meetTraveler(s,day);
  assert.equal(s.gold,gold);
  s.todoChecks++;
  assert.equal(travelerQuest(s,day).progress,3);
  const expired=hydrate(JSON.parse(JSON.stringify(s)));
  meetTraveler(expired,shiftDate(day,1));
  assert.equal(expired.gold,gold);
  meetTraveler(s,day);
  meetTraveler(s,day);
  assert.equal(s.gold,gold+25);
  assert.equal(travelerQuest(s,shiftDate(day,3)).accepted,false);
});
test('only the last preparation step queues a reveal',()=>{
  const work={sessions:3,habits:9,tasks:5,minutes:60,progress:0,sources:[]};
  const check=()=>recordWork(work,'Stone Guardian','2026-12-24','2026-12-23',{source:'habit'});
  check();
  assert.equal(work.revealPending,true);
  delete work.revealPending;
  check();
  assert.equal(work.revealPending,undefined);
});
