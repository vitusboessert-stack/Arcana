import { memo } from 'react';
import {TaskSymbol} from './TaskPickers';
import type { LifeDomain } from '../types/arcana';
import { AchievementArt } from './AchievementArt';

const topics: [RegExp, string][] = [
  [/wasser|water|hydrat|trink|drink/, 'water'],
  [/buch|bücher|lesen|read|book/, 'book'],
  [/gym|kraft|fitness|workout|train|push.?up|sport|liegestütz/, 'training'],
  [/medit|yoga|achtsam|mindful|breath|atmen/, 'lotus'],
  [/musik|music|piano|klavier|gitar|guitar|sing(en|ing)/, 'music'],
  [/obst|gemüse|fruit|essen|ernähr|meal|healthy|kochen|cook/, 'fruit'],
  [/lauf|jog|run|schritt|steps|walk|spazier|wandern/, 'steps'],
  [/geld|spar(en|ziel)|money|budget|finanz|saving/, 'coin'],
  [/schlaf|sleep|bedtime|ins bett/, 'streak-30'],
  [/journal|schreib|write|writing|tagebuch/, 'create-task'],
  [/fokus|focus|arbeit|deep work|pomodoro/, 'epic-focus-120'],
  [/lern|study|studier|vokabel|language/, 'legendary-skilltree-8'],
  [/hund|dog|katze|pet care/, 'epic-pet-5'],
  [/putzen|clean|aufräum|haushalt/, 'basic-clean-3'],
];

const byDomain: Record<LifeDomain, string[]> = {
  Knowledge: ['epic-quests-50', 'rare-map-3', 'moon-compass', 'book'],
  Strength: ['basic-lvl5', 'rare-lvl10', 'legendary-arsenal-10', 'training'],
  Discipline: ['rare-challenge-1', 'ash-standard', 'focus-1500', 'raid-50'],
  Mindfulness: ['backdrops-4', 'basic-streak-3', 'lotus', 'basic-clean-3'],
};

export const HabitArt = memo(function HabitArt({ title, domain, icon }: { title: string; domain: LifeDomain; icon?:string }) {
  if(icon)return <span className="habit-art ap-custom"><TaskSymbol icon={icon}/></span>;
  const name = title.trim().toLowerCase();
  const match = topics.find(([pattern]) => pattern.test(name));
  const choices = byDomain[domain];
  const hash = Array.from(name).reduce((n, c) => (Math.imul(n, 31) + c.charCodeAt(0)) >>> 0, 0);
  return <span className="habit-art"><AchievementArt id={match?.[1] ?? choices[hash % choices.length]} /></span>;
});
