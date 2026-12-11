import bit from './bitLandmarks.json';
import type { Place } from './places';

export const refinementSheet = 'rebuild/refined.webp';

type RefinedCell = { index: number; scale: number };

const siteArt: Record<string,RefinedCell> = {
  'moss-catacombs': { index: 2, scale: .80 },
  'wildwood-trial': { index: 3, scale: 1.35 },
  'glasswater-harbor': { index: 6, scale: 1.63 },
  'siren-strait': { index: 7, scale: .97 },
  'wyrmbone-atoll': { index: 7, scale: 1.05 },
};

const questObjects: Record<string, number> = {
  'pineway-ledger':9, 'wayfarer-post':8, 'old-astrolabe':10,
  'salt-chart':8, 'iceward-pack':11, 'last-coal':11, 'rift-notes':9,
  'broken-prism':10, 'black-slag':10, 'foundry-inventory':9,
  'mirror-page':9, 'archive-copy':9, 'iron-vow':10,
};

const bitSites: Record<string, number[]> = bit.sites;
const bitCamps: Record<string, (number | string)[]> = bit.camps;
const workshop: Record<string, (number | string)[]> = bit.workshop;
export const refinementRows = Math.floor(Math.max(...Object.values(workshop).map(([index]) => Number(index)))/4)+1;

export function workshopCell(id: string): RefinedCell | undefined {
  const item = workshop[id];
  return item ? { index: Number(item[0]), scale: Number(item[3]) } : undefined;
}

export function campCell(id: string) {
  const camp = bitCamps[id];
  return camp ? Number(camp[0]) : undefined;
}

export function refinedLandmark(place: Place): RefinedCell | undefined {
  const key = place.kind === 'boss' || place.kind === 'region' ? place.region.id : place.id;
  const crafted = workshopCell(place.id) ?? workshopCell(key);
  if (crafted) return crafted;
  const authored = bitSites[place.id] ?? bitSites[key];
  if (authored) return { index: authored[0], scale: authored[1] };
  const camp = place.sprite === 'camp' ? campCell(place.id) ?? campCell(key) : undefined;
  if (camp !== undefined) return { index:camp, scale:1.04 };
  if (siteArt[key]) return siteArt[key];
  if (place.sprite === 'camp') return { index: place.region.mapId === 'map-2' ? 5 : 4, scale: 1.12 };
  if (place.sprite === 'quest') {
    const domain = place.detail?.task?.domain;
    const index = questObjects[place.id] ?? (domain === 'Knowledge' ? 9 : domain === 'Strength' ? 11 : 10);
    return { index, scale: .72 };
  }
  if (place.sprite === 'crypt') return { index: 7, scale: .95 };
}
