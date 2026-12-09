import type { ClassSpecId } from '../types/arcana';
import { mixHex, PixelGrid, shadeHex } from './PixelGrid';

type Hem = 'point' | 'swallow' | 'pennant' | 'square';

const heraldry: Record<ClassSpecId, { cloth: string; thread: string; hem: Hem; sigil: string }> = {
  'knight-vanguard': {
    cloth: '#243561', thread: '#89c7f5', hem: 'point',
    // A gate beneath a crowned battlement.
    sigil: 'x.x.x.x.x.x/xxxxxxxxxxx/.x.xxx.x.x./.xxxxxxxxx./.xx..o..xx./.xx.ooo.xx./.xx.oxo.xx./.xx.oxo.xx./.xxxxxxxxx./..xxxxxxx../...xxxxx...',
  },
  'knight-berserker': {
    cloth: '#612639', thread: '#ffac76', hem: 'swallow',
    // A crowned beast with paired ivory fangs.
    sigil: 'x...x.x...x/xx..xxx..xx/.xxxxxxxxx./.xooxxxoox./..xoxxxox../..xxxxxxxx./..x.xox.x../..o.oxo.o../...xxxxx.../....xxx....',
  },
  'mage-chronomancer': {
    cloth: '#4b2772', thread: '#d9a4ff', hem: 'point',
    sigil: '..xxxxxxx../...xxxxx.../....xox..o./.....x..ooo/....xox..o./...xooox.../..xxxxxxx../.o........./ooo........',
  },
  'mage-pyromancer': {
    cloth: '#643021', thread: '#ffb551', hem: 'swallow',
    sigil: '.....x...../.....xx..../....xxx..../..x.xox.x../..xxxxxxx../.xxxoxoxxx./.xxoooooxx./..xooooox../...xxxxx.../....xxx....',
  },
  'healer-oracle': {
    cloth: '#215340', thread: '#a8efb9', hem: 'square',
    // A rising sun and its reflection.
    sigil: '.....x...../..x..x..x../...x...x.../....ooo..../x..ooooo..x/..ooooooo../xxxxxxxxxxx/..xxxxxxx../....xxx..../.....x.....',
  },
  'healer-warden': {
    cloth: '#1e465c', thread: '#9deae6', hem: 'point',
    // A sanctuary arch sheltering a growing leaf.
    sigil: '....xxx..../...xxoxx.../..xx...xx../..x..o..x../..x.ooo.x../..x.oxo.x../..x..x..x../..x.xxx.x../.xxxxxxxxx./xxxxxxxxxxx',
  },
  'rogue-assassin': {
    cloth: '#462344', thread: '#f198bc', hem: 'pennant',
    // A raven wing crosses a crescent moon.
    sigil: '...oo....../..oo...xxxx/.oo..xxxxxx/.o..xxxxx../.oo...xxxxx/..oo.xxxx../...ooxxx.../.....xxxx../......x.xx./.......x...',
  },
  'rogue-treasure': {
    cloth: '#523827', thread: '#f4cc79', hem: 'pennant',
    // An astrolabe marking the north star.
    sigil: '.....o...../....oxo..../...x.x.x.../..x..x..x../.o...o...o./oxxxoooxxxo/.o...o...o./..x..x..x../...x.x.x.../....oxo..../.....o.....',
  },
  'bowman-sniper': {
    cloth: '#494426', thread: '#f6de84', hem: 'square',
    // A hawk's eye marked with a fletched sight line.
    sigil: 'x....o....x/.x...o...x./..xxxxxxx../.xx..o..xx./xx..ooo..xx/.xx..o..xx./..xxxxxxx../...o.x.o.../..o..x..o../.....x.....',
  },
  'bowman-ranger': {
    cloth: '#344a2a', thread: '#b8dd8b', hem: 'swallow',
    // An oak leaf split by its embroidered central vein.
    sigil: '.....x...../....xox..../..x.xox.x../.xxxoooxxx./..xxoooxx../.xxxoooxxx./..xxoooxx../....xox..../.....x...../.....x.....',
  },
};

const WIDTH = 28;
const HEIGHT = 38;

export function specializationHeraldry(id: ClassSpecId) {
  const { cloth, thread, hem, sigil } = heraldry[id];
  const grid = new PixelGrid(WIDTH, HEIGHT);
  const mark = new PixelGrid(11, 11);
  const edge = shadeHex(thread, .66);
  const motif = mixHex(cloth, thread, .28);
  const shadow = shadeHex(cloth, .62);
  for (let x = 4; x < 24; x++) {
    const inset = Math.min(x - 4, 23 - x);
    const bottom = {
      point: 29 + Math.floor(inset / 2) * 2,
      swallow: 36 - Math.floor(inset / 2) * 2,
      pennant: 36 - Math.floor((23 - x) / 2),
      square: 34,
    }[hem];
    grid.box(x, 5, 1, bottom - 4, inset < 2 ? edge : cloth);
    if (inset === 2 || inset === 3) grid.box(x, 7, 1, bottom - 7, inset === 2 ? motif : shadow);
    grid.set(x, bottom, thread);
    grid.set(x, bottom - 2, inset % 2 ? motif : edge);
    grid.set(x, 8, x % 2 ? motif : edge);
    if (inset > 3 && x % 3 === 0) {
      grid.box(x, 10, 1, 2, motif);
      grid.set(x, bottom - 4, motif);
    }
  }
  sigil.split('/').forEach((row, y) => [...row].forEach((pixel, x) => {
    if (pixel !== '.') mark.set(x, y, pixel === 'o' ? mixHex(thread, '#fff0c8', .63) : thread);
  }));
  grid.blit(mark, 8, 14);
  grid.box(0, 3, 28, 4, '#362434');
  grid.box(1, 2, 26, 4, '#a2653d');
  grid.box(1, 2, 26, 1, '#eab675');
  for (const x of [1, 24]) {
    grid.box(x, 1, 3, 6, '#bd834f');
    grid.box(x, 1, 3, 2, '#f7d197');
  }
  return { banner: grid.toSvgRects(), mark: mark.toSvgRects() };
}
