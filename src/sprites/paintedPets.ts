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

// Portal poses show the back of the head and put tails and folded wings in the foreground.
export function paintPetFromBehind({ sprite, color }: Pet) {
  const base = color || '#a98b78';
  const shade = shadeHex(base, .69);
  const light = mixHex(base, '#ead1b1', .32);
  let body: string;

  switch (shapes[sprite]) {
    case 'mammal': {
      const ears = sprite === 'bunny'
        ? 'M10 10Q6 1 9 1Q12 0 13 9Q14 0 17 1Q20 2 17 10Z'
        : sprite === 'bear' || sprite === 'pup'
          ? 'M9 10Q4 6 8 4Q11 3 12 7H16Q19 3 21 5Q24 7 19 10Z'
          : 'M9 11 8 4 13 8 16 8 21 4 20 11Z';
      const antlers = sprite === 'deer'
        ? '<path d="M11 9 8 5 7 1M8 5 5 3M17 9 20 5 21 1M20 5 23 3" fill="none" stroke="#99765e" stroke-width="1.15" stroke-linecap="round"/>'
        : '';
      const tail = sprite === 'squirrel' || sprite === 'cat' || sprite === 'wolf'
        ? path(sprite === 'squirrel'
          ? 'M17 22Q27 21 25 12Q24 7 20 10Q17 12 21 15Q22 18 17 19Z'
          : 'M15 22Q22 25 25 19Q27 14 24 13Q22 13 23 16Q24 21 18 20Z', shade)
        : sprite === 'bunny' ? dot(14, 20, 2.4, light) : '';
      body = antlers + path(ears, shade) +
        path('M7 21Q6 17 10 14Q7 11 11 8Q15 6 19 9Q22 12 18 15Q23 19 20 22Q14 24 7 21Z', base) +
        path('M10 17Q14 15 18 16L20 21Q14 23 9 21Z', light) +
        (sprite === 'deer' ? dot(11, 18, .65, '#ead1b1') + dot(15, 17.5, .65, '#ead1b1') + dot(18, 19, .65, '#ead1b1') : '') + tail;
      break;
    }
    case 'bird':
      body = path(sprite === 'owl' ? 'M8 12 8 5 12 8Q15 6 18 8L22 5 21 13Z' : 'M8 13Q8 7 14 7Q20 7 21 12L19 15Z', base) +
        path('M10 12Q15 10 19 12Q23 16 21 20L17 21 16 24 12 23 10 20Q7 18 10 12Z', shade) +
        path('M10 13Q13 13 14 16L12 21Q8 19 10 13ZM19 13Q16 13 15 16L17 21Q22 19 19 13Z', light) +
        (sprite === 'phoenix' ? path('M12 8 11 3 15 6 18 2 17 8Z', light) : '') +
        (sprite === 'griffin' ? path('M8 17 4 10Q9 11 12 16ZM20 16Q23 11 26 10L23 18Z', base) : '');
      break;
    case 'shell':
      body = path('M9 12Q9 6 14 6Q19 6 19 12L24 15 26 20 22 22 7 22 3 20 5 15Z', shade) +
        path('M6 17Q6 10 14 10Q22 10 23 17L20 22H9Z', base) +
        (sprite === 'beetle' ? path('M14 11H15L16 21 14 22Z', shade)
          : path('M10 15 14 11 19 14 18 19 12 19Z', light)) +
        (sprite === 'crab' ? path('M6 18 2 15 1 10 4 9 4 12 7 11 8 15ZM22 18 26 15 27 10 24 9 24 12 21 11 20 15Z', light) : '');
      break;
    case 'insect':
      body = path('M14 12Q6 4 2 8Q0 16 10 22L14 18Q22 24 26 10Q25 4 14 12Z', base) +
        path('M4 10 11 13 9 18 5 15ZM17 13 24 9 23 16 19 18Z', light) +
        path('M10 5 13 8 15 8 18 5 16 10 17 18 14 22 12 18 13 10Z', shade);
      break;
    case 'dragon':
      body = path('M8 12 4 8 8 8 8 5 12 8Q15 6 18 8L21 5 21 8 25 8 20 13Z', light) +
        path('M8 12Q14 7 20 11L21 17Q24 20 20 23H9Q4 21 8 12Z', base) +
        path('M13 16Q19 23 23 19L25 16Q28 22 22 24Q17 26 12 21Z', shade) +
        (sprite === 'wyrm' ? path('M10 18 6 10 12 14ZM17 15 23 10 21 18Z', light) : '');
      break;
    case 'snowman':
      body = path('M7 20Q6 14 12 13Q8 10 10 6Q14 2 19 6Q22 9 18 13Q24 14 23 20Q20 25 13 24Z', base) +
        path('M11 13Q15 15 20 13L20 16 19 17 20 21 17 22 16 17 12 16Z', '#8e5862') +
        path('M10 6 11 2 18 2 20 6 22 7 8 8Z', '#372f38');
      break;
    case 'scarecrow':
      body = path('M14 25V11H17V25Z', shade) +
        path('M5 15 11 12 15 14 20 12 25 15 24 18 19 17 18 23 11 23 11 17 6 18Z', '#78637d') +
        path('M10 11Q8 7 11 6Q16 4 20 7Q22 10 18 13L13 13Z', base) +
        path('M8 7 11 5 13 2 19 4 20 6 23 8 7 8Z', '#795b4e');
      break;
    case 'frog':
      body = path('M3 19 6 15Q5 10 10 10Q12 10 13 13Q18 7 22 11Q25 13 23 16L26 19Q25 23 19 22H8Q3 23 3 19Z', base) +
        path('M6 17Q9 16 11 22H7ZM22 17Q19 16 17 22H21Z', shade) +
        path('M9 15Q15 12 21 15L18 19 12 19Z', light);
      break;
    case 'slime':
      body = path('M3 19Q5 12 9 11Q13 8 17 11Q22 11 25 19Q24 23 14 23Q5 23 3 19Z', base) +
        path('M4 19Q14 23 24 19Q24 23 14 23Q5 23 4 19Z', shade) +
        path('M8 15Q12 11 17 12L19 14 12 14Z', light);
      break;
  }

  return `<g data-painted-pet-rear="${sprite}"><ellipse cx="14" cy="23" rx="13" ry="2" fill="#211622" opacity=".32"/><g class="focus-pet-idle">${body}</g></g>`;
}
