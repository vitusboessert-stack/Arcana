import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseTodo,nextDue,isOverdue} from '../src/engine/todoSchedule.ts';
import {habitProgress} from '../src/engine/habitHistory.ts';
import {defaultSave,hydrate,today,completeTodo,shiftDate,resolveDays} from '../src/engine/game.ts';

test('recognize local German and English dates and times',()=>{
  const base='2026-12-31';
  for(const title of ['Mikroökonomie lernen morgen 16 Uhr','Study tomorrow at 4 pm','Study tomorrow 16:00']) {
    const result=parseTodo(title,base);
    assert.equal(result.date,'2027-01-01');
    assert.equal(result.time,'16:00');
  }
  assert.equal(parseTodo('Read 20 pages',base).time,'');
  assert.equal(parseTodo('Read 20 pages at 4 pm',base).time,'16:00');
  assert.equal(parseTodo('Study Friday at 12 am',base).time,'00:00');
  assert.equal(parseTodo('Study Friday',base).date,'2027-01-01');
});
test('preserve calendar anchors, roll over months and skip missed intervals',()=>{
  const monthly={rhythm:'monthly',anchor:31};
  assert.equal(nextDue('2028-01-31',monthly,'2028-01-31'),'2028-02-29');
  assert.equal(nextDue('2028-02-29',monthly,'2028-02-29'),'2028-03-31');
  assert.equal(nextDue('2026-12-28',{rhythm:'every',everyDays:3},'2027-01-01'),'2027-01-03');
  assert.equal(nextDue('2026-12-28',{rhythm:'weekdays',weekdays:[1,3]},'2026-12-28'),'2026-12-30');
});
test('repeating to-do generates a single fresh occurrence across reset modes',()=>{
  for (const mode of ['clear-done','clear-all','uncheck-all']) {
    const s=defaultSave();
    s.todoResetMode=mode;
    s.todos=[{id:'old',title:'Study',done:false,dueDate:today(),dueTime:'16:00',repeat:{rhythm:'daily',weekdays:[],everyDays:3},steps:[{title:'Open book',checkedOn:today()}]}];
    assert(completeTodo(s,'old').ok);
    assert(!completeTodo(s,'old').ok);
    assert(!completeTodo(s,s.todos[1].id).ok);
    const restored=hydrate(JSON.parse(JSON.stringify(s)));
    resolveDays(restored,shiftDate(today(),1));
    assert.equal(restored.todos.length,1);
    const [next]=restored.todos;
    assert.equal(next.dueDate,shiftDate(today(),1));
    assert.equal(next.dueTime,'16:00');
    assert.equal(next.steps[0].checkedOn,undefined);
    assert.equal(next.done,false);
  }
});
test('calendar dots distinguish no plan, open, partial, complete',()=>{
  const s=defaultSave(), day=today();
  s.habits=[];
  const check=()=>habitProgress(s,day,shiftDate(day,1));
  assert.equal(check(),undefined);
  s.habits=['a','b'].map(id=>({id,kind:'good',rhythm:'daily',createdDate:day,slips:[],doneDates:[]}));
  assert.equal(check(),'none');
  s.habits[0].doneDates.push(day);
  assert.equal(check(),'partial');
  s.habits[1].doneDates.push(day);
  assert.equal(check(),'full');
});

test('only today has an accent dot, which moves at midnight',()=>{
  const s=defaultSave(), day='2026-12-31', next='2027-01-01';
  s.habits=[];
  assert.equal(habitProgress(s,day,day),'today');
  s.habits=[{id:'a',kind:'good',rhythm:'daily',createdDate:day,slips:[],doneDates:[day]}];
  assert.equal(habitProgress(s,day,day),'today');
  assert.equal(habitProgress(s,next,day),undefined);
  assert.equal(habitProgress(s,day,next),'full');
  assert.equal(habitProgress(s,next,next),'today');
  assert.equal(habitProgress(s,'2027-01-02',next),undefined);
});

test('only unfinished to-dos due before today are overdue',()=>{
  const day='2026-12-30';
  const task={done:false,dueDate:'2026-12-29'};
  assert.equal(isOverdue(task,day),true);
  assert.equal(isOverdue({...task,done:true},day),false);
  for(const dueDate of ['',day,'2026-12-31'])assert.equal(isOverdue({...task,dueDate},day),false);
});
