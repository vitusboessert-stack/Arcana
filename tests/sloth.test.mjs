import {test} from 'node:test';
import assert from 'node:assert/strict';
import {addHabit,completeHabit,defaultSave,hydrate,today} from '../src/engine/game.ts';
import {slothPlan,startSlothDay} from '../src/engine/sloth.ts';

function fixture() {
  const s=defaultSave();
  s.habits=[];
  addHabit(s,'Read ten pages','good','daily',1,[]);
  return s;
}

test('Sloth Day requires a new step for every unfinished positive habit',()=>{
  const s=fixture();
  const id=s.habits[0].id;
  assert.equal(startSlothDay(s,{[id]:'   '}),false);
  assert.equal(startSlothDay(s,{[id]:' Read ten pages '}),false);
  addHabit(s,'Drink water','good','daily',1,[]);
  assert.equal(startSlothDay(s,{[id]:'One line'}),false);
  assert.equal(s.slothDay,undefined);
  s.habits[0].doneDates.push(today());
  assert.equal(startSlothDay(s,{[id]:'One line'}),true);
});

test('Sloth Day survives reload, credits the step once and preserves the normal habit',()=>{
  const s=fixture();
  const id=s.habits[0].id;
  assert.equal(startSlothDay(s,{[id]:'One line'}),true);
  const restored=hydrate(JSON.parse(JSON.stringify(s)));
  assert.equal(restored.slothDay.steps[id],'One line');
  assert.equal(completeHabit(restored,id,'minimal').ok,true);
  assert.equal(completeHabit(restored,id,'full').ok,false);
  assert.ok(restored.habits[0].minimalDates.includes(today()));
  assert.equal(restored.habits[0].title,'Read ten pages');
  assert.equal(restored.habits[0].minimalGoal,undefined);
});

test('Switching views does not clear the three-calendar-day lock',()=>{
  const s=fixture();
  const habit=s.habits[0];
  habit.createdDate='2026-12-30';
  const steps={[habit.id]:'Read one line'};
  assert.equal(startSlothDay(s,steps,'2026-12-30'),true);
  s.slothDay.active=false;
  for(const day of ['2026-12-30','2026-12-31','2027-01-01']){
    assert.equal(startSlothDay(s,steps,day),false);
    assert.equal(slothPlan(s,day).next,'2027-01-02');
  }
  assert.equal(startSlothDay(s,steps,'2027-01-02'),true);
});
