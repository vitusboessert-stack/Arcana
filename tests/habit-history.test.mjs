import {test} from 'node:test';
import assert from 'node:assert/strict';
import {defaultSave, hydrate, resolveDays, shiftDate, today} from '../src/engine/game.ts';
import {habitDay} from '../src/engine/habitHistory.ts';

const now = today();
const day = shiftDate(now,-7);
function fixture() {
  const save = defaultSave();
  save.habits = ['Read','Run'].map(title=>({
    id:title,title,kind:'good',rhythm:'daily',createdDate:day,weekdays:[],doneDates:[],slips:[],streak:0
  }));
  return save;
}
test('an empty schedule differs from a day with no checkmarks',()=>{
  const s=fixture();
  assert.deepEqual(habitDay(s,shiftDate(day,-1),now),[]);
  assert.deepEqual(habitDay(s,day,now).map(r=>r.status),['open','open']);
  s.habits[0].doneDates.push(day);
  s.habits[0].rhythm='weekdays';
  assert.deepEqual(habitDay(s,day,now).map(r=>r.status),['done','open']);
});
test('the resolved day survives rescheduling, archiving and reload',()=>{
  const s=fixture();
  s.lastDay=day;
  s.habits[0].doneDates.push(day);
  resolveDays(s,shiftDate(day,1));
  s.archivedTasks=[s.habits.pop()];
  s.habits[0].rhythm='weekdays';
  const restored=hydrate(JSON.parse(JSON.stringify(s)));
  assert.deepEqual(habitDay(restored,day,now).map(r=>r.status),['done','open']);
});
test('explicit skips and slips remain distinct',()=>{
  const s=fixture();
  s.habits[0].skippedDates=[day];
  s.habits[1].kind='bad';
  s.habits[1].slips.push(day);
  assert.deepEqual(habitDay(s,day,now).map(r=>r.status),['skipped','slip']);
});
