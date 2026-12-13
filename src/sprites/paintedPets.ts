import type { OwnedPet, PetSpriteId } from '../types/arcana';
import { mixHex, shadeHex } from './PixelGrid';

type Pet = Pick<OwnedPet, 'sprite' | 'color'>;
type Shape = 'mammal' | 'bird' | 'shell' | 'slime' | 'frog' | 'insect' | 'dragon' | 'snowman' | 'scarecrow';

const shapes: Record<PetSpriteId, Shape> = {
  fox: 'mammal', cat: 'mammal', bunny: 'mammal', wolf: 'mammal', deer: 'mammal', bear: 'mammal',
  squirrel: 'mammal', pup: 'mammal', owl: 'bird', raven: 'bird', phoenix: 'bird', griffin: 'bird',
  tortoise: 'shell', crab: 'shell', beetle: 'shell', slime: 'slime', frog: 'frog',
  moth: 'insect', axolotl: 'dragon', wyrm: 'dragon', snowman: 'snowman', scarecrow: 'scarecrow',
};

const path = (d: string, fill: string) => `<path d="${d}" fill="${fill}"/>`;
const dot = (x: number, y: number, r: number, color: string) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;

export function paintPet({ sprite, color }: Pet, resting: boolean) {
  const base = color || '#a98b78';
  const light = mixHex(base, '#f2d6ae', .45);
  const mid = mixHex(base, '#927c7d', .18);
  const shade = shadeHex(mid, .69);
  const ink = '#372f38';
  const pale = '#ead1b1';
  const eye = (x: number, y: number) => resting
    ? path(`M${x - 1.4} ${y}q1.4 1.3 2.8 0q-1.4 2.4-2.8 0Z`, ink)
    : dot(x, y, .83, ink);
  let body: string;

  switch (shapes[sprite]) {
    case 'mammal': {
      const ears = sprite === 'bunny'
        ? path('M7 12Q2 3 6 2Q9 2 10 11Q10 1 13 1Q17 2 13 12Z', mid) +
          path('M7 9 6 4Q7 3 8 8ZM11 9 12 3Q14 2 13 6Z', '#c59290')
        : sprite === 'bear' || sprite === 'pup'
          ? path('M5 13Q1 8 5 7Q8 6 9 10Q12 6 15 8Q18 10 14 13Z', shade)
          : path('M4 13 3 5Q8 6 10 10L14 5 15 14Z', mid) +
            path('M5 11 5 7 8 10ZM11 10 14 7 13 11Z', '#c19791');
      const tail = sprite === 'fox'
        ? resting
          ? path('M23 15Q30 16 26 21Q22 26 13 23L12 21Q20 21 23 15Z', shade) +
            path('M12 21Q16 22 19 21L18 24 13 23Z', pale)
          : path('M20 17Q26 15 27 9Q30 17 26 21Q22 25 15 22Z', shade) +
            path('M26 13 27 9Q30 15 27 18L25 17Z', pale)
        : sprite === 'cat' || sprite === 'squirrel' || sprite === 'wolf'
          ? path('M20 19Q28 17 24 11Q24 9 26 10Q30 13 27 18Q25 23 19 22Z', shade) : '';
      const antlers = sprite === 'deer'
        ? '<path d="M7 10 5 5 5 2M5 6 2 4M12 10 15 5 16 2M15 6 18 4" fill="none" stroke="#99765e" stroke-width="1.15" stroke-linecap="round"/>' : '';
      const muzzle = sprite === 'fox' || sprite === 'wolf'
        ? 'M4 13 9 15 12 13 13 17 10 20 4 19 2 17Z'
        : 'M3 16Q6 13 10 15Q12 18 9 20L5 20Q2 19 3 16Z';
      body = tail +
        path(resting ? 'M6 17Q10 12 18 13Q27 14 26 20Q23 24 12 22L5 21Z'
          : 'M9 15Q15 11 22 13Q26 15 25 19L24 22H21L20 19 15 20 14 23H11L10 19Z', mid) +
        path('M11 16Q19 11 24 16L21 18 15 18Z', light) +
        (sprite === 'deer' ? dot(17, 15, .55, pale) + dot(20, 15.5, .55, pale) + dot(22, 16.3, .45, pale) : '') +
        `<g transform="translate(0 ${resting ? 2 : 0})">${antlers}${ears}` +
        path('M3 13Q5 9 10 10Q15 10 15 15Q14 20 9 20Q3 20 2 17Z', mid) +
        path('M4 12Q7 9 11 11L13 13 8 14Z', light) +
        path(muzzle, sprite === 'fox' || sprite === 'bunny' ? pale : light) +
        eye(8, 14) + path('M2.3 16.1 5 16.5 4 18 2.4 17.4Z', ink) + '</g>' +
        (resting ? path('M15 20Q20 21 24 17L25 20Q23 23 14 23L11 22Z', shade) : '');
      break;
    }
    case 'bird': {
      const owl = sprite === 'owl';
      body = path('M9 12Q15 9 21 14L27 19 21 20 22 23 15 21Q8 22 6 17Z', shade) +
        path('M10 15Q16 10 22 15L25 19 19 18 17 20 11 19Z', mid) +
        path(owl ? 'M3 13 4 7 7 9Q10 6 13 9L16 7 17 13Q17 18 10 19Q3 18 3 13Z' :
          'M4 14Q3 9 8 8Q14 7 16 12L15 17 9 19 4 17Z', mid) +
        (owl ? path('M4 12Q6 9 10 12Q13 9 16 12L14 17 10 18 6 16Z', light) : path('M5 10 10 8 14 11 10 12Z', light)) +
        eye(owl ? 7 : 8, 13) + (owl ? eye(13, 13) : '') +
        path(owl ? 'M9 14 12 14 10 17Z' : 'M5 13 1 15 5 16 7 15Z', '#b48b60') +
        (sprite === 'phoenix' ? path('M7 9 7 4 10 7 13 3 13 9Z', pale) : '');
      break;
    }
    case 'shell':
      body = path('M4 17Q3 14 8 14L12 16 22 17 26 20 23 22 6 22 2 20Z', shade) +
        path('M7 17Q8 8 17 8Q24 9 24 17L20 20H10Z', mid) +
        path('M10 14 14 10 19 11 22 15 16 16Z', light) + eye(5, 17) +
        (sprite === 'crab' ? path('M2 17 1 11 4 9 4 12 7 11 6 15 4 18Z M24 17 24 13 27 11 27 16Z', light) : '');
      break;
    case 'insect':
      body = path('M14 13Q6 5 2 9Q1 17 11 21L14 18Q22 23 26 11Q25 4 14 13Z', mid) +
        path('M3 10 11 13 9 18 5 15ZM16 13 24 9 23 16 19 17Z', light) +
        path('M13 11 16 12 17 19 14 22 12 18Z', shade) + eye(14, 12);
      break;
    case 'dragon':
      body = path('M3 17Q4 10 11 12Q17 12 20 16Q26 17 27 12Q31 20 22 22H8Z', mid) +
        path('M8 16Q4 15 2 12L5 9 8 12 11 8 12 13Z', light) +
        path('M17 16 19 9 24 12 22 17Z', shade) + eye(7, 16);
      break;
    case 'snowman':
      body = path('M7 20Q6 14 12 13Q8 10 10 6Q14 2 19 6Q22 9 18 13Q24 14 23 20Q20 25 13 24Z', base) +
        path('M12 15 21 13 21 16 17 17 18 20 15 21 14 17Z', '#8e5862') +
        path('M10 6 11 2 18 2 20 6 22 7 8 8Z', ink) +
        eye(13, 9.5) + eye(17, 9.5) + path('M15 10 21 11 15 12Z', '#c58a53');
      break;
    case 'scarecrow':
      body = path('M14 25V11H17V25Z', shade) +
        path('M5 15 11 12 15 14 20 12 25 15 24 18 19 17 18 23 11 23 11 17 6 18Z', '#78637d') +
        path('M10 11Q8 7 11 6Q16 4 20 7Q22 10 18 13L13 13Z', mid) +
        path('M8 7 11 5 13 2 19 4 20 6 23 8 7 8Z', '#795b4e') +
        eye(13, 9.5) + eye(17, 9.5);
      break;
    case 'frog':
      body = path('M3 19 6 15Q5 10 10 10Q12 10 13 13Q18 7 22 11Q25 13 23 16L26 19Q25 23 19 22H8Q3 23 3 19Z', mid) +
        path('M8 16Q15 13 20 16L18 20 10 20Z', light) + eye(10, 13) + eye(20, 13);
      break;
    default:
      body = path('M3 19Q5 12 9 11Q13 8 17 11Q22 11 25 19Q24 23 14 23Q5 23 3 19Z', mid) +
        path('M7 16Q10 11 15 12L20 14 12 16Z', light) + eye(10, 17) + eye(17, 16.5);
  }
  const gid = `pt${sprite}${resting ? 'r' : 'w'}_`;
  const defs = `<defs>` +
    `<linearGradient id="${gid}fur" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${light}"/><stop offset=".55" stop-color="${mid}"/><stop offset="1" stop-color="${shade}"/></linearGradient>` +
    `<radialGradient id="${gid}sh" cx="50%" cy="50%" r="50%"><stop stop-color="#1d1620" stop-opacity=".42"/><stop offset="1" stop-color="#1d1620" stop-opacity="0"/></radialGradient>` +
    `</defs>`;
  return `${defs}<g shape-rendering="geometricPrecision" data-painted-pet="${sprite}"><ellipse cx="14" cy="22.8" rx="11.5" ry="2.0" fill="url(#${gid}sh)"/>${body.replaceAll(`fill="${mid}"`, `fill="url(#${gid}fur)"`)}</g>`;
}
