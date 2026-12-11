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
  buildAvatarAttributePreview,
  buildHeroSpriteLayers,
  buildMerlinSpriteLayers,
} from '../sprites/heroSprite';
import type { AchievementTier } from '../types/arcana';
import {
  buildAchievementBadge,
  buildBossSprite,
  buildHomeFurnitureIcon,
  buildHomeRoomIcon,
  buildItemSprite,
  buildMarketSupplySprite,
  buildPetEggSprite,
  buildPetSprite,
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
  seated?: boolean;
  blink?: boolean;
  hideWeapon?: boolean;
  campActivity?: 'read' | 'drink' | 'pet' | 'fire';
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
        className="pixel-svg h-full w-full"
        viewBox="0 0 48 64"
        preserveAspectRatio="xMidYMid slice"
        shapeRendering="crispEdges"
        aria-hidden="true"
      >
        {backdrop ? (
          <image href={sceneUrl(backdrop.scene)} width="48" height="64" preserveAspectRatio="xMidYMid slice" />
        ) : layers.bgRects && <g dangerouslySetInnerHTML={{ __html: layers.bgRects }} />}
        <g className="pixel-character-pop">
          <g className={layers.closed ? 'camp-eyes-open' : undefined} dangerouslySetInnerHTML={{ __html: layers.charRects }} />
          {layers.closed && <g className="camp-eyes-closed" dangerouslySetInnerHTML={{ __html: layers.closed }} />}
        </g>
        {layers.wispRects && <g dangerouslySetInnerHTML={{ __html: layers.wispRects }} />}
        {campActivity === 'read' && (
          <g className="camp-activity-read" shapeRendering="crispEdges">
            {/* Open leather-bound tome held in hands */}
            <rect x="13" y="37" width="15" height="9" fill="#1c1524" />
            <rect x="14" y="38" width="13" height="7" fill="#70432d" />
            <rect x="15" y="37" width="5" height="6" fill="#f3ead3" />
            <rect x="21" y="37" width="5" height="6" fill="#e5d7b8" />
            <rect x="20" y="38" width="1" height="5" fill="#9a7d56" />
            <rect x="16" y="39" width="3" height="1" fill="#b49a74" />
            <rect x="16" y="41" width="3" height="1" fill="#b49a74" />
            <rect x="22" y="39" width="3" height="1" fill="#a28865" />
            <rect x="22" y="41" width="3" height="1" fill="#a28865" />
            <rect x="23" y="43" width="1" height="3" fill="#cf4a5c" />
            {/* Animated subtle page turn highlight */}
            <rect x="22" y="37" width="3" height="5" fill="#fffaf0" className="camp-book-page" />
          </g>
        )}
        {campActivity === 'drink' && (
          <g className="camp-activity-drink" shapeRendering="crispEdges">
            {/* Water flask / canteen that lifts periodically for a sip */}
            <g className="camp-canteen-sip">
              <rect x="10" y="36" width="6" height="8" fill="#1c1524" />
              <rect x="11" y="35" width="4" height="2" fill="#b5834b" />
              <rect x="12" y="34" width="2" height="1" fill="#e3be6b" />
              <rect x="11" y="37" width="4" height="6" fill="#46769e" />
              <rect x="12" y="38" width="2" height="4" fill="#73b8e6" />
              <rect x="12" y="38" width="1" height="2" fill="#c7f2ff" />
              <rect x="11" y="40" width="4" height="1" fill="#7a4e32" />
            </g>
            {/* Refreshing water glint cue at sip peak */}
            <rect x="16" y="30" width="1" height="2" fill="#9beeff" className="camp-sip-drop" />
          </g>
        )}
        {campActivity === 'pet' && (
          <g className="camp-activity-pet" shapeRendering="crispEdges">
            {/* Gentle reaching hand toward companion + warm floating hearts */}
            <g className="camp-pet-hand">
              <rect x="30" y="41" width="7" height="4" fill="#1c1524" />
              <rect x="31" y="42" width="5" height="2" fill="#eac09e" />
              <rect x="34" y="43" width="2" height="1" fill="#d49e7c" />
            </g>
            <g className="camp-heart-float">
              <path d="M36 33h1v1h1v-1h1v2h-1v1h-1v-1h-1z" fill="#ff7aa8" />
            </g>
            <g className="camp-heart-float camp-heart-delay">
              <path d="M40 29h1v1h1v-1h1v2h-1v1h-1v-1h-1z" fill="#ffc2d6" />
            </g>
          </g>
        )}
        {campActivity === 'fire' && (
          <g className="camp-activity-fire" shapeRendering="crispEdges">
            {/* Cozy steaming campfire mug & warm amber firelight glow */}
            <rect x="29" y="38" width="7" height="7" fill="#1c1524" />
            <rect x="30" y="39" width="4" height="5" fill="#8b4d3b" />
            <rect x="31" y="40" width="2" height="3" fill="#ba6b4e" />
            <rect x="34" y="40" width="1" height="3" fill="#8b4d3b" />
            <rect x="31" y="39" width="2" height="1" fill="#f7dec0" />
            <rect x="31" y="35" width="1" height="2" fill="#fde9cc" className="camp-steam-1" />
            <rect x="33" y="34" width="1" height="2" fill="#fde9cc" className="camp-steam-2" />
          </g>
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
  const layers = useMemo(() => buildMerlinSpriteLayers(portrait, seated), [portrait, seated]);

  return (
    <div className={`relative select-none overflow-hidden ${classNameWrapper}`}>
      <svg
        className="pixel-svg h-full w-full"
        viewBox={portrait ? "3 0 42 42" : "0 0 48 64"}
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        {includeBackground && <g dangerouslySetInnerHTML={{ __html: layers.bgRects }} />}
        <g className="pixel-character-pop" dangerouslySetInnerHTML={{ __html: layers.charRects }} />
        {layers.wispRects && <g dangerouslySetInnerHTML={{ __html: layers.wispRects }} />}
        {sleeping && (
          <g>
            {/* Closed sleeping eyelids over Merlin's eyes */}
            <rect x="21" y="21" width="2" height="1" fill="#f7dac1" />
            <rect x="21" y="22" width="2" height="1" fill="#6b4a3e" />
            <rect x="27" y="21" width="2" height="1" fill="#ecc29e" />
            <rect x="27" y="22" width="2" height="1" fill="#6b4a3e" />
            {/* Cozy zZ pixel sparkles */}
            <rect x="33" y="13" width="3" height="1" fill="#fde68a" />
            <rect x="34" y="14" width="1" height="1" fill="#fde68a" />
            <rect x="33" y="15" width="3" height="1" fill="#fde68a" />
            <rect x="37" y="9" width="4" height="1" fill="#fcd34d" />
            <rect x="39" y="10" width="1" height="1" fill="#fcd34d" />
            <rect x="38" y="11" width="1" height="1" fill="#fcd34d" />
            <rect x="37" y="12" width="4" height="1" fill="#fcd34d" />
          </g>
        )}
        {speaking && !sleeping && <rect x="23" y="27" width="3" height="1" fill="#4f3554" />}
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
    () => buildPetSprite({ sprite: pet.sprite, color: pet.color, level: pet.level }),
    [pet.sprite, pet.color, pet.level]
  );
  const resolvedRarity = rarity ?? pet.rarity;
  const rarityStyle = resolvedRarity ? getPetRarityStyle(resolvedRarity) : null;

  return (
    <svg
      className={`pixel-svg ${className}`}
      viewBox={sleeping ? '-2 -13 28 37' : `0 0 ${sprite.width} ${sprite.height}`}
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
        <g shapeRendering="crispEdges">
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
  const icon = useMemo(() => buildItemSprite(sprite), [sprite]);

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
  const icon = useMemo(() => buildMarketSupplySprite(id), [id]);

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
  const preview = useMemo(
    () => buildAvatarAttributePreview(attrKey, value, avatar),
    [attrKey, value, avatar]
  );

  const backdrop = attrKey === 'bg' && AVATAR_BACKDROPS[value - LEGACY_BACKDROP_COUNT];
  if (backdrop) {
    return <img src={sceneUrl(backdrop.scene)} alt="" className={`pixel-svg h-full w-full object-cover ${className}`} />;
  }

  if (preview.isEmpty) {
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
      className={`pixel-svg h-full w-full ${className}`}
      viewBox={preview.viewBox}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
    >
      <g dangerouslySetInnerHTML={{ __html: preview.rects }} />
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
