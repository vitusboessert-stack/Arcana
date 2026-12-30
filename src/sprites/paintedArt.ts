import { standing } from './figure';
import { sleeveArt, rearHalo } from './traveller';
import { paintPortraitFace, paintPortraitHair, rearHeadProfile, rearHairCap, rearHairLight, rearCollar, rearCollarLight } from './portraitArt';
import { paintRegionalBackdrop } from './paintedBackdrops';
import { AVATAR_DEFAULT, ITEMS, normalizeAvatarHair, PALETTES, type GearSpriteId, type HeroSave } from '../types/arcana';
import { mixHex, shadeHex } from './PixelGrid';
import type { HeroRenderOptions } from './heroSprite';

const facet = (d: string, fill: string) => `<path d="${d}" fill="${fill}"/>`;
const wood = '#62483f';
const brass = '#bb9464';
const iron = '#92959a';
const cloth = '#55415e';
const paper = '#d1b695';
const dark = '#302832';
const crystal = (color: string) =>
  facet('M16 3 23 14 17 24 10 16Z', color) +
  facet('M16 3 16 15 10 16Z', mixHex(color, '#fff0ee', .55)) +
  facet('M16 15 23 14 17 24Z', shadeHex(color, .72));

export const gearFamilies = {
  sword: ['sword','copper-sword','moonblade','claymore','katana','candycane'],
  axe: ['greataxe','halberd','scythe'],
  staff: ['staff','wand','oakwand','emberstaff','archstaff','scepter','wardstaff','mace','crozier','lumenstaff','froststaff'],
  dagger: ['dagger','dirk','twinblades','kris'],
  bow: ['bow','shortbow','longbow'],
  crossbow: ['crossbow','arbalest'],
  shield: ['shield','buckler','dragonshield'],
  book: ['book'],
  orb: ['orb'],
  lantern: ['lantern'],
  helmet: ['helm','paladinhelm','pumpkinhelm'],
  pants: ['trailpants','greaves'],
  gloves: ['hidegloves','runegloves'],
  boots: ['trailboots','ironboots'],
  necklace: ['jadechain','gem','ruby'],
  ring: ['signet','amethyst'],
  hat: ['astralhat','rangerhat','witchhat','santahat','fedora'],
  crown: ['crown','halo'],
  coat: ['armor','steelplate','starrobe','shadowleather','verdanthide','autumncoat','holidaycoat','obsidian-suit','gilded-tuxedo','crimson-tailcoat','cyber-trench'],
  cape: ['cape','seraphcape','ravencape','crimsonmantle','batcloak','frostcloak'],
  glasses: ['glasses','monocle','visor','aviators'],
  charm: ['clover','bell'],
} as const satisfies Record<string, readonly GearSpriteId[]>;

const gearColors: Partial<Record<GearSpriteId, string>> = {
  'copper-sword': '#ad7454', moonblade: '#a5b4c7', candycane: '#a74351',
  emberstaff: '#ce8050', froststaff: '#92acc3', wardstaff: '#8fa68c', lumenstaff: '#d8ab64',
  scepter: '#ba9760', crozier: '#ba9760', 'dragonshield': '#934d55',
  pumpkinhelm: '#b67c39', paladinhelm: '#beab86', witchhat: '#564663', santahat: '#a34c51',
  starrobe: '#594467', steelplate: '#7d858a', armor: '#687078', shadowleather: '#45414e',
  verdanthide: '#626b4f', autumncoat: '#ac764b', holidaycoat: '#8b4249', 'obsidian-suit': '#40404c',
  'gilded-tuxedo': '#a4835d', 'crimson-tailcoat': '#903f4b', 'cyber-trench': '#47686d',
  cape: '#44365b', batcloak: '#382f49', crimsonmantle: '#874d5a', frostcloak: '#748fa5', ravencape: '#373145', seraphcape: '#a9a5b5', ruby: '#ad5a67',
  trailpants: '#645043', greaves: '#566477', hidegloves: '#775043', runegloves: '#57416d',
  trailboots: '#81513b', ironboots: '#51586a',
  signet: '#d39a62', amethyst: '#b090da', jadechain: '#68aa94', gem: '#ae97cd',
  clover: '#7e9666', bell: '#c4a16a',
};

const staffHeads: Record<(typeof gearFamilies.staff)[number], string> = {
  staff: 'M6 4Q2 12 7 18L15 25 21 20Q27 14 25 4L22 12 16 19 10 15Z',
  wand: 'M12 21 11 13 16 8 21 13 20 21 16 26Z',
  oakwand: 'M6 15Q4 7 10 4Q9 11 14 14L18 17 20 11 26 7Q28 15 21 21L15 25Z',
  emberstaff: 'M16 25Q4 21 7 12Q8 16 12 15Q8 8 17 2Q16 10 22 12Q28 19 16 25Z',
  archstaff: 'M15 25Q5 23 4 14Q4 5 13 3Q7 7 8 14Q10 19 16 21Q24 17 24 11L21 5Q30 9 28 17Q26 23 15 25Z',
  scepter: 'M10 19 6 8 12 12 16 5 20 12 26 8 22 19 18 24H14Z',
  wardstaff: 'M16 4 26 9 23 19 16 25 9 19 6 9Z',
  mace: 'M9 10 14 6 22 7 25 13 22 19 18 24 12 22 7 16Z',
  crozier: 'M14 24 12 11Q12 3 21 3Q29 5 26 13Q24 17 20 15L19 12Q24 13 23 9Q22 6 18 8Q16 10 18 22Z',
  lumenstaff: 'M16 2 20 9 27 13 20 17 16 25 12 17 5 13 12 9Z',
  froststaff: 'M16 25 12 18 6 13 7 5 12 10 16 3 19 10 25 6 24 16 20 19Z',
};

// The shaft crosses the grip at (14.4, 27), between the palm and fingers.
function carvedStaff() {
  return (
    facet('M12.73 17.4Q13.68 19.68 13.81 23.61C13.93 27.21 14.75 31.55 14.87 35.42S16.89 51.38 17.08 58.91L17.83 59.13C17.96 51.24 16.05 42.57 15.87 35.29Q15.8 32.64 15.1 28.15C14.66 24.41 14.98 21.1 14.04 17.17Z', '#452935') +
    facet('M13.18 18.03Q14.13 22 14.12 24.61L14.62 25.08Q14.45 19.99 13.18 18.03ZM14.63 29.45C15.57 34.53 14.88 36.76 16.37 44.53L15.76 37.7Q15.6 32.36 14.63 29.45Z', '#986049') +
    facet('M15.93 44.26Q17.02 52.98 17.15 57.95L17.54 57.54Q17.32 51.32 15.93 44.26ZM14.45 21.48L14.25 23.36 14.67 22.95Z', '#754535') +
    facet('M15.02 32.02L15.48 33.16 15.26 35.34 15.17 33.27Z M16.2 43.84L16.54 44.95 16.47 46.9Z', '#34202c') +
    // Heel and overlapping hide wraps.
    facet('M16.94 57.11L17.92 56.51 17.94 58.97 17.45 59.65 17.04 59.01Z', '#a06b47') +
    facet('M16.94 57.11L17.92 56.51 17.93 56.91 17.05 57.46ZM17.04 58.99L17.49 58.22 17.45 59.65Z', '#dbac70') +
    facet('M13.64 23.32L14.76 22.84Q14.99 26.95 15.53 30.4L14.19 30.94Q13.91 27.35 13.64 23.32Z', '#392431') +
    facet('M13.61 23.33L14.8 22.77 14.88 23.68 13.7 24.42ZM13.83 25.78L14.95 24.94 15.05 25.89 13.88 26.63ZM14.14 28.31L15.2 27.64 15.39 28.54 14.17 29.34ZM14.18 30.29L15.44 29.55 15.54 30.41 14.23 31.02Z', '#865039') +
    facet('M13.68 24.53L14.86 23.79 14.97 24.76 13.79 25.63ZM13.97 26.83L15.1 26 15.21 27.42 14.04 28.18ZM14.11 29.43L15.38 28.65 15.45 29.41 14.18 30.16Z', '#613542') +
    facet('M13.59 23.12L14.81 22.56 14.84 22.94 13.63 23.49ZM14.22 30.85L15.56 30.2 15.59 30.56 14.25 31.21Z', '#bc8652') +
    // Split heartwood, with the bronze following the inside of each branch.
    facet('M13.13 19.47C12.83 16.57 9.18 16.62 10.91 12.04Q10.97 14.93 13.46 16.23C14.59 15.33 15.98 14.74 15.67 12.61Q17.19 14.7 15.22 16.55Q14.12 17.56 14.38 19.29L13.76 20.67Z', '#593238') +
    facet('M10.91 12.04Q10.98 14.72 13.46 16.23Q15.9 14.76 15.67 12.61C16.89 15.12 14.36 15.74 13.59 17.96Q12.95 16.79 11.32 15.73L10.28 14.62Z', '#ce975d') +
    facet('M10.28 14.62L10.91 12.04 10.9 14.37 12.01 15.77ZM13.52 16.19Q15.5 14.94 15.65 13.4Q15.53 15.03 13.59 17.06Z', '#e6bd80') +
    facet('M12.74 17.74L13.6 18.22 14.49 17.22 14.26 19.15 13.7 20.14 13.08 19.39Z', '#ac724b') +
    facet('M13.59 18.36Q13.75 18.83 14.07 18.83L13.76 19.03 13.7 19.6 13.53 19.07 13.29 18.94Z', '#57323b') +
    facet('M13.12 20.41L14.51 19.61 14.6 20.04 13.31 20.91Z', '#cb935e') +
    // Five matte facets meet at the offset ridge.
    facet('M13.07 9.48L14.25 11.88 14.62 12.87 14.47 13.77 13.41 15.7 12.01 13.54 11.96 12.85 12.56 11.54Z', '#b18abf') +
    facet('M13.07 9.48L12.98 12.55 12.01 13.54 11.96 12.85 12.56 11.54Z', '#e6c9e1') +
    facet('M13.07 9.48L14.25 11.88 14.62 12.87 13.61 12.63 12.98 12.55Z', '#d6b0d5') +
    facet('M12.01 13.54L12.98 12.55 13.41 15.7Z', '#cb9ccc') +
    facet('M13.61 12.63L14.62 12.87 14.47 13.77 13.41 15.7Z', '#885e96')
  );
}

export function crystalFork(weapon: GearSpriteId) {
  return facet('M34.55 19.4C35 16.1 29.2 15.2 32.7 8.8C31.4 13.5 34 14.4 35.25 16C37 14.2 39.1 13.7 37.6 8.7C41.4 15 35.4 16.2 35.7 19.4Z', '#493630') +
    facet('M32.1 12Q32.4 14.8 35 16.4Q32.1 15.5 32.1 12M35.8 16.2Q38.1 14.6 38.4 13Q38.2 15.3 35.8 16.2', '#88624a') +
    '<g transform="translate(35.3 11.7) scale(1.08 .96) translate(-35.3 -11.7)">' +
    facet('M35.3 8.2 37.0 12.1 35.35 14.7 33.55 12.2Z', weapon === 'staff' ? '#bfa3db' : '#c7a4e3') +
    facet('M35.3 8.2 35.05 12.3 33.55 12.2Z', '#f0dcf8') +
    facet('M35.05 12.3 37.0 12.1 35.35 14.7Z', '#896ca6') +
    facet('M32.4 7.8 32.9 8.6 32.4 9.2 31.9 8.6ZM38.2 7.5 38.6 8.3 38.2 8.9 37.8 8.3Z', '#e8cbf5') + '</g>';
}

export function staffHead(sprite: GearSpriteId) {
  const shape = staffHeads[sprite as keyof typeof staffHeads];
  const color = gearColors[sprite] ?? (sprite === 'oakwand' ? '#9ea781' : sprite === 'mace' ? iron : '#b899cf');
  const material = ['scepter', 'crozier', 'lumenstaff'].includes(sprite) ? brass : sprite === 'mace' || sprite === 'froststaff' ? shadeHex(color, .76) : wood;
  return facet(shape ?? staffHeads.staff, material) +
    (sprite === 'crozier' || sprite === 'mace'
      ? facet(sprite === 'crozier' ? 'M15 11Q15 4 22 5L24 7Q18 6 16 11L17 19Z' : 'M10 11 15 7 22 8 24 13 16 15Z', mixHex(material, '#ecd0a3', .37))
      : `<g transform="translate(6.7 4) scale(.57)">${crystal(color)}</g>`);
}

