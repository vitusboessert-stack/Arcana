import { BookOpen, Coins, Crosshair, Feather, Flame, Heart, Hourglass, Leaf, Moon, Shield, Sun, Sword, Zap } from 'lucide-react';
import type { ClassSpecId } from '../types/arcana';

const symbols = {
  book: BookOpen, coin: Coins, target: Hourglass, heart: Heart, bolt: Zap,
  shield: Shield, sword: Sword, wind: Feather, scroll: Star, spark: Star,
};

export type SkillStatGlyph = keyof typeof symbols;
export function SkillStatIcon({ glyph }: { glyph: SkillStatGlyph }) {
  const Icon = symbols[glyph];
  return <Icon aria-hidden="true" />;
}

const emblems = {
  'mage-chronomancer': Hourglass, 'mage-pyromancer': Fire,
  'healer-oracle': Sun, 'healer-warden': Heart,
  'knight-vanguard': Shield, 'knight-berserker': Flame,
  'rogue-assassin': Moon, 'rogue-treasure': Coins,
  'bowman-sniper': Crosshair, 'bowman-ranger': Leaf,
} satisfies Record<ClassSpecId, typeof Hourglass | typeof Fire>;

export function Emblem({id}: {id: ClassSpecId}) {
  const Icon = emblems[id];
  return <Icon aria-hidden="true" />;
}

function Fire() {
  return <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
    <path d="M14 31C2 30 1 17 8 10Q8 15 12 15Q11 9 17 1Q17 7 22 12Q25 16 23 19Q27 17 27 13C33 24 25 31 19 31Q24 25 17 20Q17 24 14 24L12 22Q9 28 14 31"/>
  </svg>;
}

export function Star() {
  return <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
    <path fillRule="evenodd" d="M16 1L20 12 31 16 20 20 16 31 12 20 1 16 12 12ZM16 13L13 16 16 19 19 16Z"/>
  </svg>;
}

export function Mana() {
  return <svg viewBox="0 0 16 20" fill="currentColor" aria-hidden="true"><path d="M8 1C6 6 1 10 1 13a7 7 0 0014 0C15 10 10 6 8 1"/></svg>;
}

export function SpellArt({name}: {name: string}) {
  if (name === 'Meditation') return <svg viewBox="0 0 40 40" fill="currentColor" aria-hidden="true">
    <path d="M20 32Q8 20 20 6Q32 20 20 32M16 28Q6 25 6 12L13 15Q11 22 16 28M24 28Q34 25 34 12L27 15Q29 22 24 28M1 23Q13 24 19 35Q6 35 1 23M39 23Q27 24 21 35Q34 35 39 23"/>
  </svg>;
  if (name === 'Starfall') return <svg viewBox="0 0 40 40" fill="currentColor" aria-hidden="true">
    <path d="M38 2L13 31 14 36 9 35 3 38 5 32 4 27 9 28ZM21 6L8 21 7 19ZM36 20L20 33 21 30Z"/>
  </svg>;
  const spells: Record<string, typeof Shield> = {'Iron Guard':Shield,'Valor Strike':Sword, Sanctuary:Heart,'Guardian Light':Sun,'Shadow Ambush':Moon,'Lucky Hand':Coins,Deadeye:Crosshair,'Steady Aim':Feather};
  const Icon = spells[name] ?? Star;
  return <Icon aria-hidden="true"/>;
}
