import type { HeroSave } from '../types/arcana';
import { addChallengeProgress, earnRewards, getCurrentBossDef, unlockTrophy } from './game';

export interface VillageState {
  wishDay?: string;
  unlocked: number[];
  cleared: number[];
  trip?: { route: number; start: number; end: number };
  giftDay?: string;
  ornaments?: number[];
  branches?: Record<number, number>;
  lights?: boolean;
  innDay?: string;
  conversations?: Record<string, number>;
  trust?: Record<string, {day:string; visits:number}>;
  innQuest?: {day:string; baseline:number; claimed?:boolean};
  errand?: { day: string; baseline: number; claimed?: boolean };
  bounty?: { name: string; defeated?: boolean; wins?: number };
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
  addChallengeProgress(save, 'expedition');
  if (state.cleared.length >= 3) unlockTrophy(save, 'world-explorer');
  const { xp, gold } = reward(route);
  earnRewards(save, xp, gold, save.language === 'de' ? 'Expedition abgeschlossen' : 'Expedition complete');
}

export const ornamentCount = 24;

export function unwrapGift(save: HeroSave, day: string, roll: number) {
  const state = save.village = village(save);
  if (state.giftDay === day) return;
  const owned = state.ornaments ??= [];
  const pool = Array.from({length: ornamentCount}, (_,i) => i).filter(i => !owned.includes(i));
  const id = pool[Math.floor(roll * pool.length)];
  if (id !== undefined) owned.push(id);
  state.giftDay = day;
  earnRewards(save, 10, 10, 'Advent');
}

export function hangOrnament(save: HeroSave, slot: number, id: number | undefined) {
  const state = village(save);
  if (slot < 0 || slot >= ornamentCount || !Number.isInteger(slot)) return;
  const branches = state.branches ??= {};
  if (id === undefined) {
    delete branches[slot];
    return;
  }
  if (!state.ornaments?.includes(id)) return;
  const from = Object.values(branches).indexOf(id);
  if (from >= 0) {
    const source = Number(Object.keys(branches)[from]);
    if (branches[slot] === undefined) delete branches[source];
    else branches[source] = branches[slot];
  }
  branches[slot] = id;
}

export function travelerQuest(s: HeroSave, day: string) {
  const quest = village(s).errand;
  const active = quest?.day === day ? quest : undefined;
  const visiting = Date.parse(day) / 86400000 % 3 === 0;
  const progress = active ? Math.min(3, Math.max(0, s.habitChecks + s.todoChecks - active.baseline)) : 0;
  return { visiting, progress, accepted: !!active, claimed: !!active?.claimed };
}

export function meetTraveler(s: HeroSave, day: string) {
  const q = travelerQuest(s,day);
  if (!q.visiting || q.claimed) return;
  const v = s.village = village(s);
  if (!q.accepted) v.errand = { day, baseline:s.habitChecks+s.todoChecks };
  else if (q.progress===3 && v.errand) {
    v.errand.claimed=true;
    earnRewards(s,30,25,'Moonlit Pass');
  }
}

export function villageClimate(day: string) {
  const season = ['winter','spring','summer','autumn'][Math.floor((Number(day.slice(5,7)) % 12)/3)];
  const weather = ['clear',season === 'winter' ? 'snow' : 'rain','mist','clear',season === 'winter' ? 'snow' : 'breeze'][Date.parse(day)/86400000 % 5];
  return {season, weather};
}

// Day keys represent local calendar dates. Epoch Thursday is three days after Monday.
export function weeklyGuest(day:string) {
  return Math.floor((Date.parse(day)/86400000+3)/7)%2 ? 'Mira' : 'Nela';
}

export function rememberAnswer(save:HeroSave, key:string, answer:number, day:string) {
  const v = save.village = village(save);
  (v.conversations ??= {})[key] = answer;
  const trust = v.trust ??= {};
  const last = trust[key];
  if (last?.day !== day) trust[key] = {day, visits:(last?.visits ?? 0)+1};
}

export function innQuest(save:HeroSave, day:string) {
  const task = village(save).innQuest;
  const active = task?.day === day ? task : undefined;
  const goal = 1 + Date.parse(day)/86400000 % 2;
  const progress = active ? Math.min(goal,Math.max(0,save.habitChecks+save.todoChecks-active.baseline)) : 0;
  return {goal, progress, accepted:!!active, claimed:!!active?.claimed};
}

export function helpBram(save:HeroSave, day:string) {
  const task = innQuest(save,day);
  if (task.claimed) return;
  const v = save.village = village(save);
  if (!task.accepted) v.innQuest = {day,baseline:save.habitChecks+save.todoChecks};
  else if (v.innQuest && task.progress===task.goal) {
    v.innQuest.claimed = true;
    earnRewards(save,15,10,save.language==='de'?'Brams Tagesauftrag':'Bram’s daily errand');
  }
}

export function acceptBounty(save: HeroSave) {
  const state = save.village = village(save);
  if (!state.bounty) state.bounty = { name: getCurrentBossDef(save).name, defeated: false };
}

export function claimBounty(save: HeroSave) {
  if (save.village?.bounty?.defeated !== true) return false;
  delete save.village.bounty;
  earnRewards(save, 50, 50, 'Bounty');
  return true;
}
