import { ITEMS, levelTracks, type HeroSave } from '../types/arcana';
import { classPets } from './companions';

export function levelTrack(save: HeroSave) {
  return levelTracks[save.className].map((_, i) => {
    const level = (i + 1) * 5;
    const claimed = save.levelRewards?.[level];
    const cls = claimed ?? save.className;
    const id = levelTracks[cls][i];
    const pet = id === 'pet' ? classPets[cls] : undefined;
    const item = ITEMS.find(entry => entry.id === `relic-${cls}-${level}`);
    return { level, claimed, pet, item };
  });
}

export function claimLevelReward(save: HeroSave, level: number) {
  const reward = levelTrack(save).find(row => row.level === level);
  if (!reward || reward.claimed || level > save.level || (!reward.pet && !reward.item)) return;
  (save.levelRewards ??= {})[level] = save.className;
  if (reward.item && !save.owned.includes(reward.item.id)) save.owned.push(reward.item.id);
}
