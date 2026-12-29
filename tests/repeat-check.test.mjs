import test from 'node:test';
import assert from 'node:assert/strict';
import {defaultSave,completeTodo,today,shiftDate,hydrate} from '../src/engine/game.ts';
import {showTodoCheck,repeatInterval} from '../src/engine/todoSchedule.ts';

test('carry the check visually until the next due date, without granting another reward',()=>{
  const s=defaultSave(),date=today();
  s.todos=[{id:'a',title:'Study',dueDate:date,repeat:{rhythm:'every',everyDays:3,weekdays:[]},done:false}];
  assert.equal(completeTodo(s,'a').ok,true);
  const next=hydrate(s).todos.find(t=>!t.done);
  assert.equal(next.dueDate,shiftDate(date,3));
  assert.equal(completeTodo(s,next.id).ok,false);
  for(let offset=0;offset<=4;offset++){
    assert.equal(showTodoCheck(next,shiftDate(date,offset)),offset<3);
  }
  assert.equal(showTodoCheck({...next,streak:undefined},date),false);
  assert.equal(repeatInterval(3,false),'3 days');
  assert.equal(repeatInterval(3,true),'3 Tage');
});
