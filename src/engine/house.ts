import type {HeroSave,HomeState} from '../types/arcana';

type Finish = keyof NonNullable<HomeState['finishes']>;
const prices = {wall:70,floor:50,light:40,vase:30,decor:0,shelf:0,furniture:0,bed:0,petBed:0,window:0,hearth:0};

export function finishOffer(s:HeroSave,key:Finish,index:number){
  const id=key+':'+index;
  const selected=(s.home.finishes?.[key]??0)===index;
  const owned=selected || index===0 || !!s.home.ownedFinishes?.includes(id);
  const locked = index===3 && (key==='furniture' ? s.bossWins<3 : s.focus.totalMinutes<600);
  return {id,selected,locked,cost:owned?0:prices[key]*index};
}

export function selectFinish(s:HeroSave,key:Finish,index:number){
  if(!Number.isInteger(index)||index<0||index>(key==='shelf'||key==='furniture'?3:2)) return false;
  const {id,selected,locked,cost}=finishOffer(s,key,index);
  if(selected||locked||s.gold<cost) return false;
  s.gold-=cost;
  const old=s.home.finishes?.[key];
  const owned=s.home.ownedFinishes??=[];
  if(old && !owned.includes(key+':'+old)) owned.push(key+':'+old);
  if(index && !owned.includes(id)) owned.push(id);
  s.home.finishes={...s.home.finishes,[key]:index};
  return true;
}
