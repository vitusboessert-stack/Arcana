import {test} from 'node:test';
import assert from 'node:assert/strict';
import {taskMeter} from '../src/components/DockMeters.tsx';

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
