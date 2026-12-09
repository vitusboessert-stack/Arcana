import type { ClassName } from '../types/arcana';
import { PixelGrid } from './PixelGrid';

export function buildClassRelic(className: ClassName) {
  const grid = new PixelGrid(32, 32);

  switch (className) {
    case 'Knight': {
      // The oathstone: an enamel kite shield locked into a brass reliquary.
      grid.poly([[4, 8], [16, 3], [28, 8], [27, 21], [23, 26], [16, 30], [9, 26], [5, 21]], '#976044');
      grid.poly([[6, 9], [16, 5], [26, 9], [25, 20], [21, 25], [16, 28], [10, 24], [7, 20]], '#f5cb78');
      grid.poly([[8, 11], [16, 7], [24, 11], [23, 20], [19, 25], [16, 26], [11, 23], [9, 19]], '#244575');
      grid.poly([[16, 7], [24, 11], [23, 20], [19, 25], [16, 26]], '#3a679c');
      grid.poly([[16, 10], [21, 16], [16, 23], [11, 16]], '#81d4ff');
      grid.poly([[16, 10], [16, 18], [11, 16]], '#e6fbff');
      grid.poly([[16, 18], [21, 16], [16, 23]], '#418bc5');
      for (const [x, y] of [[7, 10], [24, 10], [15, 26]]) grid.set(x, y, '#fff0bd');
      break;
    }
    case 'Mage':
      // An orrery with a violet crystal suspended between its rings.
      grid.ellipse(16, 13, 12, 9, '#8153b2');
      grid.ellipse(16, 13, 9, 6, '#20132f');
      grid.poly([[16, 4], [22, 12], [16, 22], [10, 12]], '#a66ef5');
      grid.poly([[16, 4], [16, 16], [10, 12]], '#e5c4ff');
      grid.line(5, 17, 26, 9, '#edb76b');
      grid.box(15, 22, 3, 5, '#936342');
      grid.box(10, 27, 13, 2, '#c58a56');
      grid.box(12, 26, 9, 1, '#f2c07e');
      grid.box(5, 7, 2, 2, '#f7d893');
      break;
    case 'Healer':
      // A living seed inside a brass-and-glass lantern.
      grid.poly([[9, 8], [23, 8], [27, 14], [24, 26], [8, 26], [5, 14]], '#907044');
      grid.poly([[10, 10], [22, 10], [24, 15], [21, 24], [11, 24], [8, 15]], '#244839');
      grid.box(13, 4, 6, 4, '#e1be73');
      grid.box(15, 5, 2, 2, '#52394f');
      grid.line(15, 24, 15, 14, '#c7ff9f');
      grid.poly([[15, 20], [9, 17], [9, 14], [14, 16]], '#84d28b');
      grid.poly([[15, 17], [19, 12], [23, 12], [20, 17]], '#aafaad');
      grid.line(8, 25, 23, 25, '#f5d692');
      grid.box(10, 27, 13, 2, '#b28950');
      break;
    case 'Rogue':
      // A moonstone lockpick set tucked into a folding case.
      grid.poly([[3, 14], [16, 8], [28, 13], [29, 23], [16, 29], [3, 24]], '#52405f');
      grid.poly([[5, 15], [16, 10], [26, 14], [26, 21], [16, 26], [5, 22]], '#302237');
      grid.line(6, 19, 21, 12, '#a08ab7', 2);
      grid.line(10, 22, 24, 15, '#c5b3d4', 2);
      grid.line(15, 24, 25, 19, '#dfc8e9');
      grid.poly([[17, 2], [12, 9], [15, 14], [21, 12], [16, 11], [14, 7]], '#ffc4df');
      grid.box(15, 26, 3, 2, '#c48283');
      break;
    case 'Bowman':
      // A feathered wayfinder with a jade compass needle.
      grid.poly([[13, 6], [18, 3], [23, 4], [22, 8], [17, 12], [12, 15], [9, 16]], '#bacd8b');
      grid.line(9, 17, 21, 5, '#78844d');
      grid.ellipse(17, 20, 11, 9, '#724e42');
      grid.ellipse(17, 19, 10, 8, '#d6a769');
      grid.ellipse(17, 19, 7, 6, '#314139');
      grid.poly([[22, 13], [19, 22], [12, 25], [15, 17]], '#a8eb96');
      grid.poly([[17, 19], [19, 22], [12, 25]], '#66795a');
      grid.set(17, 19, '#f7edb3');
      break;
  }

  grid.applyOutline();
  return grid.toSvgRects();
}