export function paintEyewear(sprite: GearSpriteId | 'gold-frame' | 'amber-frame' | 'dark-frame') {
  const frame = sprite === 'gold-frame' || sprite === 'monocle' || sprite === 'amber-frame' ? brass : '#493e4a';
  if (sprite === 'monocle') {
    return `<circle cx="23.5" cy="17" r="5" fill="#c6bbc2" fill-opacity=".26" stroke="${frame}" stroke-width="1.7"/>` +
      facet('M28.5 18Q30.5 23 29 28L27.8 28Q29 22 27.5 18Z', frame);
  }
  if (sprite === 'gold-frame') {
    return `<path d="M2.8 15 6 11.7h5.1l3 3.2-.8 5-4.8 2-4.5-2ZM17.9 14.9l3-3.2H26l3.2 3.3-1.2 4.9-4.5 2-4.8-2Z" fill="#c6bbc2" fill-opacity=".12" stroke="${frame}" stroke-width="1.25"/><path d="M14.1 15.3q1.9-1.6 3.8 0" fill="none" stroke="${frame}" stroke-width="1.25"/>`;
  }
  if (sprite === 'glasses') {
    return `<g fill="#c6bbc2" fill-opacity=".2" stroke="${frame}" stroke-width="1.65">
      <circle cx="8.5" cy="16.5" r="5.05"/><circle cx="23.5" cy="16.5" r="5.05"/>
      <path d="M13.55 16Q16 14.35 18.45 16M.8 14.7l2.9.4m24.7 0 2.8-.4" fill="none"/>
    </g>`;
  }
  if (sprite === 'visor') {
    return facet('M1 12 16 13 31 12 28 21 21 22 16 19 11 22 4 21Z', '#4b405e') +
      facet('M3 13.4 16 14 29 13.4 27.4 17 16 17.8 4.6 17Z', '#a28ac2');
  }
  if (sprite === 'dark-frame') {
    return facet('M1 12 13.3 12.2 16 13.8 18.7 12.2 31 12 30 20.5 19.7 21.3 17.4 16.8 14.6 16.8 12.3 21.3 2 20.5Z', '#534853') +
      facet('M3 13.7 12.7 13.9 12 19.2 3.9 19.4ZM19.3 13.9 29 13.7 28.1 19.4 20 19.2Z', '#626076');
  }
  const lens = sprite === 'amber-frame' ? '#bd8955' : sprite === 'aviators' ? '#7a7c92' : '#5c566b';
  return facet('M1 12 13 12 16 14 19 12 31 12 28.7 21 22 23 18.4 19 16 16.4 13.6 19 10 23 3.3 21Z', frame) +
    facet('M3 13.5 13 13.5 12.6 18 9.4 21 4.7 19.8ZM19 13.5 29 13.5 27.3 19.8 22.6 21 19.4 18Z', lens) +
    facet('M3.3 14 11.6 14 7 17.5 4 17.5ZM19.7 14 28 14 23 17.5 20.25 17.5Z', mixHex(lens, '#dfc6ba', .26));
}

const appearanceFrames = ['glasses', 'glasses', 'gold-frame', 'dark-frame', 'visor', 'amber-frame'] as const;

export function paintAppearanceEyewear(index: number) {
  return index ? paintEyewear(appearanceFrames[index] ?? 'glasses') : '';
}

function coat(sprite: GearSpriteId, color: string) {
  const tailored = ['obsidian-suit', 'gilded-tuxedo', 'crimson-tailcoat', 'cyber-trench'].includes(sprite);
  const plate = sprite === 'steelplate' || sprite === 'armor';
  const silhouette = tailored ? 'M8 7 13 4H20L24 7 27 21 22 22 23 29 17 26 16 20 14 27 9 29 10 22 5 21Z' :
    plate ? 'M7 6 13 4 19 4 25 6 29 17 24 21 22 27H10L8 21 3 17Z' :
    'M9 6 13 4 19 4 23 7 28 21 22 24 23 28 16 29 9 28 10 23 4 20Z';
  return facet(silhouette, color) +
    facet('M9 7 13 5 16 11 10 22 5 20Z', mixHex(color, '#d2baba', .20)) +
    facet('M16 11 23 8 26 20 22 23 21 27 16 27Z', shadeHex(color, .76)) +
    (tailored ? facet('M13 5 16 11 20 5 19 10 16 15Z', '#d2bba9') + facet('M15.5 15h1v1h-1zm0 4h1v1h-1z', brass) :
      plate ? facet('M7 7 13 5 16 9 19 5 25 7 22 10 16 13 10 10ZM10 19 16 21 22 19 21 21 16 23 11 21Z', mixHex(color, '#ece0cf', .48)) :
        facet('M13 5 16 11 20 5 19 10 16 14Z', brass));
}

export function paintGear(sprite: GearSpriteId) {
  const shape = Object.entries(gearFamilies).find(([, list]) => (list as readonly string[]).includes(sprite))?.[0];
  const color = gearColors[sprite] ?? (shape === 'sword' || shape === 'helmet' || shape === 'dagger' ? iron : cloth);
  // Shared upper-left light on the small equipment previews.
  const lit = mixHex(color, paper, .24);
  const shadow = shadeHex(color, .79);
  switch (shape) {
    case 'sword':
    case 'dagger': {
      // Both grips pivot at (7,26), with the guard under the Forge socket.
      const dagger = shape === 'dagger';
      const light = mixHex(color, '#fff6e6', .68);
      const steel = mixHex(color, '#495170', .2);
      const edge = dagger
        ? facet('M-1.65 -5Q-2.6 -11 2 -16.5Q1.1 -12 2 -8L1.3 -5Z', steel) +
          facet('M-1.65 -5Q-2.6 -11 2 -16.5Q-.55 -11 .15 -5Z', light) +
          facet('M-3.7 -6.8Q-1 -4.9 3.8 -6L3.1 -4.5L0 -4L-3.3 -5Z', '#89758e')
        : facet('M-1.9 -5L-1.3 -26L0 -30L1.3 -26L1.9 -5Z', steel) +
          facet('M-1.9 -5L-1.3 -26L0 -30V-5Z', light) +
          facet('M-.28 -7L0 -24L.28 -7L0 -6Z', shadeHex(color,.79)) +
          facet('M-5.4 -4L-5 -5.5L-1 -6.2H1L5 -5.5L5.4 -4L1 -4.65H-1Z', brass) +
          facet('M-5 -5.5L0 -6.2L5 -5.5L0 -5.35Z', '#ebcd96');
      const blade = '<g transform="translate(7 26) rotate(43)">' +
        facet('M-1 -5H1L.8 3.4H-.8Z', wood) +
        facet('M-1 -3.5L1 -4V-3.5L-1 -3ZM-.9 2H.9V2.6H-.9Z', brass) +
        facet('M-1.25 3.1L0 2.6L1.25 3.1L1 4.2L0 4.8L-1 4.2Z', dagger ? '#89758e' : brass) +
        edge + facet('M0 -6.9L1.45 -5.3L0 -3.8L-1.45 -5.3Z', dagger ? '#493953' : '#916744') +
        facet('M0 -6.2L.78 -5.3L0 -4.6L-.78 -5.3Z', dagger ? '#bfa3db' : '#f1d598') + '</g>';
      return sprite === 'twinblades' ? '<g transform="translate(31 0) scale(-1 1)">'+blade+'</g>'+blade : blade;
    }
    case 'axe':
      return facet('M5 29 22 4 24 6 9 30Z', wood) + facet('M18 5 26 3 30 7 26 15 20 12 16 13Z', iron) + facet('M26 3 30 7 26 15 23 13Z', '#c4bbad');
    case 'staff':
      return facet('M4 29 7 31 21 18 19 16Z', wood) +
        facet('M5 29 6 29.5 19 18 18.5 17.5Z', '#ad886b') +
        `<g transform="translate(9 -1) scale(.78)">${staffHead(sprite)}</g>`;
    case 'bow':
    case 'crossbow':
      return facet('M8 27 11 4 12 4 9 26Z', '#d2c2a9') +
        facet('M10 2 21 8 26 16 19 24 7 30 11 25 20 16 18 11Z', wood) +
        facet('M10 2 21 8 26 16 23 16 18 10Z', '#a88563') +
        (shape === 'crossbow' ? facet('M5 18 26 10 29 13 8 22Z', brass) : '');
    case 'shield':
      return facet(sprite === 'buckler' ? 'M15 4 24 7 28 15 24 24 15 28 7 24 4 15 8 7Z' : 'M4 7 16 4 28 7 25 22 16 29 8 23Z', brass) +
        facet('M8 10 16 7 24 10 22 21 16 25 11 21Z', gearColors[sprite] ?? '#776154') + facet('M16 8 24 10 22 21 16 25Z', '#54434b') +
        facet('M16 11 20 16 16 21 12 16Z', '#c7a77e');
    case 'book':
      return facet('M8 6 21 4 26 8 24 26 11 28 6 24Z', dark) + facet('M10 8 24 7 22 24 9 26Z', color) +
        facet('M24 7 27 10 25 25 22 24Z', paper) + facet('M16 11 20 16 15 21 12 16Z', brass);
    case 'orb':
      return facet('M9 23 23 23 25 27 7 27Z', brass) + facet('M9 8 18 5 24 9 27 16 21 23 12 23 6 16Z', '#769cad') +
        facet('M9 8 18 5 15 14 6 16Z', '#bdd0ca') + facet('M15 14 24 9 27 16 21 23Z', '#537488');
    case 'lantern':
      return facet('M13 5 20 5 23 10 26 19 21 27 10 27 6 19 9 10Z', wood) +
        facet('M11 12 21 12 23 20 19 24 12 24 9 20Z', '#d6a168') + facet('M13 13 17 13 16 23 12 23Z', '#e7c595');
    case 'helmet':
      return facet('M6 13 9 7 17 4 25 9 27 15 24 26 19 24 15 28 7 25Z', color) +
        facet('M9 7 17 4 16 14 5 15Z', mixHex(color, '#ffefdf', .42)) + facet('M7 15 25 13 24 18 17 17 14 22 12 18 8 19Z', dark);
    case 'pants':
      return facet('M8 4Q16 5 24 4L27 28H19L16 13L13 28H5Z',color) +
        facet('M8 6L6 26Q10 21 11 6Z',lit) +
        facet('M21 6L24 6L27 28H24Z',shadow) +
        facet('M8 5H24V8H8ZM6 20H14V22H6ZM18 20H26V22H18Z',shadeHex(color,.72));
    case 'gloves':
      return [0,1].map(i => `<g transform="${i?'translate(32 0) scale(-1 1)':''}">
        ${facet('M4 25Q5 21 3 15V8Q4 6 5 8V13L6 5Q7 4 8 6V13L10 7Q12 6 11 11L10 16L13 13Q16 12 14 16L11 22V26H4Z',color)}
        ${facet('M4 22H11V24H4Z',brass)}</g>`).join('');
    case 'boots':
      return [0,11].map(x=>`<g transform="translate(${x})">${facet('M8 6H18Q16 16 16 26H2Q1 22 5 21Q8 20 8 6Z',color)}${facet('M14 9H18Q16 17 16 25H10Q14 22 14 9Z',shadow)}${facet('M7 5H19V10H7Z',mixHex(color,paper,.24))}${facet('M2 25H16V27H2Z',dark)}</g>`).join('');
    case 'ring':
      return `<circle cx="16" cy="18" r="9" stroke="${brass}" stroke-width="3" fill="none"/>` +
        facet('M10 8L16 2L22 8L16 14Z',color) + facet('M10 8L16 2V8Z',lit);
    case 'necklace':
      return `<path d="M5 5Q6 17 16 21Q26 17 27 5" stroke="${brass}" stroke-width="2" fill="none"/>` +
        facet('M11 22L16 17L21 22L16 29Z',color) + facet('M11 22L16 17V22Z',lit);
    case 'hat':
    case 'crown':
      return `<g transform="translate(16 16) scale(${shape === 'hat' ? 1.13 : 1.55}) translate(-24 ${sprite === 'halo' ? -8 : sprite === 'crown' ? -13 : -10})">${paintWornHead(sprite)}</g>`;
    case 'coat': return coat(sprite, color);
    case 'cape':
      return facet('M10 6Q16 1 22 6C24 12 23 20 29 26Q22 29 16 27Q10 26 3 28C8 19 8 12 10 6Z', color) +
        facet('M10 6Q16 10 22 6Q16 17 10 6M7 26Q11 19 12 12Q12 22 10 26Z', shadeHex(color,.82)) +
        '<path d="M5 26Q12 24 17 25.5Q22 27 27 25" fill="none" stroke="#cda476" stroke-width=".8"/>';
    case 'glasses': return paintEyewear(sprite);
    case 'charm':
      return facet(sprite === 'bell' ? 'M14 6 18 6 20 9 24 23 27 25 5 25 8 22 12 9Z' : 'M15 12 12 5 7 5 5 9 9 15 4 17 5 22 11 23 15 18 16 27 20 27 17 17 24 22 28 19 27 14 20 14 24 8 21 4 17 6Z', color) +
        facet('M15 12 19 10 18 21 14 24Z', shadeHex(color, .8));
    default: return crystal(gearColors[sprite] ?? '#ac89cb');
  }
}

