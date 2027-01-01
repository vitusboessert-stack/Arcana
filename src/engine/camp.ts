import {reserveTaskStake} from './taskExtras';
import type {TaskStakeChoice} from '../types/arcana';
import {availableStep,type Questline} from "./questlines";
import { LIFE_DOMAINS, type HeroSave, type LifeDomain, type TaskPriority, type TodoEffort } from '../types/arcana';
import { isHabitDue, inferDomain, shiftDate, syncDailyQuestBoard, today, uid } from './game';

export interface CampQuest {
  id: number;
  title: string;
  dueDate: string;
  priority: TaskPriority;
  domain: LifeDomain;
}

export function addTodo(save: HeroSave, title: string, dueDate: string, priority: TaskPriority, domain: LifeDomain, timeOfDay: HeroSave['todos'][number]['timeOfDay'] = 'any', effort?: TodoEffort) {
  save.todos.unshift({ addedOn: today(), id: uid(), title, dueDate, originalDeadline:dueDate||undefined, priority, domain, timeOfDay, effort, done: false });
}

export function campQuestKey(title: string) {
  return title.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

export function campQuestConflicts(save: HeroSave) {
  return new Set([...save.habits, ...save.todos].map(({ title }) => campQuestKey(title)));
}

export function parseCampQuests(text: string): CampQuest[] {
  return text.split(/\r?\n|\s+[•▪]\s+/).slice(0, 40).flatMap((line, id) => {
    let title = line.replace(/^\s*(?:(?:[-*•▪]|\d+[.)])\s+)?(?:\[[ xX]\]\s*)?/, '').trim();
    const priority = title.match(/(?:^|\s)(?:!|priority\s+|priorität\s+)([ABC])\b/i);
    if (priority) title = title.replace(priority[0], ' ').trim();
    const category = title.match(/(?:^|\s)#([a-z]+)\b/i);
    const domain = LIFE_DOMAINS.find((item) => item.toLowerCase() === category?.[1].toLowerCase());
    if (category && domain) title = title.replace(category[0], ' ').trim();
    const deadline = title.match(/(?:^|\s)(?:(?:due|bis|by)\s+)?(\d{4}-\d{2}-\d{2}|tomorrow|morgen|today|heute)\s*$/i);
    let dueDate = '';
    if (deadline) {
      const value = deadline[1].toLowerCase();
      if (/^\d/.test(value)) {
        const date = new Date(`${value}T00:00:00Z`);
        if (!Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value) dueDate = value;
      } else if (value === 'tomorrow' || value === 'morgen') {
        dueDate = shiftDate(today(), 1);
      } else {
        dueDate = today();
      }
      if (dueDate) title = title.slice(0, deadline.index).trim();
    }
    title = title.slice(0, 90);
    if (!campQuestKey(title)) return [];
    return [{ id, title, dueDate, priority: (priority?.[1].toUpperCase() ?? 'B') as TaskPriority, domain: domain ?? inferDomain(title) }];
  });
}

export function importCampQuests(save: HeroSave, quests: CampQuest[]) {
  const existing = campQuestConflicts(save);
  let count = 0;
  for (const { title, dueDate, priority, domain } of quests) {
    const clean = title.trim().slice(0, 90);
    const key = campQuestKey(clean);
    if (!key || existing.has(key)) continue;
    addTodo(save, clean, dueDate, priority, domain);
    existing.add(key);
    count += 1;
  }
  if (count) syncDailyQuestBoard(save);
  return count;
}

export function dailyPriorities(save: HeroSave, date: string) {
  const plan = save.campPlanning?.plan;
  const tasks = save.todos.filter(t => (!t.dueDate || t.dueDate <= date) && !t.skippedDates?.includes(date));
  if (plan?.date !== date) return tasks;
  return plan.priorities.flatMap(id => tasks.filter(t => t.id === id));
}

export function campRecap(save: HeroSave, date: string) {
  const tasks = dailyPriorities(save,date).map(({title,done})=>({title,done}));
  const completed = save.dailyHistory[date]?.completedTasks ?? 0;
  const remaining = save.habits.filter(h=>h.kind==='good' && isHabitDue(h,date) && !h.doneDates.includes(date)).length +
    save.todos.filter(t=>!t.done && !t.skippedDates?.includes(date) && (!t.dueDate || t.dueDate<=date)).length;
  return {date,completed,total:completed+remaining,tasks};
}

export function createProject(save:HeroSave,meta:Pick<Questline,'name'|'description'|'deadline'|'domain'|'icon'|'priority'|'repeat'>,ids:string[],titles:string[],stake?:TaskStakeChoice) {
  const selected=save.todos.filter(t=>ids.includes(t.id) && availableStep(save,t));
  const names=titles.map(t=>t.trim()).filter(Boolean);
  if(!meta.name.trim() || !meta.deadline || selected.length!==ids.length || selected.length+names.length<2)return;
  const project:Questline={...meta,name:meta.name.trim(),id:uid(),steps:[]};
  if(stake && !reserveTaskStake(save,project,stake,meta.deadline))return;
  const added:HeroSave["todos"]=[];
  for(const title of names.reverse()){
    addTodo(save,title,meta.deadline,meta.priority??'B',meta.domain);
    added.unshift(save.todos[0]);
  }
  selected.push(...added);
  project.steps=selected.map(({id,title})=>({id,title}));
  (save.questlines??=[]).unshift(project);
  syncDailyQuestBoard(save);
  return project.id;
}
