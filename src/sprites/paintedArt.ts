import { AVATAR_DEFAULT, ITEMS, PALETTES, type GearSpriteId } from '../types/arcana';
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
  hood: ['hood'],
  hat: ['rangerhat','witchhat','santahat','fedora'],
  crown: ['crown','halo'],
  coat: ['armor','steelplate','starrobe','shadowleather','verdanthide','autumncoat','holidaycoat','obsidian-suit','gilded-tuxedo','crimson-tailcoat','cyber-trench'],
  cape: ['cape','crimsonmantle','batcloak','frostcloak'],
  wings: ['ravenwings','wings'],
  glasses: ['glasses','monocle','visor','aviators'],
  gem: ['gem','ruby'],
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
  crimsonmantle: '#874d5a', frostcloak: '#748fa5', ravenwings: '#494253', ruby: '#ad5a67',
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

function staffHead(sprite: GearSpriteId) {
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
  switch (shape) {
    case 'sword':
    case 'dagger': {
      const blade = facet('M7 25 10 19 23 4 28 3 26 9 13 22Z', color) +
        facet('M10 19 28 3 24 10 13 22Z', mixHex(color, '#f2e5d6', .55)) +
        facet('M6 17 17 24 15 27 5 20Z', brass) + facet('M9 22 12 24 7 30 3 28Z', wood);
      return shape === 'sword' ? blade : `<g transform="translate(5 8) scale(.8 .68)">${blade}</g>` +
        (sprite === 'twinblades' ? `<g transform="translate(25 8) scale(-.64 .63)">${blade}</g>` : '');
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
    case 'hood':
      return facet('M5 24 8 13 11 7 17 3 23 8 26 16 29 25 17 29Z', color) +
        facet('M14 9 20 8 23 14 20 20 13 19 11 14Z', dark) + facet('M7 19 16 22 26 16 29 25 17 29 5 24Z', '#68516d');
    case 'hat':
      return facet('M3 23 9 18 14 5 20 3 21 11 24 19 29 21 25 26 9 26Z', color) +
        facet('M9 18 24 17 24 21 7 23Z', brass) + facet('M14 5 20 3 18 12 10 17Z', mixHex(color, '#fff3dd', .22));
    case 'crown':
      return facet('M4 9 11 15 16 7 21 15 28 9 24 24 8 24Z', brass) + facet('M8 20 24 19 24 24 8 24Z', '#916a47') +
        facet('M16 14 19 18 16 22 13 18Z', '#b08eca');
    case 'coat': return coat(sprite, color);
    case 'cape':
    case 'wings':
      return facet('M12 5 21 6 24 13 29 27 19 25 15 29 4 25 8 15Z', color) +
        facet('M12 5 19 9 13 24 4 25Z', mixHex(color, '#c6a9c5', .25)) + facet('M19 9 24 13 29 27 19 25 15 29Z', shadeHex(color, .72)) +
        (shape === 'wings' ? facet('M11 6 3 4 5 16 15 24 25 17 29 4 21 6 15 17Z', color) : '');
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
    case 'pet-treats':
      return facet('M10 8 22 8 26 24 21 27 9 26 6 22Z', wood) + facet('M9 10 23 10 24 15 8 15Z', brass) +
        facet('M12 18 18 16 20 20 15 23Z', paper);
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

const classCloth = { Mage: '#564262', Knight: '#62444d', Healer: '#75806b', Rogue: '#494452', Bowman: '#606749' };
export const classWeapon = { Mage: 'staff', Knight: 'sword', Healer: 'lumenstaff', Rogue: 'dagger', Bowman: 'bow' } as const;

const hairEdges = [
  'M17.5 24.7Q15.4 22.4 15.7 18.5Q16 13.4 22 12.5Q28.7 11 31.7 16Q32.5 18.3 31.7 20.6Q30.6 17.1 27.8 17.7Q25.3 20.9 21.8 19.8L20.4 24.9Q19.1 23.6 17.5 24.7Z',
  'M17.8 26Q13.4 23.7 16.8 19.1L14.9 19.4Q16.9 13.6 23.6 12.6Q27.2 9.9 32 13.6Q27.5 12.5 29.4 14.3Q33.7 15.6 33.7 19.7Q31.8 17.1 29.5 17Q26.1 20.5 21.7 19.4L19.6 24.5Z',
  'M18 26.1Q14 25.8 14.7 22.3Q12.4 21.8 13.4 19.7Q15.7 20.2 16.5 17.9L14.4 18.1Q17.5 16.8 18.8 14.2Q20.1 11.6 23.9 12.3Q26 9.5 29.4 11Q28 11.3 27.8 12.2Q32.4 11.1 32.2 14.1Q34.9 15.2 34.1 19.7L32.7 21.4Q32.4 17.7 29.9 17.3Q27.5 15.7 26.5 18.4Q24.3 21.5 21.1 19.8L20.1 24.6Z',
  'M17.9 25.1Q13.7 21.5 16 17.8L14.6 15.8 20.1 16.3 21.9 11.4 25.1 13.7 29 10.8 29.6 14.9 34.1 15.2 31.2 18.2 32.5 20.8 27.8 17.2Q24.7 20.2 21.6 19.5L19.8 24Z',
  'M17.5 25Q14 25 14.8 21Q11.4 18.2 15.5 16.2Q15 12.7 19.4 13Q21.3 9.8 24.7 11.6Q27.9 9.6 30 12.6Q34.1 12.6 33.4 16.4Q35.3 17.6 33.2 20.6Q31.6 21.5 29.7 17.7Q27.7 19.2 25.7 17.7Q22.9 21 20.8 19.6L19.6 24.4Z',
  'M18 28Q15 32 11.5 30.1Q14 28 13.1 24.9Q12.8 21.5 16.4 20.2Q15.5 15.2 20.3 13Q25.6 10.7 29.9 13.6Q34.1 16.4 31.5 21L29.2 17.4Q25.2 20.8 21.7 19.9L20.5 23.7Z',
  'M17.4 25Q14.3 21 16 16.8Q18.6 11.1 25.2 12.2Q31.1 12.6 32.8 16.7L32.1 21.2Q30.5 17.6 27.6 16.5Q24.8 18.9 21 20.2L19.9 24.4Z',
  'M17.8 32.4Q13.9 31.4 14.6 26.5Q12.8 21 15.6 16Q17.8 12.2 22.6 11.7Q29.5 10.4 33.1 16.3Q36 22.7 33 31.9L30.2 32.7Q32.1 27 30 20.5Q28.2 17.1 26 16.9Q24.1 20.3 20.4 21Q20 24.4 20.5 28.1Z',
  'M17.7 25.7Q13.4 22.6 15.5 17.6Q17.6 12.1 24.6 12.4Q31 12.4 33.3 17Q34.5 20.5 31.6 23.6L29.6 21 27 21.5 24.4 19.8 21.2 20.5 19.6 24.4Z',
  'M17.2 25Q14.3 25.4 13.6 22.8Q11.5 20.7 13 17.5Q11.9 14.4 15.6 12.6Q16.5 9.4 20.1 10.5Q22.5 7.9 25.6 9.6Q29.1 8.3 31.1 11.5Q35.1 11.2 35.2 15.4Q37.6 17.7 34.7 20.8L32.4 22.7Q30.2 19.8 28.5 17.7Q25.3 21.3 21.5 19.7L19.8 24.5Z',
  'M17.9 23.9Q15.6 21.3 16.4 17.7Q16.4 13.5 22.4 11.9Q27.5 10.7 31.9 12.9Q34 14.2 33.5 17.1Q31.9 19.7 29.2 17.8Q25.2 16.6 22.4 20.2L20.5 23.4Z',
];
const hairStyle = [0, 1, 2, 3, 4, 5, 6, 7, 7, 8, 3, 5, 9, 10];
const beardEdges = ['', 'M18.5 25 21 27 24 28 27 27 29.5 25 28.5 28 24 30 19.5 28Z',
  'M18 24.7 21 27 24 26.4 27 27 30 24.7 29 28.6 26.25 31 21.75 31 19 28.6Z',
  'M21 27.1 24 26.39 27 27.1 26.4 30.3 24 32 21.6 30.3Z',
  'M17.9 24.3 21 26.4 24 25.8 27 26.4 30.1 24.3 29.5 30 27 33 24 35 21 33 18.5 30Z'];

export function paintHero(opts: HeroRenderOptions, merlin = false) {
  const avatar = { ...AVATAR_DEFAULT, ...opts.avatar };
  const selected = opts.costumeMode ? opts.costume : opts.equipped;
  const item = (slot: keyof NonNullable<typeof selected>) =>
    opts.showGear === false ? undefined : ITEMS.find(i => i.id === selected?.[slot])?.sprite;
  const skin = PALETTES.skin[avatar.skin] ?? PALETTES.skin[0];
  const hair = PALETTES.hair[avatar.hairColor] ?? PALETTES.hair[0];
  const iris = PALETTES.eye[avatar.eyeColor] ?? PALETTES.eye[0];
  const eyeStyle = opts.eyesClosed ? 5 : avatar.eyes;
  const eyeShapes = [
    'M1.65 21.8Q3.4 20.25 5.65 21.55Q4.2 23 2.8 22.65Q2.15 22.55 1.65 21.8Z',
    'M1.65 21.8 5.65 21.15Q4.8 22.8 2.85 22.65Z',
    'M1.65 21.8Q3.25 19.8 5.65 21.55Q4.35 23.45 2.65 22.8Z',
    'M1.65 21.8Q3.5 20.85 5.65 21.72Q4.15 22.75 2.75 22.52Z',
    'M1.65 21.74Q3.45 22.45 5.65 21.53Q4.2 23.03 2.65 22.46Z',
    'M1.65 21.54Q3.5 22.65 5.65 21.55Q4.15 23.31 2.55 22.5Z',
    'M1.65 21.79Q3.58 20.15 5.65 21.88Q4.05 23.15 2.7 22.67Z',
  ];
  const eye = eyeShapes[eyeStyle] ?? eyeShapes[0];
  const openEyes = eyeStyle !== 4 && eyeStyle !== 5;
  const eyeArt =
    facet('M1.6 20Q3.57 18.91 5.9 19.76L5.76 20.2Q3.65 19.83 1.73 20.54Z', shadeHex(hair, .88)) +
    facet(eye, openEyes ? '#ecd6bc' : shadeHex(hair, .85)) +
    (openEyes ? `<circle cx="3.64" cy="21.86" r=".72" fill="${iris}"/>` +
      facet('M1.6 21.82Q3.36 20.15 5.72 21.51L5.58 21.89Q3.37 20.83 1.78 22.05Z', shadeHex(hair, .87)) : '');
  const eyes = `<g data-avatar-eye="left" transform="translate(24) scale(-1 1)">${eyeArt}</g>` +
    `<g data-avatar-eye="right" transform="translate(24)">${eyeArt}</g>`;

  const pants = mixHex(PALETTES.pants[avatar.pants] ?? PALETTES.pants[0], dark, .4);
  const tunic = avatar.top === 0 && opts.className === 'Mage' && opts.showClassPreview ? '#3e363d' :
    mixHex(PALETTES.top[avatar.top] ?? PALETTES.top[0], dark, .48);
  const garmentCut = avatar.top === 2 ? 'M17 33 23 30 29 32 31 39 28 42 20 42 16 39Z' :
    [3, 5, 7, 11].includes(avatar.top) ? 'M18 29 24 33 29 29 30 35 27 38 25 46 20 46 21 38Z' :
    [6, 8, 9, 10].includes(avatar.top) ? 'M18 30 24 34 29 30 28 36 25 39 24 46 20 46 21 38Z' :
    'M18 29 24 33 22.8 37.9 20.2 39 20.8 35.6Z';
  const mantle = classCloth[opts.className];
  const armor = item('Armor');
  const weapon = opts.hideWeapon ? undefined : item('Weapon') ?? (opts.showClassPreview ? classWeapon[opts.className] : undefined);
  const offhand = opts.hideOffhand ? undefined : item('Off-hand');
  const wearable = (slot: keyof NonNullable<typeof selected>, transform: string) => {
    const sprite = item(slot);
    return sprite ? `<g transform="${transform}">${paintGear(sprite)}</g>` : '';
  };
  const leg = opts.seated ? 'M15 43 26 43 32 46 32 54 28 58 26 56 26 51 20 49 18 54 15 58 11 56 14 51Z' :
    'M15 42H33L32 51 30 57 25.5 57 24 48.5 22.5 57H18L16 51Z';
  const bigStaff = weapon && (gearFamilies.staff as readonly string[]).includes(weapon);
  const shortStaff = weapon === 'wand' || weapon === 'oakwand' || weapon === 'mace';
  const heldStaff = weapon && bigStaff ?
    facet(shortStaff ? 'M31 43 33 44 38.4 23 36.8 22.5Z' : 'M31 60 32.7 60 38.2 23 36.6 22.8Z', wood) +
    facet(shortStaff ? 'M32 43 32.5 43.1 37.6 24 37.1 23.8Z' : 'M31.8 59 32.5 59 37.6 24 37.1 23.8Z', '#9d795e') +
    `<g transform="translate(29.5 ${shortStaff ? 12 : 9}) scale(.48)">${staffHead(weapon)}</g>` : '';
  const arm = facet('M14.4 34.4Q16.2 34.4 18 35.4L16.4 39.9Q15.1 41.3 14.9 43.5L15.7 45.4Q16.6 46.7 15.3 47.15L14.1 45.8 14.2 47.65Q13.1 48.4 12.4 46.9L11.4 45.2Q10.9 44.65 11.45 43.3L12.9 39.5Z', skin) +
    facet('M14.3 38.1 16.9 38.8 16.3 40.2Q15.3 41.6 15 43.4L13.5 43.8 12 43.2Z', shadeHex(skin,.82)) +
    facet('M12.1 42.2 15.1 43.1 14.9 44.45 11.6 43.85Z', wood);
  const raisedArm = opts.seated || Boolean(weapon || (opts.hideWeapon && item('Weapon')));
  return (
    '<g shape-rendering="geometricPrecision">' +
    facet('M17 29 27 26 33.5 34Q33 41 36 51L30 55 25 52 19 55 12 56 6 52Q10 47 12 41Z', mantle) +
    facet('M17 29 22 31 18 44 14 53 6 52 12 43Z', shadeHex(mantle, .72)) +
    facet('M24 30 31 33 32 49 29 53 27 47Z', mixHex(mantle, '#bc9cad', .22)) +
    (avatar.accessory === 1 ? facet('M15 29 22 28 26 33 15 53 7 52 12 42Z', '#70586b') : '') +
    wearable('Back', 'translate(3 23) scale(1.13)') +
    facet(leg, pants) +
    (opts.seated ? facet('M19 44 26 45 30 47 28 49 24 48 19 47Z', mixHex(pants, '#9b8176', .22)) :
      facet('M16 44 21 43 22 48 19 54 17 52ZM27 43 32 44 31 52 29 54 26 48Z', mixHex(pants, '#9b8176', .22))) +
    facet(opts.seated ? 'M14 51 19 51 17 56 14 59 10 57ZM26 51 32 51 32 55 29 59 26 56Z' :
      'M17 54.5 22 54 22.4 59 21.8 61H13.4L13.7 59 16.8 57ZM31 54.5 26 54 25.6 59 26.2 61H34.6L34.3 59 31.2 57Z', '#3e332f') +
    facet('M20 26.5H28L30.7 28.6 33 30.4 35 34 31 36.2 31.6 42.8 28.8 47H19.2L16.4 42.8 17 36.2 13 34 15 30.4 17.3 28.6Z', armor ? gearColors[armor] ?? tunic : tunic) +
    facet('M20 27 21.5 35 19.3 43.5 16.6 42 17 36.2 13 34 15 30.4Z', shadeHex(tunic, .7)) +
    (armor ? `<g transform="translate(11 27) scale(.73 .7)">${paintGear(armor)}</g>` : '') +
    facet(garmentCut, mixHex(tunic, '#9d8286', .23)) +
    facet('M28.4 34 30.1 35.1 28.3 39.3 27.4 43.1 25.75 44.7 26.85 40Z', shadeHex(tunic,.81)) +
    facet('M26 32 28 31 29.5 32.6 22 42 20.8 40.2Z', '#70574c') +
    facet('M25.45 34.15 26.75 32.85 28.35 33.75 27.1 35.2ZM25.95 34.12 26.8 34.64 27.65 33.8 26.75 33.37Z', brass) +
    facet('M15 40 30 39 31 42 15 43Z', wood) + facet('M23 39 27 39 27 43 22 43Z', brass) +
    facet('M23 40 26 40 26 42 23 42Z', dark) +
    arm +
    (raisedArm ?
      facet('M28.7 31.7Q31.3 32 32.9 34.3L33.6 36.2 35.1 35.7 35.9 38.1 32.4 40.1Q31 40.5 30.4 39.2L28.5 36.4Z', shadeHex(tunic,.74)) +
    (weapon ? (bigStaff ? heldStaff : `<g transform="translate(25 27) scale(.67)">${paintGear(weapon)}</g>`) : '') +
    facet('M32.8 36.9 34.8 35.9 35.3 34.9Q36.1 34.4 36.9 35.1L38.2 35.8 37.9 37 37.4 38.6 36.3 39.6 34.7 39.4 33.1 40.3Z', skin) +
    facet('M35 36.6 38 35.8 37.8 36.45 35.3 37.15ZM35.3 37.8 37.7 37 37.5 37.6 35.7 38.35Z', shadeHex(skin,.76)) :
      `<g transform="translate(48) scale(-1 1)">${arm}</g>`) +
    (offhand ? `<g transform="translate(4 33) scale(.52)">${paintGear(offhand)}</g>` : '') +
    facet('M21 22 28 23 28 29 25 31 20 28Z', shadeHex(skin,.79)) +
    (opts.showClassPreview ? '<g transform="translate(4 4.7) scale(.84)">' : '') +
    facet('M18 15.7Q24 11.4 30 15.7L30.9 19.9Q32.5 19.7 31.9 22.2L30.9 23Q30.05 26.95 26 29L24 29.4 22 29 19.1 26.4 17.1 23Q15.6 22.3 16.1 20.7Q16.4 19.9 17.35 20.05Z', skin) +
    facet('M17.4 18.6 19.5 17 19.65 22.45 21.35 25.6 24 29.4 22 29 19.1 26.4 17.1 23Z', shadeHex(skin,.8)) +
    facet('M28.7 18.4 30.6 19.2 30.9 22.7 29.3 24 27 23.8Z', mixHex(skin, '#ffe4ba', .23)) +
    (merlin ? '' : `<g transform="translate(2.4 2.8) scale(.9 .86)">` +
      facet(hairEdges[hairStyle[avatar.hair] ?? 2], hair) +
      facet('M17 18.8Q18.8 15.9 21.1 14.7Q23 13.65 25 13.45Q23.5 14.25 22.2 15.8Q19.3 16.5 17 18.8ZM24 16.7Q25.6 14.3 29.3 14.1Q27.9 14.6 26.65 15.6Z', mixHex(hair, '#ad8e80', .17)) +
      '</g>') +
    facet('M17.9 21.1Q18.4 19.45 19.9 19.15Q21.45 19.8 23.65 19.2L26.65 18.8 29.8 19.4 30.15 22.35 29.1 24.55 26.4 25.55 23.65 25.25 21.1 24.7 18.9 23.95Z', skin) +
    facet('M17.9 21.1Q18.4 19.45 19.9 19.15L18.9 21.45 19.45 23.55 21.1 24.7 18.9 23.95Z', shadeHex(skin, .88)) +
    eyes +
    facet('M24 22.35 22.9 24.1 23.55 24.6 24.75 24.55 25.1 24.14 24 24.18Z', shadeHex(skin, .84)) +
    facet('M22.4 26.2Q24 25.83 25.6 26.2Q24 26.81 22.4 26.2Z', shadeHex(skin, .72)) +
    facet(beardEdges[avatar.beard] ?? '', avatar.beard === 1 ? mixHex(skin, hair, .47) : hair) +
    (!item('Eyewear') && avatar.glasses ? `<g transform="translate(17.12 14.45) scale(.43)">${paintAppearanceEyewear(avatar.glasses)}</g>` : '') +
    wearable('Eyewear', 'translate(17.12 14.45) scale(.43)') +
    wearable('Head', 'translate(14 8) scale(.62)') +
    (opts.showClassPreview ? '</g>' : '') +
    facet('M14 32 20 27 24 29.9 28 27 34 32 31 34 24 32.3 17 34Z', mantle) +
    facet('M16 29 23 32 29 33 27 35 21 34 14 33Z', shadeHex(mantle,.72)) +
    '<circle cx="29.6" cy="31.75" r="1.35" fill="#6f546b" stroke="#bb9464" stroke-width=".6"/>' +
    (opts.showClassPreview && opts.className === 'Mage' && avatar.accessory === 0 && !item('Accessory') ?
      facet('M15 42 21 41 23 43 22 48 16 49 13 47Z', '#665044') +
      facet('M15 42 21 41 22 43 20 45 14 45Z', '#94745c') +
      facet('M17 43 18.5 42.6 18 43.8 19 44 17.5 44.6 16.8 44Z', brass) : '') +
    ([2,3,4,5,6,7,8].includes(avatar.accessory) ? (avatar.accessory === 5 ?
      facet('M25 33 27 34 21 42 20 47 12 47 12 42 19 41Z', wood) + facet('M13 42 19 41 21 43 18 45 13 45Z', brass) :
      `<g transform="translate(19 32) scale(.24)">${paintGear(avatar.accessory === 6 ? 'halo' : avatar.accessory === 7 ? 'clover' : 'gem')}</g>`) : '') +
    wearable('Accessory', 'translate(24 37) scale(.28)') + '</g>'
  );
}

export function paintMerlin(seated: boolean, sleeping = false, speaking = false) {
  return `<g data-merlin-painted="">` +
    paintHero({ avatar: { skin: 1, hairColor: 3, top: 3, pants: 5 }, className: 'Mage', seated, eyesClosed: sleeping }, true) +
    facet(seated ? 'M14 34 32 33 34 47 26 54 20 50 12 55 8 52Z' :
      'M15 32 31 32 34 42 36 56 31 57 25 55 18 58 11 57 9 54Z', '#51405c') +
    facet('M15 32 21 34 18 48 13 55 10 54 13 43Z', '#67506e') +
    facet('M29 33 32 37 34 48 32 55 29 50 28 41Z', '#3c314e') +
    facet('M19 36 21 38 20 49 16 53 18 45ZM25 38 27 37 28 50 26 53Z', '#755b7b') +
    facet('M14 39Q24 40 33 38L34 40.5Q24 43 14 41.5Z', wood) +
    '<rect x="22.4" y="39.4" width="4.3" height="3.1" rx=".45" fill="#56414d" stroke="#bb9464" stroke-width=".65"/>' +
    facet('M19 31 25 34 31 29 34 32 30 35 24 37 17 34Z', '#7b5c78') +
    facet('M18.5 24.9Q21.2 26.2 23.8 24.9Q26.5 26.2 29.6 24.9L30.2 28.6Q28.9 32.1 27.1 33.3L24.2 37 21.6 34.5Q18.9 32.5 17.6 29L17.6 26.1Z', '#d2c2b9') +
    facet('M24 26.6 24.6 29.6 23.8 34.4 21.6 32.6 20.5 29 21.2 27.3Z', '#ece0cf') +
    facet('M25.5 28 28.6 26.5 28.2 29.7 24.4 35.6 25.2 32.3Z', '#aa9e9d') +
    (speaking && !sleeping ? facet('M22.2 27.65Q24 26.9 25.8 27.65Q24 28.9 22.2 27.65Z', '#605052') : '') +
    facet('M9 19.9Q13 17.3 18.6 15.1L20.3 9.2 17.2 7.8 14.3 10.1 12.6 10 14.7 6.7 19.5 4.2 25.1 5.2 29.8 9.9 32.2 14.9Q37.25 14.45 40 15.9Q40.2 18.1 35.2 19.9Q29.5 21.4 19.5 20.7Z', '#4d3a59') +
    facet('M14.7 6.7 19.5 4.2 25.1 5.2 29.8 9.9 30.4 11.3 25.75 10.4 22.5 6.8 19.1 6.2 15.8 8.3Z', '#755777') +
    facet('M18.9 15.55 20 12.5Q25.5 11.2 31.27 12.8L32.1 14.9Q25.65 14.1 18.9 16.7Z', brass) +
    facet('M9 19.9Q21 17.6 32.6 16.8Q38.5 16.2 40 15.9Q40.2 18.1 35.2 19.9Q23 21.7 9 19.9Z', '#302637') +
    facet('M9 19.9Q15 18.1 21.1 17.5Q29.3 16.65 39 16.1L35.8 17.15Q21.6 17.9 12.1 20.1Z', '#927287') +
    '<circle cx="28.85" cy="33.2" r="1.4" fill="#533f58" stroke="#bb9464" stroke-width=".65"/>' +
    facet('M9.6 58 10.4 46 11.4 27 10.5 21 12.4 20 13 26.4 11.25 58Z', wood) +
    `<g transform="translate(3 10.5) scale(.55)">${staffHead('archstaff')}</g></g>`;
}

export function paintLandscape(backdrop = 0) {
  const sky = ['#a6a4bf', '#c4a99e', '#9292b1', '#a1b5b4', '#a9b5c3'][backdrop] ?? '#a6a4bf';
  return facet('M0 0H48V64H0Z', sky) +
    facet('M23 12 36 7 43 7 37 9ZM30 19 48 13V16Z M5 30 18 28 22 30Z', '#c7bac0') +
    facet('M0 35 8 31 15 35 23 30 29 34 40 26 48 29V64H0Z', '#81889b') +
    facet('M38 31 40 28 41 17 42 15 43 28 46 30 47 34Z', '#70758e') +
    '<circle cx="42" cy="18" r="4.3" fill="none" stroke="#dac6c5" stroke-width=".28"/>' +
    facet('M39 21 42 16 42 30 39 31Z', '#85889e') +
    facet('M32 36 32 33 33 32 37 31 40 31 42 34 40 33 39 32 38 34 37 33 36 34 35 33 34 35Z', '#a8a398') +
    facet('M0 37 12 36 19 39 30 34 48 31V64H0Z', '#919377') +
    facet('M0 48 12 42 29 41 39 37 48 36V64H0Z', '#9c9b6b') +
    facet('M47 36 38 39 30 40 38 43 43 45 36 47 16 52 15 54 10 54 10 58 24 56 33 51 48 47 48 44 35 40 44 38Z', '#c3a590') +
    facet('M4 35 4 22 8 21 8 24 10 24 12 25 14 29 14 36 11 36 11 29 9 27 7 27 7 35Z', '#aa9386') +
    facet('M7 25 10 24 12 25 14 29 14 36 12 35 12 29 10 27Z', '#827e7c') +
    facet('M4 22 8 21 10 22 10 24 8 25 4 24ZM4 29 7 28 7 35 4 35Z', '#c1ab96') +
    facet('M0 0H31L29 3 26 3 24 6 20 6 18 10 15 10 12 14 8 13 6 18 1 17 0 20Z', '#45483b') +
    facet('M2 5 10 1 17 1 13 5 9 6 6 11 2 10Z M19 0H29L25 3 21 3 20 5 16 5Z', '#545640') +
    facet('M0 5 7 3 16 2 17 4 8 9 0 23Z', '#4b4039') +
    facet('M0 51 5 49 9 52 7 58 0 60ZM38 52 45 48 48 49V56L42 57Z', '#74716d') +
    facet('M9 55 22 52 34 54 40 57 31 62 16 62 8 59Z', '#ab9388') +
    facet('M8 59 16 62 31 62 40 57 39 61 29 64 12 64Z', '#766d71') +
    facet('M0 62 9 59 12 64H0ZM37 64 40 59 48 56V64Z', '#656c50') +
    facet('M4 57 3 50 5 48 6 50 5 56 8 53 8 55 5 59ZM42 58 42 53 43 51 44 53Z', '#5e654d') +
    facet('M3 51 2 49 3 48 5 49 6 47 7 48 6 51ZM42 54 40 52 41 51 43 52 44 50 45 51 44 53Z', '#9b7da5');
}
