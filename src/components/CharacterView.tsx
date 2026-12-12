import type { CSSProperties } from 'react';
import { Backpack, BookOpen, ChevronLeft, ChevronRight, Menu, Sparkles, UserRound } from 'lucide-react';
import { getActiveClassSpec } from '../engine/game';
import { ITEMS, type ClassName, type EquipSlot, type HeroSave, type RealmSection } from '../types/arcana';
import { GearIcon } from './PixelSprite';

const artwork = import.meta.glob<string>('../assets/character/*.webp', {
  eager: true,
  import: 'default',
});

const classColors: Record<ClassName, string> = {
  Mage: '#b28ad2',
  Knight: '#c48783',
  Healer: '#a8bd87',
  Rogue: '#a19ac7',
  Bowman: '#a2b884',
};

const loadoutSlots = ['Weapon', 'Armor', 'Accessory'] satisfies EquipSlot[];
const motes = [
  [14, 71, -2], [21, 56, -8], [31, 82, -4], [69, 61, -1],
  [74, 32, -6], [82, 73, -12], [89, 49, -10], [92, 83, -5],
] as const;

export function CharacterView({ save, onBack, onOpen, onEdit, onSwitch }: {
  save: HeroSave;
  onBack: () => void;
  onOpen: (section: RealmSection) => void;
  onEdit: () => void;
  onSwitch: () => void;
}) {
  const de = save.language === 'de';
  const spec = getActiveClassSpec(save);
  const title = spec ? (de ? spec.nameDe : spec.nameEn) : save.className;
  const scene = artwork[`../assets/character/${save.className.toLowerCase()}.webp`];
  const character = de ? 'Charakter' : 'Character';
  const inventory = de ? 'Inventar' : 'Inventory';
  const journal = de ? 'Reisetagebuch' : 'Journal';
  const loadout = de ? 'Aktuelle Ausrüstung' : 'Current Loadout';

  return (
    <article className="character-view section-enter" style={{ '--character-accent': classColors[save.className] } as CSSProperties}>
      <header className="character-header">
        <p className="character-brand"><Sparkles size={20} aria-hidden="true" /> Arcana</p>
        <div className="character-toolbar">
          <button type="button" className="character-control" onClick={onBack} aria-label={de ? 'Zurück' : 'Back'}>
            <ChevronLeft size={22} />
          </button>
          <h1>{character}</h1>
          <button type="button" className="character-control" onClick={() => onOpen('Equipment')} aria-label={inventory}><Backpack size={19} /></button>
          <button type="button" className="character-control" onClick={() => onOpen('Travel Album')} aria-label={journal}><BookOpen size={19} /></button>
          <button type="button" className="character-control" onClick={onEdit} aria-label={de ? 'Avatar anpassen' : 'Customize character'}><Menu size={21} /></button>
        </div>
      </header>

      <section className="character-stage" aria-label={de ? 'Charakterillustration' : 'Character illustration'}>
        <div className="character-art" key={scene} aria-hidden="true">
          <img src={scene} alt="" draggable={false} fetchPriority="high" />
          <img className="character-breath" src={scene} alt="" draggable={false} />
          {save.className === 'Mage' && <span className="character-crystal-glow" />}
        </div>
        <div className="character-atmosphere" aria-hidden="true">
          {motes.map(([x, y, delay]) => (
            <i key={x} style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${delay}s` }} />
          ))}
        </div>
        <div className="character-identity">
          <span className="character-banner" aria-hidden="true"><Sparkles size={24} /></span>
          <div className="min-w-0">
            <h2>{save.name}</h2>
            <button type="button" onClick={onSwitch} aria-label={de ? 'Klasse wechseln' : 'Switch class'}>
              {title} · Lv. {save.level}
            </button>
          </div>
        </div>
      </section>

      <footer className="character-footer">
        <button type="button" className="character-loadout" onClick={() => onOpen('Equipment')}>
          <Backpack size={23} className="character-accent-icon" aria-hidden="true" />
          <span className="character-loadout-title">{loadout}</span>
          <span className="character-gear">
            {loadoutSlots.map(slot => {
              const item = ITEMS.find(candidate => candidate.id === save.equipped[slot]);
              return (
                <span key={slot} title={item?.name ?? slot} className="character-gear-slot">
                  {item ? <GearIcon sprite={item.sprite} className="h-full w-full" /> : <span aria-hidden="true">–</span>}
                </span>
              );
            })}
          </span>
          <ChevronRight className="character-loadout-arrow" size={18} aria-hidden="true" />
        </button>
        <nav className="character-dock" aria-label={de ? 'Charaktermenü' : 'Character menu'}>
          <span aria-current="page"><UserRound size={20} />{character}</span>
          <button type="button" onClick={() => onOpen('Equipment')}><Backpack size={20} />{inventory}</button>
          <button type="button" onClick={() => onOpen('Skills')}><Sparkles size={20} />{de ? 'Magie' : 'Magic'}</button>
          <button type="button" onClick={() => onOpen('Travel Album')}><BookOpen size={20} />{journal}</button>
        </nav>
      </footer>
    </article>
  );
}
