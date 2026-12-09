import type { BossArtKind } from '../types/arcana';
import { PixelGrid, shadeHex } from './PixelGrid';
import { bossArtFor } from './worldSprites';

type Vertex = [x: number, y: number, z: number];
type Point = [x: number, y: number];
type Face = { vertices: Vertex[]; color: string; emissive: boolean };
const WIDTH = 256;
const HEIGHT = 224;

function makeModel(kind: BossArtKind): Face[] {
  const faces: Face[] = [];
  function solid(front: Point[], back: Point[], near: number, far: number, color: string, emissive = false) {
    const a = front.map<Vertex>(([x, y]) => [x, y, near]);
    const b = back.map<Vertex>(([x, y]) => [x, y, far]);
    faces.push({ vertices: a, color, emissive }, { vertices: b.slice().reverse(), color, emissive });
    a.forEach((point, i) => {
      const j = (i + 1) % a.length;
      faces.push({ vertices: [point, b[i], b[j], a[j]], color, emissive });
    });
  }
  function plate(shape: Point[], z: number, depth: number, color: string, emissive = false) {
    solid(shape, shape, z, z - depth, color, emissive);
  }
  function block(x: number, y: number, w: number, h: number, z: number, depth: number, color: string, emissive = false) {
    plate([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], z, depth, color, emissive);
  }
  function bevel(x: number, y: number, w: number, h: number, z: number, depth: number, color: string) {
    function ring(inset: number, corner: number): Point[] {
      const l = x + inset, r = x + w - inset;
      const t = y + inset, b = y + h - inset;
      return [[l + corner, t], [r - corner, t], [r, t + corner], [r, b - corner],
        [r - corner, b], [l + corner, b], [l, b - corner], [l, t + corner]];
    }
    const edge = Math.min(w, h) * .17;
    const inset = Math.min(1.7, edge * .7);
    const rim = ring(0, edge);
    solid(ring(inset, edge - inset * .55), rim, z, z - 2, color);
    plate(rim, z - 2, depth - 2, color);
  }

  function jewel(x: number, y: number, z: number, tint: string, radius = 4) {
    const rim: Point[] = [[x, y - radius], [x + radius, y], [x, y + radius], [x - radius, y]];
    solid(rim.map(([u, v]) => [(u + x) / 2, (v + y) / 2]), rim, z + 2, z, tint);
    plate(rim, z, 2, tint);
  }
  function visor(x: number, y: number, z: number, color: string, cyclops = false) {
    block(x, y, 16, 5, z, 1, '#161020');
    block(x + 2, y + 1, cyclops ? 12 : 5, 2, z + 1, 1, color, true);
    if (!cyclops) block(x + 9, y + 1, 5, 2, z + 1, 1, color, true);
  }
  function horns(z: number, tint: string) {
    for (const sign of [-1, 1]) {
      const base: Point[] = [[8, 17], [12, 13], [18, 10], [19, 13], [15, 19]];
      const tip: Point[] = [[12, 13], [17, 7], [22, 3], [21, 10], [18, 13]];
      plate(base.map(([x, y]) => [x * sign, y]), z, 5, tint);
      solid(tip.map(([x, y]) => [x * sign, y]),
        tip.map(([x, y]) => [(x - .6) * sign, y + .5]), z, z - 2.5, shadeHex(tint, 1.08));
    }
  }

  if (kind === 'golem' || kind === 'titan' || kind === 'cyclops') {
    const stone = { golem: '#647a8b', titan: '#765049', cyclops: '#956453' }[kind];
    const metal = kind === 'cyclops' ? '#738397' : stone;
    const eye = kind === 'golem' ? '#72daff' : kind === 'titan' ? '#ffaa54' : '#ff534c';
    bevel(-22, 32, 44, 37, 9, 21, stone);
    bevel(-34, 30, 17, 26, 10, 18, metal);
    bevel(17, 30, 17, 26, 10, 18, metal);
    for (const x of [-34, 17]) {
      bevel(x + 2.5, 33, 12, 19, 10.8, 3.5, shadeHex(metal, 1.12));
      const rivet = kind === 'cyclops' ? '#bcb09a' : shadeHex(stone, 1.4);
      block(x + 5, 36, 1.4, 1.4, 11.1, 1, rivet);
      block(x + 11, 48, 1.4, 1.4, 11.1, 1, rivet);
    }
    block(-30, 54, 11, 18, 8, 14, stone);
    block(19, 54, 11, 18, 8, 14, stone);
    bevel(-14, 14, 28, 23, 12, 21, stone);
    if (kind !== 'golem') horns(1, kind === 'titan' ? '#c1c6d1' : '#ead1a0');
    bevel(-10, 20, 20, 10, 12.7, 3.5, shadeHex(stone, .8));
    visor(-8, 23, 13.2, eye, kind === 'cyclops');
    if (kind === 'cyclops') block(-2, 24.2, 4, .7, 14.5, .5, '#ffc07d', true);
    if (kind === 'cyclops') {
      block(-9, 31, 18, 2, 13, 1, '#553530');
      block(-8, 29, 2, 3, 14, 1, '#e5c4a0');
      block(6, 29, 2, 3, 14, 1, '#e5c4a0');
    }
    bevel(-13, 43, 26, 13, 11, 5, shadeHex(stone, .73));
    jewel(0, 49, 12, eye);
  } else if (kind === 'wyrm' || kind === 'hydra') {
    const fire = kind === 'wyrm';
    const scales = fire ? '#a93730' : '#655292';
    const horn = fire ? '#ffc274' : '#cbb4ea';
    if (fire) {
      plate([[-7, 40], [-34, 10], [-31, 27], [-17, 48]], -3, 3, '#98342a');
      plate([[7, 40], [34, 10], [31, 29], [16, 48]], -3, 3, '#b7432e');
      plate([[11, 36], [31, 15], [27, 28], [16, 42]], -2, 1, '#e88a47');
      plate([[-16, 63], [16, 61], [32, 52], [29, 67], [9, 72]], 0, 6, scales);
    }
    bevel(-18, 40, 36, 31, 8, 17, scales);
    const heads = fire ? [[0, 16]] : [[-19, 23], [19, 21], [0, 9]];
    for (const [x, y] of heads) {
      bevel(x - 5, y + 12, 10, 48 - y, 6, 12, scales);
      plate([[x - 9, y + 4], [x - 11, y - 5], [x - 3, y + 1]], 1, 4, horn);
      plate([[x + 3, y + 1], [x + 11, y - 5], [x + 9, y + 4]], 1, 4, horn);
      bevel(x - 9, y, 18, 16, 10, 16, scales);
      visor(x - 8, y + 5, 10.5, horn);
      bevel(x - 8, y + 10, 16, 8, 15, 8, shadeHex(scales, .86));
      block(x - 6, y + 14, 2, 2, 15.5, 1, '#24121b');
      block(x + 4, y + 14, 2, 2, 15.5, 1, '#24121b');
    }
  } else if (kind === 'kraken') {
    const skin = '#336e72';
    for (const [x, y] of [[-30, 20], [-22, 42], [30, 21], [23, 43]]) {
      const side = Math.sign(x);
      plate([[x - 3, y], [x + 3, y], [x + 4, y + 18], [x - 4, y + 18]], 2, 7, skin);
      plate([[x - 4, y + 16], [x + 4, y + 16], [side * 13 + 5, 68], [side * 13 - 5, 68]], 3, 8, skin);
      jewel(x, y + 10, 3, '#80bdb2', 2);
    }
    bevel(-17, 12, 34, 48, 12, 23, skin);
    bevel(-21, 28, 42, 15, 9, 19, '#32615f');
    visor(-8, 32, 13, '#86ffde');
    plate([[-9, 43], [9, 43], [5, 55], [-5, 55]], 13, 2, '#132a36');
    block(-5, 44, 2, 4, 14, 1, '#a7d7c8');
    block(3, 44, 2, 4, 14, 1, '#a7d7c8');
  } else {
    const palette = {
      reaper: ['#533579', '#9c84bd', '#f094fb'],
      warlock: ['#563777', '#d2b9c9', '#77dcfc'],
      plaguelich: ['#43594c', '#d8d1b3', '#a3ff6e'],
      lich: ['#344867', '#b0ccd9', '#71dcf4'],
      shadowblade: ['#3b304c', '#a386a4', '#fa647d'],
    };
    const [robe, steel, magic] = palette[kind];
    const blade = kind === 'reaper' || kind === 'shadowblade';
    plate([[-15, 33], [15, 33], [23, 69], [-21, 69]], 4, 19, robe);
    bevel(-22, 29, 44, 14, 8, 16, shadeHex(robe, 1.16));
    bevel(-26, 33, 11, 22, 7, 11, robe);
    bevel(15, 33, 11, 22, 7, 11, robe);
    plate([[-13, 19], [-10, 12], [0, 7], [10, 12], [13, 19], [13, 34], [-13, 34]], 12, 20, robe);
    if (kind === 'warlock' || kind === 'plaguelich') horns(1, steel);
    const masked = blade;
    plate([[-9, 20], [9, 20], [10, 30], [5, 34], [-5, 34], [-10, 30]], 13, 2, masked ? '#100a1c' : steel);
    visor(-8, 23, 14, magic);
    if (!masked) block(-4, 31, 8, 2, 14, 1, '#382c42');
    block(-15, 47, 30, 3, 5, 2, '#50394b');
    jewel(0, 39, 9, magic);
    jewel(0, 48, 7, steel, 3);

    if (kind === 'reaper') {
      plate([[-29, 67], [-26, 12], [-23, 12], [-26, 67]], 15, 3, '#886348');
      plate([[-29, 13], [-25, 9], [-11, 2], [-5, 3], [-12, 9], [-24, 16]],
        16, 4, '#a2a3be');
      plate([[-11, 2], [5, 2], [13, 7], [16, 13], [7, 8], [-12, 9]], 16, 4, '#c2c6db');
      jewel(-25, 13, 17, '#ab63f1', 4);
      bevel(-29, 42, 8, 7, 18, 7, steel);
    } else if (kind === 'shadowblade') {
      plate([[17, 49], [32, 25], [35, 18], [36, 29], [23, 51]], 14, 3, steel);
      plate([[17, 52], [15, 49], [24, 51], [25, 54]], 15, 3, '#8e594f');
    } else {
      block(-29, 37, 3, 32, 10, 4, steel);
      jewel(-27, 31, 11, magic, 6);
      if (kind === 'plaguelich') jewel(25, 43, 11, magic, 6);
    }
  }
  return faces;
}

