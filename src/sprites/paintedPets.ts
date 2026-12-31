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

export function paintPet({ sprite, color }: Pet, resting: boolean, curledTail = false) {
  const base = color || '#a98b78';
  const light = mixHex(base, '#f2d6ae', .33);
  const mid = mixHex(base, '#927c7d', .18);
  const shade = shadeHex(mid, .8);
  const ink = '#372f38';
  const pale = '#ead1b1';
  const eye = (x: number, y: number) => resting
    ? `<path d="M${x-1.15} ${y}q1.15 1.15 2.3 0" fill="none" stroke="${ink}" stroke-width=".42" stroke-linecap="round"/>`
    : `<g class="pet-eye">${dot(x, y, .83, ink)}</g>`;
  let body: string;

  switch (shapes[sprite]) {
    case 'mammal': {
      const ears = sprite === 'bunny'
        ? path('M7 12Q2 3 6 2Q9 2 10 11Q10 1 13 1Q17 2 13 12Z', mid) +
          path('M7 9 6 4Q7 3 8 8ZM11 9 12 3Q14 2 13 6Z', '#c59290')
        : sprite === 'bear' || sprite === 'pup'
          ? path('M5 13Q1 8 5 7Q8 6 9 10Q12 6 15 8Q18 10 14 13Z', shade)
          : path('M4 13Q2.7 8 3.2 5.5Q6 5.5 10 10Q12 6 14 5.5Q15 8 15 14Z', mid) +
            path('M5 11 5 7 8 10ZM11 10 14 7 13 11Z', '#c19791');
      const tail = resting ? '' : sprite === 'fox'
        ? path('M20 17Q26 15 27 9Q30 17 26 21Q22 25 15 22Z', shade) +
            path('M26 13 27 9Q30 15 27 18L25 17Z', pale)
        : sprite === 'cat' || sprite === 'squirrel' || sprite === 'wolf' || sprite === 'pup'
          ? path('M19 16Q25 18 25 14Q25 12 24 11Q24 9 26 10Q30 13 27 18Q25 21 19 19Z', shade) : '';
      const antlers = sprite === 'deer'
        ? '<path d="M7 10 5 5 5 2M5 6 2 4M12 10 15 5 16 2M15 6 18 4" fill="none" stroke="#99765e" stroke-width="1.15" stroke-linecap="round"/>' : '';
      const muzzle = sprite === 'fox' || sprite === 'wolf'
        ? 'M3 15Q7 17 12 13Q14 18 10 20Q4 20 2 17Z'
        : 'M3 16Q6 13 10 15Q12 18 9 20L5 20Q2 19 3 16Z';
      const paws = resting ? '' : `<g class="pet-step">
        ${path('M10 16H14L12 22.7Q9 23 9 22L10 21ZM19 16H22L21 22.5Q18 23 18 22L19 21Z', shade)}
      </g><g class="pet-step-near">
        ${path('M12 17H15L14.5 22.9Q11 23.6 11 22.5L12 21.5ZM21 17H25L24 22.8Q20.4 23.3 20.8 22L22 21Z', mid)}
      </g>`;
      body = (tail ? `<g class="pet-tail">${tail}</g>` : '') + paws +
        path(resting ? 'M6 17Q10 12 18 13Q27 14 26 20Q23 24 12 22L5 21Z'
          : 'M9 15Q15 11 22 13Q26 15 25 18Q24 20 22 19.5Q18 18.6 15 19.5Q10 20 9 15Z', mid) +
        path('M12 15Q19 11 24 16Q19 14 12 15', light) +
        (sprite === 'deer' ? dot(17, 15, .55, pale) + dot(20, 15.5, .55, pale) + dot(22, 16.3, .45, pale) : '') +
        `<g class="pet-head" transform="translate(0 ${resting ? 2 : 0})">${antlers}${ears}` +
        path('M3 13Q5 9 10 10Q15 10 15 15Q14 20 9 20Q3 20 2 17Z', mid) +
        path('M4 12Q8 8 13 13Q9 11 4 12', light) +
        path(muzzle, sprite === 'fox' || sprite === 'bunny' ? pale : light) +
        path('M2.3 16.1 5 16.5 4 18 2.4 17.4Z', ink) + '</g>' +
        (resting && !curledTail ? path('M15 20Q20 21 24 17L25 20Q23 23 14 23L11 22Z', shade) : '');
      break;
    }
    case 'bird': {
      const owl = sprite === 'owl';
      body = path('M9 12Q15 9 21 14Q25 18 27 19L21 20 22 22Q7 23 6 17Z', shade) +
        path('M10 15Q17 9 25 19Q15 21 10 15', mid) +
        '<g class="bird-head">' + path(owl ? 'M3 13 4 7 7 9Q10 6 13 9L16 7 17 13Q17 18 10 19Q3 18 3 13Z' :
          'M4 14Q3 9 8 8Q14 7 16 12L15 17 9 19 4 17Z', mid) +
        (owl ? path('M4 12Q6 9 10 12Q13 9 16 12L14 17 10 18 6 16Z', light) : path('M5 10 10 8 14 11 10 12Z', light)) +
        eye(owl ? 7 : 8, 13) + (owl ? eye(13, 13) : '') +
        path(owl ? 'M9 14 12 14 10 17Z' : 'M5 13 1 15 5 16 7 15Z', '#b48b60') +
        (sprite === 'phoenix' ? path('M7 9 7 4 10 7 13 3 13 9Z', pale) : '') + '</g>';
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
        path('M7 16Q10 11 15 12L20 14 12 16Z', light) + eye(10, 17) + eye(17, 17);
  }
  // Markings follow the individual silhouettes, including the folded sleeping pose.
  const markings: Record<PetSpriteId,string> = {
    fox: path('M12 12L15 14 13 18 10 20 11 16 13 16Z',pale),
    cat: path('M6 11L8 13 8 10 10 13 11 10 12 12 13 11Z',shade),
    bunny: path('M10 17L13 15 12 18 9 19Z',pale)+dot(24,16,2.2,pale),
    wolf: path('M4 12L9 13 12 11 15 14 13 14 15 17 12 16 11 19 10 14Z',shade),
    deer: path('M4 12L8 11 6 13 6 16 4 15Z',pale)+dot(11,13,.48,pale),
    bear: path('M6 13Q9 10 12 13L10 15 7 15Z',shade)+dot(6,16,1.6,light),
    squirrel: resting ? '' : path('M20 18Q17 9 24 8Q30 9 26 15L24 13Q21 12 23 17Z',mid)+path('M20 14Q21 8 26 10L23 11Z',light),
    pup: path('M11 11Q16 8 16 16L14 19 12 16Z',shade)+path('M4 13L6 11 5 15Z',pale),
    owl: path('M6 16L9 17 8 18ZM11 17L14 16 12 18ZM16 14L24 18 20 18 21 20 16 17Z',shade),
    raven: path('M10 15Q14 10 19 14L25 18 20 17 22 19 14 17 16 19Z',shade)+path('M12 14L17 13 21 16Z',light),
    phoenix: path('M6 10L10 4 10 7 17 3 13 10ZM15 14L26 13 23 16 28 18 21 19Z','#cc633d')+path('M9 9L15 6 12 9ZM16 15L25 16 20 17Z','#ffc56b'),
    griffin: path('M8 9L12 5 14 10ZM12 17L18 9 26 7 22 11 25 11 20 15 22 15 15 18Z',light)+path('M14 16L21 11 17 16Z',shade),
    tortoise: path('M11 13L15 10 19 12 18 16 13 17ZM8 16L11 14 12 17 10 19ZM20 13L23 14 23 17 19 16Z',shade),
    crab: path('M7 20L4 23 8 21 10 23 11 20ZM21 20L24 23 24 20ZM25 15L23 10 26 12 28 9 27 15Z',mid)+dot(11,14,.8,ink)+dot(19,14,.8,ink),
    beetle: path('M15 9L16 19 14 19ZM7 15L4 10 6 10ZM9 14L8 8 10 10Z',shade)+path('M17 10L21 12 18 13Z',pale),
    slime: dot(10,13,.9,pale)+dot(13,12,.5,pale)+path('M6 20Q15 22 23 19L20 22H10Z',shade),
    frog: path('M5 18L9 20 6 21 3 20ZM21 19L25 17 24 21 20 22Z',shade)+dot(14,16,.6,mid)+dot(16,16,.6,mid),
    moth: path('M13 11L9 5 12 7 14 11 18 6 16 11ZM5 10L9 14 6 14ZM19 14L24 10 22 14Z',shade)+dot(7,12,1,pale)+dot(21,12,1,pale),
    axolotl: path('M11 15L15 8 15 12 19 10 16 15 19 17Z','#da8893')+dot(9,18,.8,'#eb9d9d'),
    wyrm: path('M16 17L19 7 25 10 26 15 22 14 20 17ZM12 13L14 9 16 14Z',shade)+path('M18 15L20 9 24 12 21 12Z',light),
    snowman: path('M10 5L19 4 20 6 10 7Z','#ae6355')+dot(13,18,.65,ink)+dot(13,21,.65,ink),
    scarecrow: path('M9 6L20 5 21 6 10 7ZM13 13L15 16 19 13 17 17 13 17Z','#deb175')+path('M13 19L16 18 17 21 14 22Z','#b88761')
  };
  body += shapes[sprite] === 'mammal'
    ? `<g class="pet-head" transform="translate(0 ${resting ? 2 : 0})">${markings[sprite]}${eye(8,14.4)}</g>`
    : markings[sprite];
  if (resting && sprite === 'fox') {
    body = path('M4 20C6 8 27 7 27 17Q27 24 13 23Z',mid) +
      (curledTail ? '' : '<g class="pet-tail">' +
      path('M24 13C31 21 22 24 12 22Q16 18 21 18Q25 17 24 13',shade) +
      path('M12 22Q15 17 21 18L19 19Q21 19 22 21Q18 20 12 22',pale) +
      '</g>') + '<g class="pet-head" transform="translate(0 0)">' +
      path('M3 18Q2 15 2.6 12.7Q5 13 7 14Q9 13 10 13Q11 10 13 9Q14 10 14 15C17 19 12 23 7 23.5Q-1 23 3 18',mid) +
      path('M3.6 16Q3 15 3 14L6 15ZM11 13Q12 11 13 11L13 15Z',shade) +
      path('M2 21Q6 22 8 20Q12 19 13 16L15 18Q14 22 7 23.5Q3 23 2 21',pale) +
      `<g transform="rotate(-9 7.4 18.5)">${eye(5.3,18.5)}${eye(9.5,18.5)}<ellipse cx="7.4" cy="22" rx=".85" ry=".55" fill="${ink}"/></g></g>`;
  }
  if (resting && curledTail && ['fox','cat','wolf','pup','squirrel'].includes(sprite)) {
    const slim = sprite === 'cat' || sprite === 'pup';
    body += '<g class="pet-tail">' +
      path(slim ? 'M24 16C31 25 16 26 9 23Q7 22 9 21C20 23 25 21 24 16Z'
        : 'M23 14C33 21 22 28 6 22Q9 19 15 19C21 20 24 18 23 14Z', shadeHex(mid,.64)) +
      path(slim ? 'M24 16C29 23 19 24 10 22C21 23 25 21 24 16Z'
        : 'M23 14C28 20 21 24 10 21Q13 19 17 19.6Q24 20 23 14Z', mixHex(mid,light,.35)) +
      (slim ? '' : path('M6 22Q9 19 15 19L13 20.5L15 21L11 23.4Z', pale)) + '</g>';
  }
  // Draw a single continuous curl from the rump to the muzzle.
  if (resting && !curledTail && ['cat','wolf','pup','squirrel'].includes(sprite)) {
    const slim = sprite === 'cat' || sprite === 'pup';
    body += path(slim
      ? 'M24 16C27 17 27 21 23 22.5C19 24.3 11 24 8 22.6Q7 21.5 9 21.3C14 21.7 24 22.4 24 16Z'
      : 'M23 14.8C28 17 27 22 22 23.2Q14 25.4 6 21.8Q9 19.6 15 19.9C21 20.3 24 18.6 23 14.8Z', shade);
    if (!slim) {
      body += path('M6 21.8Q9 19.6 15 19.9L13 21.2L14.5 21.4L12.1 23.1Q9 23.1 6 21.8Z', pale);
    }
  }
  const gid = `pt${sprite}${resting ? 'r' : 'w'}_`;
  const defs = `<defs>` +
    `<linearGradient id="${gid}fur" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${light}"/><stop offset=".55" stop-color="${mid}"/><stop offset="1" stop-color="${shade}"/></linearGradient>` +
    `<radialGradient id="${gid}sh" cx="50%" cy="50%" r="50%"><stop stop-color="#1d1620" stop-opacity=".42"/><stop offset="1" stop-color="#1d1620" stop-opacity="0"/></radialGradient>` +
    `</defs>`;
  return `${defs}<g shape-rendering="geometricPrecision" data-painted-pet="${sprite}"><ellipse cx="14" cy="22.8" rx="11.5" ry="2.0" fill="url(#${gid}sh)"/><g class="pet-body"><g class="pet-gesture">${body.replaceAll(`fill="${mid}"`, `fill="url(#${gid}fur)"`)}</g></g></g>`;
}

// Portal poses show the back of the head and put tails and folded wings in the foreground.
export function paintPetFromBehind({ sprite, color }: Pet, camp = false) {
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
          : 'M9 11Q8 7 8.5 4Q11 5 13 8H16Q18 5 21 4Q21 9 20 11Z';
      const antlers = sprite === 'deer'
        ? '<path d="M11 9 8 5 7 1M8 5 5 3M17 9 20 5 21 1M20 5 23 3" fill="none" stroke="#99765e" stroke-width="1.15" stroke-linecap="round"/>'
        : '';
      let tail = '';
      if (sprite === 'bunny' || sprite === 'bear') {
        tail = dot(14, 22.5, sprite === 'bunny' ? 2.2 : 1.8, sprite === 'bunny' ? light : shade);
      } else if (sprite === 'squirrel') {
        tail = path('M13 22C16 20 17 23 20 21Q25 19 26 22C27 25 17 26 13 23Z', shade);
      } else if (sprite === 'cat' || sprite === 'wolf' || (camp && (sprite === 'fox' || sprite === 'pup'))) {
        tail = path('M13 22Q14 21 16 22Q20 24 24 22Q27 21 26 23Q21 26 13 23Z', shade);
      }
      body = antlers + `<g class="rear-ears">${path(ears, shade)}</g>` +
        path('M7 21Q6 17 10 14Q7 11 11 8Q15 6 19 9Q22 12 18 15Q23 19 20 22Q14 24 7 21Z', base) +
        path('M10 17Q14 15 18 16L20 21Q14 23 9 21Z', light) +
        (sprite === 'deer' ? dot(11, 18, .65, '#ead1b1') + dot(15, 17.5, .65, '#ead1b1') + dot(18, 19, .65, '#ead1b1') : '') +
        (tail ? `<g class="rear-tail">${tail}</g>` : '');
      break;
    }
    case 'bird':
      body = '<g class="bird-head">' + path(sprite === 'owl' ? 'M8 12 8 5 12 8Q15 6 18 8L22 5 21 13Z' : 'M8 13Q8 7 14 7Q20 7 21 12L19 15Z', base) + '</g>' +
        path('M10 12Q15 10 19 12Q23 16 21 20L17 21Q14 23 10 20Q7 18 10 12Z', shade) +
        `<g class="rear-tail">${path('M12 21L16 20 19 24 14 24Z', shade)}</g>` +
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
        `<g class="rear-tail">${path('M12 22Q14 20 17 22Q21 24 26 21Q25 25 19 25Q14 25 12 22Z', shade)}</g>` +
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

  if (shapes[sprite] === 'mammal') {
    body += path('M10 11Q14 14 19 10Q15 18 10 11',shade) +
      path('M10 16Q15 18 18 17Q14 20 10 16',base);
    if (sprite === 'pup') body += path('M10 6Q4 8 8 14L11 10ZM18 6Q24 7 21 14L18 10Z',shade);
    if (sprite === 'wolf') body += path('M8 12L14 15 20 12 18 16 14 18 10 16Z',light);
  } else if (sprite === 'snowman' || sprite === 'scarecrow') {
    body += path('M10 5L19 4 20 6 10 7Z','#ae6355');
  } else if (sprite === 'axolotl') {
    body += path('M10 12L3 9 6 13 3 14 9 15ZM19 13L25 8 23 13 26 14 20 15Z','#da8893');
  } else {
    body += path('M10 17Q15 20 18 16Q15 24 10 17',shade) + path('M11 16Q13 17 16 16Q14 19 11 16',light);
  }
  return `<g data-painted-pet-rear="${sprite}"><ellipse cx="14" cy="23" rx="13" ry="2" fill="#211622" opacity=".32"/><g class="focus-pet-idle"><g class="pet-gesture">${body}</g></g></g>`;
}
