import { paintRegionalBackdrop } from './paintedBackdrops';
import { AVATAR_DEFAULT, ITEMS, normalizeAvatarHair, PALETTES, type GearSpriteId } from '../types/arcana';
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

// Keep these keys aligned with saved hair choices, including retired styles.
const hairCuts: Record<number, { edge: string; fold?: string }> = {
  0: { edge: 'M17.2 23Q15.6 20.7 16 17.45Q16.2 13.3 21.3 12.75Q27.4 11.6 30.7 14.2Q32.5 15.7 31.7 21.4L30.7 21.8 30.2 18.3Q29.4 16.9 28.5 16.2Q25.3 18.8 19 18.2L17.9 21.9Z', fold: 'M17.5 16.95Q20.8 13.5 26.1 13.5Q24.3 14.25 21.75 15.1Z' },
  1: { edge: 'M17.2 22.8Q15.4 21.7 16 18.5L14.9 18.8Q16.5 14.2 19.7 13.9Q21.7 11 25.9 12.1Q28.8 10.7 31.4 13Q28.9 12.45 30.2 13.8Q33.2 15.5 32.2 21.5L30.8 22.2Q31.1 18.3 28.8 16.4Q26 19.9 22.25 17.9Q20.6 19.15 18.5 18.65L17.8 21.9Z', fold: 'M17.9 16.95Q20.2 14.55 22.7 13.6Q24.75 13.15 27.1 13.7Q23.1 14.55 20.9 16.15Z' },
  2: { edge: 'M17.5 24Q14.3 23.1 15.4 20.4Q13.4 19.7 14.85 17.7Q16 18.3 17.2 16.35L15.75 16.25Q17.85 15.4 19.7 12.8Q20.9 11.4 24.5 12.35Q27.1 9.9 28.3 11.25L27.3 12.2Q31.8 11.55 32.4 15Q34.25 16.5 32.2 20.55L30.8 22.25Q30.6 19 28.95 17.5Q26.2 19.05 24.4 17.2Q22.2 19.05 19 18.5L18.3 21.7Z' },
  3: { edge: 'M17.5 22.9 15.7 20.3 16 17.6 14.8 15.8 19.25 15.45 20.65 11.85 24.15 13.65 28.75 11.5 29.5 14.8 33.25 15.8 31.9 18.55 32.15 21.25 30.6 22.1 29.7 17.45Q27.65 18.8 25.95 17.3Q23.6 18.9 19.1 18.25Z' },
  4: { edge: 'M17.8 22.9Q14.5 23 15.25 19.65Q12.95 17.5 15.9 15.95Q15.35 13 19.25 13.1Q20.5 10.8 23.55 12.05Q26.55 10.05 28.65 12.35Q32 11.9 32.35 15.2Q34.9 16.9 32.8 19.25Q33.1 21.95 30.7 22.1L30.1 18.6Q27.2 19.4 25.8 17.4Q24.4 19.7 21.5 18.3Q19.9 19.3 18.35 18.6Z' },
  5: { edge: 'M18 22.8Q19.2 26 15.35 29.6Q13.9 31.05 11.3 31.25Q12.8 29.5 12.7 27.3Q12.2 23.35 16 20.2Q14.8 14.2 20.9 12.6Q28.2 10.5 31.4 15Q32.6 17 31.4 21.1L30.6 21.9Q30.3 18.2 28.4 16.65Q24.5 19.15 18.9 18.5Z' },
  6: { edge: 'M17.45 22.5Q15.6 20.65 16.15 17.15Q16.5 13.45 22.15 12.4Q27.9 11.2 31.3 14.8Q32.1 17.15 31.75 21.15L30.55 22.1 30.05 18.5Q29.05 16.4 28 16.1Q24.15 18.4 19.15 18.4Z', fold: 'M18.5 16.3Q22.4 12.95 27.3 13.45L26.3 14.55Q21.55 14.85 18.5 16.3Z' },
  7: { edge: 'M15.05 30.25Q14.4 26.9 15.25 23Q14.15 18.3 16.7 15.1Q19.25 11.6 24.2 12.35Q28.8 11.6 31.45 15.6Q33.7 19 32.55 23.4Q32.4 27.65 33.8 31.1Q32.15 32.5 29.85 32.65Q30.5 27.5 29.85 22.25Q29.4 18.65 26.1 15.65Q23.3 18.5 18.8 18.9Q17.25 21.7 18.1 25.6L19.05 31.75Q16.6 32 15.05 30.25Z' },
  9: { edge: 'M17.1 22.6Q14.85 20.1 16.1 16.65Q18.2 12.4 23.85 12.35Q30.45 11.75 32.2 16.75Q32.95 19.7 31.4 22.15L30.25 20.05 27.65 20.7 27.15 19.15 24.15 20.15 23.4 18.85 20.3 19.6 18.5 18.7Z' },
  12: { edge: 'M17.5 22.75Q14.45 23.3 13.95 20.85Q11.4 18.8 13.45 16.4Q12.8 13.85 15.9 12.65Q16.75 10.45 19.85 11.2Q22.55 8.95 25.35 10.35Q28.9 9.55 31.25 12.1Q34.9 12.55 34.05 15.7Q36.15 18.1 33.65 20.25Q33.4 22.4 30.55 22.6L29.85 18.7Q27.75 19.95 25.8 17.85Q23.5 20.05 21.4 18.5Q19.9 19.75 18.4 18.95Z' },
  13: { edge: 'M17.5 22.3Q16.2 20.2 16.85 16.5Q17.75 12.85 22.8 12.2Q28.45 11.7 31.2 13.95Q33.85 16.2 31.5 18.05Q29.7 18.9 27.9 17.1Q24.4 18.3 19.65 18.25L18.45 22Z', fold: 'M17.15 18.1 19.7 17.45 18.4 21.75 17.5 22.3Z' },
  14: { edge: '' },
  15: { edge: 'M17.25 21.25Q16.9 18.2 18.05 15.45Q19.55 13.1 24 12.8Q28.8 13 30.2 15.7Q31.4 18.2 30.75 21.35L30 20.55 29.75 17.8Q24 16.55 18.5 18.3L18.1 20.65Z', fold: 'M18.6 15.8Q22.3 13.5 27.65 14.5L26.2 15.1Q22 14.8 18.6 15.8Z' },
  16: { edge: 'M14.75 27.15Q14 24.35 15 21.6Q13.9 17.2 17.5 13.9Q20.1 11.8 24.8 12.1Q30.3 11.5 32.45 16.65Q34 20.15 32.8 24.7L33.2 27.7 29.6 28.2Q30.8 25.45 30 20.95Q29.8 18.5 28 16.7Q25.9 18.6 23.3 18.7L18.85 18.6Q17.8 23.65 18.9 27.5Z' },
  17: { edge: 'M14.35 33.75Q15.6 29.1 14.8 24.4Q13.95 19.5 16.6 15.25Q19.3 11.3 24 12Q28.85 11.4 31.65 15.4Q34.05 19.1 33.15 24.7Q32.7 29.5 34 33.75L29.7 34.2Q30.85 28.55 29.95 22.15Q29.45 18.6 24.1 15.25Q19.55 16.95 18.35 21Q17.55 26.35 19.15 34.05Z', fold: 'M16.4 30.9Q16.9 26.35 16.65 22.1Q16.7 18.4 20.45 15.45Q18.6 18.4 18.15 21.15Q17.6 25.7 18.25 31.95Z' },
  18: { edge: 'M11.5 34.35Q15.1 31.6 14.45 28.3Q13.5 26.5 14.75 23.5Q14 19.3 16.4 15.2Q19.1 11.4 23.85 12Q28.95 11.3 31.75 15.3Q33.7 17.85 33.05 22.85Q34.2 26.35 33.65 28.35Q33.6 31.9 36.6 34.3Q34 35.1 31.6 34.45Q32.05 36 29.55 36.65Q30.8 30.05 29.9 26.9Q30.45 23.95 29.5 20.1Q27.45 17.1 24.1 15.45Q20.35 17.15 18.6 20.2Q17.6 22.75 18.45 26.7Q17.1 29.6 18.95 36.6Q16 36.35 15.75 34.8Q13.55 35.8 11.5 34.35Z', fold: 'M15.65 33.95Q16.8 30.5 16.1 28.1Q15.8 25.55 16.65 23Q16.2 19 20.5 15.4Q18.3 18.9 18.25 22.5Q18.4 26.45 17.35 28.45Q17.1 31.6 18.1 34.8Z' },
};
const beardEdges: Record<number, string> = {
  2: 'M21.52 13.93Q22.25 14.51 23.12 14.94Q23.84 15.33 24.79 15.28Q25.91 15.24 26.65 14.84L26.54 15.57Q26.36 16.09 25.82 16.23Q24.3 16.32 23.06 15.61Q22.12 15.13 21.52 13.93Z',
  3: 'M24.81 15.23Q25.67 15.31 26.52 14.98Q26.55 15.76 26.01 16.37Q25.41 16.58 24.91 16.12Z',
  4: 'M21.2 13.39Q22.38 14.53 23.78 14.97Q24.67 14.83 25.21 14.27Q26.1 14.11 26.78 14.41Q26.82 15.69 26.15 16.58Q25.75 17.12 24.66 17.28Q22.39 16.43 21.7 14.95Z',
};

