import { ITEMS, type HeroSave } from "../types/arcana";
export type Finish = {
  stage: number;
  max: number;
  metal: number;
  gem: number;
  rune: boolean;
};
export const original: Finish = {
  stage: 0,
  max: 0,
  metal: 0,
  gem: 0,
  rune: false,
};
export const stages = ["Original", "Refined", "Ascended", "Exalted", "Eternal"];
export const costs = [0, 500, 1500, 4000, 10000],
  levels = [1, 1, 25, 40, 60];
export const growth = [0, 30, 150, 500, 1500, 4000];
export const trees = [
  "Seedling",
  "Sapling",
  "Young Tree",
  "Ancient Tree",
  "Elder Tree",
  "Eternal Tree",
];
export const plants = [
  "Wildflowers",
  "Amber Maple",
  "Stone Path",
  "Lantern",
  "Bench",
  "Bridge",
  "Pond",
  "Guardian",
  "Pavilion",
  "Harvest",
  "Scholar’s Willow",
  "Silver Oak",
  "Eternal Blossom",
  "Golden Rose",
  "Winter Pine",
  "Tree of Wisdom",
];
export const prices = [80, 350, 140, 180, 250, 420, 500, 650, 1100, 150];
export const requirements = [
  "Complete your studies",
  "100 Strength habits",
  "365 clean days",
  "Reach an annual goal",
  "10 tasks in one winter",
  "100 focus hours",
];
export const decor = [
  "Gallery wing · 8 spaces",
  "Gilded stone",
  "Sun banners",
  "Candlelight",
  "Guardians",
];
export const decorPrices = [500, 800, 350, 250, 1200];
export type Milestone = {
  id: string;
  name: string;
  description: string;
  target: string;
  art: number;
  kind: string;
  date?: string;
};
export const awards: Milestone[] = [
  ["Golden Hourglass", "100 focus hours", "Time set aside for deep work."],
  ["Scholar’s Tome", "Finish a semester", "A chapter of learning completed."],
  [
    "Iron Gauntlet",
    "100 Strength habits",
    "A hundred sessions of physical discipline.",
  ],
  ["Broken Crown", "Defeat 10 bosses", "Victory over the tenth raid guardian."],
  [
    "Eternal Flame",
    "100 clean days",
    "A light kept alive through a hundred days.",
  ],
  ["Marble Laurel", "Reach an annual goal", "A year’s ambition realised."],
  ["Astral Relic", "Reach Legend · Lv. 60", "The highest rank in Arcana."],
].map(([name, target, description], art) => ({
  id: "award" + art,
  name,
  target,
  description,
  art,
  kind: "auto",
}));
type History = { minutes: number; tasks: number; bosses: number };
export interface Legacy {
  gardenPeak?: number;
  training?: number;
  finishes: Record<string, Finish>;
  history: Record<string, History>;
  peak: number;
  plants: number[];
  garden: Record<number, number>;
  hall: Record<number, string>;
  purchases: number[];
  visible: number[];
  goals: Milestone[];
  dates: Record<string, string>;
  notes: Record<string, string>;
  winter: Record<string, number>;
}
export function legacy(s: HeroSave): Legacy {
  return (s.legacy ??= {
    finishes: {},
    history: {},
    peak: 0,
    plants: [],
    garden: {},
    hall: {},
    purchases: [],
    visible: [],
    goals: [],
    dates: {},
    notes: {},
    winter: {},
  });
}
export function recordUse(
  s: HeroSave,
  key: keyof History,
  date: string,
  n = 1,
) {
  const l = legacy(s);
  for (const id of new Set(Object.values(s.equipped))) {
    if (!id) continue;
    const h = (l.history[id] ??= { minutes: 0, tasks: 0, bosses: 0 });
    h[key] += n;
  }
  const month = Number(date.slice(5, 7));
  if (key === "tasks" && (month === 12 || month <= 2)) {
    const year = Number(date.slice(0, 4)) + (month === 12 ? 1 : 0);
    l.winter[year] = (l.winter[year] || 0) + 1;
  }
}
export function syncLegacy(s: HeroSave, day: string) {
  const l = legacy(s),
    trained = trainingCount(s) >= 100,
    wise = s.focus.totalMinutes >= 6000;
  l.gardenPeak = Math.max(l.gardenPeak ?? 0, Object.keys(l.garden).length);
  l.peak = Math.max(
    l.peak,
    s.habitChecks +
      s.todoChecks +
      Math.floor(s.focus.totalMinutes / 10) +
      s.cleanDays * 2 +
      5 * s.bossWins,
  );
  const completed = (kind: string) =>
    l.goals.some((g) => g.kind === kind && g.date);
  const annual = completed("Annual goal");
  [
    wise,
    completed("Semester"),
    trained,
    s.bossWins >= 10,
    s.cleanDays >= 100,
    annual,
    s.level >= 60,
  ].forEach((ok, i) => {
    if (ok) l.dates[awards[i].id] ??= day;
  });
  [
    completed("Studies"),
    trained,
    s.cleanDays >= 365,
    annual,
    Object.values(l.winter).some((n) => n >= 10),
    wise,
  ].forEach((ok, i) => {
    if (ok && !l.plants.includes(i + 10)) l.plants.push(i + 10);
  });
}
export function upgrade(s: HeroSave, id: string, next: number) {
  const l = legacy(s),
    f = l.finishes[id] ?? original;
  if (
    !ITEMS.some((item) => item.id === id && item.slot === "Weapon") ||
    !s.owned.includes(id) ||
    next !== f.max + 1 ||
    next >= stages.length ||
    s.level < levels[next] ||
    s.gold < costs[next]
  )
    return;
  s.gold -= costs[next];
  l.finishes[id] = { ...f, max: next, stage: next };
}
export function purchase(s: HeroSave, garden: boolean, i: number) {
  const l = legacy(s),
    owned = garden ? l.plants : l.purchases,
    cost = (garden ? prices : decorPrices)[i];
  if (cost === undefined || owned.includes(i) || s.gold < cost) return;
  s.gold -= cost;
  owned.push(i);
  if (!garden) l.visible.push(i);
}
export function place<T extends number | string>(
  map: Record<number, T>,
  slot: number,
  id: T,
) {
  for (const k in map) if (map[k] === id) delete map[k];
  map[slot] = id;
}

// Carry existing Strength completions forward once, independently of the retired estate.
export function trainingCount(s: HeroSave) {
  return (
    s.legacy?.training ??
    s.home.estate?.fitnessHabitChecks ??
    s.habits.reduce(
      (n, h) =>
        n +
        (h.kind === "good" && h.domain === "Strength"
          ? new Set(h.doneDates).size
          : 0),
      0,
    )
  );
}
