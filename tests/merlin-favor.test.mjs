import {test} from 'node:test';
import assert from 'node:assert/strict';
import {defaultSave,hydrate,today,shiftDate,drawMerlinFavor,favoredTask,completeHabit,completeTodo,discoverBoss} from '../src/engine/game.ts';
import {awardCompletionEvent} from '../src/engine/completionEvents.ts';

const day=today();
function fixture(){
  const s=defaultSave();
  s.habits=[{id:'h',title:'Read',kind:'good',createdDate:day,rhythm:'daily',weekdays:[],doneDates:[],slips:[],streak:0}];
  s.todos=[{id:'t',title:'Study',dueDate:'',done:false}];
  return s;
}
test('daily hit or miss survives reload, edits and undo, expires tomorrow',()=>{
  for(const hit of [true,false]){
    const s=fixture();
    drawMerlinFavor(s,day,()=>hit?0:1/3);
    const loaded=hydrate(JSON.parse(JSON.stringify(s)));
    loaded.habits=[];
    drawMerlinFavor(loaded,day,()=>{throw Error('reroll')});
    assert.equal(favoredTask(loaded),hit?'habit:h':null);
    const tomorrow=shiftDate(day,1);
    assert.equal(favoredTask(loaded,tomorrow),null);
    drawMerlinFavor(loaded,tomorrow,()=>0);
    assert.equal(favoredTask(loaded,tomorrow),'todo:t');
  }
});
test('skip unavailable tasks and wait for an eligible one',()=>{
  const s=fixture();
  s.habits[0].kind='bad';
  s.todos[0].dueDate=shiftDate(day,1);
  drawMerlinFavor(s,day,()=>0);
  assert.equal(s.merlinFavor,undefined);
  s.todos[0].dueDate=day;
  drawMerlinFavor(s,day,()=>0);
  assert.equal(favoredTask(s),'todo:t');
});
for(const [key,complete] of [['habit:h',completeHabit],['todo:t',completeTodo]]){
  test(key+' receives its previewed bonus only once',()=>{
    const s=fixture();
    discoverBoss(s);
    s.encounter.started=day;
    const control=structuredClone(s);
    const rolls=[.1,key==='habit:h'?0:.9];
    drawMerlinFavor(s,day,()=>rolls.shift());
    const preview=s.dailyBoard.quests.find(q=>q.id===key);
    const id=key.split(':')[1];
    const original=complete(control,id);
    const result=complete(s,id);
    assert.equal(result.xp,Math.round(original.xp*1.5));
    assert.equal(result.gold,Math.round(original.gold*1.5));
    assert.equal(result.xp,preview.xpReward);
    assert.equal(result.gold,preview.goldReward);
    assert.equal(s.damageQueued,Math.round(control.damageQueued*1.5));
    assert.equal(complete(s,id).ok,false);
  });
}
test('favor expands the deterministic event roll',()=>{
  for(let i=0;i<100;i++){
    const s=fixture(), key='todo:'+i;
    if(awardCompletionEvent(s,key)) continue;
    s.merlinFavor={date:day,key};
    if(awardCompletionEvent(s,key)) return;
  }
  assert.fail('No additional event');
});
