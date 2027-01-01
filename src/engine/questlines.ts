import type {TaskExtras,TaskPriority,HeroSave,LifeDomain,TodoItem} from '../types/arcana';

export interface Questline {
  id:string;
  name:string;
  description?:string;
  icon:string;
  domain:LifeDomain;
  deadline:string;
  steps:{id:string;title:string;done?:boolean}[];
  priority?:TaskPriority;
  repeat?:TodoItem['repeat'];
  stake?:TaskExtras['stake'];
  completedOn?:string;
}
export type ProjectAward = {
  id:string; name:string; domain:LifeDomain; marks:number[]; count:number;
  xp:number; gold:number; skill:number;
};
export type TaskBonus = {
  bird?:{days:number;percent:number;xp:number};
  project?:ProjectAward;
};

export function earlyBird(todo:TodoItem,date:string) {
  if(todo.done || todo.repeat || !todo.originalDeadline || !todo.dueDate)return;
  // Calendar days, independent of daylight saving. Postponing never raises eligibility.
  const deadline=todo.dueDate<todo.originalDeadline?todo.dueDate:todo.originalDeadline;
  const days=(Date.parse(deadline)-Date.parse(date))/86400000;
  if(days>=1)return {days,percent:days>=7?30:days>=3?20:10};
}

export function projectFor(save:HeroSave,id:string) {
  return save.questlines?.find(p=>!p.completedOn && p.steps.some(step=>step.id===id && !step.done));
}

export function availableStep(save:HeroSave,t:TodoItem) {
  return !t.done && !t.repeat && !t.chainId && !projectFor(save,t.id);
}

export const milestones=[25,50,75,100];
export function prize(mark:number,count:number) {
  if(mark===25)return {gold:15,xp:0,skill:0};
  if(mark===50)return {gold:0,xp:0,skill:10};
  if(mark===75)return {gold:25,xp:20,skill:0};
  const size=Math.min(count,20);
  return {gold:10*size,xp:20*size,skill:0};
}

export function advanceProject(save:HeroSave,t:TodoItem,date:string):ProjectAward|undefined {
  const p=projectFor(save,t.id);
  if(!p)return;
  const n=p.steps.length;
  const before=p.steps.filter(step=>step.done).length;
  const step=p.steps.find(step=>step.id===t.id)!;
  step.done=true;
  step.title=t.title;
  const marks=milestones.filter(m=>before*100<m*n && (before+1)*100>=m*n);
  if(before+1===n)p.completedOn=date;
  if(!marks.length)return;
  const reward={id:p.id,name:p.name,domain:p.domain,marks,count:n,xp:0,gold:0,skill:0};
  for(const mark of marks){
    const {gold,xp,skill}=prize(mark,n);
    reward.gold+=gold;
    reward.xp+=xp;
    reward.skill+=skill;
  }
  return reward;
}
