import {test} from 'node:test';
import assert from 'node:assert/strict';
import {addTodo,createProject} from '../src/engine/camp.ts';
import {defaultSave,completeTodo,today,shiftDate,hydrate,resolveDays,journalEntries} from '../src/engine/game.ts';
import {earlyBird} from '../src/engine/questlines.ts';
import {draftSave} from '../src/engine/saveDraft.ts';

const day=today();
const meta={name:'Thesis',icon:'BookOpen',deadline:shiftDate(day,7),domain:'Knowledge'};
test('only original deadlines qualify, postponing and resetting never increase the reward',()=>{
  const s=defaultSave();
  for(const [days,percent] of [[0,undefined],[1,10],[2,10],[3,20],[6,20],[7,30]]){
    addTodo(s,'Read',shiftDate(day,days),'B','Knowledge');
    const t=s.todos[0];
    t.dueDate=shiftDate(day,25);
    assert.equal(earlyBird(t,day)?.percent,percent);
  }
  assert.equal(earlyBird({dueDate:meta.deadline},day),undefined);
  const save=hydrate(JSON.parse(JSON.stringify(s)));
  const t=save.todos[0];
  const result=completeTodo(save,t.id);
  assert.equal(result.bonus.bird.percent,30);
  assert.equal(result.bonus.bird.xp,Math.round((result.xp-result.bonus.bird.xp)*.3));
  t.done=false;
  assert.equal(completeTodo(save,t.id).bonus,undefined);
});
test('questline crosses each milestone once and persists through daily cleanup',()=>{
  let s=defaultSave();
  s.todoResetMode='clear-all';
  addTodo(s,'One','','B','Discipline');
  const id=s.todos[0].id;
  assert(createProject(s,{...meta,description:'Read the book'},[id],['Two','Three','Four']));
  assert.equal(s.questlines[0].description,'Read the book');
  assert(!createProject(s,meta,[id],['duplicate']));
  const snapshot=s;
  s=draftSave(s);
  const ids=s.questlines[0].steps.map(step=>step.id);
  for(const [i,key] of ids.entries()){
    const result=completeTodo(s,key);
    assert.deepEqual(result.bonus.project.marks,[(i+1)*25]);
    assert.equal(completeTodo(s,key).ok,false);
    if(!i){
      assert(!snapshot.questlines[0].steps[0].done);
      s.lastDay=shiftDate(day,-1);
      resolveDays(s,day);
      s=hydrate(JSON.parse(JSON.stringify(s)));
      assert.equal(s.todos.filter(t=>ids.includes(t.id)).length,3);
    }
  }
  assert.equal(s.questlines[0].completedOn,day);
  assert(s.home.trophies.includes('questline:'+s.questlines[0].id));
  assert.equal(journalEntries(s,day).filter(row=>row.title.includes(meta.name)).length,1);
});
test('two steps earn all four thresholds and actual skill XP',()=>{
  const s=defaultSave();
  createProject(s,meta,[],['One','Two']);
  const [a,b]=s.questlines[0].steps;
  const first=completeTodo(s,a.id);
  assert.deepEqual(first.bonus.project.marks,[25,50]);
  assert.equal(s.skillTree.domainXp.Knowledge,10);
  const second=completeTodo(s,b.id);
  assert.deepEqual(second.bonus.project.marks,[75,100]);
  assert.equal(second.bonus.project.gold,45);
  assert.equal(second.bonus.project.xp,60);
});

test('focus completes a step with the same bonuses and keeps the original order',async()=>{
  const {startFocusSession,completeFocusSession}=await import('../src/engine/game.ts');
  const save=defaultSave();
  createProject(save,meta,[],['First','Second']);
  assert.deepEqual(save.todos.slice(0,2).map(t=>t.title),['First','Second']);
  const first=save.todos[0];
  startFocusSession(save,25,'todo',first.id,first.title,'Knowledge');
  save.focus.active.startedAt-=1500001;
  const result=completeFocusSession(save);
  assert.equal(result.bonus.bird.percent,30);
  assert.deepEqual(result.bonus.project.marks,[25,50]);
});
test('questline priority, one-time stake and next cycle',()=>{
  const s=defaultSave();
  s.gold=100;
  createProject(s,{...meta,priority:'A',repeat:{rhythm:'daily',everyDays:1,weekdays:[]}},[],['One','Two'],{kind:'gold',amount:10});
  assert.equal(s.gold,90);
  const p=s.questlines[0];
  assert(s.todos.filter(t=>p.steps.some(step=>step.id===t.id)).every(t=>t.priority==='A'));
  for(const step of p.steps)completeTodo(s,step.id);
  assert.equal(p.stake,undefined);
  assert.equal(s.questlines.length,2);
  const next=s.questlines[0];
  assert.equal(next.deadline,shiftDate(meta.deadline,1));
  assert.equal(next.stake,undefined);
  assert(next.steps.every(step=>!step.done));
});
