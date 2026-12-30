import { FireRim } from './FireRim';
import { PetSleepMarks } from './PetSleepMarks';
import { avatarLandscape, paintRegionalBackdrop } from '../sprites/paintedBackdrops';
import { getBossPortrait } from '../sprites/bossPortraits';
import { buildPaintedBoss } from '../sprites/paintedBosses';
import { paintAppearanceEyewear, inventoryArt, paintGear, paintHero, paintLandscape, paintMerlin, paintSupply } from '../sprites/paintedArt';
import { AchievementArt } from './AchievementArt';
import { challengeBadges } from '../sprites/challengeBadges';
import { useId, useMemo } from 'react';
import {
  type AvatarConfig,
  type ClassName,
  type EquipSlot,
  type GearItem,
  type OwnedPet,
} from '../types/arcana';
import {
  buildHeroSpriteLayers,
} from '../sprites/heroSprite';
import type { AchievementTier } from '../types/arcana';
import {
  buildAchievementBadge,
  buildHomeFurnitureIcon,
  buildHomeRoomIcon,
  buildPetSprite,
  buildRestingPetSprite,
  buildSkillBadge,
  type AchievementBadgeId,
  type BossArtKind,
} from '../sprites/worldSprites';

interface HeroAvatarProps {
  avatar: Partial<AvatarConfig>;
  className: ClassName;
  finishes?: import("../engine/legacy").Legacy["finishes"];
  equipped?: Partial<Record<EquipSlot, string>>;
  costume?: Partial<Record<EquipSlot, string>>;
  costumeMode?: boolean;
  activeCosmetics?: Partial<Record<'Frame' | 'Badge', string>>;
  showClassPreview?: boolean;
  showGear?: boolean;
  grounded?: boolean;
  includeBackground?: boolean;
  useProfileLandscape?: boolean;
  activePet?: OwnedPet | null;
  animatePet?: boolean;
  plainPortrait?: boolean;
  headAndShoulders?: boolean;
  fullBody?: boolean;
  seated?: boolean;
  resting?: boolean;
  blink?: boolean;
  hideWeapon?: boolean;
  campActivity?: 'read' | 'fire';
  classNameWrapper?: string;
}

