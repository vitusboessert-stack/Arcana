import {test} from 'node:test';
import assert from 'node:assert/strict';
import {defaultSave,hydrate,shiftDate} from '../src/engine/game.ts';
import {helpBram,innQuest,rememberAnswer,weeklyGuest,villageClimate} from '../src/engine/village.ts';

test('Bram counts only new work and pays just once, even after reload',()=>{
  const s=defaultSave();
  const day='2026-12-27';
  s.habitChecks=30;
  const gold=s.gold;
  helpBram(s,day);
  assert.equal(innQuest(s,day).progress,0);
  helpBram(s,day);
  assert.equal(s.gold,gold);
  s.todoChecks++;
  s.habitChecks++;
  helpBram(s,day);
  const loaded=hydrate(JSON.parse(JSON.stringify(s)));
  helpBram(loaded,day);
  assert.equal(loaded.gold,gold+10);
  assert.ok(innQuest(loaded,day).claimed);
  assert.equal(innQuest(loaded,shiftDate(day,1)).accepted,false);
});

test('trust is personal and only accrues on distinct days',()=>{
  const s=defaultSave();
  rememberAnswer(s,'inn',1,'2026-12-26');
  rememberAnswer(s,'inn',2,'2026-12-26');
  rememberAnswer(s,'nela',1,'2026-12-26');
  assert.equal(s.village.trust.inn.visits,1);
  assert.equal(s.village.conversations.inn,2);
  rememberAnswer(s,'inn',1,'2026-12-27');
  assert.equal(s.village.trust.inn.visits,2);
  assert.equal(s.village.trust.nela.visits,1);
});

test('visitors rotate on Monday, including across a calendar year',()=>{
  assert.notEqual(weeklyGuest('2026-12-27'),weeklyGuest('2026-12-28'));
  assert.equal(weeklyGuest('2026-12-28'),weeklyGuest('2027-01-03'));
});

test('season and weather follow the local day key',()=>{
  assert.deepEqual(['01','04','07','10','12'].map(m=>villageClimate('2026-'+m+'-01').season),
    ['winter','spring','summer','autumn','winter']);
  for(const month of ['01','07']){
    const days=Array.from({length:5},(_,i)=>villageClimate('2026-'+month+'-0'+(i+1)).weather);
    assert.ok(days.includes(month==='01'?'snow':'rain'));
    assert.ok(days.includes('mist'));
  }
});