const yaw = -0.5;
const pitch = 0.13;
function project([x, y, z]: Vertex): Vertex {
  const horizontal = x * Math.cos(yaw) + z * Math.sin(yaw);
  const depth = z * Math.cos(yaw) - x * Math.sin(yaw);
  return [WIDTH / 2 + horizontal * 3.1, 12 + (y * Math.cos(pitch) + depth * Math.sin(pitch)) * 2.8,
    depth * Math.cos(pitch) - y * Math.sin(pitch)];
}

export function buildBossPortrait(index: number, art?: BossArtKind) {
  const grid = new PixelGrid(WIDTH, HEIGHT);
  const depthBuffer = new Float32Array(WIDTH * HEIGHT).fill(-Infinity);
  for (const face of makeModel(bossArtFor(index, art))) {
    const [a, ...rest] = face.vertices.map(project);
    for (let i = 0; i < rest.length - 1; i++) {
      const b = rest[i];
      const c = rest[i + 1];
      const [ux, uy, uz] = b.map((coordinate, axis) => coordinate - a[axis]);
      const [vx, vy, vz] = c.map((coordinate, axis) => coordinate - a[axis]);
      const nx = uy * vz - uz * vy;
      const ny = uz * vx - ux * vz;
      const nz = ux * vy - uy * vx;
      if (Math.abs(nz) < 0.001) continue;
      // Undo the viewport scale before lighting the camera-space normal.
      const normalX = nx * 3.1 * Math.sign(nz);
      const normalY = ny * 2.8 * Math.sign(nz);
      const normalZ = Math.abs(nz);
      const length = Math.hypot(normalX, normalY, normalZ);
      const key = Math.max(0, (-.44 * normalX - .66 * normalY + .61 * normalZ) / length);
      const fill = Math.max(0, (.84 * normalX - .32 * normalY + .44 * normalZ) / length);
      const color = face.emissive ? face.color : shadeHex(face.color, .43 + .68 * key + .19 * fill);
      const minX = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0])));
      const maxX = Math.min(WIDTH - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
      const minY = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1])));
      const maxY = Math.min(HEIGHT - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          const px = x + .5 - a[0];
          const py = y + .5 - a[1];
          const u = (px * vy - py * vx) / nz;
          const v = (ux * py - uy * px) / nz;
          if (u < 0 || v < 0 || u + v > 1) continue;
          const depth = a[2] + u * uz + v * vz;
          const offset = y * WIDTH + x;
          if (depth <= depthBuffer[offset]) continue;
          depthBuffer[offset] = depth;
          grid.set(x, y, color);
        }
      }
    }
  }
  grid.applyOutline('#211822');
  // Batch horizontal spans by color to keep the higher resolution out of the DOM node count.
  const paths = new Map<string, string[]>();
  for (let y = 0; y < HEIGHT; y++) {
    for (let x = 0; x < WIDTH;) {
      const color = grid.get(x, y);
      let end = x + 1;
      while (end < WIDTH && grid.get(end, y) === color) end++;
      if (color) {
        const spans = paths.get(color) ?? [];
        spans.push(`M${x} ${y}h${end - x}v1H${x}z`);
        paths.set(color, spans);
      }
      x = end;
    }
  }
  return {
    width: WIDTH,
    height: HEIGHT,
    rects: Array.from(paths, ([color, spans]) => `<path fill="${color}" d="${spans.join('')}"/>`).join(''),
  };
}
