import { PixelGrid, mixHex } from './PixelGrid';

type BadgeArt = { color: string; glyph: readonly string[] };
const DAILY: Record<string, BadgeArt> = {
  'dc-habit-3': { color: '#b598f1', glyph: [
    '.....w.....', '..........', '.w...c...w.', '.cc..w..cc.', '.cccwwwccc.',
    '.cwwcccwwc.', '.ccwwwwwcc.', '.ccccccccc.', '..ddddddd..',
  ] },
  'dc-habit-5': { color: '#f3bb64', glyph: [
    '......w..', '.....ww..', '....wcc..', '...wcc...', '..wcc....',
    '.wccccc..', '...ccd...', '..ccd....', '..cd.....', '.d.......',
  ] },
  'dc-priority-a': { color: '#f39663', glyph: [
    '.ww.....ww.', '.dww...wwd.', '..dwc.cwd..', '...dwwwd...', '....cwc....',
    '...cwcwc...', '..cdw.wdc..', '.ccw...wcc.', '..d.....d..',
  ] },
  'dc-todo-2': { color: '#83d7bd', glyph: [
    '..dddddd..', '.dwwwwwwd.', '.dwcwcwwd.', '.dcwcwwwd.', '.dwcwwwwd.',
    '.dwwwwwwd.', '.dwwwwccd.', '.dddddddd.',
  ] },
  'dc-todo-4': { color: '#efc183', glyph: [
    '..wwwwwwd..', '..wcccccd..', '..w.cwwcd..', '..wcwcccd..', '..wcccccd..',
    '..w.cwwcd..', '..wcwcccd..', '..wcccccd..', '..ddddddd..',
  ] },
  'dc-boss-40': { color: '#ed8f9e', glyph: [
    '.cc.cc.cc.', '.ww.ww.ww.', '.cccccccc.', '..cddddd..', '..cwwccd..',
    '..cccccd..', '..c..ccd..', '..c..ccd..', '.ddd.dddd.',
  ] },
  'dc-boss-75': { color: '#ec8c78', glyph: [
    '.......w.', '......ww.', '.....ww..', '....wcd..', '...wcd...',
    '..wcd....', '.ccw.....', '..dcd....', '.dd..d...',
  ] },
  'dc-clean-1': { color: '#7bd8a5', glyph: [
    '......w...', '.....cc...', '.....ccc..', '..c.cccd..', '..ccwccd..',
    '.ccwwccdd.', '.cwwwwcdd.', '..cwwcdd..', '...dddd...',
  ] },
  'dc-focus-25': { color: '#88c9fb', glyph: [
    '.cwwwwc.', '.dddddd.', '..wccd..', '...cd...', '...w....',
    '...cd...', '..cccd..', '.cwwwwc.', '.dddddd.',
  ] },
  'dc-explore-1': { color: '#76d4ba', glyph: [
    '....c....', '....c....', '..c.w.c..', '...wcc...', 'ccwcwcdcc',
    '...ccd...', '..c.d.c..', '....c....', '....c....',
  ] },
};

