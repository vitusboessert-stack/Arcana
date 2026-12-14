import type { BossArtKind } from '../types/arcana';

const rotation: BossArtKind[] = ['wyrm', 'cyclops', 'plaguelich', 'golem', 'hydra', 'lich', 'warlock', 'kraken', 'shadowblade', 'titan', 'reaper'];
const paint = (color: string, shape: string) => `<path fill="${color}" d="${shape}"/>`;
const seam = (color: string, shape: string) => `<path fill="none" stroke="${color}" stroke-width=".8" stroke-linecap="round" stroke-linejoin="round" d="${shape}"/>`;

type Palette = [shadow: string, base: string, light: string, accent: string];

function caster([shadow, base, light, accent]: Palette, crown: string, relic: string) {
  return paint(shadow, 'M19 62L25 33Q26 26 34 22L48 21Q56 25 57 34L65 61L53 64L43 59L29 64Z') +
    paint(base, 'M30 27L42 31L49 25L54 33L59 58L48 54L41 60L34 54L23 59Z') +
    paint(light, 'M31 28L38 32L32 44L28 55L24 57ZM50 27L54 33L55 43L49 36Z') +
    paint(shadow, 'M21 45L15 41L18 35L23 38L27 29L32 31L28 43ZM56 31L63 37L67 31L72 33L69 43L64 47L56 42Z') +
    paint('#a89c95', 'M17 37L15 34L17 30L19 32L22 32L22 36L19 39ZM66 33L66 29L69 27L72 28L73 31L70 35Z') +
    crown +
    paint('#26232c', 'M34 14L43 12L49 17L46 26L39 29L34 24Z') +
    paint('#a89b9d', 'M35 17L42 15L47 18L45 22L42 21L41 25L38 25L37 22L35 22Z') +
    paint(accent, 'M36 19L39 18L39 19.5L36 20ZM42 18L46 18L45 19.4L42 19.4Z') +
    seam(accent, 'M32 29L42 34L50 29M42 36L40 42L43 46L41 52') + relic;
}
function sentinel([shadow, base, light, accent]: Palette, crest: string, detail: string) {
  return paint(shadow, 'M18 57L23 34L30 26L34 23L32 13L38 8L47 9L52 15L49 24L57 28L65 37L66 54L59 58L53 49L54 63L42 63L39 52L35 63L23 63Z') +
    paint(base, 'M23 33L32 27L41 29L51 25L57 34L54 42L49 40L52 56L45 59L40 47L35 59L26 58L29 43L22 46L18 41Z') +
    paint(light, 'M23 33L31 28L35 32L29 37L21 38ZM46 30L52 27L58 34L54 37ZM33 35L40 33L47 35L43 45L34 46Z') +
    paint(base, 'M34 15L40 10L47 11L51 16L48 23L42 27L35 23Z') +
    paint(light, 'M34 15L40 10L47 11L46 15L39 16L35 20Z') +
    paint(shadow, 'M35 18L48 16L47 20L40 22L36 21Z') +
    crest + detail +
    seam(accent, 'M25 35L31 31M47 29L52 29M35 46L41 45L46 43');
}
function serpent([shadow, base, light, accent]: Palette, crest: string) {
  return paint(shadow, 'M7 47Q11 55 21 52Q34 46 42 48Q57 54 62 44Q67 36 58 31L50 30L44 25L49 14L63 10L73 18L72 27L66 31Q77 39 69 51Q63 62 50 61L31 57Q15 65 7 55Z') +
    paint(base, 'M9 49Q17 56 26 49Q36 44 45 49Q62 55 66 44Q70 36 61 29L51 28L46 24L51 15L63 12L71 18L69 25L61 28Q76 40 66 51Q60 57 51 56L32 53Q17 62 10 54Z') +
    paint(light, 'M49 19L62 13L69 18L65 21L56 20L52 25L47 24ZM33 49Q42 47 50 52Q58 54 63 50Q58 57 49 55Z') +
    paint(shadow, 'M52 24L67 24L62 27L56 28Z') +
    paint(accent, 'M58 19L64 18L61 21Z') + crest +
    seam(light, 'M63 32L67 35M65 38L69 41M64 46L67 49M24 52L28 53');
}

