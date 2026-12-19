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

// Main silhouette and lighter secondary detail for each spell.
const spells: Record<string, [string, string]> = {
  Starfall: [
    'M14 17Q16 26 25 27Q16 29 14 38Q12 29 3 27Q12 25 14 17M25 10Q26 15 31 16Q26 17 25 22Q24 17 19 16Q24 15 25 10',
    'M4 21Q14 8 30 2Q19 9 12 19ZM21 33L37 16Q32 27 21 33M30 10L38 3 34 11Z',
  ],
  Meditation: [
    'M20 30C12 23 14 13 20 6C26 13 28 23 20 30M2 23Q13 22 19 34Q7 35 2 23M38 23Q27 22 21 34Q33 35 38 23',
    'M5 12Q11 12 13 16Q12 22 16 27Q6 23 5 12M35 12Q29 12 27 16Q28 22 24 27Q34 23 35 12',
  ],
  'Iron Guard': [
    'M20 3Q26 7 35 8Q35 29 20 37Q5 29 5 8Q14 7 20 3M20 10L17 17 11 19 17 21 20 29 23 21 29 19 23 17Z',
    'M20 3V10L17 17 11 19 17 21 20 29V37Q5 29 5 8Q14 7 20 3',
  ],
  'Valor Strike': ['M13 23L29 5 37 3 35 11 17 27ZM7 20L20 33 17 35 12 30 6 37 3 34 10 27 5 22Z','M3 17Q9 6 23 5Q10 11 3 17M24 35Q34 28 36 16Q30 28 24 35'],
  Sanctuary: ['M20 30C-11 11 13 2 20 13C27 2 51 11 20 30M18 14V18H14V22H18V26H22V22H26V18H22V14Z','M2 20Q9 31 20 33Q31 31 38 20Q35 35 20 37Q5 35 2 20'],
  'Guardian Light': ['M20 2L25 15 38 20 25 25 20 38 15 25 2 20 15 15Z','M6 6L16 12 12 16ZM34 6L28 16 24 12ZM6 34L12 24 16 28ZM34 34L24 28 28 24Z'],
  'Shadow Ambush': ['M22 3C5 15 22 36 37 21A17 17 0 1 1 22 3','M29 4L31 10 37 12 31 14 29 20 27 14 21 12 27 10Z'],
  'Lucky Hand': ['M20 16C7 0 33 0 20 16M16 20C0 7 0 33 16 20M24 20C40 7 40 33 24 20M20 24C7 40 33 40 20 24','M20 13L27 20 20 27 13 20Z'],
  Deadeye: ['M1 20Q20-4 39 20Q20 44 1 20M12 20A8 8 0 1 0 28 20A8 8 0 1 0 12 20','M20 13L26 20 20 27 14 20Z'],
  'Steady Aim': ['M4 33L26 11 24 6 38 2 34 16 29 14 7 36Z','M4 26L14 16 13 21 4 30ZM10 36L20 26 25 25 14 36Z'],
};

export function SpellArt({ name }: {name: string}) {
  const paths = spells[name];
  if (!paths) return <Star />;
  return <svg viewBox="0 0 40 40" fill="currentColor" fillRule="evenodd" aria-hidden="true">
    <path d={paths[1]} opacity=".58"/>
    <path d={paths[0]}/>
  </svg>;
}
