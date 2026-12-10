import type { Place, Point } from './places';
import manifest from '../assets/world/art/manifest.json';

export const art = manifest;
export type EnvironmentArt = keyof typeof art.environment.sprites;

export function characterArt(id: string) {
  return art.characters.sprites[id as keyof typeof art.characters.sprites];
}

export function locationArt(place: Place): EnvironmentArt | undefined {
  const prop = art.environment.locations[place.id as keyof typeof art.environment.locations];
  if (prop) return prop as EnvironmentArt;
  if (place.kind !== 'region' && place.kind !== 'boss') return;
  return art.environment.regions[place.region.id as keyof typeof art.environment.regions] as EnvironmentArt | undefined;
}

type Prop = [asset: EnvironmentArt, x: number, y: number, width: number, close?: true];
type Scene = { biome: string; center: Point; radius: number; props: Prop[] };

// Composed around existing paths, clearings, shorelines and sites. Coordinates
// are world pixels; the scenes add no hit targets or save state.
export const scenes: Scene[] = [
  { biome: 'map-3', center: [1080,375], radius: 185, props: [
    ['cliff',1084,307,58], ['crystals',1081,339,25,true], ['crystals',1038,369,29],
    ['observatory',1104,352,48], ['cliff',1131,427,57], ['crystals',1132,377,24,true],
    ['scrolls',1157,407,21,true], ['wagon',979,447,32], ['reeds',1066,446,24,true],
    ['cliff',1186,312,51], ['forest',1177,262,54], ['crystals',1156,302,26,true],
    ['crystals',1023,446,24,true], ['forest',1042,438,53], ['cliff',1172,442,41],
    ['cliff',1134,468,49], ['forest',1131,492,49], ['cliff',1146,495,49], ['forest',1066,502,54],
    ['crystals',1161,457,23,true], ['forest',973,438,48], ['ruin',1160,419,25,true],
  ] },
  { biome: 'map-1', center: [477,681], radius: 200, props: [
    ['forest',397,647,66], ['forest',411,659,49], ['forest',422,620,54],
    ['farm',456,721,51], ['farm',495,728,49], ['inn',503,698,44], ['inn',455,674,34],
    ['forest',518,745,54], ['forest',441,744,44], ['forest',454,614,52], ['forest',383,713,52],
    ['cliff',552,709,28,true], ['forest',375,777,54], ['forest',334,804,47], ['mill',525,674,40], ['wagon',482,714,23,true],
  ] },
  { biome: 'map-2', center: [635,407], radius: 190, props: [
    ['snow-cliff',660,351,65], ['snow-cliff',669,369,54], ['snow-hut',610,376,40],
    ['snow-hut',634,380,34], ['snow-cliff',601,353,46], ['dock',645,423,56],
    ['snow-cliff',680,420,48], ['snow-hut',627,441,34,true], ['snow-cliff',615,451,51],
    ['snow-cliff',720,416,49], ['snow-hut',690,399,33,true],
  ] },
  { biome: 'map-4', center: [1500,585], radius: 165, props: [
    ['basalt',1484,550,48], ['basalt',1524,579,48], ['forge',1489,587,42],
    ['basalt',1519,649,58], ['wagon',1466,591,26,true], ['forge',1458,533,36],
  ] },
  { biome: 'map-5', center: [929,869], radius: 150, props: [
    ['moon-grove',899,846,49], ['marsh',863,857,38], ['reeds',904,889,32,true],
    ['ruin',957,887,31], ['moon-grove',972,917,54], ['marsh',934,928,37],
  ] },
  { biome: 'map-6', center: [2155,486], radius: 145, props: [
    ['palms',2173,515,50], ['palms',2201,529,39], ['ruin',2205,495,39],
    ['dock',2122,487,40], ['wagon',2194,498,23,true],
  ] },
  { biome: 'map-7', center: [2590,707], radius: 115, props: [
    ['ruin',2559,686,47], ['cliff',2540,712,53], ['moon-grove',2614,734,51],
    ['wagon',2575,726,28,true], ['crystals',2610,689,22,true],
  ] },
  { biome: 'map-8', center: [2651,1458], radius: 115, props: [
    ['sand-cliff',2622,1415,62], ['sand-cliff',2601,1452,55], ['marsh',2680,1450,45],
    ['palms',2698,1471,43], ['wagon',2632,1481,33], ['reeds',2684,1468,23,true],
  ] },
  { biome: 'map-9', center: [1960,1480], radius: 120, props: [
    ['forest',1908,1453,64], ['moon-grove',1929,1462,47], ['mill',1994,1472,46],
    ['marsh',2005,1498,38], ['farm',1969,1511,43], ['forest',2011,1526,62],
  ] },
  { biome: 'map-10', center: [965,1954], radius: 120, props: [
    ['cliff',925,1929,58], ['crystals',940,1957,36], ['observatory',997,1945,42],
    ['ruin',981,1979,38], ['scrolls',983,1963,19,true], ['crystals',1020,1968,24,true],
  ] },
];