const bossArt: Record<BossArtKind, () => string> = {
  warlock: () => caster(['#302639', '#574261', '#806282', '#d2badb'],
    paint('#58425f', 'M29 22L30 12L39 4L46 7L53 19L49 27L44 15L39 13L34 18L34 24Z'),
    paint('#85738e', 'M10 24L17 15L25 17L29 25L22 33L13 31Z') +
    paint('#b3b0c2', 'M13 24L18 17L24 19L26 24L21 30L15 29Z') +
    paint('#77819a', 'M13 24L21 22L24 19L26 24L21 30L15 29Z') +
    seam('#ede0df', 'M17 19L17 24L22 27M13 24L19 22L24 24')),
  reaper: () => caster(['#282336', '#4b3b60', '#6e5a80', '#b69bc6'],
    paint('#443451', 'M30 24L31 13L40 6L47 9L52 19L48 26L44 14L37 14L33 23Z'),
    seam('#8c6651', 'M12 61L17 12') + paint('#9b9ba9', 'M17 11Q29 2 42 8Q29 8 20 18Z') +
    paint('#c5bfd0', 'M18 11Q29 4 41 8L29 9L20 14Z')),
  lich: () => caster(['#28313f', '#4b5369', '#697992', '#a8d1d1'],
    paint('#61778a', 'M31 21L30 9L36 13L40 5L44 12L50 8L49 22L45 17L36 17Z'),
    paint('#7d9cae', 'M9 24L11 15L17 12L22 17L20 24L15 29Z') + seam('#d8d1ad', 'M11 20Q16 17 20 20M13 16L17 25')),
  plaguelich: () => caster(['#2d3430', '#485b47', '#717953', '#c2cb8b'],
    paint('#66604f', 'M31 22L27 13L23 7L31 10L36 15L40 9L46 15L52 9L57 8L51 20L48 24L43 14L36 17Z'),
    paint('#a6a873', 'M12 27L16 21L20 27L16 31Z M66 23L70 17L73 23L70 27Z')),
  shadowblade: () => sentinel(['#302630', '#56404c', '#786273', '#c28e83'],
    paint('#402c40', 'M33 21L32 13L40 7L47 9L52 16L48 21L45 16L36 19Z'),
    paint('#ada2ab', 'M9 51L14 38L23 27L20 39L12 52ZM62 47L67 37L74 28L71 42L65 51Z') +
    paint('#846071', 'M34 25Q48 25 65 16L73 17L62 22L46 29Z')),
  cyclops: () => sentinel(['#473a37', '#88705c', '#a88a70', '#e3b887'],
    paint('#d7aa74', 'M35 18Q41 13 48 17Q45 21 41 21Z') + paint('#3c2b2c', 'M40 17L43 16L44 18L42 20L40 19Z'),
    paint('#6e563f', 'M10 48L14 31L12 19L17 13L23 18L20 33L16 49Z')),
  golem: () => sentinel(['#35404a', '#5b7079', '#889895', '#a4c7c7'],
    paint('#a5c4c6', 'M37 18L47 17L45 19L38 20Z'),
    paint('#8eaeb6', 'M38 33L44 38L40 44L35 39ZM19 37L14 28L17 21L23 33ZM56 31L60 23L64 35Z')),
  titan: () => sentinel(['#463433', '#88654e', '#b78c62', '#e3b07b'],
    paint('#b68a62', 'M35 15L32 5L39 11L46 10L53 5L49 16L45 13L40 13Z'),
    paint('#80634e', 'M57 44L61 36L67 18L71 18L66 39L62 49Z') +
    paint('#aa8362', 'M62 15L70 9L77 13L76 23L68 25L61 21Z') + seam('#e0b67e', 'M35 36L41 40L38 45')),
  'bell-knight': () => sentinel(['#413642', '#73657a', '#a59a98', '#d0b386'],
    paint('#dfc797', 'M37 18L46 17L45 18L38 20Z'),
    paint('#695361', 'M8 36Q16 32 25 37L24 48L17 55L10 49Z') +
    seam('#c4a480', 'M17 37L17 51M12 43L22 43M63 55L66 19') +
    paint('#ae8b62', 'M60 26L63 16L68 14L71 18L74 25L68 28Z')),
  'root-colossus': () => sentinel(['#44382e', '#746046', '#998568', '#b4bd81'],
    paint('#80905e', 'M30 17L25 11L21 5L26 7L33 13L37 11L44 13L51 8L56 3L58 6L53 16L47 16Z'),
    paint('#657752', 'M18 44Q21 39 22 33L31 28L33 34L24 39ZM52 29L60 31L64 40L59 43L56 36Z') +
    paint('#aabc80', 'M38 34L45 37L42 44L36 41Z')),
  wyrm: () => paint('#64453e', 'M15 43L4 29L13 30L9 16L25 22L35 31L43 16L57 8L67 8L63 16L75 24L61 29L55 45L62 54L57 60L43 55L28 59L14 54L6 55Z') +
    paint('#996349', 'M13 32L24 29L18 21L30 26L36 37L44 29L48 18L57 13L63 16L71 24L58 26L52 44L47 51L30 53L20 49Z') +
    paint('#c69165', 'M49 19L57 14L63 16L68 21L60 20L55 24L49 25ZM49 31L54 29L50 43L44 49L36 49L42 45Z') +
    paint('#ead29e', 'M55 19L60 18L58 21Z') + seam('#d5a676', 'M53 29L59 27L67 26M46 35L51 36M43 40L49 41'),
  hydra: () => paint('#35364d', 'M16 59L18 42L12 34L6 30L7 20L16 15L22 20L23 31L31 39L34 25L29 18L31 8L40 5L47 11L46 24L43 39L53 34L58 22L66 17L74 22L73 30L64 34L59 48L64 59L49 63L30 60Z') +
    paint('#626184', 'M9 24L16 18L21 22L18 29L25 35L32 43L37 23L34 16L38 9L45 12L43 22L41 44L54 38L62 25L70 21L72 25L64 30L57 46L58 55L45 58L32 55L23 58L25 47L17 35L10 29Z') +
    paint('#9691a9', 'M13 22L17 20L19 23L15 24ZM37 15L42 12L44 14L40 17ZM64 24L68 22L71 24L66 26ZM32 48L41 45L50 47L43 53L36 54Z') +
    paint('#d1bedb', 'M14 25L18 24L16 27ZM38 17L43 16L41 19ZM66 26L70 25L68 28Z'),
  kraken: () => paint('#2b3d48', 'M11 55Q4 47 9 40Q13 34 12 28Q19 30 18 42Q17 48 23 48L29 29L33 15L41 9L49 13L55 26L58 44Q66 49 68 39Q68 29 75 29Q73 35 75 43Q77 54 64 58L50 59L43 64L32 57Q20 62 11 55Z') +
    paint('#526d73', 'M13 49Q14 55 25 53L34 46L33 32L41 22L50 31L53 48L60 53L68 51L64 56L48 56L43 60L34 53L20 57Z') +
    paint('#7a9194', 'M30 27L34 15L41 10L49 14L53 27L47 22L41 23L35 21Z') +
    paint('#26323d', 'M34 27L42 24L49 28L47 35L42 38L35 34Z') +
    paint('#b9cbc2', 'M36 29L40 28L40 30L36 31ZM44 28L48 29L48 30L44 30Z'),
  'reef-serpent': () => serpent(['#29494c', '#497970', '#7da092', '#e1c592'],
    paint('#9b778a', 'M48 18L43 12L48 12L52 6L60 9L55 15ZM21 51L24 43L29 48L36 41L40 48Z')),
  'sun-sphinx': () => paint('#684d40', 'M9 58L13 45L22 36L19 26L22 14L31 8L42 12L46 21L44 32L54 20L68 12L64 26L72 20L67 41L61 45L72 53L71 59L56 60L51 51L29 54L25 61L12 62Z') +
    paint('#ad8257', 'M13 53L18 45L29 41L45 38L54 30L64 19L62 31L68 27L64 38L53 48L59 54L67 55L66 58L58 58L49 49L26 52L22 59L14 59Z') +
    paint('#c69e6e', 'M23 27L25 17L35 14L41 19L42 28L35 36L29 35Z') +
    paint('#4e7778', 'M21 27L21 18L26 12L32 9L42 13L45 21L40 24L37 16L27 19L25 29Z') +
    paint('#755541', 'M28 23L32 24L30 26ZM35 24L40 22L38 25Z') + seam('#e0b986', 'M54 33L62 24M53 38L64 31M51 43L60 39'),
  'astral-manta': () => paint('#343c5e', 'M3 19Q15 22 26 13L39 7L52 12Q64 21 77 19L67 32L57 38L45 36L44 48L51 55L44 64L38 64L34 59L41 54L38 37L23 39L11 30Z') +
    paint('#626d92', 'M7 21Q18 23 29 15L39 10L52 15Q64 22 73 21L61 30L48 31L40 26L29 32L18 32Z') +
    paint('#8994b0', 'M24 22L39 12L54 22L41 28ZM40 37L43 39L42 49L47 55L42 61L39 60L44 55Z') +
    paint('#dad0df', 'M32 21L38 19L36 22ZM43 19L49 21L45 22Z') + seam('#b0a2be', 'M13 24L21 26L26 24M54 25L61 26L67 24'),
};

export function buildPaintedBoss(index: number, art?: BossArtKind) {
  const kind = art ?? rotation[Math.abs(index) % rotation.length] ?? 'wyrm';
  return '<ellipse cx="40" cy="61" rx="33" ry="5" fill="#26202c" opacity=".27"/>' + bossArt[kind]();
}
