import { buildHeroSpriteLayers, type HeroRenderOptions } from '../sprites/heroSprite';
import idleMotion from '../sprites/characterIdle.css?inline';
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

function spriteUrl(shapes: string, portrait: boolean) {
  const view = portrait ? '12 3 22 29' : '0 0 48 64';
  return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="48" height="${portrait ? 48 : 64}" viewBox="${view}" shape-rendering="geometricPrecision"><style>${idleMotion}</style>${shapes}</svg>`)}`;
}

export function mapHeroImage(options: HeroRenderOptions) {
  return spriteUrl(buildHeroSpriteLayers({ ...options, includeBackground: false, hideHalo: true }).charRects, false);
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
  const images = { world: spriteUrl(charRects, false), portrait: spriteUrl(charRects, true) };
  cache.set(id, images);
  return images;
}
