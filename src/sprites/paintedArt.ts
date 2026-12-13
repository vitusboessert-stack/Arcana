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
const beardEdges = ['', 'M18.5 25 21 27 24 28 27 27 29.5 25 28.5 28 24 30 19.5 28Z',
  'M18 24.7 21 27 24 26.4 27 27 30 24.7 29 28.6 26.25 31 21.75 31 19 28.6Z',
  'M21 27.1 24 26.39 27 27.1 26.4 30.3 24 32 21.6 30.3Z',
  'M17.9 24.3 21 26.4 24 25.8 27 26.4 30.1 24.3 29.5 30 27 33 24 35 21 33 18.5 30Z'];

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

export function paintHero(opts: HeroRenderOptions, merlin = false) {
  const portraitStance = (opts.showClassPreview || opts.portraitPose) && !opts.seated;
  const avatar = { ...AVATAR_DEFAULT, ...opts.avatar };
  const selected = opts.costumeMode ? opts.costume : opts.equipped;
  const item = (slot: keyof NonNullable<typeof selected>) =>
    opts.showGear === false ? undefined : ITEMS.find(i => i.id === selected?.[slot])?.sprite;
  const skin = PALETTES.skin[avatar.skin] ?? PALETTES.skin[0];
  const hair = PALETTES.hair[avatar.hairColor] ?? PALETTES.hair[0];
  const hairCut = hairCuts[normalizeAvatarHair(avatar.hair)] ?? hairCuts[0];
  const iris = PALETTES.eye[avatar.eyeColor] ?? PALETTES.eye[0];
  const eyeStyle = opts.eyesClosed ? 5 : avatar.eyes;
  const shapes = [
    { lid: 'M1.5 22Q2.7 20.36 4.1 20.53Q5.4 20.57 6.05 21.55Q4.6 23.35 2.45 22.75Z', brow: 'M1.65 20.22 2.45 19.3 4.6 18.92 6.2 19.25 6.1 19.8 4.35 19.63 2.08 20.65Z', irisY: 21.58, radius: .79 },
    { lid: 'M1.55 21.8 6.02 20.8Q5.2 22.85 3.13 22.68Z', brow: 'M1.5 20.95 2.13 20.01 5.85 18.98 6.1 19.5 2.02 21.14Z', irisY: 21.77, radius: .68 },
    { lid: 'M1.66 22Q2.3 19.92 3.97 20.02Q5.8 20.12 5.94 21.95Q5.15 23.42 3.75 23.35Q2.3 23.4 1.66 22Z', brow: 'M1.8 19.6Q3.65 17.67 6.03 19.35L5.78 19.86Q3.72 18.71 2.05 20.03Z', irisY: 21.82, radius: .94 },
    { lid: 'M1.65 22.06Q3.65 21.04 5.9 21.86Q4.05 23 2.71 22.69Z', brow: 'M1.65 20.1Q3.72 19.45 5.98 20L5.9 20.43Q3.57 19.98 1.75 20.55Z', irisY: 22.03, radius: .56 },
    { lid: 'M1.6 22.25Q3.7 22.69 5.95 21.65Q5.13 23.1 3.6 23.25Q2.45 23.23 1.6 22.25Z', brow: 'M1.65 20.45Q3.85 19.75 5.94 20.63L5.79 21.12Q3.72 20.42 1.74 20.9Z', irisY: 22.55, radius: .54 },
    { lid: 'M1.55 21.8Q3.72 23.56 6.05 21.82L5.8 22.56Q3.7 24.08 1.65 22.49Z', brow: 'M1.7 20.13Q3.85 19.24 5.94 20.16L5.81 20.6Q3.65 19.88 1.84 20.6Z', irisY: 0, radius: 0 },
    { lid: 'M1.72 21.72Q3.48 20.24 5.95 22.05Q5.25 23.09 3.71 23.02Q2.06 22.95 1.72 21.72Z', brow: 'M1.67 19.85Q3.67 18.82 5.97 20.03L5.78 20.4Q3.62 19.57 1.84 20.46Z', irisY: 21.94, radius: .77 },
  ];
  const eye = shapes[eyeStyle] ?? shapes[0];
  const lidLine = eye.lid.split(/Q|Z/).slice(0, eyeStyle === 1 ? 1 : 2).join('Q');
  const eyeArt = facet(eye.brow, mixHex(hair, skin, .19)) +
    facet(eye.lid, eye.radius ? mixHex(skin, '#f4e3d3', .63) : shadeHex(hair, .85)) +
    (eye.radius ? `<circle cx="3.85" cy="${eye.irisY}" r="${eye.radius * .92}" fill="${iris}"/>` +
      (portraitStance ? `<circle cx="4.04" cy="${eye.irisY - .22}" r=".21" fill="#f3dcce" opacity=".8"/>` : '') +
      `<path d="${lidLine}" fill="none" stroke="${shadeHex(hair, .85)}" stroke-width=".26" stroke-linecap="round"/>` : '');
  const eyes = `<g data-avatar-eye="left" transform="translate(24 7.56) scale(-.84 .65)">${eyeArt}</g>` +
    `<g data-avatar-eye="right" transform="translate(24 7.56) scale(.84 .65)">${eyeArt}</g>`;

  const pants = mixHex(PALETTES.pants[avatar.pants] ?? PALETTES.pants[0], dark, .4);
  const tunic = avatar.top === 0 && opts.className === 'Mage' && opts.showClassPreview ? '#3e363d' :
    mixHex(PALETTES.top[avatar.top] ?? PALETTES.top[0], dark, .48);
  const garmentCut = avatar.top === 2 ? 'M17 33 23 30 29 32 31 39 28 42 20 42 16 39Z' :
    [3, 5, 7, 11].includes(avatar.top) ? 'M18 29 24 33 29 29 30 35 27 38 25 46 20 46 21 38Z' :
    [6, 8, 9, 10].includes(avatar.top) ? 'M18 30 24 34 29 30 28 36 25 39 24 46 20 46 21 38Z' :
    'M18 29 24 33 22.8 37.9 20.2 39 20.8 35.6Z';
  const mantle = classCloth[opts.className];
  const head = item('Head');
  const coversCrown = head && head !== 'halo' && head !== 'crown' && head !== 'helm';
  const visibleHair = !merlin && hairCut.edge ? coversCrown
    ? facet('M16.9 17.55 18.4 17.45 18.3 19.1 17.62 20.45 16.9 19.65ZM29.6 17.45 31.1 17.55 31.1 19.65 30.38 20.45 29.7 19.1Z', hair)
    : facet(hairCut.edge, hair) + (hairCut.fold ? facet(hairCut.fold, mixHex(hair, '#ad8e80', portraitStance ? .15 : .23)) : '') +
      (opts.showClassPreview && !portraitStance && [2, 4, 12].includes(avatar.hair) ? facet('M17.3 15.7Q19.2 13.5 22.25 13.7Q21.05 14.15 19.8 15.25ZM22.45 15.9Q25.15 13.35 27.3 13.73Q25.9 14.5 24.9 15.75ZM28.3 15.5Q29.85 14.9 31.25 16L30.1 16.9Z', mixHex(hair, '#9d8286', .18)) : '') : '';
  const armor = item('Armor');
  const weapon = opts.hideWeapon ? undefined : item('Weapon') ?? (opts.showClassPreview ? classWeapon[opts.className] : undefined);
  const offhand = opts.hideOffhand ? undefined : item('Off-hand');
  const wearable = (slot: keyof NonNullable<typeof selected>, transform: string) => {
    const sprite = item(slot);
    return sprite ? `<g transform="${transform}">${paintGear(sprite)}</g>` : '';
  };
  const relaxed = opts.seated && opts.resting;
  const leg = relaxed ? 'M15 42Q22 40 31 43L34.6 46.5 31.7 56H27.2L27.9 48.9 24.7 48.4 21.3 49.5 18.8 56.9 14.1 56.7 15.1 49 12.9 46.75Z' : opts.seated ? 'M15 43 26 43 32 46 32 54 28 58 26 56 26 51 20 49 18 54 15 58 11 56 14 51Z' :
    'M15 42H33L32 51 30 57 25.5 57 24 48.5 22.5 57H18L16 51Z';
  const bigStaff = weapon && (gearFamilies.staff as readonly string[]).includes(weapon);
  const shortStaff = weapon === 'wand' || weapon === 'oakwand' || weapon === 'mace';
  const celestialStaff = weapon === 'wand';
  const celestialHead = facet('M37.68 24.3Q37.6 22.55 36.1 21.22L35.35 19.5 35.8 16.65 36.7 18.5 36.5 19.55 38 21.45Q40.25 20.25 40.55 18.88L40.4 15.55 41.53 18.2 41.58 20.01Q40.92 21.65 39.05 22.67L38.87 24.55Z', wood) +
    facet('M38.82 21.73Q40.48 21 41.6 20.35L42.18 19.45 42 21.28 40.15 22.4 38.85 22.65Z', '#80614d') +
    facet('M38.69 16.03 40.35 18.72 38.74 21.02 37 18.92Z', '#bc9bd5') +
    facet('M38.69 16.03 38.61 18.95 37 18.92Z', '#edcfec') +
    facet('M38.61 18.95 40.35 18.72 38.74 21.02Z', '#856ca1');
  const heldStaff = weapon && bigStaff ?
    facet(shortStaff ? 'M31 43 33 44 38.4 23 36.8 22.5Z' : 'M31 60 32.7 60 38.2 23 36.6 22.8Z', wood) +
    facet(shortStaff ? 'M32 43 32.5 43.1 37.6 24 37.1 23.8Z' : 'M31.8 59 32.5 59 37.6 24 37.1 23.8Z', '#9d795e') +
    `<g transform="translate(29.5 ${shortStaff ? 12 : 9}) scale(.48)">${staffHead(weapon)}</g>` : '';
  const portraitGrip = portraitStance && weapon && bigStaff ?
    '<g class="character-idle-arm" data-avatar-grip="">' +
    '<g data-grip-part="palm">' +
    facet('M31.8 36.3Q33.5 36.45 35 35.4Q35.7 34.8 36.8 35.5L37.5 36.05 36.9 38.9Q35.9 40 34.2 39.5L32.55 40.1Z', shadeHex(skin, .82)) +
    '</g><g data-grip-part="shaft">' +
    facet(celestialStaff ? 'M33.15 62.55Q33.2 53.15 33.65 43.45L35.38 34.92Q36.65 29.46 37.76 23.62L39.13 23.84Q37.6 30.5 36.49 35.22L34.57 44.07Q34.02 53.46 34.07 62.57Z' :
      shortStaff ? 'M33.23 45.1Q34.32 39.9 35.33 35L37.8 23.35 39.11 23.7 36.63 35.22Q35.65 40.4 34.52 45.22Z' :
      'M30.85 61.85 32.25 61.95 39.05 23 37.7 22.75Z', wood) +
    facet(celestialStaff ? 'M33.38 62.4Q33.4 53.25 33.9 43.48L35.61 34.97Q37 28.63 38.13 23.98L38.49 24.04Q37.28 29.3 36.04 35.03L34.3 43.77Q33.74 53.81 33.73 62.4Z' :
      shortStaff ? 'M33.65 44.8Q34.53 40.8 35.65 35L38.12 23.94 38.49 24.03 36.03 35.13Q34.91 40.72 34.02 44.85Z' :
      'M31.2 61.6 31.6 61.65 38.48 23 38.08 22.94Z', '#9d795e') +
    (celestialStaff ? celestialHead +
      facet('M37.7 24.29 38.88 24.57 38.57 25.72 37.5 25.48Z', '#997857') +
      facet('M37.57 25.14 38.66 25.37 38.56 25.66 37.48 25.43ZM33.18 61.27 34.1 61.34 34.07 62.44 33.15 62.39Z', '#51413d') +
      facet('M34.12 45.01 33.72 50.07 33.88 47.15ZM36.48 29.95 36 32.84 36.51 31.06Z', '#49372f') : `<g transform="translate(30.65 ${shortStaff ? 12.35 : 10.95}) scale(.48)">${staffHead(weapon)}</g>`) +
    '</g><g data-grip-part="fingers">' +
    facet('M34.35 36.7Q35.05 35.55 36.37 35.24L37.48 35.5Q38.05 35.7 37.85 36.32L37.55 36.62Q38.04 36.85 37.73 37.48L37.35 37.78Q37.57 38.19 37.04 38.65L36.55 38.95Q36.32 39.43 35.55 39.45L34.25 39.15Q33.47 38.45 34.35 36.7Z', skin) +
    `<path d="M37.55 36.62Q36.68 36.38 35.83 36.94M37.35 37.78Q36.62 37.4 35.82 37.86M36.55 38.95Q36.05 38.62 35.52 38.85" fill="none" stroke="${shadeHex(skin, .77)}" stroke-width=".23" stroke-linecap="round"/>` +
    facet('M33.85 37.66Q33.9 36.2 34.95 35.35L35.8 34.98Q36.45 35.2 36.17 35.85L35.38 36.47Q35.44 37.25 34.72 37.84Z', mixHex(skin, '#ffe4ba', .18)) +
    '</g></g>' : '';
  const torsoColor = armor ? gearColors[armor] ?? tunic : tunic;
  const arm = facet('M14.4 34.4Q16.2 34.4 18 35.4L16.4 39.9Q15.1 41.3 14.9 43.5L15.7 45.4Q16.6 46.7 15.3 47.15L14.1 45.8 14.2 47.65Q13.1 48.4 12.4 46.9L11.4 45.2Q10.9 44.65 11.45 43.3L12.9 39.5Z', skin) +
    facet('M14.3 38.1 16.9 38.8 16.3 40.2Q15.3 41.6 15 43.4L13.5 43.8 12 43.2Z', shadeHex(skin,.82)) +
    facet('M12.1 42.2 15.1 43.1 14.9 44.45 11.6 43.85Z', wood);
  const restingHands = facet('M14.2 34.05Q16.4 33.65 17.45 35.05L16.75 39.05 18.8 42.35 20.25 42.75 21.05 44.25 19.8 45.25 17.55 44.75Q13.25 41.9 13.35 39.55Z', skin) +
    facet('M29.5 34.25Q31.8 33.35 32.65 35.55L34.1 39.95 32.8 43.1 30.1 45.1 28.5 44.35 28.7 43.05 30.6 42.1 31.5 39.85Z', skin) +
    facet('M14.1 38.85 16.8 38.9 17.3 40.2 14.45 40.5ZM31 39.2 33.8 39.15 34.05 40.45 31.35 40.85Z', wood);
  const raisedArm = opts.seated || Boolean(weapon || (opts.hideWeapon && item('Weapon')));
  return (
    '<g shape-rendering="geometricPrecision">' +
    (portraitStance ?
      '<g class="character-idle-cloak">' +
      facet('M19.2 26.4Q25.2 24.1 30.15 28.9Q30.47 40.2 34.6 52.05Q31.9 55.8 27.1 55.4Q21.7 58.55 16 56.95Q15 56.5 14.1 55.52Q9.9 55.5 6.85 52.1Q11.82 44.25 14.5 34.3Z', mantle) +
      facet('M19.25 28.3Q17.45 39.95 12.2 48.88Q10.98 50.82 9.92 51.6Q12.45 53.56 16.23 53.95Q13.25 54.2 14.1 55.52Q9.9 55.5 6.85 52.1Q11.82 44.25 14.5 34.3Z', shadeHex(mantle, .72)) +
      facet('M29.3 32.8Q29.85 43.8 32.6 51.57Q30.6 54.02 28.7 53.6Q30.65 49.44 28.4 39.6Z', mixHex(mantle, '#a28ba6', .18)) +
      facet('M18.5 36.9Q16.94 45.45 13.72 50.76Q15.48 51.7 17.96 51.44Q15.79 54.87 15.95 56.88Q18.3 57.65 20.86 57.04Q19.59 52.26 21.02 48.04Q18.35 49.92 16.53 49.82Q18.13 45.73 18.5 36.9Z', mixHex(mantle, '#a28ba6', .24)) + '</g>' :
      facet('M17 29 27 26 33.5 34Q33 41 36 51L30 55 25 52 19 55 12 56 6 52Q10 47 12 41Z', mantle) +
    facet('M17 29 22 31 18 44 14 53 6 52 12 43Z', shadeHex(mantle, .72)) +
    facet('M24 30 31 33 32 49 29 53 27 47Z', mixHex(mantle, '#bc9cad', .22))) +
    (avatar.accessory === 1 ? facet('M15 29 22 28 26 33 15 53 7 52 12 42Z', '#70586b') : '') +
    wearable('Back', 'translate(3 23) scale(1.13)') +
    (portraitStance ? '<g transform="translate(3.84 -13.42) scale(.84 1.22)">' : '') +
    facet(portraitStance ? 'M15.5 42.3Q24 41.3 32.5 42.4Q32.6 47.55 31.6 51.15Q31.45 54.9 29.5 56.1L26 56.2Q24.85 54.95 24.15 47.08Q23 50.1 22.43 54.95Q21.42 56.65 18.8 56.15Q16.45 55.91 16.6 53.85Q15.33 50.95 15.5 42.3Z' : leg, pants) +
    (relaxed ? facet('M14.9 46.3 21.6 46.7 18.5 53.8 15.15 53.65ZM26 46.7 32.65 45.8 32.2 52.15 28.1 53.25Z', mixHex(pants, '#9b8176', .22)) :
      opts.seated ? facet('M19 44 26 45 30 47 28 49 24 48 19 47Z', mixHex(pants, '#9b8176', .22)) :
      facet(portraitStance ? 'M15.9 44.8 19.5 44.05Q18.55 49.5 20.2 54.45L18.35 55Q16.63 51.4 15.9 44.8ZM28.3 44.6 32 44.25Q31.5 51.45 29.8 54.75L27.4 54.9Q29.25 49.85 28.3 44.6Z' : 'M16 44 21 43 22 48 19 54 17 52ZM27 43 32 44 31 52 29 54 26 48Z', mixHex(pants, '#9b8176', .22))) +
    facet(relaxed ? 'M14.35 54.2 19.3 54.6 18.4 59 16.65 60.2 10.9 59.8 11.6 58.55 13.8 57.65ZM27.6 54.1 32.1 53.9 31.9 58.05 33.5 59.35 34 60.55 27.1 60.7 26.65 59.2Z' :
      opts.seated ? 'M14 51 19 51 17 56 14 59 10 57ZM26 51 32 51 32 55 29 59 26 56Z' :
      portraitStance ? 'M17.38 54.45Q19.75 55.14 22.05 54.42L21.77 58.8Q22.2 59.81 21.45 60.96Q17.42 61.27 14.35 61.02Q13.65 60.55 14.04 59.88L16.75 58.25ZM26.33 54.48Q28.37 55.13 30.6 54.4L31.17 58.25Q33.73 59.24 34.2 59.99Q34.55 60.87 33.77 61.05Q30.72 61.26 26.5 60.94Q25.77 60.04 26.22 58.5Z' :
      'M17 54.5 22 54 22.4 59 21.8 61H13.4L13.7 59 16.8 57ZM31 54.5 26 54 25.6 59 26.2 61H34.6L34.3 59 31.2 57Z', '#3e332f') +
    (portraitStance ? facet('M17.38 55.8 20.25 55.2 21.72 55.95 20.9 57.1 17.1 57.35ZM27.3 55.75 29.97 55.2 31.3 56.15 31.1 57.25 27.1 56.98Z', '#655047') +
      facet('M14.1 59.4 17.5 58.55 20 59.25 18.95 60.17 14.12 60.3ZM28.6 59.5 30.95 58.85 33.73 59.65 33.78 60.32 29.25 60.12Z', '#524244') +
      facet('M19.2 53.6Q20.75 54.35 22.95 53.45L22.5 55.5Q20.1 56.2 18.55 55.15ZM25 53.4Q27.35 54.35 29.9 53.65L29.5 55.35Q27.5 56.2 25.45 55.2Z', shadeHex(pants, .8)) : '') +
    (portraitStance ? '</g><g transform="translate(2.4 -3.4) scale(.9 1.01)">' : '') +
    facet(portraitStance ? 'M20.35 25.9Q24.03 25.06 27.75 25.9Q32.3 27.85 34.8 33.18Q33.27 35.77 30.62 35.77Q29 39.22 30.8 42.55L29.05 45.33Q26.2 46.48 24.13 45.05Q21.83 46.42 18.95 45.44L17 42.46Q18.6 39.24 17.24 35.85Q14.31 35.83 13.42 33.5Q15.38 28.28 20.35 25.9Z' : 'M20 26.5H28L30.7 28.6 33 30.4 35 34 31 36.2 31.6 42.8 28.8 47H19.2L16.4 42.8 17 36.2 13 34 15 30.4 17.3 28.6Z', torsoColor) +
    (portraitStance ?
      facet('M16.9 30.2 20.25 28.5Q19 35.4 19 39Q19.1 43.85 21.3 45.5L19 45.45 17 42.46Q18.6 39.24 17.24 35.85Q14.31 35.83 13.42 33.5Z', shadeHex(torsoColor, .73)) +
      facet(armor ? 'M21 33.65 24.1 35.65 28.3 32.7 29.45 33.55 24.8 37.2 21.7 39.15 22.65 36.55Z' : garmentCut, mixHex(torsoColor, '#ac9291', .17)) +
      facet('M27.3 37.2 29.9 35.75Q29.75 40.65 28.25 43.75Q27.35 44.8 26 45.07Q27 42.48 27.3 37.2Z', shadeHex(torsoColor, .82)) :
      facet('M20 27 21.5 35 19.3 43.5 16.6 42 17 36.2 13 34 15 30.4Z', shadeHex(tunic, .7)) +
      (armor ? `<g transform="translate(11 27) scale(.73 .7)">${paintGear(armor)}</g>` : '') +
      facet(garmentCut, mixHex(tunic, '#9d8286', .23)) +
      facet('M28.4 34 30.1 35.1 28.3 39.3 27.4 43.1 25.75 44.7 26.85 40Z', shadeHex(tunic,.81))) +
    facet('M26 32 28 31 29.5 32.6 22 42 20.8 40.2Z', '#70574c') +
    facet('M25.45 34.15 26.75 32.85 28.35 33.75 27.1 35.2ZM25.95 34.12 26.8 34.64 27.65 33.8 26.75 33.37Z', brass) +
    (portraitStance ?
      facet('M15.9 40.1Q23.8 40.4 30.78 39.35L31.15 41.62Q24.3 42.55 15.4 42.3Z', wood) +
      '<rect x="22.2" y="39.55" width="4.25" height="3" rx=".45" fill="#362c32" stroke="#b48b5f" stroke-width=".58"/>' :
      facet('M15 40 30 39 31 42 15 43Z', wood) + facet('M23 39 27 39 27 43 22 43Z', brass) +
      facet('M23 40 26 40 26 42 23 42Z', dark)) +
    (relaxed ? restingHands : arm + (raisedArm ?
      facet('M28.7 31.7Q31.3 32 32.9 34.3L33.6 36.2 34.1 38.9 32.4 40.1Q31 40.5 30.4 39.2L28.5 36.4Z', shadeHex(tunic,.74)) +
      (portraitGrip || ((portraitStance ? '<g class="character-idle-arm">' : '') +
      facet('M31.75 36.35Q33.7 36.3 35.1 35.7L35.9 38.1 33.25 39.75Q31.55 40.2 31.3 38.65Z', shadeHex(tunic,.74)) +
      (weapon ? (bigStaff ? heldStaff : `<g transform="translate(25 27) scale(.67)">${paintGear(weapon)}</g>`) : '') +
      facet('M32.8 36.9 34.8 35.9 35.3 34.9Q36.1 34.4 36.9 35.1L38.2 35.8 37.9 37 37.4 38.6 36.3 39.6 34.7 39.4 33.1 40.3Z', skin) +
      facet('M35 36.6 38 35.8 37.8 36.45 35.3 37.15ZM35.3 37.8 37.7 37 37.5 37.6 35.7 38.35Z', shadeHex(skin,.76)) +
      (portraitStance ? '</g>' : ''))) :
      `<g transform="translate(48) scale(-1 1)">${arm}</g>`)) +
    (offhand ? `<g transform="translate(4 33) scale(.52)">${paintGear(offhand)}</g>` : '') +
    facet(portraitStance ? 'M21 20.95 27.1 21.6Q26.85 25.85 28.15 27.35L24.86 29.4 19.7 27.4Q21 25.65 21 20.95Z' : 'M21 22 28 23 28 29 25 31 20 28Z', shadeHex(skin,.79)) +
    (portraitStance ? '<g transform="translate(8.16 2.45) scale(.66 .79)"><g class="character-idle-head">' :
      relaxed ? '<g transform="rotate(4 24 27)">' : '') +
    facet(portraitStance ? 'M18.1 15.35Q23.32 12.65 29.22 15.16Q30.52 16.37 30.84 20.08Q32.2 19.73 32.02 21.1Q31.87 22.45 30.48 23.1Q29.92 25.55 27.3 27.75Q25.92 29.08 24.24 29.47Q22.37 29.43 20.61 27.86Q18.48 26.12 17.46 23.15Q15.8 22.44 15.93 21.13Q15.93 19.93 17.28 20.08Q17.21 17.61 18.1 15.35Z' : 'M18 15.7Q24 11.4 30 15.7L30.9 19.9Q32.5 19.7 31.9 22.2L30.9 23Q30.05 26.95 26 29L24 29.4 22 29 19.1 26.4 17.1 23Q15.6 22.3 16.1 20.7Q16.4 19.9 17.35 20.05Z', skin) +
    facet(portraitStance ? 'M17.4 18.6 19 17.8Q18.55 21.2 19.9 24.1Q21.4 27.25 24 29.4L22 29 19.1 26.4 17.1 23Z' : 'M17.4 18.6 19.5 17 19.65 22.45 21.35 25.6 24 29.4 22 29 19.1 26.4 17.1 23Z', shadeHex(skin, .8)) +
    facet(portraitStance ? 'M28 22.8Q29.85 22.55 30.75 21.6L30.7 23.05Q29.55 24.75 27.25 24.5Z' : 'M28.7 18.4 30.6 19.2 30.9 22.7 29.3 24 27 23.8Z', mixHex(skin, '#ffe4ba', portraitStance ? .14 : .23)) +
    (visibleHair ? `<g data-avatar-hair="${avatar.hair}">${visibleHair}</g>` : '') +
    eyes +
    facet(portraitStance ? 'M24.06 21.9Q23.86 23.36 23.15 24.02Q22.93 24.35 23.41 24.55Q24.32 24.86 25.01 24.31L24.9 24.07 24.01 24.18Z' : 'M24 22.35 22.9 24.1 23.55 24.6 24.75 24.55 25.1 24.14 24 24.18Z', shadeHex(skin, .84)) +
    facet(portraitStance ? 'M22.25 26.24Q23.25 26.3 23.8 26.06Q24.1 25.96 24.38 26.09Q24.89 26.31 25.6 26.22Q24.47 26.66 23.94 26.65Q23.16 26.64 22.25 26.24Z' : 'M22.4 26.2Q24 25.83 25.6 26.2Q24 26.81 22.4 26.2Z', shadeHex(skin, .72)) +
    facet(beardEdges[avatar.beard] ?? '', avatar.beard === 1 ? mixHex(skin, hair, .47) : hair) +
    (!item('Eyewear') && avatar.glasses ? `<g transform="translate(17.12 14.45) scale(.43)">${paintAppearanceEyewear(avatar.glasses)}</g>` : '') +
    wearable('Eyewear', 'translate(17.12 14.45) scale(.43)') +
    (head ? paintWornHead(head) : '') +
    (portraitStance ? '</g></g>' : relaxed ? '</g>' : '') +
    (portraitStance ?
      facet('M13.95 32.15Q15.51 29.45 19.1 27.3L19.58 25.77Q23.38 27.35 27.86 25.8L28.57 27.65Q31.8 29.03 34.25 32.23Q32.76 32.48 31.2 34.1Q26.34 33.72 22.92 32.98Q17.59 33.35 14.57 35.37Z', mantle) +
      facet('M14.22 33.19Q20.8 29.63 26.65 31.42Q29.65 31.93 32.27 30.53L34.25 32.23Q32.48 32.73 31.2 34.1Q26.46 33.9 22.92 32.98Q17.59 33.35 14.57 35.37Z', shadeHex(mantle, .75)) +
      facet('M15.05 32.08Q17.1 29.87 19.74 28.48Q23.26 29.54 26.48 29.38L28.85 28.05 30.05 28.69Q26.63 30.92 24.17 30.59Q20.5 30.01 15.05 32.08Z', mixHex(mantle, '#a38aa3', .17)) :
      facet('M14 32 20 27 24 29.9 28 27 34 32 31 34 24 32.3 17 34Z', mantle) +
      facet('M16 29 23 32 29 33 27 35 21 34 14 33Z', shadeHex(mantle,.72))) +
    '<circle cx="29.6" cy="31.75" r="1.15" fill="#6f546b" stroke="#bb9464" stroke-width=".52"/>' +
    (opts.showClassPreview && opts.className === 'Mage' && avatar.accessory === 0 && !item('Accessory') ?
      facet('M15 42 21 41 23 43 22 48 16 49 13 47Z', '#665044') +
      facet('M15 42 21 41 22 43 20 45 14 45Z', '#94745c') +
      facet('M17 43 18.5 42.6 18 43.8 19 44 17.5 44.6 16.8 44Z', brass) : '') +
    ([2,3,4,5,6,7,8].includes(avatar.accessory) ? (avatar.accessory === 5 ?
      facet('M25 33 27 34 21 42 20 47 12 47 12 42 19 41Z', wood) + facet('M13 42 19 41 21 43 18 45 13 45Z', brass) :
      `<g transform="translate(19 32) scale(.24)">${paintGear(avatar.accessory === 6 ? 'halo' : avatar.accessory === 7 ? 'clover' : 'gem')}</g>`) : '') +
    wearable('Accessory', portraitStance ? 'translate(24.5 38.8) scale(.21)' : 'translate(24 37) scale(.28)') + (portraitStance ? '</g>' : '') + '</g>'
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