export function HeroAvatar({
  avatar,
  className,
  finishes, equipped,
  costume,
  costumeMode,
  activeCosmetics,
  showClassPreview = false,
  showGear = true,
  grounded = false,
  includeBackground = true,
  useProfileLandscape = false,
  activePet = null,
  classNameWrapper = '',
  plainPortrait = false,
  headAndShoulders = false,
  fullBody = false,
  seated = false,
  resting = false,
  blink = false,
  hideWeapon = false,
  campActivity,
}: HeroAvatarProps) {
  const shadow = useId();
  const showProfileLandscape = includeBackground && useProfileLandscape;
  const landscape = avatarLandscape(avatar.bg);
  const layers = useMemo(() => {
      const options = {
        avatar,
        className,
        finishes, equipped,
        costume,
        costumeMode,
        activeCosmetics,
        showClassPreview,
        showGear,
        includeBackground: includeBackground && !showProfileLandscape,
        hideWeapon,
        hideOffhand: hideWeapon,
        hideHalo: plainPortrait && !resting,
        seated,
        resting,
      };
      return { ...buildHeroSpriteLayers(options), closed: blink ? buildHeroSpriteLayers({ ...options, eyesClosed: true }).charRects : null };
    },
    [avatar, className, finishes, equipped, costume, costumeMode, activeCosmetics, showClassPreview, showGear, includeBackground, showProfileLandscape, hideWeapon, plainPortrait, seated, resting, blink]
  );

  const petData = useMemo(
    () => (activePet ? buildPetSprite(activePet) : null),
    [activePet]
  );

  const frameClass = plainPortrait ? '' :
    activeCosmetics?.Frame === 'frame-gold'
      ? 'ring-2 ring-[#e8b84b]'
      : activeCosmetics?.Frame === 'frame-violet'
        ? 'ring-2 ring-[#9b7bf0]'
        : activeCosmetics?.Frame === 'time-rune'
          ? 'ring-2 ring-[#64c5eb]'
          : activeCosmetics?.Frame === 'frame-crimson'
            ? 'ring-2 ring-[#f43f5e] shadow-[0_0_12px_rgba(244,63,94,0.4)]'
            : activeCosmetics?.Frame === 'frame-emerald'
              ? 'ring-2 ring-[#34d399] shadow-[0_0_12px_rgba(52,211,153,0.35)]'
              : activeCosmetics?.Frame === 'frame-prism'
                ? 'ring-2 ring-[#e879f9] shadow-[0_0_14px_rgba(232,121,249,0.45)]'
                : '';

  return (
    <div className={`relative select-none overflow-hidden ${frameClass} ${classNameWrapper}`}>
      <svg
        className="h-full w-full"
        viewBox={headAndShoulders ? "12 1 24 24" : "0 0 48 64"}
        preserveAspectRatio={fullBody ? "xMidYMax meet" : "xMidYMid slice"}
        aria-hidden="true"
      >
        {showProfileLandscape && (headAndShoulders
          ? <image href={landscape} x="10" y="1" width="32" height="43" preserveAspectRatio="xMidYMin slice" />
          : <image href={landscape} width="48" height="64" preserveAspectRatio="xMidYMin slice" />)}
        {grounded && (
          <g fill={`url(#${shadow})`} aria-hidden="true">
            <defs>
              <radialGradient id={shadow}>
                <stop stopColor="#211922" stopOpacity=".88" />
                <stop offset=".56" stopColor="#291e2b" stopOpacity=".55" />
                <stop offset="1" stopColor="#312338" stopOpacity="0" />
              </radialGradient>
            </defs>
            <ellipse cx="22.4" cy="61" rx="15" ry="2.8" opacity=".56" />
            <ellipse cx="18" cy="60.65" rx="5.4" ry=".94" />
            <ellipse cx="29" cy="60.65" rx="5.4" ry=".94" />
          </g>
        )}
        {layers.bgRects && <g dangerouslySetInnerHTML={{ __html: layers.bgRects }} />}
        <g className="pixel-character-pop" data-painted-avatar="">
          <g className={layers.closed ? 'camp-eyes-open' : undefined} dangerouslySetInnerHTML={{ __html: layers.charRects }} />
          {layers.closed && <g className="camp-eyes-closed" dangerouslySetInnerHTML={{ __html: layers.closed }} />}
        </g>
        {layers.wispRects && <g dangerouslySetInnerHTML={{ __html: layers.wispRects }} />}
        {campActivity === 'read' && (
          <g transform="translate(11 34) scale(.5)" dangerouslySetInnerHTML={{ __html: paintGear('book') }} />
        )}
        {campActivity === 'fire' && (
          <g data-camp-mug="">
            <path d="M25.0 39.15h2.75l-.24 3.15q-1.14.42-2.26 0Z" fill="#7c523f" />
            <path d="M25.0 39.15h1.15l-.1 3.25q-.62-.05-.8-.15Z" fill="#a87458" />
            <path d="M27.65 39.8q1.15.05 1.05 1.08-.1.8-1.05.75" fill="none" stroke="#8b5e49" strokeWidth=".5" strokeLinecap="round" />
            <ellipse cx="26.38" cy="39.2" rx="1.38" ry=".4" fill="#b98667" />
            <ellipse cx="26.38" cy="39.2" rx="1.08" ry=".26" fill="#3b261e" />
            <path d="M25.92 38.35q-.32-.7.24-1.28m.8 1.14q.32-.62-.14-1.12" fill="none" stroke="#e9dacb" strokeOpacity=".58" strokeWidth=".26" strokeLinecap="round" />
          </g>
        )}
        {petData && activePet && (
          <g transform="translate(1, 38)">
            <g dangerouslySetInnerHTML={{ __html: petData.rects }} />
          </g>
        )}
      </svg>
    </div>
  );
}

export function MerlinAvatar({
  portrait = false,
  headAndShoulders = false,
  seated = false,
  speaking = false,
  sleeping = false,
  includeBackground = true,
  classNameWrapper = '',
}: {
  portrait?: boolean;
  headAndShoulders?: boolean;
  seated?: boolean;
  speaking?: boolean;
  sleeping?: boolean;
  includeBackground?: boolean;
  classNameWrapper?: string;
}) {
  const figure = useMemo(() => paintMerlin(seated, sleeping, speaking), [seated, sleeping, speaking]);

  return (
    <div className={`relative select-none overflow-hidden ${classNameWrapper}`}>
      <svg className="h-full w-full" viewBox={headAndShoulders ? '8 0 34 23' : portrait ? '7 2 34 39' : '0 0 48 64'}
        preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {includeBackground && <g dangerouslySetInnerHTML={{ __html: paintLandscape() }} />}
        <g data-painted-merlin="" dangerouslySetInnerHTML={{ __html: figure }} />
      </svg>
    </div>
  );
}

