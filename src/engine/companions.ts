import type { HeroSave, LifeDomain, OwnedPet, PetSpriteId } from '../types/arcana';

export const COMPANIONS = [
  { id: 'fox', en: 'Fox', de: 'Fuchs', sprite: 'fox', color: '#d87938', level: 2 },
  { id: 'owl', en: 'Owl', de: 'Eule', sprite: 'owl', color: '#b88a56', level: 5, domain: 'Knowledge', goal: 10 },
  { id: 'wolf', en: 'Wolf', de: 'Wolf', sprite: 'wolf', color: '#8497b2', level: 10, domain: 'Strength', goal: 15 },
  { id: 'cat', en: 'Cat', de: 'Katze', sprite: 'cat', color: '#8a72ae', level: 15 },
  { id: 'rabbit', en: 'Rabbit', de: 'Kaninchen', sprite: 'bunny', color: '#cba68f', level: 20, domain: 'Discipline', goal: 20 },
  { id: 'raven', en: 'Raven', de: 'Rabe', sprite: 'raven', color: '#575279', level: 25, minutes: 180 },
  { id: 'deer', en: 'Deer', de: 'Hirsch', sprite: 'deer', color: '#ac7657', level: 30, domain: 'Mindfulness', goal: 30 },
  { id: 'bear', en: 'Bear', de: 'Bär', sprite: 'bear', color: '#8c5c44', level: 40, domain: 'Strength', goal: 60 },
  { id: 'snowman', en: 'Snowman', de: 'Schneemann', sprite: 'snowman', color: '#d8edf8', level: 1, season: 'winter' },
  { id: 'scarecrow', en: 'Scarecrow', de: 'Vogelscheuche', sprite: 'scarecrow', color: '#e59141', level: 1, season: 'fall' },
] satisfies Array<{ id: string; en: string; de: string; sprite: PetSpriteId; color: string; level: number;
  domain?: LifeDomain; goal?: number; minutes?: number; season?: 'winter' | 'fall' }>;

type Companion = typeof COMPANIONS[number];

export function companionQuestCount(save: HeroSave, domain: LifeDomain) {
  const saved = save.companionQuestChecks?.[domain];
  if (typeof saved === 'number' && Number.isSafeInteger(saved) && saved >= 0) return saved;
  return (
    save.habits.reduce((count, habit) => count + (habit.kind === 'good' && habit.domain === domain ? new Set(habit.doneDates.filter((date) => typeof date === 'string')).size : 0), 0)
    + save.todos.filter((task) => task.done && task.domain === domain).length
  );
}

function isAvailable(save: HeroSave, pet: Companion, date: Date) {
  const month = date.getMonth();
  const season = pet.season === 'winter' ? month === 11 || month < 2 : month === 9 || month === 10;
  return save.level >= pet.level
    && (!pet.domain || companionQuestCount(save, pet.domain) >= (pet.goal ?? 0))
    && (!pet.minutes || save.focus.totalMinutes >= pet.minutes)
    && (!pet.season || season);
}

function matchesCompanion(pet: OwnedPet | undefined, def: Companion) {
  return pet?.id === def.id || pet?.sprite === def.sprite || (def.id === 'wolf' && pet?.sprite === 'pup');
}

export function companionCards(save: HeroSave, date = new Date()) {
  return COMPANIONS.map((def) => {
    const previous = save.pets.find((pet) => matchesCompanion(pet, def));
    const pet: OwnedPet = {
      id: def.id, name: save.language === 'de' ? def.de : def.en, sprite: def.sprite, color: def.color,
      rarity: 'Common', hatched: previous?.hatched ?? date.toISOString().slice(0, 10),
    };
    return { def, pet, unlocked: Boolean(previous) || isAvailable(save, def, date) };
  });
}

export function syncCompanions(save: HeroSave, date = new Date()) {
  const previous = save.pets.find((pet) => pet?.id === save.activePetId);
  save.pets = companionCards(save, date).filter((entry) => entry.unlocked).map(({ pet }) => pet);
  save.activePetId = COMPANIONS.find((def) => matchesCompanion(previous, def))?.id ?? null;
}
