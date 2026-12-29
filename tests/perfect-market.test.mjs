import test from 'node:test';
import assert from 'node:assert/strict';
import {completeHabit,completeTodo,defaultSave,hydrate,today,shiftDate} from '../src/engine/game.ts';
import {buyMarketOffer,marketOffers} from '../src/engine/marketDays.ts';

const date=today();
const habit=id=>({id,title:'Read',kind:'good',createdDate:date,rhythm:'daily',weekdays:[],doneDates:[],slips:[],streak:0});
test('only the final due habit grants a star, with a chest every seven stars',()=>{
  const s=defaultSave();
  s.habits=[habit('a'),habit('b'),{...habit('c'),createdDate:shiftDate(date,1)}];
  s.perfectDays=Array.from({length:6},(_,i)=>shiftDate(date,-i-1));
  completeHabit(s,'a');
  assert.equal(s.pendingPerfect,undefined);
  const gold=s.gold;
  const result=completeHabit(s,'b');
  assert.equal(s.gold-gold,result.gold+25);
  const saved=hydrate(s);
  assert.equal(saved.pendingPerfect,7);
  assert.equal(saved.perfectDays.at(-1),date);
  saved.habits.push(habit('d'));
  completeHabit(saved,'d');
  assert.equal(saved.perfectDays.length,7);
  assert.equal(saved.supplies['mystery-chest'],1);
});
test('repeating to-dos carry their streak through reload',()=>{
  const s=defaultSave();
  s.todos=[{id:'t',title:'Buy bread',dueDate:date,done:false,repeat:{rhythm:'daily',weekdays:[],everyDays:1},streak:2}];
  completeTodo(s,'t');
  assert.equal(hydrate(s).todos.find(t=>!t.done).streak,3);
});
test('market offers match weekdays, charge the quote once and reject insufficient funds',()=>{
  for(let day=0;day<7;day++){
    const s=defaultSave(),d=shiftDate('2026-12-20',day);
    const offers=marketOffers(s,d);
    assert.equal(offers.length>0,[0,1,3,6].includes(day));
    if(!offers.length)continue;
    const {item,price}=offers[0];
    s.gold=price-1;
    assert.equal(buyMarketOffer(s,item.id,d),false);
    s.gold=price;
    assert.equal(buyMarketOffer(s,item.id,d),true);
    assert.equal(s.gold,0);
    s.gold=500;
    assert.equal(buyMarketOffer(hydrate(s),offers.at(-1).item.id,d),false);
  }
});