export function paintSupply(id: string) {
  switch (id) {
    case 'mystery-chest':
      return facet('M4 12 8 7 24 7 28 12 28 25 4 25Z', wood) + facet('M8 7 24 7 28 12 4 12Z', '#96694e') +
        facet('M7 9 10 9 10 25 7 25Z M22 8 25 9 25 25 22 25Z M13 13 19 13 19 19 13 19Z', brass);
    case 'bounty-writ':
    case 'scroll-damage':
      return facet('M6 8 24 6 26 24 8 26Z', paper) + facet('M6 8 24 6 21 18 13 19Z', '#e6c6a5') +
        facet('M13 17 18 16 21 19 18 23 13 22Z', '#934e56');
    default:
      return facet('M13 6 19 6 19 12 24 17 25 23 20 27 11 27 7 22 8 17 13 12Z', '#b9c9c4') +
        facet('M9 18 23 17 24 23 20 26 11 26 8 22Z', id === 'healing-elixir' ? '#b9796b' : '#748ea9') +
        facet('M12 4 20 4 20 8 12 8Z', wood);
  }
}

const classCloth = { Mage: '#493046', Knight: '#62444d', Healer: '#75806b', Rogue: '#494452', Bowman: '#606749' };

function paintBeard(style: number, hair: string, skin: string) {
  if (!style) return '';
  // Match the chin and mouth to the face's centre line at x=23.7.
  const lip = 'M22.42 13.56Q23.7 12.79 24.98 13.56';
  const jaw = style === 4
    ? 'C25.68 13.54 26.23 12.9 26.56 12.2Q26.74 16.1 23.7 16.49Q20.66 16.1 20.84 12.2C21.17 12.9 21.72 13.54 22.42 13.56Z'
    : style === 3 ? 'Q25.09 15.65 23.7 15.84Q22.31 15.65 22.42 13.56Z'
    : 'Q26.02 13.39 26.52 12.27V13.16C26.27 14.24 24.55 15.49 23.7 15.49C22.85 15.49 21.13 14.24 20.88 13.16V12.27Q21.38 13.39 22.42 13.56Z';
  const mouth = 'M22.72 13.78Q23.7 13.26 24.68 13.78Q23.7 14.69 22.72 13.78Z';
  return `<path fill-rule="evenodd" d="${lip + jaw + mouth}" fill="${style === 1 ? mixHex(skin,hair,.24) : hair}"/>`;
}

// These shapes use the avatar's head coordinates. Inventory art uses its own crop.
export function paintWornHead(sprite: GearSpriteId) {
  let art: string;
  switch (sprite) {
    case 'astralhat':
      art = facet('M15 16Q19 14 21 5Q22 1 30 2Q26 3 27 6L33 16Z','#52406a') +
        facet('M17 12Q24 10 31 12L32 15H16Z','#917059') +
        facet('M11 16Q23 12 37 16Q34 19 24 17Q14 19 11 16Z','#3d304f') +
        facet('M24 10L26 13L24 15L22 13Z','#d8b88e');
      break;
    case 'witchhat':
      art = facet('M16 15C18 9 17 4 23 2Q27 1 32 6Q27 4 26 6C25 8 31 9 32 15Z','#594369') +
        facet('M16 13Q24 11 32 13V16H16Z','#ae7958') +
        facet('M11 17Q12 14 23 14Q32 14 37 12Q36 17 27 17Q16 16 11 17','#40314f');
      break;
    case 'rangerhat':
    case 'fedora': {
      const ranger = sprite === 'rangerhat';
      art = facet(ranger ? 'M16 15Q17 9 26 6Q30 6 32 15Z' : 'M16 15L17 9Q18 6 22 8Q24 9 28 7Q31 6 32 15Z', ranger ? '#637057' : '#44384d') +
        facet('M16 12Q24 13 32 11V15H16Z',ranger ? '#895936' : '#735268') +
        facet('M12 15Q19 13 27 14Q33 14 36 12Q35 18 26 16.9Q17 16 12 17Z',ranger ? '#49543e' : '#30283c') +
        (ranger ? facet('M29 14Q28 7 36 4Q36 10 29 14','#c19a66') : '');
      break;
    }
    case 'santahat':
      art = facet('M16 15Q16 4 24 4Q32 4 35 12Q31 9 30 10L32 15Z','#a64a4c') +
        facet('M16 14Q24 12 32 14Q34 16 32 18Q24 16 16 18Q14 16 16 14','#ecdbcc') +
        '<circle cx="35" cy="12" r="2" fill="#ecdbcc"/>';
      break;
    case 'crown':
      art = facet('M16 11Q21 16 24 8Q27 16 32 11L31 18Q24 16 17 18Z', brass) +
        facet('M17 16Q24 14 31 16V18Q24 16 17 18Z','#906140') +
        facet('M24 12L25.4 14 24 16 22.6 14Z','#b493ca');
      break;
    case 'halo':
      art = '<ellipse cx="24" cy="9.15" rx="8" ry="1.8" fill="none" stroke="#ddbf9a" stroke-width=".85"/>' +
        facet('M24 4.7 24.7 6.4 26.4 7.05 24.7 7.65 24 9.35 23.35 7.65 21.6 7.05 23.35 6.4Z', '#dfc1ee');
      break;
    case 'paladinhelm':
    case 'pumpkinhelm': {
      const gold = sprite === 'paladinhelm';
      art = facet('M15.9 25.75V17.15Q16.35 12 20.75 10.8L24 10.25 27.25 10.8Q31.65 12 32.1 17.15V25.75L29.6 28.1 28.85 23.8 30.15 22.85V20.65Q24 18.8 17.85 20.65V22.85L19.15 23.8 18.4 28.1Z', gold ? '#918372' : '#a66b42') +
        facet('M15.9 17.15Q16.35 12 20.75 10.8L24 10.25 24.8 12.55 19.5 14.35 18.2 18.15Z', gold ? '#c1ad8a' : '#cd8c54') +
        facet('M15.9 19.85Q24 17.6 32.1 19.85L32.1 21.05Q24 18.95 15.9 21.05Z', '#56454b') +
        (gold ? '' : facet('M22.25 10.65 23.4 8.9 25.85 9.15 25.35 10.8Z', '#6f7755'));
      break;
    }
    default:
      art = facet('M16.65 16.85 19.5 16.1 21.5 16.1 24 14.85 26.5 16.1H28.5L31.35 16.85 31 18.8Q24 17.5 17 18.8Z', '#878493') +
        facet('M24 15.8 25.4 17 24 18.2 22.6 17Z', '#c4b8ac');
  }
  return `<g data-worn-head="${sprite}">${art}</g>`;
}

function capeStyle(back: GearSpriteId | undefined, accessory: number) {
  if (back) return gearFamilies.cape.find(sprite => sprite === back);
  return accessory === 1 ? 'traveler' : undefined;
}

// Back-facing scenes use the same visible slots and fabric tones as Character.
export function sceneOutfit(save: HeroSave) {
  const slots = save.costumeMode ? save.costume : save.equipped;
  const sprite = (slot: keyof HeroSave['equipped']) => ITEMS.find(item => item.slot === slot && item.id === slots?.[slot])?.sprite;
  const armor = sprite('Armor');
  const back = sprite('Back');
  const top = PALETTES.top[save.avatar.top] ?? PALETTES.top[0];
  const dye = (slot: keyof HeroSave['equipped']) => {
    const id = sprite(slot);
    return id && gearColors[id];
  };
  const trousers = dye('Legs') ?? mixHex(PALETTES.pants[save.avatar.pants] ?? PALETTES.pants[0], '#25222b', .62);
  return {
    back,
    cape: capeStyle(back, save.avatar.accessory),
    head: sprite('Head'), boot: dye('Boots'), glove: dye('Gloves'),
    cloak: (back && gearColors[back]) ?? classCloth[save.className],
    coat: mixHex((armor && gearColors[armor]) ?? (save.avatar.top ? top : classCloth[save.className]), '#23202e', .32),
    trousers, trousersLight: mixHex(trousers, '#7c6e78', .2),
  };
}

export function heldOffhand(sprite: GearSpriteId, coat: string, skin: string, armored: boolean, glove?: string) {
  const sleeve = sleeveArt(coat, skin, armored, true, glove);
  skin = glove ?? skin;
  const shade = shadeHex(skin, .83);
  if (gearFamilies.shield.some(id => id === sprite)) {
    const buckler = sprite === 'buckler';
    const dragon = sprite === 'dragonshield';
    const metal = dragon ? '#b38a59' : buckler ? '#a7a4a3' : '#927357';
    const face = dragon ? '#713e41' : buckler ? '#4c5868' : '#624637';
    const outline = buckler ? 'M0-5.2A5.2 5.2 0 1 1 0 5.2A5.2 5.2 0 1 1 0-5.2Z' :
      dragon ? 'M0-8L5.9-5Q6 3 0 9Q-6 3-5.9-5Z' : 'M0-6.4Q3-5 6-5Q6.4 4 0 7Q-6.4 4-6-5Q-3-5 0-6.4Z';
    return sleeve + `<g transform="translate(12.35 27.2) rotate(-10) scale(.88 1)">
      <path d="${outline}" transform="translate(.65 .25)" fill="#493639"/>
      <path d="${outline}" fill="${metal}"/><path d="${outline}" transform="scale(.87)" fill="${face}"/>
      <path d="${outline}" transform="scale(.76)" fill="none" stroke="${metal}" stroke-width=".18"/>
      ${buckler ? '<circle r="2.2" fill="#838793"/><circle r="1.6" fill="#aeb0b6"/>' :
        facet(dragon ? 'M0-4L1-1L3-2L1 1L0 5L-1 1L-3-2L-1-1Z' : 'M-.48-5H.48V5H-.48ZM-4.8-1H4.8V0H-4.8Z',metal)}
    </g>`;
  }
  const palm = facet('M14.3 25.63L12.58 24.64 11.46 23.64 10.87 23.83 11.21 25.26 8.61 25.31 6.62 24.34 6.23 24.72 7.01 26.34 9.75 27.86 12.51 27.63 13.64 28Z',shade);
  const fingers = facet('M13.61 25.9L12.36 25.31 11.41 24.46 10.99 24.8 11.51 25.83 9.77 26.01 6.96 24.75 6.61 25.29 7.69 26.22 8.98 26.73 7.81 26.62 9.73 27.51 11.67 27.37 12.81 27.7Z',skin) +
    facet('M8.1 25.88L9.78 26.37 11.72 26.33 9.66 26.57Z',shade);
  const object = sprite === 'orb' ?
    facet('M6.52 22.94Q6.38 20.13 9.57 19.27Q12.78 19.68 12.94 22.41L12.31 24.43 10.53 25.73 8.37 25.47 6.98 24.34Z','#608994') +
    facet('M6.52 22.94Q6.38 20.13 9.57 19.27L8.1 21.98 8.37 25.47Z M9.57 19.27L12.35 21.24 10.82 21.51Z','#99bbb4') +
    facet('M8.37 25.47L10.75 23.62 12.94 22.41 12.31 24.43 10.53 25.73Z','#3f5c71')+
    facet('M9.67 20.57L10.03 22.04 11.36 22.48 10.15 22.89 9.65 24.58 9.27 22.95 8.23 22.51 9.28 22.11Z','#dfca9a') :
    `<g transform="translate(9.8 25.92) rotate(${sprite === 'book' ? -15 : 0}) scale(.34) translate(-16 -27)">${paintGear(sprite)}</g>`;
  return sleeve + palm + object + fingers;
}

