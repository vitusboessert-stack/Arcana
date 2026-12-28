import type { HeroSave } from '../types/arcana';
import { companionCards } from './companions';

export const awards = [
  ['habits','Steady hand','Beständige Hand','Complete 100 habits','100 Habits abschließen'],
  ['study','Scholar','Gelehrte Seele','Focus for 100 hours','100 Stunden fokussieren'],
  ['boss','Champion','Champion','Defeat your first boss','Den ersten Boss besiegen'],
  ['voyage','Legendary voyage','Legendäre Reise','Complete a route in Aetherium','Eine Route in Aetherium abschließen'],
  ['winter','Winter festival','Winterfest','Collect all 24 Advent ornaments','Alle 24 Adventsornamente sammeln'],
  ['pets','Kindred spirits','Seelenverwandte','Collect all available companions','Alle verfügbaren Gefährten sammeln'],
] as const;

export function syncAwards(s:HeroSave, date:string) {
  const earned=s.home.milestones??={};
  const checks=[s.habitChecks>=100,s.focus.totalMinutes>=6000,s.bossWins>0,
    s.village?.cleared?.some(n=>n>=15),s.village?.ornaments?.length===24,
    companionCards(s).every(c=>c.unlocked)];
  awards.forEach(([key],i)=>{
    if(checks[i] && !(key in earned)) earned[key]=date;
  });
}

export const genres=[
  ['University','Studium','#325588',/uni\b|univers|stud|lecture|exam|klausur|lernen|vorlesung/i],
  ['Reading','Lesen','#965639',/read|book|lesen|buch/i],
  ['Creative','Kreativität','#9357a8',/art\b|creativ|kreativ|draw|zeich|musik|music|design|writ|schreib/i],
  ['Work','Arbeit','#47846a',/work|arbeit|office|job|meeting|büro/i],
  ['Projects','Projekte','#dba551',/project|projekt/i],
] as const;

export function volumes(s:HeroSave){
  const count=Math.floor(s.focus.totalMinutes/600);
  const books=s.home.volumes?.slice(0,count)??[];
  if(books.length===count) return books;
  const sessions=[...s.focus.history].reverse();
  let elapsed=s.focus.totalMinutes-sessions.reduce((sum,f)=>sum+f.minutes,0);
  for(const f of sessions){
    const genre=genres.findIndex(g=>g[3].test(f.questTitle));
    while(books.length<Math.floor(elapsed/600)) books.push(-1);
    elapsed+=f.minutes;
    while(books.length<Math.floor(elapsed/600)) books.push(genre<0?4:genre);
  }
  while(books.length<count) books.push(-1);
  return books;
}
