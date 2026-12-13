import { paintGear, paintHero, paintLandscape, paintMerlin, paintSupply } from '../sprites/paintedArt';
import { buildChallengeMedallion } from '../sprites/challengeBadges';
import { AVATAR_BACKDROPS, LEGACY_BACKDROP_COUNT } from '../types/arcana';
import { sceneUrl } from './sceneArt';
import { useMemo } from 'react';
import {
  getPetRarityStyle,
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
  buildBossSprite,
  buildHomeFurnitureIcon,
  buildHomeRoomIcon,
  buildPetEggSprite,
  buildPetSprite,
  buildRestingPetSprite,
  buildSkillBadge,
  getBossGlowColor,
  type AchievementBadgeId,
  type BossArtKind,
} from '../sprites/worldSprites';

interface HeroAvatarProps {
  avatar: Partial<AvatarConfig>;
  className: ClassName;
  equipped?: Partial<Record<EquipSlot, string>>;
  costume?: Partial<Record<EquipSlot, string>>;
  costumeMode?: boolean;
  activeCosmetics?: Partial<Record<'Frame' | 'Badge', string>>;
  showClassPreview?: boolean;
  showGear?: boolean;
  includeBackground?: boolean;
  activePet?: OwnedPet | null;
  animatePet?: boolean;
  plainPortrait?: boolean;
  fullBody?: boolean;
  seated?: boolean;
  blink?: boolean;
  hideWeapon?: boolean;
  campActivity?: 'read' | 'fire';
  classNameWrapper?: string;
}

export function HeroAvatar({
  avatar,
  className,
  equipped,
  costume,
  costumeMode,
  activeCosmetics,
  showClassPreview = false,
  showGear = true,
  includeBackground = true,
  activePet = null,
  classNameWrapper = '',
  plainPortrait = false,
  fullBody = false,
  seated = false,
  blink = false,
  hideWeapon = false,
  campActivity,
}: HeroAvatarProps) {
  const layers = useMemo(() => {
      const options = {
        avatar,
        className,
        equipped,
        costume,
        costumeMode,
        activeCosmetics,
        showClassPreview,
        showGear,
        includeBackground,
        hideWeapon,
        hideOffhand: hideWeapon,
        hideHalo: plainPortrait,
        seated,
      };
      return { ...buildHeroSpriteLayers(options), closed: blink ? buildHeroSpriteLayers({ ...options, eyesClosed: true }).charRects : null };
    },
    [avatar, className, equipped, costume, costumeMode, activeCosmetics, showClassPreview, showGear, includeBackground, hideWeapon, plainPortrait, seated, blink]
  );

  const petData = useMemo(
    () => (activePet ? buildPetSprite(activePet) : null),
    [activePet]
  );

  const backdrop = includeBackground && AVATAR_BACKDROPS[(avatar.bg ?? 0) - LEGACY_BACKDROP_COUNT];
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
        viewBox="0 0 48 64"
        preserveAspectRatio={fullBody ? "xMidYMax meet" : "xMidYMid slice"}
        aria-hidden="true"
      >
        {backdrop ? (
          <image href={sceneUrl(backdrop.scene)} width="48" height="64" preserveAspectRatio="xMidYMid slice" />
        ) : layers.bgRects && <g dangerouslySetInnerHTML={{ __html: layers.bgRects }} />}
        <g className="pixel-character-pop" data-painted-avatar="">
          <g className={layers.closed ? 'camp-eyes-open' : undefined} dangerouslySetInnerHTML={{ __html: layers.charRects }} />
          {layers.closed && <g className="camp-eyes-closed" dangerouslySetInnerHTML={{ __html: layers.closed }} />}
        </g>
        {layers.wispRects && <g dangerouslySetInnerHTML={{ __html: layers.wispRects }} />}
        {campActivity === 'read' && (
          <g transform="translate(11 34) scale(.5)" dangerouslySetInnerHTML={{ __html: paintGear('book') }} />
        )}
        {campActivity === 'fire' && (
          <path d="M32 36h5l-.5 5h-4Zm4.8.8h1.7v2.8h-2.1v-.8h1.3v-1.2h-1Z" fill="#ad7c60" />
        )}
        {petData && activePet && (
          <g
            transform="translate(1, 38)"
            style={{
              filter: `${getPetRarityStyle(activePet.rarity).spriteGlow} drop-shadow(0 2px 3px rgba(8, 6, 15, 0.72))`,
            }}
          >
            <g dangerouslySetInnerHTML={{ __html: petData.rects }} />
          </g>
        )}
      </svg>
    </div>
  );
}