export function paintHero(opts: HeroRenderOptions, merlin = false, speaking = false) {
  const avatar = { ...AVATAR_DEFAULT, ...opts.avatar };
  const equipped = opts.costumeMode ? opts.costume : opts.equipped;
  const item = (slot: keyof NonNullable<typeof equipped>) =>
    opts.showGear === false ? undefined : ITEMS.find(entry => entry.slot === slot && entry.id === equipped?.[slot])?.sprite;
  const skin = PALETTES.skin[avatar.skin] ?? PALETTES.skin[0];
  const skinShade = mixHex(skin, '#6a484c', .3);
  const skinLight = mixHex(skin, '#fde2c8', .28);
  const hair = PALETTES.hair[avatar.hairColor] ?? PALETTES.hair[0];
  const iris = PALETTES.eye[avatar.eyeColor] ?? PALETTES.eye[0];
  const warmCamp = Boolean(opts.seated && opts.resting);
  const gid = `h${[avatar.skin, avatar.hairColor, avatar.hair, avatar.top, avatar.pants, avatar.eyeColor, opts.className, merlin ? 1 : 0, opts.seated ? 1 : 0, warmCamp ? 1 : 0].join('')}_`;

  const armor = item('Armor');
  const top = !avatar.top && !merlin ? classCloth[opts.className] : PALETTES.top[avatar.top] ?? PALETTES.top[0];
  const coat = mixHex(opts.outfit?.cloth ?? (armor ? gearColors[armor] ?? top : top), '#23202e', merlin ? .5 : .32);
  const coatShade = shadeHex(coat, .68);
  const coatLight = mixHex(coat, '#a89296', .24);
  const dye = (slot: keyof HeroSave['equipped']) => {
    const id = item(slot);
    return id && gearColors[id];
  };
  const glove = dye('Gloves');
  const hand = glove ?? skin;
  const jewel = dye('Necklace');
  const ring = dye('Ring');
  const trousers = dye('Legs') ?? mixHex(PALETTES.pants[avatar.pants] ?? PALETTES.pants[0], '#25222b', .62);
  const trousersLight = mixHex(trousers, '#7c6e78', .2);
  const trousersShade = shadeHex(trousers, .68);
  const back = opts.outfit?.back ?? item('Back');
  const cloak = opts.outfit?.cloth ?? (back && gearColors[back]) ?? (merlin ? '#604a67' : classCloth[opts.className]);
  const cloakDeep = shadeHex(cloak, .75);
  const cloakLight = mixHex(cloak, '#b894ba', .26);
  const cloakPattern = mixHex(cloak, '#cbb1d1', .32);
  const rimTint = warmCamp ? '#ffd59c' : '#d8cef0';
  const mantleCut = [3, 5, 6, 8, 9, 10, 11].includes(avatar.top);

  const defs = `<defs>` +
    `<linearGradient id="${gid}sk" x1="0" y1=".15" x2="1" y2=".75"><stop offset="0" stop-color="${skinLight}"/><stop offset=".55" stop-color="${skin}"/><stop offset="1" stop-color="${skinShade}"/></linearGradient>` +
    `<linearGradient id="${gid}ck" x1=".1" y1="0" x2=".9" y2="1"><stop offset="0" stop-color="${cloakLight}"/><stop offset=".42" stop-color="${cloak}"/><stop offset="1" stop-color="${cloakDeep}"/></linearGradient>` +
    `<linearGradient id="${gid}ct" x1="0" y1="0" x2="1" y2=".9"><stop offset="0" stop-color="${coatLight}"/><stop offset=".48" stop-color="${coat}"/><stop offset="1" stop-color="${coatShade}"/></linearGradient>` +
    `<linearGradient id="${gid}tr" x1=".1" y1="0" x2=".9" y2="1"><stop offset="0" stop-color="${trousersLight}"/><stop offset=".5" stop-color="${trousers}"/><stop offset="1" stop-color="${trousersShade}"/></linearGradient>` +
    `<linearGradient id="${gid}bt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#53403c"/><stop offset=".6" stop-color="#382c2d"/><stop offset="1" stop-color="#271f23"/></linearGradient>` +
    `</defs>`;

  const tailoring =
    armor === 'armor' || armor === 'steelplate' ?
      facet('M17.38 23.45 21.62 22.56 24.97 23.82 28.77 22.59 27.01 28.59 23.02 30.13 19.03 28.79Z', coatLight) +
      facet('M19.03 28.79 23.02 29.79 27.01 28.59 26.81 30.21 22.93 31.32 19.73 30.41Z', coatShade) :
    armor === 'obsidian-suit' || armor === 'gilded-tuxedo' || armor === 'crimson-tailcoat' || armor === 'cyber-trench' ?
      facet('M19.85 20.86 23.34 24.4 26.52 20.18 25.73 25.26 23.28 29.72 21.04 25.1Z', mixHex(coat, '#d6c1ac', .58)) +
      facet('M23.23 25.92h.47v.47h-.47zm-.28 1.65h.47v.47h-.47z', brass) :
    armor === 'starrobe' || avatar.top === 3 ?
      facet('M22.97 23.76 23.52 25.17 24.96 25.59 23.45 26.04 22.91 27.43 22.53 26.08 21.02 25.65 22.49 25.17Z', mixHex(coat, brass, .8)) :
    armor === 'shadowleather' || avatar.top === 2 ?
      facet('M18.1 24Q19.6 28 21 30L19 29.2L18.6 32ZM28.6 24Q27.1 28.9 26 31.3L28 30.6Z', shadeHex(coat,.91)) : '';

  const head = merlin ? 'witchhat' : opts.outfit?.hood ?? item('Head');
  const eyewear = opts.outfit?.eyewear ?? (avatar.hiddenEyewear === equipped?.Eyewear ? undefined : item('Eyewear'));
  const accessory = opts.outfit?.accessory ?? item('Accessory');
  const offhand = opts.hideOffhand ? undefined : opts.outfit?.offhand ?? item('Off-hand');
  const weapon = opts.hideWeapon ? undefined : opts.outfit?.weapon ?? item('Weapon') ?? (merlin ? 'archstaff' : undefined);
  const holdsWeapon = Boolean(weapon || opts.externalWeapon);
  const staff = weapon && (gearFamilies.staff as readonly string[]).includes(weapon);
  const short = weapon === 'oakwand' || weapon === 'mace';
  const hood = head === 'paladinhelm' || head === 'pumpkinhelm';
  // Fit around the hairline while keeping the brim clear of eyewear.
  const headFit = merlin || head === 'halo' ? 'matrix(.445 0 .02 .45 12.75 2.85)'
    : hood ? 'translate(23.9 9.9) scale(.49 .46) translate(-24 -18)'
    : head === 'crown' || head === 'helm'
      ? 'translate(23.7 9.45) scale(.51 .48) translate(-24 -17.8)'
      : 'translate(23.7 9.65) scale(.52 .46) translate(-24 -17.8)';
  const gear = (sprite: GearSpriteId, transform: string) => {
    let art = paintGear(sprite);
    if (gearFamilies.bow.some(id => id === sprite)) {
      const bowWood = gearColors[sprite] ?? wood;
      art = facet('M12 1L12.46 1 12.46 31H12Z','#ceb59b')+
        facet('M11 0Q13 4 16 4C22 5 20 11 24 14L24 18C20 22 22 27 16 28Q13 28 11 32L12 28Q19 27 19 22L22 18 22 14 19 10Q19 5 12 4Z',bowWood)+
        facet('M11 0L13 2 16 4 12 3ZM22 13L24 14 24 15 22 15ZM22 17L24 17 24 18 22 19ZM12 29L16 28 11 32Z',brass);
    }
    return `<g transform="${transform}">${sprite===weapon?forged(sprite,art,finish):art}</g>`;
  };

  const detailed = !merlin && !opts.seated;
  const clasp = {
    Mage: 'M0-1.1 .25-.28 1 0 .25.28 0 1.1-.25.28-1 0-.25-.28Z',
    Knight: 'M-.8-.72 0-1 .8-.72 .66.37 0 1-.66.37Z',
    Healer: 'M-.3-1H.3V-.3H.95V.3H.3V1H-.3V.3H-.95V-.3H-.3Z',
    Rogue: 'M.65-.92Q-.65-.4-.1.45L.7.8Q-.9 1.3-.88-.14Q-.8-1 .65-.92Z',
    Bowman: 'M0-1.04 .93.21 .2-.08 .12 1H-.12L-.2-.08-.93.21Z',
  }[opts.className];
  const trim = mixHex(cloakLight, '#ffdaa1', .49);
  const cape = capeStyle(back, avatar.accessory);
  const finish=opts.finishes?.[equipped?.Weapon??''];
  const staffArt = staff && weapon ? forged(weapon,
    facet(short ? 'M32.1 39.3 34.35 18.65 35.52 18.7 33.06 39.45Z' :
      'M30.92 60.08Q32.06 46.04 33.18 35.8L34.6 18.56 35.7 18.6Q34.74 28.78 34.05 36.2Q32.84 48.43 31.69 60.14Z', '#493832') +
    facet(short ? 'M32.43 38.68 34.74 18.75 34.97 18.8 32.71 38.75Z' :
      'M31.21 59.7Q32.65 42.29 33.79 32.99L35 18.94 35.27 19Q34.71 29.15 34.03 33.29Q32.87 44.2 31.49 59.75Z', '#956f57') +
    (weapon === 'wand' || weapon === 'staff' ? crystalFork(weapon) :
      `<g transform="translate(28.14 ${short ? 8.93 : 8.43}) scale(.42)">${staffHead(weapon)}</g>`) +
    (detailed ? `<g transform="translate(35.1 19) rotate(5)">
      <path d="M-.76 0H.76L.6 1H-.6Z M-.62 3H.62V3.4H-.62Z M-.6 10H.6V10.5H-.6Z" fill="${trim}"/>
      <path d="M-.48 3.75L.47 4.42M-.48 4.55L.47 5.22M-.48 9L.47 9.67" stroke="#b18a69" stroke-width=".24"/>
      <path d="M-.66.1H.6" stroke="#ffe6b2" stroke-width=".2"/>
      </g>` : '') +
    facet('M34.46 21.01 35.53 21.15 35.41 22.1 34.35 22.02Z', '#a17c5e'),finish)
    : weapon ? gear(weapon,
      (gearFamilies.bow as readonly string[]).includes(weapon) || (gearFamilies.crossbow as readonly string[]).includes(weapon)
        ? 'translate(34.7 25.6) rotate(162) scale(.67) translate(-23 -16)' : gearFamilies.sword.some(id => id === weapon)
          ? 'translate(34.7 25.6) rotate(-23) scale(.77) translate(-7 -26)'
          : 'translate(34.7 25.6) scale(.77) translate(-7 -26)') : '';

  if (detailed) {
    const mirror = (art:string) => `<g transform="translate(47 0) scale(-1 1)">${art}</g>`;
    const halo = !opts.hideHalo && (head === 'halo' || (!head && avatar.accessory === 6));
    const eyewearArt = eyewear ? paintGear(eyewear) : avatar.glasses ? paintAppearanceEyewear(avatar.glasses) : '';
    const trailStaff = weapon === 'staff' || weapon === 'wand';
    const held = trailStaff
      ? forged(weapon, carvedStaff(), finish, 'translate(13.6 17.4) scale(.49)')
      : `<g transform="translate(49.15 1.55) scale(-1 1)">${staffArt}</g>`;
    return standing({
      skin,hair,accessory:avatar.accessory,style:normalizeAvatarHair(avatar.hair),iris,eyes:opts.eyesClosed?5:avatar.eyes,beard:avatar.beard,
      hood,halo,headgear:head && head!=='halo' ? `<g transform="translate(22.55 9.8) scale(.84 .94) translate(-23.7 -9.8) ${headFit}">${paintWornHead(head)}</g>` : '',
      eyewear:eyewearArt ? `<g data-worn-eyewear="" transform="matrix(.132 -.009 .008 .145 20.98 9.35)">${eyewearArt}</g>` : '',
      coat,trousers,cloak,cape,boot:dye('Boots'),glove,ring,
      raised:holdsWeapon,weapon:staff?`<g class="rpg-staff" style="transform-origin:14.4px 27px">${held}</g>`:held,
      offhand:offhand?mirror(heldOffhand(offhand,coat,skin,Boolean(armor),glove)):'',
      details:mirror(tailoring +
        (accessory ? gear(accessory,'translate(22.7 27) scale(.23)') : '')+
        (jewel ? facet('M22 22L23 20 24 22 23 24Z',jewel):'')),
      badge:opts.className==='Mage'?'':facet(clasp,'#ffe2aa')
    });
  }

  // Separate legacy rendering for Merlin and scripted NPC poses.
  const cloakLayers = '<g class="rpg-cloak">' +
    facet(opts.seated ?
      (warmCamp ? 'M20 17Q24 15 27 18Q24 23 23 30Q22 34 19 35Q17 38 15 43Q10 45 7 42Q11 38 13 32Q15 23 20 17Z' :
      'M17.4 17.8Q21.6 15.0 26.4 17.4Q25.4 30.0 23.4 43.2Q15.8 46.4 9.0 43.2Q13.6 32.5 17.4 17.8Z') :
      'M17.4 18.2Q22.2 14.8 27.8 17.6Q27.8 35.8 33.4 51.8Q28.0 58.2 21.2 55.6Q12.5 58.0 4.4 51.5Q10.8 41.2 14.2 30.8Z', cloakDeep) +
    facet(opts.seated ?
      'M17.4 17.8Q17.2 32.0 10.2 42.6Q13.0 44.3 17.2 43.5Q21.4 34.4 21.0 20.0Z' :
      'M17.4 18.2Q18.6 29.8 14.2 39.8Q11.5 46.8 5.5 51.4Q8.6 54.4 13.8 54.8Q18.1 47.4 19.6 39.8L22.8 22.0Z', `url(#${gid}ck)`) +
    facet(opts.seated ?
      'M16.9 26.0Q17.1 35.0 13.0 42.6L14.8 43.2Q18.2 35.8 18.6 29.8Z' :
      'M16.5 32.2Q16.2 40.2 9.8 49.6L13.2 50.6Q16.1 46.2 17.5 41.8L19.4 33.0Z', cloakLight) +
    (opts.seated ? '' :
      facet('M25.6 21.2Q26.8 36.2 31.6 51.4L29.0 53.5Q26.8 50.6 26.1 45.2Q24.2 34.6 24.3 26.5Z', `url(#${gid}ck)`) +
      facet('M8.5 49.4 9.7 48.2 10.8 49.4 9.6 50.7ZM11.2 50.8 12.6 49.3 13.9 50.7 12.5 52.1ZM7.2 51.8 8.3 50.6 9.4 51.8 8.2 53.0Z', cloakPattern)) +
    (avatar.accessory === 1 ? facet('M17.9 23.8Q17.1 37.2 12.25 48.5L13.75 48.85Q18.4 38.05 19.3 25.9Z', mixHex(cloak, '#b29177', .39)) : '') +
    '</g>';

  const legs = warmCamp ?
    '<ellipse cx="36.2" cy="43.9" rx="3.55" ry=".63" fill="#362a29" opacity=".3"/>' +
    facet('M23.6 38.8L31.2 33.2Q33.65 31.7 35.25 33.65L37.25 38.3 34.2 39.9 31.9 37.4 27.1 41.1Z', '#353039') +
    facet('M34.3 38.35L37.13 37.6 37.85 39 40.1 38.75 40.4 39.9 37.35 41.25 34.9 40.65Z', '#4a3935') +
    facet('M21.5 39.7L29.85 34.65Q32.5 33.2 34.1 35.4L35.7 40.25 32.35 41.8 30.75 38.9 24.9 43.2Z', '#433b46') +
    facet('M25.1 38.45L30.4 35.35 32.35 35.3 33.3 36.3 30.25 37.25 27.35 39.65Z', '#554952') +
    facet('M32.1 40.75L35.25 39.8 36 41.15 38.55 40.75 39 41.95 35.8 43.55 33.1 43.3Z', '#4a3935') +
    facet('M35.65 41.35L38.55 40.95 37.95 41.7 35.55 42.15Z', '#68504a') :
    opts.seated ?
    // Relaxed cozy 3/4 campfire seated pose angled right: knees bent forward, boots grounded cleanly on lit grass
    '<ellipse cx="25.2" cy="59.0" rx="6.8" ry="1.35" fill="#231c1f" opacity=".46"/>' +
    facet('M18.0 37.6Q22.4 35.2 26.6 37.4L30.8 42.4Q31.5 44.1 30.3 46.3L28.9 54.6 25.4 54.3 26.4 45.6 23.6 45.0 23.8 54.1 20.2 54.4 19.5 45.8Q17.0 42.4 18.0 37.6Z', `url(#${gid}tr)`) +
    facet('M20.2 39.8Q23.8 38.8 27.1 40.9L28.6 45.1 25.1 45.4 22.8 43.0Z', trousersLight) +
    // Boot cuffs + warm cel-shaded tall boots
    facet('M19.8 51.2 23.9 51.6 23.7 53.0 19.6 52.5ZM25.1 51.5 29.2 52.0 28.9 53.4 24.9 52.9Z', '#56413b') +
    facet('M19.8 52.2 23.8 52.7 23.5 56.4 25.8 57.6Q26.5 58.6 25.2 59.0L19.6 58.6Q19.0 58.0 19.4 56.2ZM25.0 52.5 29.0 53.0 28.7 56.6 31.3 57.9Q32.0 58.8 30.7 59.2L24.8 58.8Q24.2 58.2 24.6 56.4Z', `url(#${gid}bt)`) :
    // Heroic standing wide-legged stance with baggy cuffed breeches & tall structured boots
    facet('M22.2 35.0Q26.2 33.8 29.4 35.8Q30.9 40.6 30.7 45.4L29.6 49.4Q28.6 50.8 26.2 50.8L24.4 50.2Q23.8 47.4 23.4 43.2Z', trousersShade) +
    facet('M26.5 36.4Q28.9 39.6 29.5 45.4L28.7 48.8Q27.5 49.8 25.8 49.4L25.0 48.2 25.5 45.6 24.6 40.0Z', `url(#${gid}tr)`) +
    facet('M15.4 35.5Q19.2 33.8 24.3 35.5L23.5 40.6Q22.4 45.0 21.8 48.8Q20.8 50.6 18.2 50.8Q15.8 50.9 14.3 49.4Q13.5 48.3 14.0 46.2Q14.3 42.4 14.3 39.0Z', `url(#${gid}tr)`) +
    facet('M16.5 37.6Q18.4 36.8 21.4 37.4Q19.4 41.8 19.4 45.6L18.4 48.9Q17.2 49.7 15.4 49.0Q16.2 46.0 16.0 42.6Z', trousersLight) +
    facet('M14.7 49.0Q17.6 50.2 20.9 49.2L20.5 51.6Q17.5 52.4 14.5 51.2ZM24.7 48.8Q27.3 49.8 29.8 48.8L29.7 51.3Q27.2 52.2 24.7 51.1Z', '#54403b') +
    facet('M15.1 51.0Q17.7 51.9 20.4 51.1L20.0 55.2 20.0 58.6Q20.6 59.9 19.6 60.8Q17.0 61.6 14.4 60.9Q13.6 60.4 14.3 59.2L15.4 57.6ZM24.9 50.9Q27.1 51.8 29.5 50.8L29.6 55.1 29.9 57.6Q31.1 58.3 32.4 59.0Q33.2 59.4 32.9 60.5Q30.9 61.1 28.2 60.7L25.0 60.2Q24.3 59.7 25.0 58.3Z', `url(#${gid}bt)`) +
    facet('M15.9 53.0 18.9 53.2 18.8 56.8 15.8 57.5ZM25.6 52.6 28.6 52.5 28.7 56.5 25.8 56.2ZM15.5 58.8Q17.0 58.2 18.6 59.5Q17.1 60.4 14.8 60.0ZM28.7 58.0Q30.3 58.6 31.8 59.6Q30.3 60.1 28.0 59.4Z', '#634f48');

  const torso = facet('M19.31 16.85Q23.45 15.12 26.98 17.18Q30.92 18.23 31.21 21.89L28.18 27.71 28.07 33.62Q29.73 36.34 29.71 39.84Q27.1 41.3 25.21 39.84L22.82 36.3 20.48 40.68Q16.17 41.34 14.51 39.1L16.05 33.26 16.12 27.87 13.72 23.99Q13.57 20.49 16.4 18.86Z', `url(#${gid}ct)`) +
    facet('M16.4 18.86 19.34 17.92Q17.4 22.52 18.47 26.4L17.59 31.45 18.9 34.95 17.64 39.45 14.51 39.1 16.36 33.26 16.59 28 14.27 24.76Q14.11 20.93 16.4 18.86Z', coatShade) +
    facet('M18.5 24.2Q22.65 24.51 25.77 22.1L26.87 22.8 25.53 27.2 23.95 28.15Q22.74 30.55 21.52 33.13L19.4 32.9Q20.27 29.45 19.83 27.28Z', coatLight) +
    facet('M27.04 24.02 28.45 21.95 28.72 25.43 27.62 28.04 27.52 33.62 29.71 39.84 27.57 40.44 25.95 37.4 25.53 33.25Z', coatShade) +
    (mantleCut ? facet('M19.15 20.65 22.82 24.45 26.85 20.18 26.35 22.72 23.06 26.35 20.46 24.4Z', mixHex(coat, brass, .53)) : '') +
    facet('M16.23 32.51Q21.9 33.75 27.49 32.59L27.81 34.53Q21.73 36.08 15.89 34.27Z', '#614a40') +
    '<path d="M22.92 33.43l2.7-.16.16 1.55-2.67.22Z" fill="#382e33" stroke="#b48e65" stroke-width=".39"/>';

  const mantle = facet('M17.21 17.96Q19.26 17.35 20.1 15.65Q22.62 16.65 25.7 15.86L27.47 17.43Q29.6 18.25 31.35 21.97L29.33 23.66Q26.66 22.38 23.33 22.21Q19.54 22.72 14.37 26.85L13.47 25.9Q14.6 22.18 16.12 20.5Z', `url(#${gid}ck)`) +
    facet('M14.15 25.13Q18.9 21.43 23.84 20.34Q27.55 20.83 30.05 19.83L31.35 21.97 29.33 23.66Q26.66 22.38 23.33 22.21Q19.54 22.72 14.37 26.85L13.47 25.9Z', cloakDeep) +
    facet('M16.12 20.5 17.21 17.96Q19.26 17.35 20.1 15.65Q22.62 16.65 25.7 15.86L26.67 17.18Q24.74 18.44 22.28 17.8Q19.14 18.4 16.12 20.5Z', cloakLight) +
    facet('M15.98 22Q19.22 19.3 22.31 19.07Q24.94 19.83 27.89 18.19L28.92 19.27Q26.55 21.15 23.2 20.12Q19.62 20.47 15.98 22Z', cloakLight) +
    (warmCamp ? `<path d="M27.6 17.5Q29.6 18.8 31.1 21.8" fill="none" stroke="${rimTint}" stroke-opacity=".35" stroke-width=".32" stroke-linecap="round"/>` : '') +
    (    '<ellipse cx="27.48" cy="21.45" rx=".79" ry="1.03" transform="rotate(-27 27.48 21.45)" fill="#54414b" stroke="#c1a076" stroke-width=".4"/>');

  const rearHair = normalizeAvatarHair(avatar.hair);
  const rearProfile = (shape: string, color: string) =>
    `<g transform="translate(14.55 7.25) scale(.48 .46)">${facet(shape, color)}</g>`;
  const campHead =
    facet('M21.35 12.35L25.05 12.2Q24.3 14.8 24.7 16.4L21.4 16.25Z', skinShade) +
    rearProfile(rearHeadProfile, skinShade) +
    (hood || rearHair === 14 ? '' :
      paintPortraitHair(rearHair, hair) +
      rearProfile(rearHairCap, hair) +
      rearProfile(rearHairLight, mixHex(hair, '#a08a7f', .18)) +
      facet('M19.7 10.25Q21.1 11.6 23.45 10.65L25.45 9.7Q25.15 12.2 23.4 13.55Q21.6 14.95 20.25 13.2Z', shadeHex(hair, .82)) +
      `<path d="M24.7 8.15Q26.1 8.6 26.65 9.65" fill="none" stroke="${rimTint}" stroke-opacity=".5" stroke-width=".28" stroke-linecap="round"/>`) +
    facet('M25.98 11.25Q26.54 10.92 26.58 11.53Q26.39 12.34 25.92 12.47Z', mixHex(skinShade, skinLight, .28));
  const campMantle =
    facet('M15.5 20.8L20 16.8 24.2 16.4 29.5 19.5 30.5 24.3 28.1 31.8 26.65 39.1 27.65 45.7 23.2 46.9 20.15 46.25Q14.65 49.4 9.5 47.15L6.8 44 11.6 39.9 14.3 32.3Z', cloak) +
    facet('M16.5 22.45L21 23.15 18.7 31.15 16.9 38.45 13.45 44.75 9.5 47.15 6.8 44 11.6 39.9 14.3 32.3Z', shadeHex(cloak, .7)) +
    facet('M24.2 23.9L25.45 30.8 23.8 38.6 25.65 44.6 22 46.15 20.5 42.6 21.3 34.9Z', mixHex(cloak, '#aa8c9c', .24)) +
    `<g transform="translate(11 6.3) scale(.72 .78)">${facet(rearCollar, shadeHex(cloak, .7))}${facet(rearCollarLight, mixHex(cloak, '#aa8c9c', .24))}</g>` +
    facet('M20.2 27.2L20.65 29.45 22.8 30.15 20.56 30.55 19.8 33 19.4 30.7 17.35 30.05 19.58 29.6Z', mixHex(brass, cloak, .25)) +
    `<path d="M29.5 20.4L30.1 24.2 28.2 29.2" fill="none" stroke="${rimTint}" stroke-opacity=".4" stroke-width=".34" stroke-linecap="round"/>`;
  const faceAndHair = '<g class="rpg-head">' +
    (warmCamp ? campHead : (paintPortraitFace(skin, hair, mixHex(iris, '#2e251f', .38), opts.eyesClosed ? 5 : avatar.eyes, speaking && !opts.eyesClosed)) +
    (hood ? '' : paintPortraitHair(normalizeAvatarHair(avatar.hair), hair)) +
    (merlin ? facet('M21.25 13.4Q22.4 14.55 23.75 14.15Q24.8 13.9 25.65 14.35L26.25 14.2Q26.1 15.5 26.05 16.2Q25.6 18.85 23.7 19.3Q23.9 18.5 22.95 17.85Q21.45 16.45 21.25 13.4Z', '#d2c1b6') +
      facet('M22.3 14.85Q23.35 15.55 24.2 14.9L23.85 18.25Q22.7 17.2 22.3 14.85Z', '#e9dbcc') :
      paintBeard(avatar.beard, hair, skin)) +
    (eyewear || avatar.glasses ? `<g data-worn-eyewear="" transform="matrix(.205 0 .015 .205 20.5 7.95)">${eyewear ? paintGear(eyewear) : paintAppearanceEyewear(avatar.glasses)}</g>` : '')) +
    (avatar.accessory === 6 && !head && !opts.hideHalo ? rearHalo : '') +
    (head && !(head === 'halo' && opts.hideHalo) ? `<g transform="${headFit}">${paintWornHead(head)}</g>` : '') +
    '</g>';

  const loweredArm = opts.seated ?
    // Back arm resting forward toward the campfire/mug in 3/4 seated pose
    facet('M26.6 22.0Q29.4 22.2 29.6 26.1L29.1 29.8Q28.2 31.8 26.8 32.8L25.6 32.2 26.6 28.4Z', coatShade) +
    facet('M26.2 31.8Q27.2 31.4 28.3 31.8L28.5 32.8Q27.4 33.6 26.0 33.5L25.5 32.6Z', `url(#${gid}sk)`) :
    facet('M27.17 22.4Q30.39 22.35 30.89 26.8L30.61 32.39 28.49 33 27.68 28.5Z', coatShade) +
    facet('M28.52 31.85 30.59 31.31 30.1 35.41 30.51 37.08Q29.95 37.94 28.81 37.43L28.31 36.12Z', skinShade);

  const armAndStaff = !holdsWeapon ? loweredArm : '<g class="rpg-grip"' + (staff ? ' data-avatar-grip=""' : '') + '>' +
    '<g data-grip-part="palm">' +
    (      facet('M28.49 21.41Q30.93 20.55 31.22 23.34L31.73 26.06L33.61 25.05L34.38 27.62Q29.26 31.35 28.99 28.02Z', coatShade) +
      facet('M30.08 26.07Q31.68 26.42 33.61 25.05L34.38 27.62Q32.17 29 30.43 29.03Z', '#674637')) +
    (holdsWeapon ? facet('M33.06 25.29Q33.27 24.46 34.05 24.43L35.35 24.61 35.66 26.43Q34.86 27.58 33.64 27.51Z', shadeHex(hand,.78)) : '') +
    '</g><g data-grip-part="shaft">' +
    (staff ? `<g class="rpg-staff">${staffArt}</g>` : staffArt) + '</g><g data-grip-part="fingers">' +
    (holdsWeapon ? facet('M33.5 25.61Q33.73 24.57 34.53 24.27L35.42 24.38Q36.17 24.49 36.19 24.96L35.96 25.35Q36.16 25.62 35.89 25.93L35.67 26.21Q35.75 26.58 35.25 26.84L34.36 27.14Q33.49 26.93 33.5 25.61Z', hand) +
      facet('M33.48 25.65Q33.23 24.97 33.76 24.25Q34.33 23.74 34.57 24.05Q34.64 24.24 34.38 24.65L34.43 25.11Z', mixHex(hand,paper,.16)) +
      `<path d="M35.96 25.35q-.68-.04-1.11.27m.82.59q-.54-.04-1.04.28" fill="none" stroke="${shadeHex(hand,.78)}" stroke-width=".14" stroke-linecap="round"/>` :
      facet('M33.06 25.29Q34.04 24.42 35.08 24.75L35.82 25.93Q35.89 26.36 35.29 26.75L34.1 27.43 33.64 27.51Z', hand)) +
    '</g></g>';

  const nearArm = opts.seated ?
    facet('M15.01 24.2 18.12 25.43 17.77 29.38Q18.43 31.55 20.66 33.31L22.13 33.87 21.7 35.45Q19.97 36.06 18.86 34.98L14.98 31.5Q13.92 30.09 14.7 27.94Z', `url(#${gid}sk)`) :
    facet('M15.63 24.14 18.23 25.4Q17.5 27.78 16.59 29.22L15.2 33.78 15.68 35.75Q16.05 36.48 15.51 36.8L14.78 36.11 14.5 37.55Q13.86 38.2 13.32 37.41L12.88 36.58Q12.5 35.84 12.87 34.78L13.93 31.95Q14.15 27.46 15.63 24.14Z', `url(#${gid}sk)`) +
    facet('M15.58 27.91 17.24 28.13 16.59 29.22 15.2 33.78 13.47 33.85Q14.54 31.29 14.5 30.2Z', skinShade) +
    facet('M13.52 32.87 15.53 33.31 15.17 34.6 13.08 34.3Z', '#614a40');

  const bag = facet('M16.05 34.67Q18.54 33.34 21.08 34.08L21.67 36.38 20.95 39.87Q18.42 41.38 15.28 40.08L14.87 37.84Z', '#745442') +
    facet('M16.05 34.67Q18.54 33.34 21.08 34.08L21.67 36.38 20.22 37.65Q18.03 37.04 15.01 37.57Z', '#98745b') +
    facet('M18.24 35.01Q17.84 35.92 18.45 36.39Q18.98 36.8 19.64 36.22Q19.32 37.18 18.36 37Q17.4 36.8 17.5 35.82Q17.58 35.19 18.24 35.01Z', '#ccab72');

  const campSleeve =
    facet('M27.75 21Q30.25 21.65 30.6 24.1L30.25 28.6Q29.95 30 30.9 31.05L33.1 32.75 32.25 34.8 28.7 33.2Q26.95 32.1 26.9 30.4L27.05 25.9Z', coatShade) +
    facet('M27.7 22Q29.25 22.7 29.8 24.4L29.55 28.2 28.55 30.05 27.8 29.8Z', mixHex(coatLight, rimTint, .18)) +
    facet('M29.1 30.25Q30 31.25 31.75 32.1L31.15 33.25 29.2 32.1 28.15 31.15Z', coatLight) +
    facet('M31.35 32.2L33.05 32.85 32.3 34.7 30.75 34.05Z', mixHex('#70514b', rimTint, .2)) +
    facet('M32.55 33.1Q33.4 32.95 34.1 33.65L34.6 34.4 34.2 35.45 32.1 35.4 31.4 34.6Z', skinShade) +
    facet('M32.75 33.45L33.6 33.4 34.15 34.05 33.5 34.45 32.6 34.15Z', mixHex(skinLight, rimTint, .25)) +
    `<path d="M29.2 22.3Q30.4 23.45 30.3 25.3L30.03 28.5M31 31.35L32.35 32.5" fill="none" stroke="${rimTint}" stroke-opacity=".55" stroke-width=".33" stroke-linecap="round"/>`;

  // Frontal silhouette. The grip uses the same local coordinates as equipped weapons.
  const pendant = jewel ?? (avatar.accessory === 2 ? brass : undefined);
  // Appearance accents must not create a second necklace.
  const accent = avatar.accessory === 3 && !cape ?
    facet('M20.7 16.6Q23.5 18 26.4 16.6L27 18Q23 20.4 20 18Z', '#896556') :
    avatar.accessory === 4 ? facet('M27.6 19L30.1 18.9L30.8 20L28 20.2Z', '#984957') :
    avatar.accessory === 8 ? facet('M30 18L30.3 19L31 19.3L30.3 19.6L30 20.5L29.7 19.6L29 19.3L29.7 19Z', '#cdb4e7') : '';
  const jewelry = accent + (pendant ? `<path d="M21.45 16.25C20.6 18 20.9 23 23.5 25.2C26.1 23 26.4 18 25.75 16.25" fill="none" stroke="${brass}" stroke-width=".23"/>` +
    facet('M22.34 25.45L23.5 24.44L24.66 25.45L23.5 27.2Z',pendant) : '') +
    (ring ? `<g transform="${holdsWeapon ? 'translate(35 26.13)' : 'translate(31.7 36.5)'}"><path stroke="${brass}" stroke-width=".29" d="M-.63 0H.63"/><circle r=".34" fill="${ring}"/></g>` : '');
  const satchel = avatar.accessory === 5 || opts.seated;
  const strap = !detailed || satchel;
  const upperPose = warmCamp ? 'matrix(1 0 -.105 1 4.25 8.5)' : `translate(0 ${opts.seated ? 8.5 : 0})`;
  const campLogOcclusion = warmCamp
    ? `<clipPath id="${gid}log-edge"><path d="M0 0H48V48.3L0 33.9Z"/></clipPath>`
    : '';
  const model = defs + campLogOcclusion + '<g data-rpg-character="" shape-rendering="geometricPrecision">' +
    (warmCamp ? '<ellipse cx="20" cy="48.1" rx="12" ry="1.45" transform="rotate(17 20 48.1)" fill="#30232b" opacity=".42"/>' : '') +
    `<g transform="translate(0 ${opts.seated ? 8.5 : 0})"><g class="rpg-breath">${cloakLayers}</g></g>` +
    (warmCamp ? `<g data-rpg-grounded="" clip-path="url(#${gid}log-edge)">` : '<g data-rpg-grounded="">') + legs + '</g>' +
    `<g transform="${upperPose}"><g class="rpg-breath">` +
    torso + tailoring +
    (opts.outfit?.apron ? facet('M19.86 24.7 24.57 24.46 26.1 39.96Q21.87 41.4 17.66 39.73Z', '#745343') +
      facet('M19.89 25.82 21.02 25.91 19.72 39.25 18.42 39.15Z', '#97715a') : '') +
    (strap ? facet(warmCamp ? 'M20.5 22L21.7 22.45Q20.8 30.2 17.5 35.7L16.3 35.25Q19.2 29.8 20.5 22Z' :
      'M27.2 21.72 28.35 22.19Q24.6 28.49 19.77 35.68L18.18 35.47Q23.62 27.23 27.2 21.72Z', '#805f4d') +
    (warmCamp ? '' : '<path d="M24.08 26.74l1.18.6-.81 1.32-1.16-.58Z" fill="none" stroke="#b99068" stroke-width=".24"/>') +
    (satchel ? bag : '') : '') +
    (avatar.accessory === 7 ? gear('clover', 'translate(19.2 21) scale(.17)') : '') +
    (accessory ? gear(accessory, 'translate(22.7 30) scale(.23)') : '') +
    (warmCamp ? '' : offhand ? heldOffhand(offhand, coat, skin, Boolean(armor), glove) : nearArm) +
    (warmCamp ? `<g transform="translate(.1 -1.1)">${campSleeve}</g>` + campMantle +
      `<g transform="translate(23.55 16) scale(1.23 1.17) translate(-23 -16)">${faceAndHair}</g>` : armAndStaff + jewelry + faceAndHair + mantle) +
    '</g></g></g>';
  return model;
}