export function BossSprite({
  wins,
  art,
  name,
  className = '',
  glow = true,
  portrait = false,
}: {
  wins: number;
  art?: BossArtKind;
  name?: string;
  className?: string;
  glow?: boolean;
  portrait?: boolean;
}) {
  const artwork = getBossPortrait(name, art);
  const illustration = useMemo(() => artwork ? '' : buildPaintedBoss(wins, art), [wins, art, artwork]);
  if (artwork) {
    return <svg className={className} viewBox="0 0 80 68" aria-hidden="true">
      <image href={artwork} x="2" y="1" width="76" height={portrait && name !== "The Mirror Archivist" ? 43 : 65} preserveAspectRatio="xMidYMin meet" />
    </svg>;
  }
  return (
    <svg
      className={className}
      viewBox="0 0 80 68"
      shapeRendering="geometricPrecision"
      style={glow ? { filter: 'drop-shadow(0 3px 5px #17121c99)' } : undefined}
      aria-hidden="true"
    >
      <g transform={portrait ? 'translate(-1 -2) scale(1.025)' : undefined}
        dangerouslySetInnerHTML={{ __html: illustration }} />
    </svg>
  );
}

export function PetSprite({
  pet, firelit=false,
  silhouette = false,
  sleeping = false,
  className = '',
}: {
  firelit?: boolean;
  pet: Pick<OwnedPet, 'sprite' | 'color'> & { rarity?: string; level?: number };
  rarity?: string;
  animate?: boolean;
  silhouette?: boolean;
  sleeping?: boolean;
  className?: string;
}) {
  const sprite = useMemo(
    () => sleeping ? buildRestingPetSprite(pet) : buildPetSprite(pet),
    [pet, sleeping]
  );

  return (
    <svg
      className={className}
      viewBox={sleeping ? '-1 -9 30 33' : `0 0 ${sprite.width} ${sprite.height}`}
      aria-hidden="true"
    >
      <g
        className={sleeping ? 'camp-pet-breathe' : undefined}
        style={
          silhouette
            ? { filter: 'brightness(0) invert(0.85) opacity(0.18)' }
            : undefined
        }
      >
        {firelit ? <FireRim pet><g dangerouslySetInnerHTML={{ __html: sprite.rects }} /></FireRim> : <g dangerouslySetInnerHTML={{ __html: sprite.rects }} />}
      </g>
      {sleeping && <PetSleepMarks />}
    </svg>
  );
}

export function GearIcon({
  itemId,
  sprite,
  className = '',
}: {
  sprite: GearItem['sprite'];
  itemId?: string;
  className?: string;
}) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true">
      <g data-painted-item="" dangerouslySetInnerHTML={{ __html: inventoryArt(sprite) }} />
      {itemId?.startsWith('relic-')&&<path d="M26 19L28 23L32 25L28 27L26 31L24 27L20 25L24 23Z" fill="#f3cf86" stroke="#654935"/>}
    </svg>
  );
}

export function AchievementBadgeIcon({
  badge,
  unlocked,
  tier,
  className = '',
}: {
  badge: AchievementBadgeId;
  unlocked: boolean;
  tier?: AchievementTier;
  className?: string;
}) {
  const icon = useMemo(() => buildAchievementBadge(badge, unlocked, tier), [badge, unlocked, tier]);

  return (
    <svg
      className={`pixel-svg pixel-badge-pop ${className}`}
      viewBox={`0 0 ${icon.width} ${icon.height}`}
      aria-hidden="true"
    >
      <g dangerouslySetInnerHTML={{ __html: icon.rects }} />
    </svg>
  );
}

export function ChallengeBadgeIcon({ id, name, weekly = false, completed, className = '' }: {
  id: string;
  name: string;
  weekly?: boolean;
  completed: boolean;
  className?: string;
}) {
  const [art, color] = challengeBadges[id] ?? challengeBadges['dc-explore-1'];
  const rim = completed ? '#ffda8b' : weekly ? '#c99559' : color;
  const frame = weekly
    ? 'M7 3H25L29 7V23L25 27H20L16 30L12 27H7L3 23V7Z'
    : 'M11 3H21Q29 5 29 12V20Q28 27 21 29H11Q3 27 3 20V12Q3 5 11 3Z';
  return (
    <svg className={className} viewBox="0 0 32 32" role="img" aria-label={name}>
      <path d={frame} fill={rim} stroke="#36243a" strokeWidth="1.4" strokeLinejoin="round"/>
      <path d={frame} transform="translate(3.2 3.2) scale(.8)" fill="#191422" />
      <circle cx="16" cy="15.5" r="9" fill={color} opacity=".17" />
      <path d="M10 4.5H22" stroke="#fff3cf" strokeWidth=".8" opacity=".7"/>
      <g transform="translate(7 6.5) scale(.5625)"><AchievementArt id={art}/></g>
      {(weekly || completed) && <path d="M16 24L18 26L16 28L14 26Z" fill={completed ? '#fff4b9' : rim}/>}
    </svg>
  );
}

export function MarketSupplyIcon({
  id,
  className = '',
}: {
  id: string;
  className?: string;
}) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true">
      <g data-painted-item="" dangerouslySetInnerHTML={{ __html: paintSupply(id) }} />
    </svg>
  );
}

