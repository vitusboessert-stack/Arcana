import type { Encounter, HeroSave } from '../types/arcana';

export const preparation = [
  ['sessions', 3, 'Focus sessions', 'Fokus-Sitzungen'],
  ['habits', 10, 'Habits', 'Gewohnheiten'],
  ['tasks', 5, 'Tasks', 'Aufgaben'],
] as const;

// Each category contributes one third. Extra completions cannot replace another goal.
export function preparationProgress(work?: Encounter) {
  const fractions = preparation.map(([key, goal]) => Math.min(work?.[key] ?? 0, goal) / goal);
  const done = fractions.filter(value => value === 1).length;
  const fraction = fractions.reduce((sum, value) => sum + value, 0) / preparation.length;
  return { done, fraction, ready: done === preparation.length };
}

export function phase(hp: number, max: number) {
  return hp <= max * .25 ? 3 : hp <= max * .6 ? 2 : 1;
}

export type Action = {
  source: 'habit' | 'todo' | 'focus';
  minutes?: number;
  priority?: string;
  combo?: boolean;
  domain?: string;
};
type Rule = [string, string, number, (action: Action, e: Encounter) => number, mode?: 'daily' | 'streak' | 'skills'];
const focus: Rule = ['Focus sessions', 'Fokus-Sitzungen', 3, a => +(a.source === 'focus')];
const streak: Rule = ['Consecutive habit days', 'Habit-Tage in Folge', 3, a => +(a.source === 'habit'), 'streak'];
const rules: Record<string, Rule> = {
  'The Stone Guardian': focus,
  'The Hollow King': streak,
  KRAGOR: ['Focus sessions', 'Fokus-Sitzungen', 4, a => +(a.source === 'focus')],

  MALAKOR: ['Consecutive habit days', 'Habit-Tage in Folge', 4, a => +(a.source === 'habit'), 'streak'],
  IGNIS: ['Different skills trained','Verschiedene Fähigkeiten',3,(a,e) => +(!!a.domain && !e.sources.includes(a.domain)), 'skills'],
  VEXIS: ['Days with a habit and task','Tage mit Habit und Aufgabe',2,(_,e) => +['habit','todo'].every(x => e.sources.includes(x)), 'daily'],
  AURELIUS: ['Routine combos','Routine-Kombos',2,a => +!!a.combo],
  MORDRIN: ['25+ min sessions','Sitzungen ab 25 Min.',2,a => +((a.minutes ?? 0)>=25)],
  NYX: ['Priority A tasks','A-Aufgaben',2,a => +(a.source==='todo' && a.priority==='A')],
  VULKAN: ['Priority A habits','A-Gewohnheiten',3,a => +(a.source==='habit' && a.priority==='A')],
  MALVUS: ['Focus minutes','Fokusminuten',90,a => a.minutes ?? 0],
  'Cinder Marshal': ['Days with 3 habits','Tage mit 3 Habits',2,(_,e) => +(e.sources.filter(x=>x==='habit').length>=3), 'daily'],
  'Emberglass Behemoth': ['Priority A completions','A-Abschlüsse',4,a=>+(a.priority==='A')],
  'Sovereign in Ash': ['Days with all three activities','Tage mit allen drei Aktivitäten',2,(_,e)=>+['focus','todo','habit'].every(x=>e.sources.includes(x)), 'daily'],
  'The Hollow Ferryman': ['Days with focus','Fokustage',3,a=>+(a.source==='focus'), 'daily'],
  'The Mirror Archivist': ['Knowledge activities','Wissensaktivitäten',4,a=>+(a.domain==='Knowledge')],
  Astra: ['Days with 2 tasks','Tage mit 2 Aufgaben',3,(_,e)=>+(e.sources.filter(x=>x==='todo').length>=2), 'daily'],
  'THE HOLLOW WYRM': ['Tasks','Aufgaben',4,a=>+(a.source==='todo')],
  'THE OBSIDIAN ARCHIVIST': ['Habits','Gewohnheiten',8,a=>+(a.source==='habit')],
  'THE NIGHTSHADE SOVEREIGN': ['Days with focus and a habit','Tage mit Fokus und Habit',2,(_,e)=>+['focus','habit'].every(x=>e.sources.includes(x)), 'daily'],
  'THE ASHEN TIMEKEEPER': ['45+ min sessions','Sitzungen ab 45 Min.',2,a=>+((a.minutes??0)>=45)],
  'THE ABYSSAL LEVIATHAN': ['Days with focus and a task','Tage mit Fokus und Aufgabe',2,(_,e)=>+['focus','todo'].every(x=>e.sources.includes(x)), 'daily'],
  'THE IRONWARD COLOSSUS': ['Days with a habit','Habit-Tage',4,a=>+(a.source==='habit'), 'daily'],
  'THE ECLIPSE HARBINGER': ['Days with 2 sessions','Tage mit 2 Sitzungen',2,(_,e)=>+(e.sources.filter(x=>x==='focus').length>=2), 'daily'],
};

export function discipline(name: string) {
  return rules[name] ?? rules[name.split(/[ ,]/)[0]] ?? focus;
}

export function discover(s: HeroSave, date: string) {
  s.encounter ??= { discovered: date, minutes: 0, sessions: 0, habits: 0, tasks: 0, progress: 0, sources: [] };
  return s.encounter;
}

export function recordWork(e: Encounter, name: string, day: string, yesterday: string, action: Action) {
  if (action.source === 'focus') {
    e.minutes += action.minutes ?? 0;
    e.sessions++;
  } else if (action.source === 'habit') e.habits++;
  else e.tasks++;
  if (!e.started) {
    if (preparationProgress(e).ready) { e.started = day; e.revealPending = true; }
    return;
  }
  const rule = discipline(name);
  const [,,goal,score,mode] = rule;
  if (e.progress >= goal) return;
  if (mode === 'daily') {
    if (e.lastDay !== day) e.sources = [];
    e.lastDay = day;
    if (e.sources.includes('credited')) return;
    e.sources.push(action.source);
    if (score(action,e)) {
      e.progress++;
      e.sources = ['credited'];
    }
  } else if (mode === 'streak') {
    if (!score(action,e) || e.lastDay === day) return;
    e.progress = e.lastDay === yesterday ? e.progress + 1 : 1;
    e.lastDay = day;
  } else {
    e.progress = Math.min(goal,e.progress + score(action,e));
    if (mode === 'skills' && action.domain && !e.sources.includes(action.domain)) e.sources.push(action.domain);
  }
}

export function armorProgress(e: Encounter, name: string, yesterday: string) {
  const rule = discipline(name);
  if (rule[4] === 'streak' && e.progress < rule[2] && e.lastDay && e.lastDay < yesterday) return 0;
  return e.progress;
}

// Later phases reward a broken guard with more damage, while intact armor hardens.
export function power(name: string, progress: number, stage: number) {
  const fraction = progress / discipline(name)[2];
  return Math.round(80 - 10 * (stage - 1) + fraction * (40 + 25 * (stage - 1)));
}
