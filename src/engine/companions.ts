import type { ClassName, HeroSave, OwnedPet, PetSpriteId } from '../types/arcana';

export interface CompanionDef {
  id: string;
  en: string;
  de: string;
  sprite: PetSpriteId;
  color: string;
  level: number;
  checks?: number;
  minutes?: number;
  cleanDays?: number;
  season?: 'winter' | 'fall';
}

export const classPets: Record<ClassName, CompanionDef> = {
  Mage: { id:'direwolf', en:'Direwolf', de:'Schattenwolf', sprite:'wolf', color:'#766893', level:30 },
  Knight: { id:'ironbear', en:'Iron Bear', de:'Eisenbär', sprite:'bear', color:'#75839b', level:30 },
  Rogue: { id:'duskwing', en:'Duskwing', de:'Nachtflügel', sprite:'raven', color:'#88394f', level:30 },
  Bowman: { id:'mossfox', en:'Moss Fox', de:'Moosfuchs', sprite:'fox', color:'#759163', level:30 },
  Healer: { id:'dawnstag', en:'Dawn Stag', de:'Lichthirsch', sprite:'deer', color:'#d9b76d', level:30 },
};

export const COMPANIONS: CompanionDef[] = [
  { id: 'fox', en: 'Fox', de: 'Fuchs', sprite: 'fox', color: '#d87938', level: 2 },
  { id: 'owl', en: 'Owl', de: 'Eule', sprite: 'owl', color: '#b88a56', level: 4, checks: 10 },
  { id: 'wolf', en: 'Wolf', de: 'Wolf', sprite: 'wolf', color: '#8497b2', level: 6 },
  { id: 'cat', en: 'Cat', de: 'Katze', sprite: 'cat', color: '#8a72ae', level: 8 },
  { id: 'rabbit', en: 'Rabbit', de: 'Kaninchen', sprite: 'bunny', color: '#cba68f', level: 10, checks: 25 },
  { id: 'raven', en: 'Raven', de: 'Rabe', sprite: 'raven', color: '#575279', level: 12, minutes: 120 },
  { id: 'deer', en: 'Deer', de: 'Hirsch', sprite: 'deer', color: '#ac7657', level: 15, cleanDays: 7 },
  { id: 'bear', en: 'Bear', de: 'Bär', sprite: 'bear', color: '#8c5c44', level: 20, checks: 60 },
  { id: 'snowman', en: 'Snowman', de: 'Schneemann', sprite: 'snowman', color: '#d8edf8', level: 1, season: 'winter' },
  { id: 'scarecrow', en: 'Scarecrow', de: 'Vogelscheuche', sprite: 'scarecrow', color: '#e59141', level: 1, season: 'fall' },
];

export function companionQuestCount(save: HeroSave): number {
  return (save.habitChecks || 0) + (save.todoChecks || 0);
}

export function isCompanionSeasonActive(season: 'winter' | 'fall', date = new Date()): boolean {
  const month = date.getMonth();
  return season === 'winter' ? month === 11 || month < 2 : month === 9 || month === 10;
}

function isAvailable(save: HeroSave, pet: CompanionDef, date: Date): boolean {
  if (pet.season && !isCompanionSeasonActive(pet.season, date)) return false;
  if (save.level < pet.level) return false;
  if (pet.checks && companionQuestCount(save) < pet.checks) return false;
  if (pet.minutes && (save.focus?.totalMinutes || 0) < pet.minutes) return false;
  if (pet.cleanDays && (save.cleanDays || 0) < pet.cleanDays) return false;
  return true;
}

function matchesCompanion(pet: OwnedPet | undefined, def: Pick<CompanionDef, 'id' | 'sprite'>): boolean {
  if (Object.values(classPets).some(p => p.id === pet?.id || p.id === def.id)) return pet?.id === def.id;
  return pet?.id === def.id || pet?.sprite === def.sprite || (def.id === 'wolf' && pet?.sprite === 'pup');
}

export function companionCards(save: HeroSave, date = new Date()) {
  const earned = save.levelRewards?.[30];
  const available = earned && classPets[earned] ? [...COMPANIONS, classPets[earned]] : COMPANIONS;
  return available.map((def) => {
    const previous = save.pets.find((pet) => matchesCompanion(pet, def));
    const pet: OwnedPet = {
      id: def.id,
      name: save.language === 'de' ? def.de : def.en,
      sprite: def.sprite,
      color: def.color,
      rarity: 'Common',
      hatched: previous?.hatched ?? date.toISOString().slice(0, 10),
    };
    return { def, pet, unlocked: Boolean(previous) || isAvailable(save, def, date) };
  });
}

export function syncCompanions(save: HeroSave, date = new Date()) {
  const previous = save.pets.find((pet) => pet?.id === save.activePetId);
  save.pets = companionCards(save, date)
    .filter((entry) => entry.unlocked)
    .map(({ pet }) => pet);
  save.activePetId = save.pets.find((pet) => matchesCompanion(previous, pet))?.id ?? null;
}
