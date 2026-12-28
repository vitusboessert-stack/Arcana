import {test} from 'node:test';
import assert from 'node:assert/strict';
import {defaultSave,hydrate,ensureDailyRecord} from '../src/engine/game.ts';
import {volumes,syncAwards} from '../src/engine/keepsakes.ts';
import {selectFinish} from '../src/engine/house.ts';
import {weekAtFire,firesideGreeting} from '../src/engine/sunday.ts';

test('books retain their colours beyond recent session history',()=>{
  const s=defaultSave();
  s.focus.totalMinutes=1200;
  s.focus.history=[{minutes:10,questTitle:'Read'}];
  s.home.volumes=volumes(s);
  assert.deepEqual(s.home.volumes,[-1,1]);
  s.focus.totalMinutes=1800;
  s.focus.history=[{minutes:20,questTitle:'Design'}];
  assert.deepEqual(volumes(hydrate(s)),[-1,1,2]);
});
test('new finishes and first trophy dates survive reload',()=>{
  const s=defaultSave();
  for(const key of ['bed','window','hearth','petBed']) assert.ok(selectFinish(s,key,2));
  s.habitChecks=100;
  syncAwards(s,'2026-12-02');
  syncAwards(s,'2026-12-03');
  const home=hydrate(s).home;
  assert.equal(home.milestones.habits,'2026-12-02');
  assert.equal(home.finishes.petBed,2);
  s.bossWins=1;
  assert.equal(hydrate(s).home.milestones.boss,'');
});
test('Merlin responds to a quiet week, study, a record and a return',()=>{
  const s=defaultSave();
  s.language='en';
  const day='2026-12-27';
  const greeting=()=>firesideGreeting(s,day,weekAtFire(s,day));
  assert.match(greeting(),/holding your ground/);
  ensureDailyRecord(s,day).focusMinutes=420;
  assert.match(greeting(),/7 hours/);
  ensureDailyRecord(s,'2026-12-19').focusMinutes=300;
  assert.match(greeting(),/record/);
  delete s.dailyHistory['2026-12-19'];
  ensureDailyRecord(s,'2026-12-03').focusMinutes=20;
  assert.match(greeting(),/resting places/);
});
