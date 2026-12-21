import { StandingAvatar } from './StandingAvatar';
import { FilledIcon } from './FilledIcon';
import type { CSSProperties } from 'react';
import { ChevronLeft, ChevronRight, Menu } from 'lucide-react';
import { avatarLandscape } from '../sprites/paintedBackdrops';
import { ITEMS, type ClassName, type EquipSlot, type HeroSave, type RealmSection } from '../types/arcana';
import { GearIcon } from './PixelSprite';

import { paintHero } from '../sprites/paintedArt';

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
  const options = {
    finishes:save.legacy?.finishes,
    avatar: save.avatar, className: save.className, equipped: save.equipped,
    costume: save.costume, costumeMode: save.costumeMode, showClassPreview: true,
  };
  const character = de ? 'Charakter' : 'Character';
  const inventory = de ? 'Ausrüstung' : 'Equipment';
  const loadout = de ? 'Aktuelle Ausrüstung' : 'Current Loadout';
  const landscape = avatarLandscape(save.avatar.bg);

  return (
    <article className="character-view" style={{ '--character-accent': classColors[save.className] } as CSSProperties}>
      <div className="character-landscape bg-cover bg-bottom"
        style={{ backgroundImage: `url("${landscape}")` }} aria-hidden="true" />
      <header className="character-header">
        <div className="character-toolbar task-workspace-header">
          <div className="task-header-actions character-back">
            <button type="button" className="character-control" onClick={onBack} aria-label={de ? 'Zurück' : 'Back'}>
              <ChevronLeft />
            </button>
          </div>
          <h1>{character}</h1>
          <div className="task-header-actions">
            <button type="button" className="character-control" onClick={() => onOpen('Equipment')} aria-label={inventory}><FilledIcon name="chest" /></button>
            <button type="button" className="character-control" onClick={onEdit} aria-label={de ? 'Avatar anpassen' : 'Customize character'}><Menu /></button>
          </div>
        </div>
      </header>

      <section className="character-stage" aria-label={de ? 'Charakterillustration' : 'Character illustration'}>
        <svg className="character-art" viewBox="0 0 48 68" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
          <ellipse cx="22.8" cy="62.4" rx="11.2" ry="1.65" fill="#2d2332" opacity=".46" />
          <g transform="translate(1.4 1.45) scale(.94 1)" data-painted-avatar="" ><StandingAvatar options={options} fallback={paintHero(options)} /></g>
        </svg>
      </section>

      <footer className="character-footer">
        <button type="button" className="character-loadout" onClick={() => onOpen('Equipment')}>
          <FilledIcon name="chest" size={23} className="character-accent-icon" aria-hidden="true" />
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
          <span aria-current="page"><FilledIcon name="userround" className="ui-dock-icon" /><span className="ui-dock-label">{character}</span></span>
          <button type="button" onClick={() => onOpen('Equipment')}><FilledIcon name="chest" className="ui-dock-icon" /><span className="ui-dock-label">{inventory}</span></button>
          <button type="button" onClick={() => onOpen('Skills')}><FilledIcon name="magic" className="ui-dock-icon" /><span className="ui-dock-label">{de ? 'Magie' : 'Magic'}</span></button>
        </nav>
      </footer>
    </article>
  );
}
