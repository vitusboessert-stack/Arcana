import { buildHeroSpriteLayers, type HeroRenderOptions } from '../sprites/heroSprite';
import idleMotion from '../sprites/characterIdle.css?inline';
import { mixHex } from '../sprites/PixelGrid';
import profiles from './npcProfiles.json';

type Profile = keyof typeof profiles;
type Outfit = Omit<NonNullable<HeroRenderOptions['outfit']>, 'cloth'>;

const outfits = {
  astronomer: { eyewear: 'monocle', offhand: 'orb' },
  mage: { weapon: 'wardstaff' },
  smith: { weapon: 'mace', apron: true },
  guard: { hood: 'helm', weapon: 'sword' },
  merchant: { hood: 'fedora', back: 'cape', offhand: 'book' },
  coastal: { hood: 'rangerhat', weapon: 'oakwand' },
  scribe: { offhand: 'book' },
  herbalist: { back: 'cape', offhand: 'lantern' },
} satisfies Record<string, Outfit>;

function spriteUrl(shapes: string, portraitColor?: string) {
  // Keep a still, close composition at dialogue-icon sizes.
  const frame = portraitColor
    ? `height="48" viewBox="16.7 5 14 14"`
    : 'height="64" viewBox="0 0 48 64"';
  const backdrop = portraitColor
    ? `<path fill="${mixHex(portraitColor, '#eacdb1', .48)}" d="M15 3h17v18H15Z"/>
       <path fill="${mixHex(portraitColor, '#403345', .27)}" d="M15 17Q20 16 24 13T32 11V21H15Z"/>`
    : `<style>${idleMotion}</style>`;
  return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="48" ${frame} shape-rendering="geometricPrecision">${backdrop}${shapes}</svg>`)}`;
}

export function mapHeroImage(options: HeroRenderOptions) {
  return spriteUrl(buildHeroSpriteLayers({ ...options, includeBackground: false, hideHalo: true }).charRects);
}

const cache = new Map<string, { world: string; portrait: string }>();

export function npcImages(id: string) {
  const saved = cache.get(id);
  if (saved) return saved;
  const key = id as Profile;
  if (!Object.hasOwn(profiles, key)) return;
  const profile = profiles[key];
  const outfit = outfits[profile.role as keyof typeof outfits];
  const { charRects } = buildHeroSpriteLayers({
    avatar: profile.avatar, className: 'Mage', includeBackground: false, showGear: false,
    outfit: { ...outfit, cloth: profile.color, ...(id === 'magister-vey' ? { hood: 'witchhat' as const } : {}) },
  });
  const images = { world: spriteUrl(charRects), portrait: spriteUrl(charRects, profile.color) };
  cache.set(id, images);
  return images;
}