export function QuestBoardIcon({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      {/* Wooden Notice Backing */}
      <rect x="2" y="3" width="24" height="22" rx="4" fill="#6b4423" stroke="#2c190a" strokeWidth="1.5" />
      {/* Warm Parchment Sheet */}
      <rect x="5" y="6" width="18" height="16" rx="2" fill="#f7ead0" stroke="#c7a976" strokeWidth="1" />
      {/* Top Ruby Pushpin */}
      <circle cx="14" cy="5.5" r="2.4" fill="#e5484d" stroke="#591215" strokeWidth="1" />
      <circle cx="13.3" cy="4.8" r="0.7" fill="#ffd2d4" />
      {/* Colorful Quest Lines & Checkmarks */}
      <rect x="7.5" y="9.5" width="3" height="3" rx="0.8" fill="#30a46c" />
      <rect x="12" y="10.2" width="8.5" height="1.7" rx="0.8" fill="#2b2118" />
      <rect x="7.5" y="14" width="3" height="3" rx="0.8" fill="#3b82f6" />
      <rect x="12" y="14.7" width="7" height="1.7" rx="0.8" fill="#2b2118" />
      <rect x="7.5" y="18.2" width="5.5" height="1.7" rx="0.8" fill="#f59e0b" />
      {/* Gold Wax Seal */}
      <circle cx="19.5" cy="19" r="3.2" fill="#e8b84b" stroke="#855812" strokeWidth="1" />
      <circle cx="19.5" cy="19" r="1.4" fill="#fff3c4" />
    </svg>
  );
}

export function AvatarAttributeIcon({
  attrKey,
  value,
  avatar,
  className = '',
}: {
  attrKey: keyof AvatarConfig;
  value: number;
  avatar?: Partial<AvatarConfig>;
  className?: string;
}) {
  const empty = (attrKey === 'glasses' || attrKey === 'accessory') && value === 0;
  const illustration = attrKey === 'bg' ? paintRegionalBackdrop(value) : attrKey === 'glasses' ? paintAppearanceEyewear(value) :
    paintHero({ avatar: { ...avatar, [attrKey]: value }, className: 'Mage', showGear: false });
  const crops: Partial<Record<keyof AvatarConfig, string>> = {
    bg: '0 0 48 64', top: '10 15 24 26', pants: '10 37 24 25', hair: '17 6 13 13',
    hairColor: '17 6 13 13', skin: '18.5 8 10.5 10', beard: '19.5 9.5 9 8', eyes: '20.5 9.2 7.5 6.8',
    eyeColor: '20.5 9.2 7.5 6.8', glasses: '0 8 32 19', accessory: '10 19 25 25',
  };

  if (empty) {
    return (
      <div
        className={`flex h-full w-full items-center justify-center p-2 ${className}`}
        aria-hidden="true"
      >
        <div className="h-full w-full rounded-xl border-2 border-dashed border-white/20" />
      </div>
    );
  }

  return (
    <svg
      className={`h-full w-full ${className}`}
      viewBox={crops[attrKey] ?? '12 9 23 25'}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
    >
      <g dangerouslySetInnerHTML={{ __html: illustration }} />
    </svg>
  );
}

export function SkillBadgeIcon({
  skillName,
  classColor,
  locked = false,
  className = '',
}: {
  skillName: string;
  classColor: string;
  locked?: boolean;
  className?: string;
}) {
  const icon = useMemo(
    () => buildSkillBadge(skillName, classColor),
    [skillName, classColor]
  );

  return (
    <svg
      className={`pixel-svg ${locked ? 'opacity-55 grayscale-[0.4]' : ''} ${className}`}
      viewBox={`0 0 ${icon.width} ${icon.height}`}
      aria-hidden="true"
    >
      <g dangerouslySetInnerHTML={{ __html: icon.rects }} />
    </svg>
  );
}

export function HomeRoomIcon({
  id,
  className = '',
}: {
  id: string;
  className?: string;
}) {
  const icon = useMemo(() => buildHomeRoomIcon(id), [id]);

  return (
    <svg
      className={`pixel-svg ${className}`}
      viewBox={`0 0 ${icon.width} ${icon.height}`}
      aria-hidden="true"
    >
      <g dangerouslySetInnerHTML={{ __html: icon.rects }} />
    </svg>
  );
}

export function HomeFurnitureIcon({
  id,
  className = '',
}: {
  id: string;
  className?: string;
}) {
  const icon = useMemo(() => buildHomeFurnitureIcon(id), [id]);

  return (
    <svg
      className={`pixel-svg ${className}`}
      viewBox={`0 0 ${icon.width} ${icon.height}`}
      aria-hidden="true"
    >
      <g dangerouslySetInnerHTML={{ __html: icon.rects }} />
    </svg>
  );
}
