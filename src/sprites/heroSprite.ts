import { paintHero, paintLandscape } from './paintedArt';
import type { HeroSave, ClassName, EquipSlot, GearSpriteId } from '../types/arcana';

export interface HeroRenderOptions {
  finishes?:import('../engine/legacy').Legacy['finishes'];
  avatar: Partial<HeroSave['avatar']>;
  className: ClassName;
  equipped?: Partial<Record<EquipSlot, string>>;
  costume?: Partial<Record<EquipSlot, string>>;
  costumeMode?: boolean;
  activeCosmetics?: Partial<Record<'Frame' | 'Badge', string>>;
  showClassPreview?: boolean;
  showGear?: boolean;
  includeBackground?: boolean;
  hideWeapon?: boolean;
  externalWeapon?: boolean;
  hideOffhand?: boolean;
  hideHalo?: boolean;
  seated?: boolean;
  resting?: boolean;
  eyesClosed?: boolean;
  outfit?: {
    cloth: string;
    hood?: GearSpriteId;
    weapon?: GearSpriteId;
    offhand?: GearSpriteId;
    back?: GearSpriteId;
    eyewear?: GearSpriteId;
    accessory?: GearSpriteId;
    apron?: boolean;
  };
}

export interface HeroSpriteLayers {
  bgRects: string;
  charRects: string;
  wispRects: string;
}

export function buildHeroSpriteLayers(opts: HeroRenderOptions): HeroSpriteLayers {
  return {
    bgRects: opts.includeBackground === false ? '' : paintLandscape(opts.avatar.bg),
    charRects: paintHero(opts),
    wispRects: '',
  };
}
