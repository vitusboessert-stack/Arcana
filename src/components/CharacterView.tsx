import type { CSSProperties } from 'react';
import { Backpack, ChevronLeft, ChevronRight, Menu, Sparkles, UserRound } from 'lucide-react';
import characterMeadowBg from '../assets/images/arcana_character_meadow_1797179056363.jpg';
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
export function CharacterView({ save, onBack, onOpen, onEdit }: {
  save: HeroSave;
  onBack: () => void;
  onOpen: (section: RealmSection) => void;
  onEdit: () => void;
}) {
  const de = save.language === 'de';
  const figure = paintHero({
    avatar: save.avatar, className: save.className, equipped: save.equipped,
    costume: save.costume, costumeMode: save.costumeMode, showClassPreview: true,
  });
  const character = de ? 'Charakter' : 'Character';
  const inventory = de ? 'Inventar' : 'Inventory';
  const loadout = de ? 'Aktuelle Ausrüstung' : 'Current Loadout';
  const useMeadowArt = !save.avatar.bg;

  return (
    <article className="character-view" style={{ '--character-accent': classColors[save.className] } as CSSProperties}>
      {useMeadowArt ? (
        <div
          className="character-landscape bg-cover bg-bottom"
          style={{ backgroundImage: `url("${characterMeadowBg}")` }}
          aria-hidden="true"
        />
      ) : (
        <svg className="character-landscape" viewBox="0 0 48 64" preserveAspectRatio="none" aria-hidden="true"
          dangerouslySetInnerHTML={{ __html: paintLandscape(save.avatar.bg) }} />
      )}
      <header className="character-header">
        <div className="character-toolbar task-workspace-header">
          <div className="task-header-actions character-back">
            <button type="button" data-ui-sound="off" className="character-control" onClick={onBack} aria-label={de ? 'Zurück' : 'Back'}>
              <ChevronLeft />
            </button>
          </div>
          <h1>{character}</h1>
          <div className="task-header-actions">
            <button type="button" data-ui-sound="off" className="character-control" onClick={() => onOpen('Equipment')} aria-label={inventory}><Backpack /></button>
            <button type="button" data-ui-sound="off" className="character-control" onClick={onEdit} aria-label={de ? 'Avatar anpassen' : 'Customize character'}><Menu /></button>
          </div>
        </div>
      </header>

      <section className="character-stage" aria-label={de ? 'Charakterillustration' : 'Character illustration'}>
        <svg className="character-art" viewBox="0 0 48 68" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
          {!useMeadowArt && (
            <>
              <path d="M6.5 61.2 19 58.0 33 59.2 42 63.4 36.5 67.1 14.5 67.8 4.8 64.1Z" fill="#685c5d" />
              <path d="M6.5 61.2 19 58.0 33 59.2 42 63.4 29 65.1 14.5 65.3 4.8 64.1Z" fill="#a89383" />
              <path d="M4.8 64.1 14.5 65.3 18.5 67.6 14.5 67.8 8.3 66.0ZM29 65.1 42 63.4 38.4 66.2 34.8 66.9Z" fill="#4f4752" />
              <path d="M8.5 61.3 15.2 60.1 19.6 60.5 14.2 61.8ZM31.8 60.5 36.2 61.5 33.4 62.3 29.7 61.4Z" fill="#c0a997" />
              <path d="M11 64.35 14.3 63.9 18.3 64.15M30.2 63.85 32.7 63.25 36.6 63.15" fill="none" stroke="#7f6d69" strokeWidth=".27" />
              <path d="M37.8 61.6 38.5 59.8 39.0 61.5 40.1 60.3 39.6 61.8Z" fill="#707853" />
            </>
          )}
          <ellipse cx="22.8" cy="62.4" rx="11.2" ry="1.65" fill="#2d2332" opacity=".46" />
          <g transform="translate(1.4 1.45) scale(.94 1)" data-painted-avatar="" dangerouslySetInnerHTML={{ __html: figure }} />
        </svg>
      </section>

      <footer className="character-footer">
        <button type="button" data-ui-sound="off" className="character-loadout" onClick={() => onOpen('Equipment')}>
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
          <button type="button" data-ui-sound="off" onClick={() => onOpen('Equipment')}><Backpack className="ui-dock-icon" /><span className="ui-dock-label">{inventory}</span></button>
          <button type="button" data-ui-sound="off" onClick={() => onOpen('Skills')}><Sparkles className="ui-dock-icon" /><span className="ui-dock-label">{de ? 'Magie' : 'Magic'}</span></button>
        </nav>
      </footer>
    </article>
  );
}