// Break light stubble into short marks along the lower jaw, clear of the cheek.
const stubble = 'M22.26 14.52l.04 .04m.3 .29l.05 .03m.28 .28l.05 .03m.24 .01l.05 .03m.24 .22l.05 .03m.29 -.07l.05 .02m.18 .18h.06m.26 .04h.06m.23 .07h.06m.23 -.12h.05m.27 .03h.06m.22 -.25l.06 -.02m.18 .09l.05 -.03m.2 -.33l.05 -.04';

// These shapes use the avatar's head coordinates. Inventory art uses its own crop.
function paintWornHead(sprite: GearSpriteId) {
  let art: string;
  switch (sprite) {
    case 'witchhat':
      art = facet('M14 16.9Q16.4 15.1 18.9 14.8L20 9.1 23.6 3.9 27.1 5.2 29.5 9.6 30.1 14.65Q34.5 14.8 35 16.1Q34.2 18.2 24.3 18.15Q15.6 18.35 14 16.9Z', '#564362') +
        facet('M20 9.1 23.6 3.9 27.1 5.2 29.1 8.95 25.7 7.65 23.6 7.35 21.3 11.6Z', '#7b627e') +
        facet('M19.1 13.45Q24.3 12.35 29.9 13.15L30.2 15.05Q24.25 14.15 18.7 15.4Z', brass) +
        facet('M14 16.9Q23.8 15 35 16.1Q34.2 18.3 24.3 18.15Q15.7 18.4 14 16.9Z', '#3e3249');
      break;
    case 'rangerhat':
    case 'fedora': {
      const ranger = sprite === 'rangerhat';
      art = facet('M14 16.85Q15.6 15.5 18.1 15.05L19.2 11Q23.2 8.35 28.95 10.1L30.45 15Q34.75 15.3 35 16.6Q31.6 18.1 24 18Q16.8 18.12 14 16.85Z', ranger ? '#665d49' : '#3d3647') +
        facet('M19.2 11Q23.1 8.35 28.95 10.1L27.4 11.45 20.25 12.65Z', ranger ? '#938264' : '#625567') +
        facet('M18.5 13.7Q24 14.15 30.1 13.3L30.6 14.85Q24 15.95 18.05 15.05Z', '#9d775b') +
        (ranger ? facet('M29.9 14.35Q31.45 9.35 35 8.5Q34.4 12.55 29.9 14.35Z', '#af936d') : '');
      break;
    }
    case 'santahat':
      art = facet('M17 15.35 18.7 11 22.4 7.25Q29.65 6.55 33.25 12.8L32.1 14.55Q29.7 11.85 28.75 13.05L31.15 16.85Z', '#9d4d5a') +
        facet('M18.7 11 22.4 7.25Q28.3 6.6 31.7 10.9L26.6 9.3 22 10.2Z', '#bd7077') +
        facet('M16.85 15Q23.7 14.1 31.55 15.75L31.25 18Q23.4 16.9 16.65 17.85Z', '#e3d6c9') +
        '<circle cx="33" cy="13.8" r="1.45" fill="#e3d6c9"/>';
      break;
    case 'crown':
      art = facet('M16.65 12.1 20.7 14.25 24 10.7 27.3 14.25 31.35 12.1 30.45 17.8Q24 16.85 17.55 17.8Z', brass) +
        facet('M17.3 15.6Q24 14.6 30.7 15.6L30.45 17.8Q24 16.85 17.55 17.8Z', '#89604f') +
        facet('M24 13.1 25.35 14.65 24 16.3 22.65 14.65Z', '#ad82c2');
      break;
    case 'halo':
      art = '<ellipse cx="24" cy="9.15" rx="8" ry="1.8" fill="none" stroke="#ddbf9a" stroke-width=".85"/>' +
        facet('M24 4.7 24.7 6.4 26.4 7.05 24.7 7.65 24 9.35 23.35 7.65 21.6 7.05 23.35 6.4Z', '#dfc1ee');
      break;
    case 'hood':
      art = facet('M14.4 27.9 15.85 17.9Q17.3 12.1 24 9.2Q30.7 12.1 32.15 17.9L33.6 27.9 29.1 29.3 30 24.3 30 20.55Q28.35 16.6 24 14.85Q19.65 16.6 18 20.55V24.3L18.9 29.3Z', '#53425f') +
        facet('M15.85 17.9Q17.3 12.1 24 9.2L23 12.4Q18 15.4 17.3 19.8L16.75 27.95 14.4 27.9Z', '#72607c');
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

// Eye shapes share a narrow aperture but retain each saved expression.
const faceStyles = [
  { arch: -.12, corner: .02, depth: .1, brow: -.29 },
  { arch: -.03, corner: -.09, depth: .08, brow: -.28 },
  { arch: -.21, corner: .01, depth: .16, brow: -.36 },
  { arch: -.02, corner: .05, depth: .08, brow: -.26 },
  { arch: .06, corner: .02, depth: .08, brow: -.25 },
  { arch: .18, corner: .03, depth: 0, brow: -.28 },
  { arch: -.11, corner: .07, depth: .12, brow: -.3 },
];

export function paintHero(opts: HeroRenderOptions, merlin = false, speaking = false) {
  const avatar = { ...AVATAR_DEFAULT, ...opts.avatar };
  const equipped = opts.costumeMode ? opts.costume : opts.equipped;
  const item = (slot: keyof NonNullable<typeof equipped>) =>
    opts.showGear === false ? undefined : ITEMS.find(entry => entry.id === equipped?.[slot])?.sprite;
  const skin = PALETTES.skin[avatar.skin] ?? PALETTES.skin[0];
  const skinShade = mixHex(skin, '#604951', .32);
  const skinLight = mixHex(skin, '#eed5b5', .31);
  const hair = PALETTES.hair[avatar.hairColor] ?? PALETTES.hair[0];
  const cut = hairCuts[normalizeAvatarHair(avatar.hair)] ?? hairCuts[0];
  const iris = PALETTES.eye[avatar.eyeColor] ?? PALETTES.eye[0];
  const face = faceStyles[opts.eyesClosed ? 5 : avatar.eyes] ?? faceStyles[0];
  const lid = `M0 .16Q.53 ${face.arch * .6} 1.28 ${face.corner + .065}`;
  const eye = (face.depth ?
    facet(`${lid}Q.65 ${.28 + face.depth * .7} 0 .16Z`, iris) :
    `<path d="${lid}" fill="none" stroke="${iris}" stroke-width=".14" stroke-linecap="round"/>`) +
    facet(`M.04 -.21Q.55 ${face.brow - .29} 1.19 ${face.brow - .11}L1.33 ${face.brow + .11}Q.65 ${face.brow + .09} .04 -.065Z`, mixHex(hair, '#30242a', .36));
  const armor = item('Armor');
  const top = PALETTES.top[avatar.top] ?? PALETTES.top[0];
  const coat = mixHex(opts.outfit?.cloth ?? (armor ? gearColors[armor] ?? top : top), '#272834', merlin ? .46 : .34);
  const coatShade = shadeHex(coat, .73);
  const coatLight = mixHex(coat, '#a08a86', .24);
  const trousers = mixHex(PALETTES.pants[avatar.pants] ?? PALETTES.pants[0], '#29272e', .58);
  const cloak = opts.outfit?.cloth ?? (merlin ? '#604a67' : classCloth[opts.className]);
  const cloakDeep = shadeHex(cloak, .63);
  const cloakLight = mixHex(cloak, '#a4879b', .26);
  const mantleCut = [3, 5, 6, 8, 9, 10, 11].includes(avatar.top);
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
      facet('M17.68 25.7Q21.62 27.33 25.45 26.05L25.14 26.62Q21.47 28.06 17.76 26.21ZM18.06 28.1Q21.47 29.61 24.77 28.54L24.51 29.1Q21.15 30.32 18.12 28.63Z', coatShade) : '';

  const head = merlin ? 'witchhat' : opts.outfit?.hood ?? item('Head');
  const eyewear = opts.outfit?.eyewear ?? item('Eyewear');
  const back = opts.outfit?.back ?? item('Back');
  const accessory = opts.outfit?.accessory ?? item('Accessory');
  const offhand = opts.hideOffhand ? undefined : opts.outfit?.offhand ?? item('Off-hand');
  const weapon = opts.hideWeapon ? undefined : opts.outfit?.weapon ?? item('Weapon') ?? (merlin ? 'archstaff' :
    opts.showClassPreview && opts.showGear !== false ? classWeapon[opts.className] : undefined);
  const holdsWeapon = Boolean(weapon || opts.externalWeapon);
  const staff = weapon && (gearFamilies.staff as readonly string[]).includes(weapon);
  const short = weapon === 'oakwand' || weapon === 'mace';
  const hood = head && head !== 'halo' && head !== 'crown' && head !== 'helm';
  const gear = (sprite: GearSpriteId, transform: string) => `<g transform="${transform}">${paintGear(sprite)}</g>`;

  const cloakLayers = '<g class="rpg-cloak">' +
    facet(opts.seated ?
      'M17.9 18Q22.2 14.8 28 17.5Q28.2 29.7 32.25 42.8Q26.2 47.15 12.35 44.1L8.7 42.4Q14.3 32.8 17.9 18Z' :
      'M17.9 18Q22.2 14.8 28 17.5Q27.56 36.1 33.25 51.8Q28 58.2 21.3 55.65Q15 58.22 7.9 52.15Q13.4 42.5 14.62 31.7Z', cloakDeep) +
    facet(opts.seated ? 'M17.9 18Q18 32.4 10.1 42.7Q12.4 44.2 16.4 43.9Q21.7 34.8 20.95 20.05Z' :
      'M17.9 18Q19.1 30.1 15.58 39.92Q13.84 46.7 9 51.53Q11.1 53.82 15 54.45Q18.6 47.25 19.65 40L23 22Z', cloak) +
    facet(opts.seated ? 'M17.3 26.1Q17.8 35.4 13.35 43.1L14.9 43.65Q18.55 36.02 18.9 30Z' :
      'M17.1 32.4Q17.15 40.2 12.32 49.8L15.08 50.47Q16.94 46.4 17.76 42.04L19.45 33.12Z', cloakLight) +
    facet(opts.seated ? 'M26.04 22Q27.55 36.34 30.4 42.02L27.42 43.7Q24.88 34.41 24.7 26.2Z' :
      'M25.62 21.15Q26.8 36.2 31.6 51.55L29.02 53.6Q26.83 50.68 26.1 45.4Q24.16 34.6 24.25 26.5Z', cloak) +
    (avatar.accessory === 1 ? facet('M17.9 23.8Q17.1 37.2 12.25 48.5L13.75 48.85Q18.4 38.05 19.3 25.9Z', mixHex(cloak, '#b29177', .39)) : '') +
    '</g>';

  const legs = opts.seated ?
    facet('M16.4 38.55Q21.2 35.4 26.6 37.5L32.1 42.6Q32.5 44.12 31.6 46.6L28.6 55.53 24.95 54.87 26.85 44.85 23.8 44.4 19.3 45.78 17.36 54.8 13.53 54.95 14.46 45.26Q13.76 42.16 16.4 38.55Z', trousers) +
    facet('M14.4 52.15 17.9 53.1 17.1 57.76Q16.86 58.55 15.02 58.75L10.9 58.48Q10.6 57.56 12.05 56.9L13.55 55.95ZM25.85 52.3 29.9 53.45 29.27 56.31 31.56 57.67Q32.33 58.76 31.25 59.13L24.86 58.7Q24.17 58.18 24.67 56.43Z', '#3b302f')
    : facet('M21.99 35.35Q25.93 34.05 28.83 35.6Q30.12 40.1 30.32 45.09L30.05 50.79Q29.65 52.22 27.94 52.44L24.98 52.31Q24.01 51.29 23.88 49.56L23.54 43.26Z', shadeHex(trousers, .76)) +
    facet('M26.39 36.68Q28.47 39.59 28.99 45.49L28.86 50.35Q27.94 51.53 26.36 51.02L25.5 50.11 25.63 46.5 24.62 40.13Z', trousers) +
    facet('M16.03 35.83Q19.27 33.97 24.18 35.57L23.55 40.54Q22.36 45.14 21.76 50.42Q21.24 52.49 19.43 52.91Q17.37 53.39 15.55 52.24Q14.48 51.55 14.76 49.74Q15.02 46.59 14.97 43.09Q14.86 38.92 16.03 35.83Z', trousers) +
    facet('M16.9 37.89Q18.48 37.08 21.35 37.51Q19.48 42.12 19.58 45.84L18.6 50.49Q17.53 51.54 15.86 50.82Q16.64 47.31 16.49 43.73Z', mixHex(trousers, '#92827f', .2)) +
    facet('M15.66 51.78Q17.76 52.51 20.43 51.64L20.01 55.06 19.94 58.55Q20.52 59.87 19.65 60.84Q17.08 61.6 14.58 60.91Q13.81 60.45 14.41 59.24L15.64 57.63ZM24.98 51.43Q27.05 52.23 29.46 51.21L29.49 55.17 29.8 57.62Q30.92 58.31 32.17 58.97Q33.02 59.42 32.82 60.47Q30.91 61.09 28.35 60.73L25.15 60.19Q24.45 59.69 25.08 58.31Z', '#3b302f') +
    facet('M16.12 53.7 18.9 53.83 18.81 56.8 16.04 57.48ZM25.65 53.15 28.61 53.07 28.7 56.49 25.85 56.23ZM15.69 58.81Q17.04 58.2 18.58 59.55Q17.11 60.42 14.9 60.03ZM28.63 57.98Q30.23 58.62 31.7 59.58Q30.21 60.11 27.98 59.43Z', '#584741');

  const torso = facet('M19.31 16.85Q23.45 15.12 26.98 17.18Q30.92 18.23 31.21 21.89L28.18 27.71 28.07 33.62Q29.73 36.34 29.71 39.84Q27.1 41.3 25.21 39.84L22.82 36.3 20.48 40.68Q16.17 41.34 14.51 39.1L16.05 33.26 16.12 27.87 13.72 23.99Q13.57 20.49 16.4 18.86Z', coat) +
    facet('M16.4 18.86 19.34 17.92Q17.4 22.52 18.47 26.4L17.59 31.45 18.9 34.95 17.64 39.45 14.51 39.1 16.36 33.26 16.59 28 14.27 24.76Q14.11 20.93 16.4 18.86Z', coatShade) +
    facet('M18.5 24.2Q22.65 24.51 25.77 22.1L26.87 22.8 25.53 27.2 23.95 28.15Q22.74 30.55 21.52 33.13L19.4 32.9Q20.27 29.45 19.83 27.28Z', coatLight) +
    facet('M27.04 24.02 28.45 21.95 28.72 25.43 27.62 28.04 27.52 33.62 29.71 39.84 27.57 40.44 25.95 37.4 25.53 33.25Z', coatShade) +
    (mantleCut ? facet('M19.15 20.65 22.82 24.45 26.85 20.18 26.35 22.72 23.06 26.35 20.46 24.4Z', mixHex(coat, brass, .53)) : '') +
    facet('M16.23 32.51Q21.9 33.75 27.49 32.59L27.81 34.53Q21.73 36.08 15.89 34.27Z', '#614a40') +
    '<path d="M22.92 33.43l2.7-.16.16 1.55-2.67.22Z" fill="#382e33" stroke="#b48e65" stroke-width=".39"/>';

  const mantle = facet('M17.21 17.96Q19.26 17.35 20.1 15.65Q22.62 16.65 25.7 15.86L27.47 17.43Q29.6 18.25 31.35 21.97L29.33 23.66Q26.66 22.38 23.33 22.21Q19.54 22.72 14.37 26.85L13.47 25.9Q14.6 22.18 16.12 20.5Z', cloak) +
    facet('M14.15 25.13Q18.9 21.43 23.84 20.34Q27.55 20.83 30.05 19.83L31.35 21.97 29.33 23.66Q26.66 22.38 23.33 22.21Q19.54 22.72 14.37 26.85L13.47 25.9Z', cloakDeep) +
    facet('M16.12 20.5 17.21 17.96Q19.26 17.35 20.1 15.65Q22.62 16.65 25.7 15.86L26.67 17.18Q24.74 18.44 22.28 17.8Q19.14 18.4 16.12 20.5Z', cloakLight) +
    facet('M15.98 22Q19.22 19.3 22.31 19.07Q24.94 19.83 27.89 18.19L28.92 19.27Q26.55 21.15 23.2 20.12Q19.62 20.47 15.98 22Z', cloakLight) +
    '<ellipse cx="27.48" cy="21.45" rx=".79" ry="1.03" transform="rotate(-27 27.48 21.45)" fill="#54414b" stroke="#c1a076" stroke-width=".4"/>';

  const hairStyle = normalizeAvatarHair(avatar.hair);
  const organicHair = hairStyle === 1 || hairStyle === 2 || hairStyle === 4;
  const faceAndHair = '<g class="rpg-head">' +
    facet('M21.5 13.69Q23.26 14.32 25.39 14.78Q24.77 16.02 25.56 16.9Q23.33 17.68 20.86 16.7Q21.7 15.58 21.5 13.69Z', mixHex(skin, '#735551', .2)) +
    facet('M20.86 10.09Q22.14 8.84 24.53 9.02Q26.23 9.1 26.92 10.36Q27.39 11.26 27.34 12.46L27.52 13.02Q27.61 13.31 27.29 13.44Q27.17 14.67 26.49 15.58Q25.88 16.24 24.87 16.16Q23.34 16.08 22.44 15.16Q21.65 14.43 21.44 13.62Q20.72 13.83 20.32 13.26Q19.87 12.63 20.23 12.14Q20.49 11.86 20.94 12.1Z', skin) +
    `<path d="M20.54 12.49Q20.95 12.31 21.17 12.87" fill="none" stroke="${mixHex(skin, '#73514a', .32)}" stroke-linecap="round" stroke-width=".13"/>` +
    `<g data-avatar-eye="near" transform="translate(22.34 11.92) scale(1.46 1.18)">${eye}</g><g data-avatar-eye="far" transform="translate(25.62 11.91) scale(1.21 1.12)">${eye}</g>` +
    facet('M25.11 12.24Q25.26 12.78 25.71 13.25Q25.86 13.47 25.54 13.62Q25.18 13.74 24.89 13.59Q25.27 13.5 25.27 13.36Z', mixHex(skin, '#73514a', .38)) +
    (speaking && !opts.eyesClosed ? facet('M24.46 14.72Q25.11 14.43 25.94 14.58Q25.57 15.03 24.99 15.02Z', '#66474b') :
      `<path d="M24.37 14.67Q24.74 14.7 25.13 14.56Q25.34 14.51 25.56 14.55L26.05 14.47" fill="none" stroke="${mixHex(skin, '#59434a', .54)}" stroke-width=".14" stroke-linecap="round"/>`) +
    (hood || !cut.edge ? '' : '<g class="rpg-hair">' +
      (organicHair ?
        facet(hairStyle === 4 ?
          'M20.9 13.39Q19.21 13.1 19.03 11.85Q18.3 11.93 18.37 11.12Q17.97 10.43 18.78 9.92Q18.79 8.83 19.98 8.51Q20.49 7.59 21.9 7.77Q22.79 7.19 24.02 7.55Q25.16 7.3 26.12 8.09Q27.22 8.25 27.29 9.17Q27.99 9.75 27.42 10.46Q27.41 10.99 26.76 11.34Q26.69 10.48 25.95 10.08Q24.87 10.72 23.96 10.27Q23.32 11.3 22.15 11.42L21.77 12.56Q21.12 12.15 20.9 13.39Z' :
          'M21 13.48Q19.24 13.33 19.48 12.25Q18.74 12.49 18.3 11.95Q18.78 11.89 18.82 11.54Q18.24 11.66 17.89 11.12Q18.74 11.18 19.05 10.29Q19.49 8.8 21.14 8.45Q22.14 7.51 23.71 7.76Q25.61 8.29 26.73 7.68Q26.91 8.19 26.45 8.58Q27.35 8.89 27.52 9.65Q27.71 10.63 26.97 11.32Q27.18 10.51 26.63 10.13Q26.18 9.92 25.9 9.61Q25.25 10.59 23.91 10.35Q23.5 11.35 22.19 11.56L21.93 12.66Q21.39 12.24 21 13.48Z', hair) +
        facet('M19.04 10.94Q19.76 9.3 21.6 8.66Q22.95 8.02 24.57 8.53Q23.25 8.57 22.38 9.28Q21.19 10.37 19.04 10.94Z', mixHex(hair, '#a08b82', .2)) +
        facet('M20.03 11.91Q21.4 11.53 22.47 10.32Q23.93 8.97 25.57 9.13Q24.45 9.32 23.75 10.05Q22.75 11.5 20.03 11.91ZM26.04 8.98Q27.02 9.19 27.01 10.27Q26.77 9.62 26.04 8.98Z', mixHex(hair, '#ae9387', .13)) +
        facet(hairStyle === 2 ? 'M18.81 10.81Q18.85 9.85 19.94 9.39Q19.19 10.17 19.21 10.93Z' : '', hair) :
        `<g transform="matrix(.43 -.015 .08 .416 11.49 3.07)">${facet(cut.edge, hair)}${cut.fold ? facet(cut.fold, mixHex(hair, '#a08b82', .2)) : ''}</g>`) + '</g>') +
    (merlin ? facet('M21.55 13.43Q22.73 14.72 24.03 14.21Q25.08 13.92 25.92 14.37L27 14.25Q26.68 15.46 26.7 16.18Q26.25 18.91 24.06 19.32Q24.23 18.52 23.27 17.91Q21.72 16.48 21.55 13.43Z', '#d2c1b6') +
      facet('M22.6 14.89Q23.65 15.65 24.52 14.95L24.17 18.34Q23.01 17.26 22.6 14.89Z', '#e9dbcc') :
      avatar.beard === 1 ?
        `<path data-avatar-stubble="" d="${stubble}" fill="none" stroke="${mixHex(skin, hair, .36)}" stroke-width=".095" stroke-linecap="round"/>` :
        beardEdges[avatar.beard] ? facet(beardEdges[avatar.beard], hair) : '') +
    (eyewear || avatar.glasses ? `<g transform="matrix(.183 0 .068 .186 19.94 9.31)">${eyewear ? paintGear(eyewear) : paintAppearanceEyewear(avatar.glasses)}</g>` : '') +
    (head && !(head === 'halo' && opts.hideHalo) ? `<g transform="matrix(.47 -.033 .083 .47 11.39 2.67)">${paintWornHead(head)}</g>` : '') +
    '</g>';

  const branchHead =
    facet('M34.53 19.31Q34.74 17.28 33.65 16.35L32.16 14.56 31.52 12.36 32.11 10.1 33.02 9.16 32.8 11.6 33.53 13.72 35.17 15.26Q36.51 14.38 37.29 12.99L37.02 10.11 37.24 8.82 37.86 10.93 38.67 13.05Q38.06 14.93 36.32 16.35L35.71 17.68 35.53 19.63Z', '#483831') +
    facet('M35.51 17.62Q36.03 16.18 37.48 15.99L39.04 15.24 39.59 13.92Q39.9 15.46 39.04 16.35L37.43 16.65Z', '#594039') +
    facet('M32.48 12.9 33.38 14.38 35.68 16.08 34.87 16.42 33.34 15.35ZM36.45 15.82Q37.62 14.96 38.15 13.38L38.32 13.88Q37.88 15.2 36.45 15.82Z', '#846455') +
    facet('M35.3 9.25 36.71 12.56 35.38 14.75 33.84 12.66Z', weapon === 'staff' ? '#a695c4' : '#bf9cda') +
    facet('M35.3 9.25 35.09 12.74 33.84 12.66Z', '#e3cae8') +
    facet('M35.09 12.74 36.71 12.56 35.38 14.75Z', '#836b9c');
  const staffArt = staff && weapon ?
    facet(short ? 'M32.1 39.3 34.35 18.65 35.52 18.7 33.06 39.45Z' :
      'M30.92 60.08Q32.06 46.04 33.18 35.8L34.6 18.56 35.7 18.6Q34.74 28.78 34.05 36.2Q32.84 48.43 31.69 60.14Z', '#493832') +
    facet(short ? 'M32.43 38.68 34.74 18.75 34.97 18.8 32.71 38.75Z' :
      'M31.21 59.7Q32.65 42.29 33.79 32.99L35 18.94 35.27 19Q34.71 29.15 34.03 33.29Q32.87 44.2 31.49 59.75Z', '#956f57') +
    (weapon === 'wand' || weapon === 'staff' ? branchHead :
      `<g transform="translate(28.14 ${short ? 8.93 : 8.43}) scale(.42)">${staffHead(weapon)}</g>`) +
    facet('M34.46 21.01 35.53 21.15 35.41 22.1 34.35 22.02Z', '#a17c5e')
    : weapon ? gear(weapon,
      (gearFamilies.bow as readonly string[]).includes(weapon) || (gearFamilies.crossbow as readonly string[]).includes(weapon)
        ? 'translate(21.4 12.5) scale(.63)' : 'translate(30.42 11.6) scale(.54)') : '';

  const loweredArm = opts.seated ?
    facet('M27.17 22.4Q30.39 22.35 30.41 26.27L29.75 29.98Q28.46 32.39 26.38 33.55L25.21 32.82 26.86 28.72Z', coatShade) +
    facet('M26.09 32.54Q26.82 31.85 27.87 32.17L28.15 33Q26.77 34.04 25.27 34.05L24.72 33.29Z', skin) :
    facet('M27.17 22.4Q30.39 22.35 30.89 26.8L30.61 32.39 28.49 33 27.68 28.5Z', coatShade) +
    facet('M28.52 31.85 30.59 31.31 30.1 35.41 30.51 37.08Q29.95 37.94 28.81 37.43L28.31 36.12Z', skinShade);

  const armAndStaff = !holdsWeapon ? loweredArm : '<g class="rpg-grip"' + (staff ? ' data-avatar-grip=""' : '') + '>' +
    '<g data-grip-part="palm">' +
    facet('M27.15 21.83Q28.83 20.04 30.48 22.62L31 26.46 33.61 25.05 34.38 27.62Q31.71 30.79 30.03 30.13Q28.02 29.5 27.18 27.35Z', coatShade) +
    facet('M31.2 26.35 33.61 25.05 34.38 27.62Q33.37 28.91 31.88 29.57L32.24 27.79Z', coatLight) +
    (holdsWeapon ? facet('M33.06 25.29Q33.27 24.46 34.05 24.43L35.35 24.61 35.66 26.43Q34.86 27.58 33.64 27.51Z', skinShade) : '') +
    '</g><g data-grip-part="shaft">' +
    (staff ? `<g class="rpg-staff">${staffArt}</g>` : staffArt) + '</g><g data-grip-part="fingers">' +
    (holdsWeapon ? facet('M33.5 25.61Q33.73 24.57 34.53 24.27L35.42 24.38Q36.17 24.49 36.19 24.96L35.96 25.35Q36.16 25.62 35.89 25.93L35.67 26.21Q35.75 26.58 35.25 26.84L34.36 27.14Q33.49 26.93 33.5 25.61Z', skin) +
      facet('M33.48 25.65Q33.23 24.97 33.76 24.25Q34.33 23.74 34.57 24.05Q34.64 24.24 34.38 24.65L34.43 25.11Z', skinLight) +
      `<path d="M35.96 25.35q-.68-.04-1.11.27m.82.59q-.54-.04-1.04.28" fill="none" stroke="${skinShade}" stroke-width=".14" stroke-linecap="round"/>` :
      facet('M33.06 25.29Q34.04 24.42 35.08 24.75L35.82 25.93Q35.89 26.36 35.29 26.75L34.1 27.43 33.64 27.51Z', skin)) +
    '</g></g>';

  const nearArm = opts.seated && opts.resting ?
    facet('M15.05 24.05 18.23 25.4 17.4 29.4Q18 31.46 20.76 32.12L22.31 32.17 22.84 33.11Q22.46 34.16 20.25 34.02Q16.57 33.41 14.89 31.3Q14.04 28.69 15.05 24.05Z', skin) : opts.seated ?
    facet('M15.01 24.2 18.12 25.43 17.77 29.38Q18.43 31.55 20.66 33.31L22.13 33.87 21.7 35.45Q19.97 36.06 18.86 34.98L14.98 31.5Q13.92 30.09 14.7 27.94Z', skin) :
    facet('M15.63 24.14 18.23 25.4Q17.5 27.78 16.59 29.22L15.2 33.78 15.68 35.75Q16.05 36.48 15.51 36.8L14.78 36.11 14.5 37.55Q13.86 38.2 13.32 37.41L12.88 36.58Q12.5 35.84 12.87 34.78L13.93 31.95Q14.15 27.46 15.63 24.14Z', skin) +
    facet('M15.58 27.91 17.24 28.13 16.59 29.22 15.2 33.78 13.47 33.85Q14.54 31.29 14.5 30.2Z', skinShade) +
    facet('M13.52 32.87 15.53 33.31 15.17 34.6 13.08 34.3Z', '#614a40');

  const bag = facet('M16.05 34.67Q18.54 33.34 21.08 34.08L21.67 36.38 20.95 39.87Q18.42 41.38 15.28 40.08L14.87 37.84Z', '#745442') +
    facet('M16.05 34.67Q18.54 33.34 21.08 34.08L21.67 36.38 20.22 37.65Q18.03 37.04 15.01 37.57Z', '#98745b') +
    facet('M18.24 35.01Q17.84 35.92 18.45 36.39Q18.98 36.8 19.64 36.22Q19.32 37.18 18.36 37Q17.4 36.8 17.5 35.82Q17.58 35.19 18.24 35.01Z', '#ccab72');

  return '<g data-rpg-character="" shape-rendering="geometricPrecision">' +
    `<g transform="translate(0 ${opts.seated ? 9 : 0})"><g class="rpg-breath">${cloakLayers}</g></g>` +
    '<g data-rpg-grounded="">' + legs + '</g>' +
    `<g transform="translate(0 ${opts.seated ? 9 : 0})"><g class="rpg-breath">` +
    (back ? gear(back, 'translate(7.7 15.1) scale(.64)') : '') +
    torso + tailoring +
    (opts.outfit?.apron ? facet('M19.86 24.7 24.57 24.46 26.1 39.96Q21.87 41.4 17.66 39.73Z', '#745343') +
      facet('M19.89 25.82 21.02 25.91 19.72 39.25 18.42 39.15Z', '#97715a') : '') +
    facet('M27.2 21.72 28.35 22.19Q24.6 28.49 19.77 35.68L18.18 35.47Q23.62 27.23 27.2 21.72Z', '#805f4d') +
    '<path d="M24.08 26.74l1.18.6-.81 1.32-1.16-.58Z" fill="none" stroke="#b99068" stroke-width=".24"/>' +
    ((opts.className === 'Mage' && opts.showClassPreview && !accessory && !avatar.accessory) || avatar.accessory === 5 ? bag : '') +
    ([2, 3, 4, 6, 7, 8].includes(avatar.accessory) ? gear(avatar.accessory === 6 ? 'halo' : avatar.accessory === 7 ? 'clover' : 'gem', 'translate(19.2 21) scale(.17)') : '') +
    (accessory ? gear(accessory, 'translate(22.7 30) scale(.23)') : '') +
    nearArm + (offhand ? gear(offhand, 'translate(5.2 29) scale(.52)') : '') +
    armAndStaff + faceAndHair + mantle +
    '</g></g></g>';
}

export function paintMerlin(seated: boolean, sleeping = false, speaking = false) {
  return `<g data-merlin-painted="">${paintHero({
    avatar: { skin: 1, hairColor: 3, top: 3, pants: 5 },
    className: 'Mage', seated, eyesClosed: sleeping, hideWeapon: seated,
  }, true, speaking)}</g>`;
}

export function paintLandscape(backdrop = 0) {
  if (backdrop !== 0) return paintRegionalBackdrop(backdrop);
  const sky = '#a6a4bf';
  return facet('M0 0H48V64H0Z', sky) +
    facet('M0 0H48V15L33 10 18 12 0 20Z', '#9395b3') +
    facet('M0 23Q12 17 23 22Q35 19 48 16V35H0Z', '#b7aec0') +
    facet('M23 12Q26 10 29 10Q31 7.6 36 7.2L43 7 37 9.5Q31 11.6 23 12ZM30 19Q35 16 39 15.7L48 13V16Q40 18 30 19Z M5 30Q11 27.1 15 28Q19 27.1 22 30Z', '#c7bac0') +
    facet('M0 24.7Q5.4 22.4 9.7 23.5Q13.4 24.4 17.4 24.2L14 25.2 0 26.1ZM34 27.4Q37 25.8 41.15 26.1Q44.4 24.6 48 24.3V25.3Z', '#d2bdc2') +
    facet('M9 34.1 18 31.7 25.6 33.25 31.1 30.7 33.3 31.05 28.3 34.4 21.6 35.8 14.4 35.05Z', '#9c96a6') +
    facet('M0 35 8 31 15 35 23 30 29 34 40 26 48 29V64H0Z', '#81889b') +
    facet('M0 37 6 33 12 35 17 31 25 36 31 30 37 33 48 27V49H0Z', '#898a9a') +
    facet('M38 31 40 28 41 17 42 15 43 28 46 30 47 34Z', '#70758e') +
    '<g fill="none" stroke="#dac6c5" stroke-width=".21"><circle cx="42" cy="18" r="4.3"/><circle cx="42" cy="18" r="3.15" opacity=".8"/><path d="M37 18H47M42 13V23"/></g><circle cx="42" cy="18" r=".41" fill="#e2c6ad"/>' +
    facet('M39 21 42 16 42 30 39 31Z', '#85889e') +
    facet('M32 36 32 33 33 32 37 31 40 31 42 34 40 33 39 32 38 34 37 33 36 34 35 33 34 35Z', '#a8a398') +
    facet('M0 37 12 36 19 39 30 34 48 31V64H0Z', '#919377') +
    facet('M0 48 12 42 29 41 39 37 48 36V64H0Z', '#9c9b6b') +
    facet('M0 47.15Q7 42.8 13.75 42.05L9.3 44.95 4 46.32 0 48.55ZM28 41.1Q37.6 39.05 41.55 36.72L48 35.65V37.05Q41.4 38.3 35.9 41.4Z', '#a8a778') +
    facet('M0 39.9 3.4 38.25 5.4 38.8 7.3 38.35 10.1 39.8 8.7 40.55 6.4 40.22 3.7 41.5 0 41.36ZM41 41.55 44.15 39.45 45.85 39.62 48 38.9V41.15L44.1 42.05Z', '#787e60') +
    facet('M47 36 38 39 30 40 38 43 43 45 36 47 16 52 15 54 10 54 10 58 24 56 33 51 48 47 48 44 35 40 44 38Z', '#c3a590') +
    facet('M27 37 29 34.8 41.5 34.4 44 37.8H42.4Q42.1 35.55 40.85 36.05Q40.15 36.35 40.05 38.2H38.25Q38.05 35.75 36.8 36.15Q36 36.35 35.9 38.5H34.07Q33.8 35.95 32.62 36.35Q31.8 36.55 31.7 38.8H29.95Q29.65 36.75 28.65 37.25L28.05 39.05Z', '#777987') +
    facet('M0 49 9 44 16 45 12 46.6 6 47.4 4 50ZM32 40.45 38 39.5 44 37.5 47.4 38.5 43.05 39.7 35.8 41.25ZM3 53 11.6 49.55 17.1 50.2 14.4 51.15 8.4 52.25Z', '#84885e') +
    facet('M4 35 4 22 8 21 8 24 10 24 12 25 14 29 14 36 11 36 11 29 9 27 7 27 7 35Z', '#aa9386') +
    facet('M7 25 10 24 12 25 14 29 14 36 12 35 12 29 10 27Z', '#827e7c') +
    facet('M4 22 8 21 10 22 10 24 8 25 4 24ZM4 29 7 28 7 35 4 35Z', '#c1ab96') +
    facet('M4 25.4 8.15 25.05 8.15 25.65 4 26.05ZM4 29.15 7.25 28.8 7.1 29.4 4 29.8ZM4 32.6 7.1 32.55V33.15L4 33.35ZM11.1 29.15 13.55 28.47 13.8 28.95 11.35 29.8ZM11.3 33.2 13.95 32.7V33.2L11.3 33.8Z', '#75695f') +
    facet('M4 24.05 5.6 23.9 6.15 24.85 7.8 24.15 8.6 25.2 7.9 26.45 6.65 26 6.35 28.45 5.84 26.35 4 27.2Z M11.4 27.4 12.85 27.1 13.4 28 12.7 29.2 12.4 28.45 11.55 29.5Z', '#848663') +
    facet('M0 36.6 3.25 34.8 7.55 35.05 9.45 36.05 13.95 35.8 16.8 37.6 13.8 38.35 8.95 37.95 4.65 38.65 0 38.1Z', '#696f59') +
    facet('M1.3 35.6 3.7 33.9 6.75 34.2 5.8 35.55 3.35 36.35ZM11.9 36.9 13.8 35.1 16.05 35.8 17.55 37.3 15.8 37.65Z', '#92877b') +
    facet('M0 0H31L29 3 26 3 24 6 20 6 18 10 15 10 12 14 8 13 6 18 1 17 0 20Z', '#45483b') +
    facet('M2 5 10 1 17 1 13 5 9 6 6 11 2 10Z M19 0H29L25 3 21 3 20 5 16 5Z', '#545640') +
    facet('M0 5 7 3 16 2 17 4 8 9 0 23Z', '#4b4039') +
    facet('M0 2 6 1 11 2.4 14 2 17 3.25 16.7 5.1 12 5.8 11 7.8 8 7.1 5 9 2 7.8 0 8.6Z M12 8.1 15.2 6.35 18 6.8 20 4.7 23 5.75 23.45 7 19 8.85 18.2 10.2 15.25 10.5Z M20.5 1 25 0 29.2 1.25 27.5 2.9 23.6 3.55 21.5 2.75Z', '#626149') +
    facet('M0 18.65 5.3 11 10.7 7.1 16.9 4.4 14.4 6.2 10.3 9.1 6.8 13.1 3.1 21.8 0 25.5Z', '#665249') +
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
