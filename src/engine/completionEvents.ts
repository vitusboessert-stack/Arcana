import type { HeroSave } from '../types/arcana';
import { earnRewards, favoredTask, today } from './game';

const events = [
  {
    title: { en: 'A Traveler’s Thanks', de: 'Dank eines Reisenden' },
    description: { en: 'A passing traveler shares their coin.', de: 'Ein Reisender teilt seine Münzen mit dir.' },
    gold: 8,
  },
  {
    title: { en: 'Wayside Cache', de: 'Fund am Wegesrand' },
    description: { en: 'You spot a purse beneath a trail marker.', de: 'Unter einem Wegstein liegt ein Münzbeutel.' },
    gold: 12,
  },
  {
    title: { en: 'The Lantern Keeper', de: 'Der Laternenhüter' },
    description: { en: 'The keeper rewards you for helping on the road.', de: 'Der Hüter belohnt deine Hilfe auf dem Weg.' },
    gold: 10,
  },
];

export type CompletionEvent = (typeof events)[number];

export function awardCompletionEvent(save: HeroSave, taskKey: string): CompletionEvent | null {
  // Keep the outcome stable if the player undoes and repeats the same task today.
  const key = `${today()}:${taskKey}`;
  let hash = 2166136261;
  for (const char of key) {
    hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  }
  const roll = hash >>> 0;
  if (roll % 100 >= (favoredTask(save)===taskKey ? 20 : 10)) return null;
  const event = events[Math.floor(roll / 100) % events.length];
  earnRewards(save, 0, event.gold, `${event.title[save.language ?? 'en']} · +${event.gold} Gold`);
  return event;
}