export function paintMerlin(seated: boolean, sleeping = false, speaking = false) {
  return `<g data-merlin-painted="">${paintHero({
    avatar: { skin: 1, hairColor: 3, top: 3, pants: 5 },
    className: 'Mage', seated, eyesClosed: sleeping, hideWeapon: seated,
  }, true, speaking)}</g>`;
}

export function paintLandscape(backdrop = 0) {
  if (backdrop !== 0) return paintRegionalBackdrop(backdrop);
  const leaves: [number, number, number, string][] = [
    [2.5, 11.5, 1.0, '#3a4235'], [6, 9.8, 1.15, '#464f3c'], [9.5, 7.6, 1.1, '#3b4336'],
    [13.5, 5.8, 1.15, '#4c5540'], [17.5, 4.4, 1.1, '#3e4638'], [21.5, 3.0, 1.05, '#4d5741'],
    [25.5, 2.0, 0.95, '#596348'], [29.2, 1.2, 0.8, '#69724e'],
    [3.5, 7.5, 1.05, '#4d5741'], [7.5, 5.2, 1.15, '#566047'], [11.5, 3.4, 1.2, '#4f5943'],
    [15.5, 2.0, 1.1, '#5b654a'], [19.8, 1.0, 1.0, '#505a44'],
    [14.5, 8.2, 0.9, '#626c4b'], [18.5, 6.2, 0.95, '#6e7751'], [22.4, 4.8, 0.9, '#7a8257'],
    [26.2, 3.8, 0.8, '#8b9060'], [9.8, 10.6, 0.85, '#5d674a'], [5.5, 13.5, 0.85, '#47503d'],
  ];
  return '<defs>' +
    '<linearGradient id="levSky" x2="0" y2="1"><stop offset="0" stop-color="#6f769d"/><stop offset=".58" stop-color="#9b9ab9"/><stop offset="1" stop-color="#dac4c7"/></linearGradient>' +
    '<radialGradient id="levCitadel" cx="50%" cy="50%" r="50%"><stop stop-color="#fce3c4" stop-opacity=".55"/><stop offset=".6" stop-color="#d2bad5" stop-opacity=".18"/><stop offset="1" stop-color="#d2bad5" stop-opacity="0"/></radialGradient>' +
    '<linearGradient id="levHill" x2="0" y2="1"><stop stop-color="#8b8e6b"/><stop offset="1" stop-color="#696e52"/></linearGradient>' +
    '</defs>' +
    facet('M0 0H48V64H0Z', 'url(#levSky)') +
    facet('M0 24Q13 17 24 22Q36 18 48 14V36H0Z', '#c5b5c4') +
    facet('M22 12Q26 9.5 30 9.5Q32 7 37 6.8L44 6.5 38 9.2Q31 11.5 22 12ZM30 19Q35 16 40 15.6L48 12.8V16Q40 18.2 30 19ZM4 29.5Q10 26.8 15 27.6Q19 26.8 22.5 29.5Z', '#dfc8ca') +
    facet('M0 24.7Q5.4 22.4 9.7 23.5Q13.4 24.4 17.4 24.2L14 25.2 0 26.1ZM34 27.4Q37 25.8 41.15 26.1Q44.4 24.6 48 24.3V25.3Z', '#e4cdd0') +
    facet('M9 34.1 18 31.7 25.6 33.25 31.1 30.7 33.3 31.05 28.3 34.4 21.6 35.8 14.4 35.05Z', '#9c96a8') +
    facet('M0 35 8 31 15 35 23 30 29 34 40 26 48 29V64H0Z', '#788099') +
    facet('M0 37 6 33 12 35 17 31 25 36 31 30 37 33 48 27V49H0Z', '#868799') +
    // Glowing astral citadel on far right peak
    '<circle cx="41.8" cy="18" r="7.5" fill="url(#levCitadel)"/>' +
    facet('M37.8 31.2 40 27.8 41 16.5 41.8 14.6 42.6 16.5 43.2 27.8 46.2 30 47.2 34Z', '#686d88') +
    '<g fill="none" stroke="#f0d9d5" stroke-width=".24"><circle cx="41.8" cy="18" r="4.5"/><circle cx="41.8" cy="18" r="3.2" opacity=".8"/><path d="M36.5 18H47M41.8 12.6V23.2"/></g><circle cx="41.8" cy="18" r=".52" fill="#ffe7c2"/>' +
    facet('M39.2 21.2 41.8 16.2 42 30 39 31Z', '#898ca3') +
    facet('M32 36 32 33 33 32 37 31 40 31 42 34 40 33 39 32 38 34 37 33 36 34 35 33 34 35Z', '#aba59a') +
    facet('M0 37 12 36 19 39 30 34 48 31V64H0Z', 'url(#levHill)') +
    facet('M0 48 12 42 29 41 39 37 48 36V64H0Z', '#939365') +
    facet('M0 47.15Q7 42.8 13.75 42.05L9.3 44.95 4 46.32 0 48.55ZM28 41.1Q37.6 39.05 41.55 36.72L48 35.65V37.05Q41.4 38.3 35.9 41.4Z', '#a8a876') +
    facet('M0 39.9 3.4 38.25 5.4 38.8 7.3 38.35 10.1 39.8 8.7 40.55 6.4 40.22 3.7 41.5 0 41.36ZM41 41.55 44.15 39.45 45.85 39.62 48 38.9V41.15L44.1 42.05Z', '#72795a') +
    facet('M47 36 38 39 30 40 38 43 43 45 36 47 16 52 15 54 10 54 10 58 24 56 33 51 48 47 48 44 35 40 44 38Z', '#cbb099') +
    facet('M27 37 29 34.8 41.5 34.4 44 37.8H42.4Q42.1 35.55 40.85 36.05Q40.15 36.35 40.05 38.2H38.25Q38.05 35.75 36.8 36.15Q36 36.35 35.9 38.5H34.07Q33.8 35.95 32.62 36.35Q31.8 36.55 31.7 38.8H29.95Q29.65 36.75 28.65 37.25L28.05 39.05Z', '#757787') +
    facet('M0 49 9 44 16 45 12 46.6 6 47.4 4 50ZM32 40.45 38 39.5 44 37.5 47.4 38.5 43.05 39.7 35.8 41.25ZM3 53 11.6 49.55 17.1 50.2 14.4 51.15 8.4 52.25Z', '#84885e') +
    // Architectural stone archway ruins with hanging ivy left
    facet('M4 35 4 22 8 21 8 24 10 24 12 25 14 29 14 36 11 36 11 29 9 27 7 27 7 35Z', '#ad9689') +
    facet('M7 25 10 24 12 25 14 29 14 36 12 35 12 29 10 27Z', '#837f7f') +
    facet('M4 22 8 21 10 22 10 24 8 25 4 24ZM4 29 7 28 7 35 4 35Z', '#c5b09b') +
    facet('M4 25.4 8.15 25.05 8.15 25.65 4 26.05ZM4 29.15 7.25 28.8 7.1 29.4 4 29.8ZM4 32.6 7.1 32.55V33.15L4 33.35ZM11.1 29.15 13.55 28.47 13.8 28.95 11.35 29.8ZM11.3 33.2 13.95 32.7V33.2L11.3 33.8Z', '#75695f') +
    facet('M4 24.05 5.6 23.9 6.15 24.85 7.8 24.15 8.6 25.2 7.9 26.45 6.65 26 6.35 28.45 5.84 26.35 4 27.2Z M11.4 27.4 12.85 27.1 13.4 28 12.7 29.2 12.4 28.45 11.55 29.5Z', '#7b8059') +
    facet('M0 36.6 3.25 34.8 7.55 35.05 9.45 36.05 13.95 35.8 16.8 37.6 13.8 38.35 8.95 37.95 4.65 38.65 0 38.1Z', '#696f59') +
    facet('M1.3 35.6 3.7 33.9 6.75 34.2 5.8 35.55 3.35 36.35ZM11.9 36.9 13.8 35.1 16.05 35.8 17.55 37.3 15.8 37.65Z', '#92877b') +
    // Top-left overhanging sculpted oak tree + crisp leaf clusters
    facet('M0 5 7 3 16 2 17 4 8 9 0 23Z', '#483b36') +
    facet('M0 18.65 5.3 11 10.7 7.1 16.9 4.4 14.4 6.2 10.3 9.1 6.8 13.1 3.1 21.8 0 25.5Z', '#6a534a') +
    leaves.map(([cx, cy, s, c]) => `<path transform="translate(${cx} ${cy}) scale(${s})" d="M-2.2 .4Q-2.8 -1.0 -1.4 -1.6Q-.5 -2.6 1.1 -1.8Q2.6 -1.8 2.8 -.4Q3.0 1.0 1.4 1.4Q.4 2.2 -1.1 1.5Q-2.0 1.4 -2.2 .4Z" fill="${c}"/>`).join('') +
    // Foreground rocks, grass blades & lavender flowers
    facet('M0 51 5 49 9 52 7 58 0 60ZM38 52 45 48 48 49V56L42 57Z', '#74716d') +
    facet('M0 52.5 5.2 49.1 9 52.1 4.4 53 1.6 54.7ZM38 52.1 45 48 48 49V50.4L44.45 50.5 41.1 53.1Z', '#a08b83') +
    facet('M0 49.8 1.4 48 2.05 49.35 3.4 48.3 3.55 50ZM11 51.2 13.1 48.2 12.9 50.15 14.35 49.15 14 50.95ZM33.65 52.3 35.6 50.2 36.05 51.15 37.6 49.8 37.25 51.85Z', '#a9a16d') +
    facet('M0 54.45 3.3 53.55 6.55 54.4 5.4 55.5 2.7 55.4 0 56.75ZM7.9 54.95 10.3 53.4 12.35 53.78 10.9 55.2 9.1 55.8ZM38.15 54.2 41.05 52.35 43.1 52.6 42.1 53.65 40.4 54.85Z', '#b0a374') +
    facet('M0 50.2 4.25 48.85 8.15 50.7 7.65 51.5 5.9 51.65 5.3 50.75 1.65 51.65 0 52.45ZM38.6 52.25 43.75 49.15 47.4 49.35 48 50.15 45.4 50.5 44.65 51.25 40.45 52.6Z', '#898c65') +
    facet('M9 55 22 52 34 54 40 57 31 62 16 62 8 59Z', '#ab9388') +
    facet('M8 59 16 62 31 62 40 57 39 61 29 64 12 64Z', '#766d71') +
    facet('M0 62 9 59 12 64H0ZM37 64 40 59 48 56V64Z', '#656c50') +
    facet('M4 57 3 50 5 48 6 50 5 56 8 53 8 55 5 59ZM42 58 42 53 43 51 44 53Z', '#5e654d') +
    facet('M0 62.5 2.85 57.1 2.4 61.45 5.3 59 4.8 62.15 8.1 61.1 6.45 64H0ZM39 64 40.7 60 41.35 62.6 42.9 59.15 43.7 62 47.8 58.5 47.1 62.2 48 61.6V64Z', '#4b5a4a') +
    facet('M5.5 55.5Q6.6 52.2 8.05 51.3L7.75 53.1 9.4 52.7 8.65 54.1 7.45 54.15 6.6 56.3Z M44 58.5 45 55.8 46 55.3 45.7 56.45 47.3 56.65 46.5 57.4 45.1 57.25Z', '#9c80a7') +
    facet('M1.6 60 2.2 56.8 3.2 55.55 3 57.25 4.6 56.05 4.45 57.6 3.1 58.55 2.7 61.2ZM43.95 61.45 43.4 58.65 44.65 60.05 45.75 57.9 45.85 60 46.7 61.4Z', '#728064') +
    facet('M2.42 57.1 1.3 55.75 1.74 54.9 2.65 55.78 3.72 55.12 3.97 56.05 3.15 56.95ZM44.77 59.15 43.42 57.7 43.85 56.83 44.9 57.64 46.2 56.65 46.7 57.7 45.65 58.8Z', '#b391b8') +
    facet('M3 51 2 49 3 48 5 49 6 47 7 48 6 51ZM42 54 40 52 41 51 43 52 44 50 45 51 44 53Z', '#9b7da5');
}

