import {test} from 'node:test';
import assert from 'node:assert/strict';
import {renderToStaticMarkup} from 'react-dom/server';
import {DockMeters, taskMeter} from '../src/components/DockMeters.tsx';

test('dock counts actionable tasks and keeps today’s completions in the total',()=>{
  const day='2026-12-29';
  const habit={kind:'good',createdDate:day,rhythm:'daily',doneDates:[]};
  const save={
    habits:[habit,{...habit,skippedDates:[day]},{...habit,kind:'bad'}],
    todos:[{dueDate:''},{dueDate:'2026-12-28'},{dueDate:'2026-12-30'},
      {done:true,completedOn:'2026-12-28'},{skippedDates:[day]}],
    dailyHistory:{}
  };
  assert.deepEqual(taskMeter(save,day),{remaining:3,total:3});
  habit.doneDates.push(day);
  Object.assign(save.todos[0],{done:true,completedOn:day});
  assert.deepEqual(taskMeter(save,day),{remaining:1,total:3});
  save.todos.shift();
  save.dailyHistory[day]={todosCompleted:1};
  assert.deepEqual(taskMeter(save,day),{remaining:1,total:3});
  assert.deepEqual(taskMeter({habits:[],todos:[],dailyHistory:{}},day),{remaining:0,total:0});
});

test('the dock starts a new day with scheduled tasks open and applies queued damage once', async () => {
  const {defaultSave, resolveDays, shiftDate, today} = await import('../src/engine/game.ts');
  const save = defaultSave();
  const day = today();
  const yesterday = shiftDate(day, -1);
  save.lastDay = yesterday;
  save.habits = Array.from({length:9}, (_,i) => ({
    id:String(i), title:'Habit '+i, kind:'good', rhythm:'daily', createdDate:yesterday,
    doneDates:[yesterday], streak:1, slips:[], weekdays:[]
  }));
  save.todos = [];
  save.encounter = {started:yesterday, progress:1, partial:true};
  save.damageQueued = 35;
  const initialHp = save.bossHp;
  assert.deepEqual(taskMeter(save,yesterday), {remaining:0,total:9});
  resolveDays(save,day);
  assert.deepEqual(taskMeter(save,day), {remaining:9,total:9});
  assert.match(renderToStaticMarkup(DockMeters({save})), /aria-valuetext="9\/9"/);
  assert.equal(save.bossHp, initialHp-35);
  resolveDays(save,day);
  assert.equal(save.bossHp, initialHp-35);
});
