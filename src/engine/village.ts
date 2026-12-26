import type { HeroSave } from '../types/arcana';
import { earnRewards } from './game';

export interface VillageState {
  unlocked: number[];
  cleared: number[];
  trip?: { route: number; start: number; end: number };
  giftDay?: string;
  innDay?: string;
  bounty?: { name: string; wins: number };
}

export const prices = [0, 120, 250, 450, 700, 1000];
export const regionOf = (route: number) => Math.floor(route / 3);
export const minutes = (route: number) => [5, 15, 30][route % 3] * (1 + regionOf(route));
export const reward = (route: number) => ({
  xp: 8 + 4 * route,
  gold: 5 + 3 * route,
});

export function village(save: HeroSave): VillageState {
  return save.village ?? { unlocked: [0], cleared: [] };
}

export function unlock(save: HeroSave, region: number) {
  const state = village(save);
  const cost = prices[region];
  if (!cost || state.unlocked.includes(region) || save.gold < cost) return;
  save.gold -= cost;
  state.unlocked.push(region);
  save.village = state;
}

export function depart(save: HeroSave, route: number, start = Date.now()) {
  const state = village(save);
  if (!Number.isInteger(route) || state.trip || !state.unlocked.includes(regionOf(route))) return;
  if (route % 3 && !state.cleared.includes(route - 1)) return;
  state.trip = { route, start, end: start + minutes(route) * 60000 };
  save.village = state;
}

export function collect(save: HeroSave, now = Date.now()) {
  const state = village(save);
  if (!state.trip || now < state.trip.end) return;
  const { route } = state.trip;
  delete state.trip;
  if (!state.cleared.includes(route)) state.cleared.push(route);
  const { xp, gold } = reward(route);
  earnRewards(save, xp, gold, save.language === 'de' ? 'Expedition abgeschlossen' : 'Expedition complete');
}
