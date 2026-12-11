import type { Place, Point } from './places';

export const artSheet = 'rebuild/overworld.webp';

const cell = {
  snowRidge:0, foothills:1, grove:2, snowPines:3, village:4, snowKeep:5,
  crypt:6, harbor:7, bridge:8, tower:9, foundry:10,
} as const;

export type RebuildSprite = keyof typeof cell;

export function artCell(id: RebuildSprite) {
  const index = cell[id];
  return { x:index%4*96,y:Math.floor(index/4)*96 };
}

const landmarks: Record<string,RebuildSprite> = {
  'oakhaven-village':'village', 'frosthaven-port':'harbor', 'moss-catacombs':'crypt',
  'valkyrie-bastion':'snowKeep', 'glacier-spire':'snowKeep', 'astral-observatory':'tower',
  'void-observatory':'tower', 'meridian-observatory':'tower', 'emberglass-foundry':'foundry',
  'brinehook-harbor':'harbor',
};

export function rebuildLandmark(place: Place) {
  if (place.kind === 'boss' || place.kind === 'region') return landmarks[place.region.id];
}

type Feature = { art: RebuildSprite; point: Point; width: number; biome: string; detail?: boolean };

// Built features follow the existing crossings and waterfronts.
export const rebuildFeatures: Feature[] = [
  {art:'harbor',point:[975,900],width:48,biome:'map-5'},

];
