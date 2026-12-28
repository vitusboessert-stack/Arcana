import {test} from 'node:test';
import assert from 'node:assert/strict';
import {defaultSave,addHabit,completeHabit,completeTodo} from '../src/engine/game.ts';
import {depart,collect} from '../src/engine/village.ts';

test('a repeated completion cannot credit the same habit or task twice',()=>{
  const s=defaultSave();
  addHabit(s,'Read','good','daily',1,[]);
  s.todos=[{id:'paper',title:'Finish paper',priority:'B',done:false}];
  for(const finish of [()=>completeHabit(s,s.habits[0].id,'full'),()=>completeTodo(s,'paper')]){
    assert.equal(finish().ok,true);
    const before=structuredClone(s);
    assert.equal(finish().ok,false);
    assert.deepEqual(s,before);
  }
});

test('the same expedition can only be collected once',()=>{
  const s=defaultSave();
  depart(s,0,1000);
  const end=s.village.trip.end;
  collect(s,end);
  assert.equal(s.village.trip,undefined);
  const before=structuredClone(s);
  collect(s,end+1);
  assert.deepEqual(s,before);
});
