import { AVATAR_BACKDROPS, COSMETICS, ITEMS, LEGACY_BACKDROP_COUNT, type HeroSave } from '../types/arcana';

export function selectCosmetic(save: HeroSave, id: string, purchase: boolean) {
  const appearance = COSMETICS.find((item) => item.id === id);
  const backdrop = AVATAR_BACKDROPS.find((item) => item.id === id);
  const outfit = ITEMS.find((item) => item.id === id);
  const cost = appearance?.cost ?? backdrop?.cost ?? outfit?.cost;
  const collection = appearance ? save.ownedCosmetics : backdrop ? (save.ownedBackdrops ??= []) : save.owned;
  if (cost === undefined || (!appearance && !backdrop && !outfit)) return false;
  if (!collection.includes(id) && backdrop?.cost !== 0) {
    if (!purchase || save.gold < cost || cost <= 0) return false;
    save.gold -= cost;
    collection.push(id);
  }
  if (appearance) {
    if (save.activeCosmetics[appearance.type] === id) delete save.activeCosmetics[appearance.type];
    else save.activeCosmetics[appearance.type] = id;
  } else if (backdrop) {
    const index = LEGACY_BACKDROP_COUNT + AVATAR_BACKDROPS.indexOf(backdrop);
    save.avatar.bg = save.avatar.bg === index ? 0 : index;
  } else if (outfit) {
    if (!save.costumeMode) save.costume = { ...save.equipped, ...save.costume };
    save.costumeMode = true;
    if (save.costume[outfit.slot] === id) delete save.costume[outfit.slot];
    else save.costume[outfit.slot] = id;
  }
  return true;
}

