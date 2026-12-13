import type { CSSProperties } from 'react';
import { Backpack, ChevronLeft, ChevronRight, Menu, Sparkles, UserRound } from 'lucide-react';
import { getActiveClassSpec } from '../engine/game';
import { ITEMS, type ClassName, type EquipSlot, type HeroSave, type RealmSection } from '../types/arcana';
import { GearIcon } from './PixelSprite';

import { paintHero, paintLandscape } from '../sprites/paintedArt';

const classColors: Record<ClassName, string> = {
  Mage: '#b28ad2',
  Knight: '#c48783',
  Healer: '#a8bd87',
  Rogue: '#a19ac7',
  Bowman: '#a2b884',
};

const loadoutSlots = ['Weapon', 'Armor', 'Accessory'] satisfies EquipSlot[];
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
  const figure = paintHero({
    avatar: save.avatar, className: save.className, equipped: save.equipped,
    costume: save.costume, costumeMode: save.costumeMode, showClassPreview: true,
  });
  const character = de ? 'Charakter' : 'Character';
  const inventory = de ? 'Inventar' : 'Inventory';
  const loadout = de ? 'Aktuelle Ausrüstung' : 'Current Loadout';

  return (
    <article className="character-view section-enter" style={{ '--character-accent': classColors[save.className] } as CSSProperties}>
      <svg className="character-landscape" viewBox="0 0 48 64" preserveAspectRatio="none" aria-hidden="true"
        dangerouslySetInnerHTML={{ __html: paintLandscape(save.avatar.bg) }} />
      <header className="character-header">
        <div className="character-toolbar task-workspace-header">
          <div className="task-header-actions character-back">
            <button type="button" className="character-control" onClick={onBack} aria-label={de ? 'Zurück' : 'Back'}>
              <ChevronLeft />
            </button>
          </div>
          <h1>{character}</h1>
          <div className="task-header-actions">
            <button type="button" className="character-control" onClick={() => onOpen('Equipment')} aria-label={inventory}><Backpack /></button>
            <button type="button" className="character-control" onClick={onEdit} aria-label={de ? 'Avatar anpassen' : 'Customize character'}><Menu /></button>
          </div>
        </div>
      </header>

      <section className="character-stage" aria-label={de ? 'Charakterillustration' : 'Character illustration'}>
        <svg className="character-art" viewBox="0 0 48 68" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
          <path d="M7.5 61 19 58.2 32.5 59.4 41 63.5 36 67 15 67.7 5.75 64Z" fill="#6c605f" />
          <path d="M7.5 61 19 58.2 32.5 59.4 41 63.5 29 65 15 65.2 5.75 64Z" fill="#a28d7e" />
          <path d="M5.75 64 15 65.2 18.5 67.6 15 67.7 8.7 65.9ZM29 65 41 63.5 38 66.15 34.6 66.85Z" fill="#514953" />
          <path d="M9 61.1 15.1 60.2 19.2 60.55 14.1 61.65ZM31.85 60.5 35.6 61.45 33.2 62.15 29.8 61.38Z" fill="#b9a190" />
          <path d="M11 64.35 14.3 63.9 18.3 64.15M30.2 63.85 32.7 63.25 36.6 63.15" fill="none" stroke="#7f6d69" strokeWidth=".27" />
          <ellipse cx="24" cy="62.6" rx="10" ry="1.4" fill="#534c57" opacity=".48" />
          <g transform="translate(1.9 1.45) scale(.92 1)" data-painted-avatar="" dangerouslySetInnerHTML={{ __html: figure }} />
        </svg>
        <div className="character-identity">
          <span className="character-banner" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="21" height="21" fill="currentColor">
              <path d="M12 1.5 14.25 9.75 22.5 12 14.25 14.25 12 22.5 9.75 14.25 1.5 12 9.75 9.75Z" />
              <circle cx="18.7" cy="5.3" r="1" opacity=".65" />
              <circle cx="5.4" cy="18.3" r=".8" opacity=".65" />
            </svg>
          </span>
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
        <nav className="pixel-dock character-dock" aria-label={de ? 'Charaktermenü' : 'Character menu'}>
          <span aria-current="page"><UserRound className="ui-dock-icon" /><span className="ui-dock-label">{character}</span></span>
          <button type="button" onClick={() => onOpen('Equipment')}><Backpack className="ui-dock-icon" /><span className="ui-dock-label">{inventory}</span></button>
          <button type="button" onClick={() => onOpen('Skills')}><Sparkles className="ui-dock-icon" /><span className="ui-dock-label">{de ? 'Magie' : 'Magic'}</span></button>
        </nav>
      </footer>
    </article>
  );
}
