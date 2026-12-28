import type { HeroSave } from '../types/arcana';
import { earnRewards, getIsoWeekKey, shiftDate, today } from './game';

export interface FiresideNote {
  highlight:string;
  intention:string;
  chest?: {gold:number;xp:number};
}

export function sundayEvening(now:Date) {
  return now.getDay()===0 && now.getHours()>=18;
}

export function weekAtFire(save:HeroSave, sunday:string) {
  const days = Array.from({length:7},(_,i)=>shiftDate(sunday,i-6));
  let habits=0, todos=0, minutes=0, gold=0, xp=0, moodSum=0, moods=0;
  const victories=save.bossHistory?.filter(b=>days.includes(b.date)) ?? [];
  let campaignWins=0;
  for (const day of days) {
    const r=save.dailyHistory[day];
    const checked=save.habits.filter(h=>h.kind==='good' && h.doneDates.includes(day)).length;
    const total=r?.completedTasks ?? checked;
    const tasks=Math.min(total,r?.todosCompleted ?? Math.max(0,total-checked));
    habits+=Math.max(checked,total-tasks);
    todos+=tasks;
    const sessions=save.focus.history.filter(f=>f.date===day).reduce((sum,f)=>sum+f.minutes,0);
    const journal=r?.entries?.reduce((sum,e)=>sum+(e.minutes??0),0)??0;
    minutes+=Math.max(r?.focusMinutes??0,sessions,journal);
    campaignWins+=Math.max(r?.campaignWins??0,victories.filter(b=>b.date===day).length);
    gold+=r?.goldEarned ?? 0;
    xp+=r?.xpEarned ?? 0;
    if(r?.journalMood!==undefined){moodSum+=r.journalMood+1;moods++;}
  }
  const weekly=save.weeklyBoss;
  const bosses=campaignWins+Number(weekly.weekKey===getIsoWeekKey(sunday)&&weekly.evaluated&&weekly.hp===0);
  const mood=moods ? Math.round(10*moodSum/moods)/10 : null;
  return {habits,todos,minutes,gold,xp,bosses,mood,moods,victories};
}

export function saveReflection(s:HeroSave,day:string,highlight:string,intention:string,now=new Date()){
  if(!sundayEvening(now)||today(now)!==day||s.fireside?.[day]?.chest) return;
  (s.fireside??={})[day]={highlight:highlight.slice(0,180),intention:intention.slice(0,180)};
}

export function openWeeklyChest(s:HeroSave,day:string,now=new Date()){
  const note=s.fireside?.[day];
  if(!sundayEvening(now)||today(now)!==day||!note?.highlight.trim()||!note.intention.trim()||note.chest) return;
  const week=weekAtFire(s,day);
  const gold=12+Math.min(18,week.habits+week.todos);
  const xp=15+Math.min(25,Math.floor(week.minutes/15)+week.bosses*5);
  note.chest={gold,xp};
  s.weeklyReview.nextWeekGoals=[note.intention.trim(),...s.weeklyReview.nextWeekGoals.filter(g=>g!==note.intention.trim())].slice(0,3);
  earnRewards(s,xp,gold,s.language==='de'?'Wochentruhe':'Weekly Chest');
}

export function firesideGreeting(s:HeroSave,end:string,w=weekAtFire(s,end)){
  const de=s.language==='de';
  const start=shiftDate(end,-6);
  const past=Object.entries(s.dailyHistory).filter(([date])=>date<start);
  const active=past.filter(([,r])=>r.completedTasks||r.focusMinutes);
  if ((w.minutes+w.habits+w.todos)>0 && active.length && active.every(([date])=>date<shiftDate(start,-7)))
    return de?'Auch die längste Reise kennt Rastplätze. Schön, dich wiederzusehen.':'Even the longest journeys have resting places. It is good to see you again.';
  const totals=new Map<string,number>();
  for(const [date,r] of past){
    const week=getIsoWeekKey(date);
    totals.set(week,(totals.get(week)??0)+(r.focusMinutes||0));
  }
  const best=Math.max(0,...totals.values());
  if(best>0 && w.minutes>best) return de?'Dein neuer Wochenrekord an Fokuszeit. Halte kurz inne und genieße diesen Moment.':'A new weekly focus record. You’ve gone further than ever before. Take a moment to remember that.';
  if(w.minutes>=300){
    const hours=(w.minutes/60).toLocaleString(de?'de-DE':'en-GB',{maximumFractionDigits:1});
    return de?hours+' Stunden konzentrierte Arbeit. Wissen wird auf leise Weise zu Kraft.':hours+' hours of focus. Knowledge has a quiet way of becoming power.';
  }
  if((w.mood!==null && w.mood<=2.5)||(!w.minutes && w.todos+w.habits<3))
    return de?'In manchen Wochen geht es darum, durchzuhalten. Auch das braucht Kraft.':'Some weeks are about holding your ground. That, too, takes strength.';
  return '';
}