type Finish = import("../engine/legacy").Finish;
export function forged(sprite: GearSpriteId, art: string, f?: Finish, staffAnchor = "translate(35.2 17.6) scale(.69)") {
  if (!f) return art;
  const { stage, metal, gem, rune } = f;
  const trim = ["#e4b474", "#d6deeb", "#e29879", "#80c5b8"][metal] || brass;
  const crystal =
    ["#cda5ff", "#6fe5cc", "#ff8a87", "#ffd681"][gem] || "#cda5ff";
  const staff = (gearFamilies.staff as readonly string[]).includes(sprite);
  const bow = [...gearFamilies.bow, ...gearFamilies.crossbow].some(
    (v) => v === sprite,
  );
  const transform = staff
    ? staffAnchor
    : bow
      ? "translate(23 16) rotate(-90) scale(.74)"
      : "translate(11 22) rotate(43) scale(.8)";
  if (metal)
    art = art.replace(/#493630|#62483f|#bb9464|#88624a|#493832/gi, trim);
  if (gem) art = art.replace(/#bfa3db|#c7a4e3|#896ca6|#b899cf/gi, crystal);
  if (staff && stage && (sprite === "wand" || sprite === "staff"))
    art = art.replace(
      "scale(1.08 .96)",
      "scale(" + (1.4 + stage * 0.15) + " " + (1.1 + stage * 0.1) + ")",
    );
  return (
    art +
    '<g transform="' +
    transform +
    '">' +
    (stage >= 1
      ? facet(
          "M-2 -1Q-6 -3 -7 -10Q-8 -1 0 2Q8 -1 7 -10Q6 -3 2 -1Z M-1.5 3H1.5V4H-1.5Z",
          trim,
        )
      : "") +
    (stage >= 2
      ? facet(
          "M-2 -1Q-10 -4 -9 -13L-6 -8L-4 -9Z M2 -1Q10 -4 9 -13L6 -8L4 -9Z",
          trim,
        )
      : "") +
    (stage >= 3
      ? facet(
          "M-9 -14L-11 -17L-9 -21L-7 -17Z M9 -14L11 -17L9 -21L7 -17Z M-2 6L0 10L2 6Z",
          crystal,
        )
      : "") +
    (stage >= 4
      ? '<ellipse cy="-10" rx="11" ry="11" fill="none" stroke="' +
        trim +
        '" stroke-width=".68"/>' +
        facet(
          "M0 -25L1.5 -22L5 -21L1.5 -20L0 -17L-1.5 -20L-5 -21L-1.5 -22Z",
          trim,
        )
      : "") +
    (stage || gem
      ? facet("M0 -5L2.4 -1L0 2L-2.4 -1Z", crystal) +
        facet("M0 -5V-1H-2.4Z", "#fff4ec")
      : "") +
    (rune
      ? facet(
          "M-11 -10L-14 -8L-11 -6L-8 -8Z M11 -10L14 -8L11 -6L8 -8Z M0 9L3 13L0 17L-3 13Z",
          "#ffe4ac",
        )
      : "") +
    "</g>"
  );
}
export function previewWeapon(sprite: GearSpriteId, f: Finish) {
  if (!(gearFamilies.staff as readonly string[]).includes(sprite))
    return (
      '<g transform="translate(9 15)">' +
      forged(sprite, paintGear(sprite), f) +
      "</g>"
    );
  const top =
    sprite === "staff" || sprite === "wand"
      ? crystalFork(sprite)
      : '<g transform="translate(28.14 8.43) scale(.42)">' +
        staffHead(sprite) +
        "</g>";
  return (
    '<g transform="translate(-8 0) rotate(13 33 32)">' +
    forged(
      sprite,
      facet("M30.8 60L34.5 18H36L32.4 60Z", "#493832") +
        facet("M31 60L35 18H35.5L31.7 60Z", "#ad886b") +
        top,
      f,
    ) +
    "</g>"
  );
}

// Miniatures have their own proportions and detailing, independent of pose anchors.
const miniatures = new Map<GearSpriteId, string>();
export function inventoryArt(sprite: GearSpriteId) {
  const cached = miniatures.get(sprite);
  if (cached) return cached;
  const family = Object.entries(gearFamilies).find(([, items]) =>
    (items as readonly string[]).includes(sprite),
  )?.[0];
  const material: Partial<Record<GearSpriteId, string>> = {
    claymore: '#5e536d',
    katana: '#a35252',
    dirk: '#618c7c',
    kris: '#775281',
    greataxe: '#cd984e',
    scythe: '#7f7096',
    longbow: '#896549',
    shortbow: '#be8567',
    arbalest: '#968e86',
    dragonshield: '#944c4c',
    shield: '#806047',
    buckler: '#747c89',
    armor: '#826454',
  };
  const base = material[sprite] ?? gearColors[sprite] ?? iron;
  const light = mixHex(base, '#fff3d9', 0.48),
    edge = mixHex(base, '#fff8ef', 0.77),
    shade = shadeHex(base, 0.67);
  const line = (d: string, c = light, w = 0.75) =>
    `<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
  const mirror = (art: string) => art + '<g transform="translate(32 0) scale(-1 1)">' + art + '</g>';
  const gem = (x: number, y: number, c = brass) =>
    facet(`M${x} ${y - 2}l1.6 2-1.6 2-1.6-2Z`, c) + facet(`M${x} ${y - 2}v2h-1.6Z`, edge);
  let art = paintGear(sprite);
  if (material[sprite]) art = art.replaceAll(iron, base).replaceAll('#776154', base).replaceAll(wood, base);
  switch (family) {
    case 'helmet':
      if (sprite === 'pumpkinhelm') {
        art =
          facet('M5 9Q16-1 27 9L29 19 25 26 17 28 7 25 3 18Z', '#cd783a') +
          facet('M8 12L15 16 10 17ZM24 12L17 16 22 17ZM9 20L15 22 17 20 23 20 18 25 13 24Z', dark) +
          line('M16 6L18 2', '#817946', 3);
        break;
      }
      art =
        facet('M5 10L10 5 20 3 26 7 28 14 26 26 21 29 7 25Z', base) +
        facet('M5 10L10 5 20 3 17 9Z', edge) +
        facet('M5 10L17 9 19 28 7 25Z', light) +
        facet('M17 9L26 7 28 14 26 26 21 29Z', shade) +
        facet('M10 13L19 14 27 11 26 15 22 17 22 29 18 28 17 17 10 16Z', '#272432') +
        line('M6 10L17 9 25 7M8 23L15 25M8 19L8.5 21M11 19L11.5 22M14 20L14.5 23', shade) +
        line('M18 16L19 27M10 12L19 13 26 10', edge);
      if (sprite === 'paladinhelm') art += facet('M6 14L1 5 8 9 12 17Z', brass) + gem(19, 10);
      break;
    case 'coat':
      if (sprite === 'armor' || sprite === 'steelplate') {
        art =
          facet('M9 6L13 4Q16 8 19 4L24 7 22 20 24 26 16 29 8 26 10 20Z', base) +
          facet('M9 8L16 11V20L10 17Z', light) +
          facet('M16 11L23 7 22 17 16 20Z', shade) +
          mirror(
            facet('M11 5L5 6 2 10 1 15 6 16 11 11Z', base) +
              facet('M2 10L5 6 11 5 7 10Z', light) +
              facet('M3 15L8 14 7 23 4 25Z', shade) +
              line('M2 13L7 14 10 10M4 18L7 17M4 21L7 20', edge),
          ) +
          line('M11 5Q16 12 21 5M10 19L16 22 22 19M10 22L16 25 22 22M9 25L16 28 23 25', light) +
          gem(16, 13);
      } else
        art +=
          line('M6 19L10 21M22 21L26 19M11 18L21 18', light) +
          gem(16, 18) +
          line('M11 8L9 14M21 8L23 14', shade);
      break;
    case 'pants':
      art =
        mirror(
          facet('M8 4L16 5V13L14 17 13 29H7L6 17Z', base) +
            facet('M8 6H11L9 15 7 16Z', light) +
            facet('M13 8L16 9 14 18 12 29H10Z', shade) +
            facet('M6 16L10 14 14 16 12 20 8 20Z', sprite === 'greaves' ? light : shade) +
            line('M7 17L10 16 13 17M8 22L9 27M8 7H16', light),
        ) + facet('M14 5H18V8H14Z', brass);
      break;
    case 'boots':
      art = [0, 11]
        .map(
          (x, i) =>
            `<g transform="translate(${x} ${i * 3 - 1})">` +
            facet('M7 6H18L16 19V26H2Q0 22 7 19Z', base) +
            facet('M6 5H19L18 10 7 9Z', light) +
            facet('M14 10L17 9 16 23 11 24Z', shade) +
            line('M3 25H15', dark, 2) +
            line('M8 13L16 14M8 16L15 17M4 22L9 20', light) +
            gem(10, 14) +
            '</g>',
        )
        .join('');
      break;
    case 'cape':
      art +=
        facet('M9 7L16 11 23 7 21 11 16 15 11 11Z', shade) +
        line('M10 8L16 13 22 8M18 15L21 23', light) +
        gem(16, 11);
      break;
    case 'gloves':
      art += mirror(line('M5 15L9 16M5 18L10 19M6 7V12', light) + gem(8, 20));
      break;
    case 'shield':
      art += line('M7 9L16 6 25 9M8 13L11 21 16 25', edge) + gem(16, 16, shade);
      break;
    case 'axe':
      if (sprite === 'scythe') {
        art =
          line('M5 30L21 5', wood, 2.6) +
          facet('M26 10Q17 -4 2 13Q15 6 23 13Z', light) +
          line('M6 10Q17 5 23 12', shade) +
          gem(21, 8);
        break;
      }
      if (sprite === 'halberd') art += facet('M19 7L27 1 23 10Z', edge);
      if (sprite === 'greataxe') art += facet('M18 5L12 3 8 8 15 13 19 9Z', base);
      art += line('M6 27L12 18M19 7L26 4 29 7', edge) + gem(22, 9);
      break;
    case 'sword':
    case 'dagger':
      if (sprite === 'candycane') {
        art =
          line('M6 28L23 6Q28 2 29 10', '#e4d8c3', 4) +
          line('M6 28L23 6Q28 2 29 10', '#b54456', 3)
            .replace('<path', '<path stroke-dasharray="3 3" stroke-linecap="butt"')
            .replace('stroke-linecap="round"', '');
        break;
      }
      if (sprite === 'claymore') art += facet('M10 19L27 3 28 7 14 22Z', base) + line('M13 20L26 6', light);
      if (sprite === 'katana')
        art =
          facet('M3 29L9 20Q19 14 28 2Q25 12 12 22L5 30Z', edge) +
          line('M4 29L11 21', base, 3) +
          line('M8 18L14 24', brass, 2);
      art +=
        line('M5 26L8 28M7 24L10 26M9 22L12 24', brass) +
        line('M13 19L18 13', shade, 0.6) +
        gem(11, 22, base);
      break;
    case 'staff':
      art += line('M6 27L9 30M9 24L12 27M15 18L18 21', brass, 1.3) + gem(8, 26, base);
      break;
    case 'bow':
    case 'crossbow':
      art +=
        line('M10 5L20 10 24 16 19 22M10 25L15 23', brass) +
        line('M10 16H25', light) +
        facet('M23 14L29 16 23 18Z', edge);
      break;
    case 'orb':
      art += line('M9 15Q10 8 17 8', edge, 1.5) + gem(18, 17, edge);
      break;
    case 'book':
      art += line('M12 10L21 9M11 23L19 22M8 8L7 23', light) + gem(16, 16, edge);
      break;
    case 'lantern':
      art += line('M13 7Q16-1 20 7M10 11H22M12 24H20', brass, 1.5) + gem(16, 19, edge);
      break;
    case 'ring':
    case 'necklace':
      art +=
        line(family === 'ring' ? 'M9 13Q5 22 15 26' : 'M6 7Q9 16 15 19', edge) +
        gem(16, family === 'ring' ? 8 : 22, shade);
      break;
    case 'glasses':
      if (sprite === 'monocle')
        art = '<g transform="translate(-16 -8) scale(1.28)">' + art + line('M21 15L24 14', edge) + '</g>';
      else art = art.replaceAll('#493e4a', '#b69b84') + line('M6 15L9 14M20 15L23 14', edge, 1.2);
      break;
    case 'charm':
      art += gem(16, 14) + line('M9 22H22', light);
      break;
    case 'hat':
    case 'crown':
      art += gem(16, sprite === 'halo' ? 13 : 16);
      break;
  }
  const icon =
    '<g stroke="#211d29" stroke-opacity=".32" stroke-width=".35" stroke-linejoin="round">' + art + '</g>';
  miniatures.set(sprite, icon);
  return icon;
}
