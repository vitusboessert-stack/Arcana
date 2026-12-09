import knightSeal from '../assets/scenes/class-knight.png';
import healerSeal from '../assets/scenes/class-healer.png';
import rogueSeal from '../assets/scenes/class-rogue.png';
import bowmanSeal from '../assets/scenes/class-bowman.png';
import specializationGem from '../assets/scenes/specialization-gem.png';
import type { ClassName } from '../types/arcana';

const CLASS_SEALS: Record<ClassName, string> = {
  Knight: knightSeal,
  Mage: specializationGem,
  Healer: healerSeal,
  Rogue: rogueSeal,
  Bowman: bowmanSeal,
};

export function ClassSeal({ className }: { className: ClassName }) {
  return <img src={CLASS_SEALS[className]} alt="" className="class-seal pixel-svg h-8 w-8 shrink-0" />;
}
