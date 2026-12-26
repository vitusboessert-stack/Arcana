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
  training?: number;
  finishes: Record<string, Finish>;
  history: Record<string, History>;
  hall: Record<number, string>;
  purchases: number[];
  visible: number[];
  goals: Milestone[];
  dates: Record<string, string>;
  notes: Record<string, string>;
}
export function legacy(s: HeroSave): Legacy {
  return (s.legacy ??= {
    finishes: {},
    history: {},
    hall: {},
    purchases: [],
    visible: [],
    goals: [],
    dates: {},
    notes: {},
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
}
export function syncLegacy(s: HeroSave, day: string) {
  const l = legacy(s),
    trained = trainingCount(s) >= 100,
    wise = s.focus.totalMinutes >= 6000;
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
export function purchase(s: HeroSave, i: number) {
  const l = legacy(s),
    owned = l.purchases,
    cost = decorPrices[i];
  if (cost === undefined || owned.includes(i) || s.gold < cost) return;
  s.gold -= cost;
  owned.push(i);
  l.visible.push(i);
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
