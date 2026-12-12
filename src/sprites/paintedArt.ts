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

function coat(color: string) {
  return facet('M9 6 13 4 19 4 24 7 28 21 22 24 21 28 10 28 9 23 4 20Z', color) +
    facet('M9 6 13 4 16 11 10 23 4 20Z', mixHex(color, '#d2baba', .20)) +
    facet('M16 11 24 7 28 21 22 24 21 28 16 28Z', shadeHex(color, .76)) +
    facet('M13 5 16 11 20 5 19 10 16 14Z', brass);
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
      return facet('M4 29 8 20 14 14 14 9 18 2 17 12 20 16 25 10 25 5 28 11 23 19 15 23 8 31Z', wood) +
        facet('M8 29 15 20 22 18 15 23Z', '#9d795e') +
        `<g transform="translate(11 1) scale(.62)">${crystal(gearColors[sprite] ?? '#b899cf')}</g>`;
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
    case 'coat': return coat(color);
    case 'cape':
    case 'wings':
      return facet('M12 5 21 6 24 13 29 27 19 25 15 29 4 25 8 15Z', color) +
        facet('M12 5 19 9 13 24 4 25Z', mixHex(color, '#c6a9c5', .25)) + facet('M19 9 24 13 29 27 19 25 15 29Z', shadeHex(color, .72)) +
        (shape === 'wings' ? facet('M11 6 3 4 5 16 15 24 25 17 29 4 21 6 15 17Z', color) : '');
    case 'glasses':
      return facet('M2 12 11 11 15 13 21 11 30 12 28 21 20 23 16 17 13 21 5 22Z', brass) +
        facet('M4 14 12 13 12 18 6 20ZM18 14 28 13 26 20 20 21Z', '#777b91');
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
  'M17 25 15 19 16 15 21 12 27 12 32 15 32 21 29 18 27 18 25 20 21 19 20 25Z',
  'M17 26 14 22 17 18 15 17 20 12 26 11 31 14 34 19 30 18 28 16 23 19 20 24Z',
  'M17 26 13 22 15 19 13 17 20 14 18 11 25 12 30 10 29 13 33 16 34 21 31 21 28 17 25 20 21 20 20 25Z',
  'M17 25 14 20 16 17 14 14 21 15 22 10 25 13 31 11 30 15 35 17 30 21 28 18 23 21 20 20 20 25Z',
  'M16 25Q13 24 14 20Q11 17 16 15Q16 10 22 12Q26 8 29 12Q35 12 34 17Q37 21 30 21L27 17 23 20 20 19 19 25Z',
  'M18 29 14 31 11 29 14 21 16 16 22 13 29 13 33 17 31 21 27 17 21 20 20 26Z',
  'M17 25 15 19 17 14 23 12 30 13 33 17 32 21 29 17 24 19 20 24Z',
  'M18 33 14 29 14 20 16 15 23 11 30 13 34 19 34 30 31 33 29 20 26 16 21 20 21 29Z',
  'M17 25 14 19 16 14 22 12 30 14 34 18 32 24 27 21 24 22 21 20 19 25Z',
  'M17 25 14 22 13 16 16 11 22 9 29 10 34 14 35 19 32 23 29 18 24 20 21 19 19 25Z',
  'M17 23 16 17 18 13 24 11 31 12 34 16 31 19 25 17 22 20 20 23Z',
];
const hairStyle = [0, 1, 2, 3, 4, 5, 6, 7, 7, 8, 3, 5, 9, 10];
const beardEdges = ['', 'M21 25 25 28 31 25 30 29 26 31 23 29Z', 'M20 24 24 28 28 27 32 24 31 29 27 32 23 30Z', 'M24 28 29 28 30 31 26 33 24 31Z', 'M19 24 24 27 27 26 32 24 32 30 28 35 23 33Z'];

