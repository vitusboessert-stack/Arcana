import type { HeroSave, LifeDomain } from '../types/arcana';

export type Journey = {
  id: string;
  title: string;
  description: string;
  area: LifeDomain;
  steps: { title: string; link?: string; done: boolean }[];
};

export const honors = {
  Knowledge: 'The Scholar',
  Strength: 'The Vanguard',
  Discipline: 'The Architect',
  Mindfulness: 'The Sage',
};

export function updateHonor(save: HeroSave, quest: Journey) {
  if (!quest.steps.length || !quest.steps.every((step) => step.done)) return;
  const earned = (save.journeyHonors ??= []);
  if (!earned.includes(quest.area)) {
    earned.push(quest.area);
    save.journeyTitle = quest.area;
  }
}

export function advanceJourneys(save: HeroSave, link: string) {
  for (const quest of save.journeys ?? []) {
    const step = quest.steps.find((step) => !step.done && step.link === link);
    if (step) {
      step.done = true;
      updateHonor(save, quest);
    }
  }
}
