import { ITEMS, type HeroSave, type ClassName } from '../types/arcana';
import { classPets } from './companions';

const tracks: Record<ClassName, string[]> = {
  Mage: ['ember-rod','silkhood','runestaff','nightcloak','celestial-wand','pet','wardbook','star-robe','crystal-orb','astral-halo','moonpendant','astral-archstaff'],
  Knight: ['copper-broadsword','oakshield','iron-halberd','ironhelm','moonblade','pet','steelplate','paladin-helm','sunflare-axe','dragon-kite','gold-crown','obsidian-claymore'],
  Rogue: ['viper-twinblades','starlight-shades','shadowdagger','obsidian-fedora','shadow-leathers','pet','arcane-visor','crimson-katana','ruby-amulet','cyber-trench','shadow-wings','nightfang-kris'],
  Healer: ['olive-wardstaff','glasses','dawnlight-mace','moonpendant','seraph-crozier','pet','ruby-amulet','star-robe','crystal-orb','feather-wings','astral-halo','lumen-relic-staff'],
  Bowman: ['hunter-crossbow','ranger-hat','huntingbow','emerald-tunic','windrunner-longbow','pet','lucky-clover','nightcloak','arcane-visor','crimson-mantle','feather-wings','starfall-arbalest'],
};

export function levelTrack(save: HeroSave) {
  return tracks[save.className].map((_, i) => {
    const level = (i + 1) * 5;
    const claimed = save.levelRewards?.[level];
    const cls = claimed ?? save.className;
    const id = tracks[cls][i];
    const pet = id === 'pet' ? classPets[cls] : undefined;
    const item = ITEMS.find(entry => entry.id === id);
    const gold = item && save.owned.includes(id) && !claimed ? Math.floor(item.cost / 2) : 0;
    return { level, claimed, pet, item, gold };
  });
}

export function claimLevelReward(save: HeroSave, level: number) {
  const reward = levelTrack(save).find(row => row.level === level);
  if (!reward || reward.claimed || level > save.level || (!reward.pet && !reward.item)) return;
  (save.levelRewards ??= {})[level] = save.className;
  if (reward.gold) save.gold += reward.gold;
  else if (reward.item) save.owned.push(reward.item.id);
}