export function paintHero(opts: HeroRenderOptions) {
  const avatar = { ...AVATAR_DEFAULT, ...opts.avatar };
  const selected = opts.costumeMode ? opts.costume : opts.equipped;
  const item = (slot: keyof NonNullable<typeof selected>) =>
    opts.showGear === false ? undefined : ITEMS.find(i => i.id === selected?.[slot])?.sprite;
  const skin = PALETTES.skin[avatar.skin] ?? PALETTES.skin[0];
  const hair = PALETTES.hair[avatar.hairColor] ?? PALETTES.hair[0];
  const iris = PALETTES.eye[avatar.eyeColor] ?? PALETTES.eye[0];
  const pants = mixHex(PALETTES.pants[avatar.pants] ?? PALETTES.pants[0], dark, .4);
  const tunic = avatar.top === 0 && opts.className === 'Mage' && opts.showClassPreview ? '#3e363d' :
    mixHex(PALETTES.top[avatar.top] ?? PALETTES.top[0], dark, .48);
  const mantle = classCloth[opts.className];
  const armor = item('Armor');
  const weapon = opts.hideWeapon ? undefined : item('Weapon') ?? (opts.showClassPreview ? classWeapon[opts.className] : undefined);
  const offhand = opts.hideOffhand ? undefined : item('Off-hand');
  const wearable = (slot: keyof NonNullable<typeof selected>, transform: string) => {
    const sprite = item(slot);
    return sprite ? `<g transform="${transform}">${paintGear(sprite)}</g>` : '';
  };
  const leg = opts.seated ? 'M15 43 26 43 32 46 32 54 28 58 26 56 26 51 20 49 18 54 15 58 11 56 14 51Z' :
    'M16 43 31 43 32 51 29 56 32 59 26 60 24 56 24 50 21 50 19 56 17 60 11 60 13 57 15 52Z';
  const bigStaff = weapon && (gearFamilies.staff as readonly string[]).includes(weapon);
  const heldStaff = weapon && bigStaff ?
    facet('M31 60 33 43 35 27 33 22 32 17 34 12 33.6 19 36 23 39 18 39 12 41 18 38 24 36.2 29 34.2 46 32.5 60Z', wood) +
    facet('M31.8 59 34.8 33 36 26 37.1 24 35.6 32 33.1 59Z', '#8e6e5c') +
    `<g transform="translate(30.2 11.6) scale(.38)">${crystal(gearColors[weapon] ?? '#b899cf')}</g>` : '';
  return (
    '<g shape-rendering="geometricPrecision">' +
    facet('M17 29 28 26 34 36 34 51 29 55 23 51 13 56 6 52 12 43Z', mantle) +
    facet('M17 29 22 31 18 44 14 53 6 52 12 43Z', shadeHex(mantle, .72)) +
    facet('M24 30 31 33 32 49 29 53 27 47Z', mixHex(mantle, '#bc9cad', .22)) +
    (avatar.accessory === 1 ? facet('M15 29 22 28 26 33 15 53 7 52 12 42Z', '#70586b') : '') +
    wearable('Back', 'translate(3 23) scale(1.13)') +
    facet(leg, pants) +
    (opts.seated ? facet('M19 44 26 45 30 47 28 49 24 48 19 47Z', mixHex(pants, '#9b8176', .22)) :
      facet('M17 44 23 43 21 51 18 55 15 54Z M27 44 30 45 31 50 28 55 26 50Z', mixHex(pants, '#9b8176', .22))) +
    facet(opts.seated ? 'M14 51 19 51 17 56 14 59 10 57ZM26 51 32 51 32 55 29 59 26 56Z' :
      'M14 54 20 54 18 59 17 61 10 61 11 58ZM24 54 30 54 29 57 32 59 32 61 25 61 24 58Z', '#3e332f') +
    facet('M19 26 29 27 32 32 31 42 27 47 17 46 14 42 13 36 15 31Z', armor ? gearColors[armor] ?? tunic : tunic) +
    facet('M20 27 22 34 18 44 14 42 13 36 15 31Z', shadeHex(tunic, .7)) +
    (armor ? `<g transform="translate(11 27) scale(.73 .7)">${paintGear(armor)}</g>` : '') +
    facet('M18 29 24 33 23 39 20 38Z', mixHex(tunic, '#9d8286', .18)) +
    facet('M26 32 28 31 30 33 22 42 21 40Z', '#70574c') +
    facet('M15 40 30 39 31 42 15 43Z', wood) + facet('M23 39 27 39 27 43 22 43Z', brass) +
    facet('M23 40 26 40 26 42 23 42Z', dark) +
    facet('M14 34 18 35 17 39 15 41 15 44 16 46 15 48 14 46 13 47 11 45 11 43 13 40Z', skin) +
    facet('M14 38 16 39 15 41 15 44 13 43 12 44 11 43 13 40Z', shadeHex(skin,.82)) +
    facet('M29 32 34 34 35 39 32 41 29 38Z', shadeHex(tunic,.74)) +
    (weapon ? (bigStaff ? heldStaff : `<g transform="translate(25 27) scale(.67)">${paintGear(weapon)}</g>`) : '') +
    facet('M31 38 36 36 38 37 37 40 33 42 31 41Z', skin) +
    (offhand ? `<g transform="translate(4 33) scale(.52)">${paintGear(offhand)}</g>` : '') +
    facet('M21 22 28 23 28 29 25 31 20 28Z', shadeHex(skin,.79)) +
    (opts.showClassPreview ? '<g transform="translate(4 4.7) scale(.84)">' : '') +
    facet('M17 17 22 13 28 14 32 18 32 24 30 28 26 29 22 27 19 24 17 23Z', skin) +
    facet('M17 19 21 18 22 25 26 29 22 27 19 24 17 23Z', shadeHex(skin,.8)) +
    facet('M27 18 30 19 32 23 30 24Z', mixHex(skin, '#ffe4ba', .23)) +
    facet(hairEdges[hairStyle[avatar.hair] ?? 2], hair) +
    facet('M18 16 21 13 24 13 24 15 21 17 19 20Z M26 13 29 14 31 16 27 16 25 17Z', mixHex(hair, '#ad8e80', .22)) +
    facet(opts.eyesClosed || avatar.eyes === 4 ? 'M25 22 29 22 28 22.7 25 22.7Z' :
      avatar.eyes === 1 ? 'M25 21 29 22 28 23 25 22Z' : 'M25 21.5 29 21.5 28 23 25 22.3Z', iris) +
    facet(beardEdges[avatar.beard] ?? '', avatar.beard === 1 ? mixHex(skin, hair, .47) : hair) +
    (avatar.glasses ? `<g transform="translate(20 16) scale(.43)">${paintGear('glasses')}</g>` : '') +
    wearable('Eyewear', 'translate(20 16) scale(.43)') +
    wearable('Head', 'translate(14 8) scale(.62)') +
    (opts.showClassPreview ? '</g>' : '') +
    facet('M16 29 21 27 25 30 30 27 34 32 29 34 23 32 18 34 14 33Z', mantle) +
    facet('M16 29 23 32 29 33 27 35 21 34 14 33Z', shadeHex(mantle,.72)) +
    facet('M29 30 31 31 30 33 28 32Z', brass) +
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
  return paintHero({ avatar: { hair: 7, skin: 1, hairColor: 3, beard: 4, top: 3, pants: 5 }, className: 'Mage', seated, eyesClosed: sleeping, hideWeapon: true }) +
    facet('M11 20 17 16 20 11 22 6 28 4 33 6 29 8 31 15 39 19 35 22 21 21Z', '#554163') +
    facet('M20 11 22 6 28 4 29 7 25 10 23 16 17 17Z', '#756180') +
    facet('M16 17 26 15 33 16 36 18 25 18 14 20Z', '#ae8c65') +
    facet('M21 25 26 28 32 25 30 34 26 38 22 34 19 28Z', '#c4bcb5') +
    facet('M23 28 26 29 25 37 22 34Z', '#e1d3c4') +
    (speaking && !sleeping ? facet('M26 29 29 29 28 30 26 30Z', '#605052') : '') +
    `<g transform="translate(2 12) scale(.48 1.47)">${paintGear('staff')}</g>`;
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