const WEEKLY: Record<string, BadgeArt> = {
  focus: { color: '#c19cf1', glyph: [
    '....w....', '...wcw...', '..wcccw..', '.wccdccw.', 'wccdwcccd',
    '.ccdcccd.', '..cccd..', '...cd...', '....d....',
  ] },
  quests: { color: '#f5cb91', glyph: [
    '.ccw...wcc.', 'cwwwc.cwwwc', 'cwddccwddwc', 'cwwwccwwwwc', 'cwddccwddwc',
    'cwwwccwwwwc', 'ccwwccwwccd', '.dcccdccdd.',
  ] },
  streak: { color: '#78d6a2', glyph: [
    '.....w.....', '....wc.....', '....wcc....', '..w.cccc...', '..ccccccd..',
    '.cccwcccdd.', '.ccwwwccdd.', '..cwwwcdd..', '...ccddd...',
  ] },
  boss: { color: '#ec8b9b', glyph: [
    '.c......cc.', '.cc...ccdd.', '.cwcccd....', '..cccwwd...', '.ccdccddd..',
    '...ccccw...', '..cdccdd...', '.cddcddd...', '.dddd......',
  ] },
  vanguard: { color: '#f5a65f', glyph: [
    '......www..', '.....wwcc..', '....wwcd...', '...wwcd....', '..wwcd.....',
    '..wcd.c....', '.ccd.cwc...', '..c.ccd....', '.c.d.......', 'dd.........',
  ] },
  champion: { color: '#f3918d', glyph: [
    '.dwwwwwd.', 'dwwwwwwwd', 'dcccccccd', '.ddddddd.', '...ccc...', '...cwd...',
    '...cwd...', '...cwd...', '..cccdd..',
  ] },
  explorer: { color: '#7ddcbd', glyph: [
    '....c....', '..ccwcc..', '.c..w..c.', '.c.wc..c.', 'c.wwd..dc', '.c.cd..d.',
    '.c.d...d.', '..ccddd..', '....d....',
  ] },
  mastery: { color: '#79c9ff', glyph: [
    '.....w.....', '....wcw....', '...wcccw...', '..wwcccd...', '.wwccdcdd..',
    '..wccdcdd..', '...wccdd...', '....cdd....', '.....d.....',
  ] },
};

export function buildChallengeMedallion(id: string, weekly: boolean, completed: boolean) {
  const { color, glyph } = (weekly ? WEEKLY : DAILY)[id] ?? DAILY['dc-explore-1'];
  const g = new PixelGrid(32, 32);
  const gold = completed ? '#ffda8b' : '#c99559';
  const rim = weekly ? gold : mixHex(color, '#241a31', .27);
  const edge = mixHex(rim, '#160f20', .62);
  const frame: [number, number][] = weekly
    ? [[7, 3], [25, 3], [29, 7], [29, 23], [25, 27], [20, 27], [16, 30], [12, 27], [7, 27], [3, 23], [3, 7]]
    : [[11, 3], [21, 3], [25, 5], [28, 9], [29, 12], [29, 20], [28, 23], [25, 27], [21, 29], [11, 29], [7, 27], [4, 23], [3, 20], [3, 12], [4, 9], [7, 5]];
  g.poly(frame, edge);
  g.poly(frame.map(([x, y]) => [16 + (x - 16) * .9, 16 + (y - 16) * .9]), rim);
  g.poly(frame.map(([x, y]) => [16 + (x - 16) * .76, 16 + (y - 16) * .76]), '#120e1c');
  g.ellipse(16, 15, 8, 8, mixHex(color, '#171021', .78));
  g.box(10, 5, 12, 1, mixHex(rim, '#fff2d6', .56));
  g.box(8, 6, 2, 1, mixHex(rim, '#fff2d6', .39));
  g.box(21, 26, 3, 1, edge);

  const palette = { c: color, w: mixHex(color, '#fff9e9', .75), d: mixHex(color, '#291b38', .44) };
  const scale = 1.25;
  const glyphWidth = Math.max(...glyph.map((row) => row.length));
  const left = 16 - glyphWidth * scale / 2;
  const top = 15.5 - glyph.length * scale / 2;
  glyph.forEach((row, y) => [...row].forEach((pixel, x) => {
    if (pixel !== 'c' && pixel !== 'w' && pixel !== 'd') return;
    const px = Math.round(left + x * scale);
    const py = Math.round(top + y * scale);
    g.box(px, py, Math.round(left + (x + 1) * scale) - px, Math.round(top + (y + 1) * scale) - py, palette[pixel]);
  }));
  if (weekly || completed) {
    g.set(16, 25, completed ? '#fff1aa' : rim);
    g.box(15, 26, 3, 1, completed ? '#ffe095' : rim);
    g.set(16, 27, edge);
  }

  return g.toSvgRects();
}