export function MerlinAvatar({
  portrait = false,
  seated = false,
  speaking = false,
  sleeping = false,
  includeBackground = true,
  classNameWrapper = '',
}: {
  portrait?: boolean;
  seated?: boolean;
  speaking?: boolean;
  sleeping?: boolean;
  includeBackground?: boolean;
  classNameWrapper?: string;
}) {
  const figure = useMemo(() => paintMerlin(seated, sleeping, speaking), [seated, sleeping, speaking]);

  return (
    <div className={`relative select-none overflow-hidden ${classNameWrapper}`}>
      <svg className="h-full w-full" viewBox={portrait ? '7 2 34 39' : '0 0 48 64'}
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
  className = '',
  glow = true,
  portrait = false,
}: {
  wins: number;
  art?: BossArtKind;
  className?: string;
  glow?: boolean;
  portrait?: boolean;
}) {
  const sprite = useMemo(() => buildBossSprite(wins, art), [wins, art]);
  const auraHex = getBossGlowColor(art);
  if (portrait) {
    return (
      <svg className={`pixel-svg ${className}`} viewBox="0 0 80 68" shapeRendering="crispEdges" aria-hidden="true">
        <g transform="translate(0 3) skewY(-4)"
          style={{ filter: 'brightness(.92) saturate(.83)' }}
          dangerouslySetInnerHTML={{ __html: sprite.rects }} />
      </svg>
    );
  }

  return (
    <svg
      className={`pixel-svg ${className}`}
      viewBox={`0 0 ${sprite.width} ${sprite.height}`}
      style={
        glow
          ? {
              filter: `drop-shadow(0 0 10px ${auraHex}55) drop-shadow(0 4px 10px rgba(0,0,0,0.75))`,
            }
          : undefined
      }
      aria-hidden="true"
    >
      <g dangerouslySetInnerHTML={{ __html: sprite.rects }} />
    </svg>
  );
}

export function PetSprite({
  pet,
  rarity,
  silhouette = false,
  sleeping = false,
  className = '',
}: {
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
  const resolvedRarity = rarity ?? pet.rarity;
  const rarityStyle = resolvedRarity ? getPetRarityStyle(resolvedRarity) : null;

  return (
    <svg
      className={`pixel-svg ${className}`}
      viewBox={sleeping ? '-1 -9 30 33' : `0 0 ${sprite.width} ${sprite.height}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <g
        className={sleeping ? 'camp-pet-breathe' : undefined}
        style={
          silhouette
            ? { filter: 'brightness(0) invert(0.85) opacity(0.18)' }
            : rarityStyle
              ? {
                  filter: `${rarityStyle.spriteGlow} drop-shadow(0 2px 2px rgba(8, 6, 15, 0.65))`,
                }
              : undefined
        }
      >
        <g dangerouslySetInnerHTML={{ __html: sprite.rects }} />
        {sleeping && sprite.blinkRects && <g dangerouslySetInnerHTML={{ __html: sprite.blinkRects }} />}
      </g>
      {sleeping && (
        <g shapeRendering="crispEdges" transform="translate(0 5)">
          {/* Three animated floating pixel Zs above sleeping pet */}
          <path d="M13 -2h3v1h-1v1h-1v1h2v1h-3v-1h1v-1h1v-1h-2z" fill="#f3ecff" className="camp-zzz-1" />
          <path d="M17 -7h4v1h-1v1h-1v1h2v1h-4v-1h1v-1h1v-1h-2z" fill="#e2d4fa" className="camp-zzz-2" />
          <path d="M20 -12h4v1h-1v1h-1v1h2v1h-4v-1h1v-1h1v-1h-2z" fill="#c7b5ed" className="camp-zzz-3" />
        </g>
      )}
    </svg>
  );
}

export function PetEggIcon({ className = '' }: { className?: string }) {
  const sprite = useMemo(() => buildPetEggSprite(), []);

  return (
    <svg
      className={`pixel-svg ${className}`}
      viewBox={`0 0 ${sprite.width} ${sprite.height}`}
      aria-hidden="true"
    >
      <g dangerouslySetInnerHTML={{ __html: sprite.rects }} />
    </svg>
  );
}

export function GearIcon({
  sprite,
  className = '',
}: {
  sprite: GearItem['sprite'];
  className?: string;
}) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true">
      <g data-painted-item="" dangerouslySetInnerHTML={{ __html: paintGear(sprite) }} />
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
  const rects = useMemo(() => buildChallengeMedallion(id, weekly, completed), [id, weekly, completed]);
  return (
    <svg className={`pixel-svg ${className}`} viewBox="0 0 32 32" shapeRendering="crispEdges" role="img" aria-label={name}>
      <g dangerouslySetInnerHTML={{ __html: rects }} />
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
  const full = attrKey === 'bg' || attrKey === 'top' || attrKey === 'pants' || attrKey === 'accessory';
  const illustration = attrKey === 'bg' ? paintLandscape(value) :
    paintHero({ avatar: { ...avatar, [attrKey]: value }, className: 'Mage', showGear: false });

  const backdrop = attrKey === 'bg' && AVATAR_BACKDROPS[value - LEGACY_BACKDROP_COUNT];
  if (backdrop) {
    return <img src={sceneUrl(backdrop.scene)} alt="" className={`pixel-svg h-full w-full object-cover ${className}`} />;
  }

  if (empty) {
    return (
      <div
        className={`flex h-full w-full items-center justify-center p-1.5 ${className}`}
        aria-hidden="true"
      >
        <div className="h-full w-full rounded-xl border-2 border-dashed border-white/20" />
      </div>
    );
  }

  return (
    <svg
      className={`h-full w-full ${className}`}
      viewBox={attrKey === 'bg' ? '0 0 48 64' : attrKey === 'eyes' ? '20 16 14 12' : full ? '6 10 34 52' : '12 9 23 25'}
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
