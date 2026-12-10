import type { Place } from './places';

export const refinementSheet = 'rebuild/refined.webp';

type RefinedCell = { index: number; scale: number };

const stoneCitadel = { index: 0, scale: 1.38 };
const ironCitadel = { index: 1, scale: 1.43 };
const siteArt: Record<string,RefinedCell> = {
  'moss-catacombs': { index: 2, scale: .80 },
  'wildwood-trial': { index: 3, scale: 1.35 },
  'glasswater-harbor': { index: 6, scale: 1.63 },
  'siren-strait': { index: 7, scale: .97 },
  'chrono-labyrinth': { index: 7, scale: 1.24 },
  'wyrmbone-atoll': { index: 7, scale: 1.05 },
  'obsidian-citadel': stoneCitadel,
  'eclipse-throne': { index: 12, scale: 1.14 },
  'eternity-apex': { index: 13, scale: 1.12 },
  'sunken-iron-throne': ironCitadel,
};

const questObjects: Record<string, number> = {
  'pineway-ledger':9, 'wayfarer-post':8, 'old-astrolabe':10,
  'salt-chart':8, 'iceward-pack':11, 'last-coal':11, 'rift-notes':9,
  'broken-prism':10, 'black-slag':10, 'foundry-inventory':9,
  'mirror-page':9, 'archive-copy':9, 'iron-vow':10,
};

export function refinedLandmark(place: Place): RefinedCell | undefined {
  const key = place.kind === 'boss' || place.kind === 'region' ? place.region.id : place.id;
  if (siteArt[key]) return siteArt[key];
  if (place.sprite === 'camp') return { index: place.region.mapId === 'map-2' ? 5 : 4, scale: 1.12 };
  if (place.sprite === 'quest') {
    const domain = place.detail?.task?.domain;
    const index = questObjects[place.id] ?? (domain === 'Knowledge' ? 9 : domain === 'Strength' ? 11 : domain === 'Mindfulness' ? 10 : 8);
    return { index, scale: .72 };
  }
  if (place.sprite === 'crypt') return { index: 7, scale: .95 };
}
