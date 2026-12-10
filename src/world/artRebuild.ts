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
  'siren-strait':'crypt', 'brinehook-harbor':'harbor',
};

export function rebuildLandmark(place: Place) {
  if (place.kind === 'boss' || place.kind === 'region') return landmarks[place.region.id];
}

type Feature = { art: RebuildSprite; point: Point; width: number; biome: string; detail?: boolean };

// Mountains and trees form continuous silhouettes while the authored passes,
// bridges and building entrances stay on the original interaction coordinates.
export const rebuildFeatures: Feature[] = [
  {art:'snowRidge',point:[359,216],width:163,biome:'map-2'},
  {art:'snowRidge',point:[487,220],width:122,biome:'map-2'},
  {art:'snowRidge',point:[744,305],width:133,biome:'map-2'},
  {art:'snowPines',point:[344,272],width:50,biome:'map-2'},
  {art:'snowPines',point:[373,285],width:39,biome:'map-2'},
  {art:'snowPines',point:[520,333],width:48,biome:'map-2'},
  {art:'snowPines',point:[654,340],width:42,biome:'map-2'},
  {art:'snowPines',point:[674,346],width:38,biome:'map-2',detail:true},
  {art:'foothills',point:[394,584],width:115,biome:'map-1'},
  {art:'foothills',point:[490,551],width:139,biome:'map-1'},
  {art:'grove',point:[379,672],width:57,biome:'map-1'},
  {art:'grove',point:[406,671],width:44,biome:'map-1'},
  {art:'grove',point:[425,693],width:47,biome:'map-1'},
  {art:'grove',point:[502,634],width:43,biome:'map-1'},
  {art:'grove',point:[514,672],width:29,biome:'map-1',detail:true},
  {art:'grove',point:[474,759],width:47,biome:'map-1'},
  {art:'bridge',point:[622,655],width:29,biome:'map-1'},
];
