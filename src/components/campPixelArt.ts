// Deterministic chunky pixel-art RLE builder for Camp mountains, pine forest, tree bark, branches & foliage.
// Mountains and main tree operate on a crisp 120x200 pixel grid (scaled x2 -> 240x400) so every pixel matches camp-*.webp.

export const SKY_WIDTH = 240;
export const SKY_HEIGHT = 400;

function hash2d(x: number, y: number, seed = 1337): number {
  let h = (x * 374761393 + y * 668265263 + seed * 1442695041) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967296;
}

class PixelBuffer {
  readonly w: number;
  readonly h: number;
  readonly data: Uint8Array;

  constructor(w: number, h: number) {
    this.w = w;
    this.h = h;
    this.data = new Uint8Array(w * h);
  }

  set(x: number, y: number, color: number) {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi < 0 || xi >= this.w || yi < 0 || yi >= this.h) return;
    this.data[yi * this.w + xi] = color;
  }

  get(x: number, y: number): number {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi < 0 || xi >= this.w || yi < 0 || yi >= this.h) return 0;
    return this.data[yi * this.w + xi];
  }

  rect(x: number, y: number, rw: number, rh: number, color: number) {
    const x0 = Math.max(0, Math.round(x));
    const y0 = Math.max(0, Math.round(y));
    const x1 = Math.min(this.w, Math.round(x + rw));
    const y1 = Math.min(this.h, Math.round(y + rh));
    for (let yy = y0; yy < y1; yy++) {
      const row = yy * this.w;
      for (let xx = x0; xx < x1; xx++) this.data[row + xx] = color;
    }
  }

  /** Run-length encode all pixels matching `color` into a compact crisp SVG path, optionally scaled by `scale` */
  toPath(color: number, yMin = 0, yMax = this.h, scale = 1): string {
    const parts: string[] = [];
    const startY = Math.max(0, yMin);
    const endY = Math.min(this.h, yMax);
    for (let y = startY; y < endY; y++) {
      const row = y * this.w;
      let x = 0;
      while (x < this.w) {
        if (this.data[row + x] === color) {
          const runStart = x;
          while (x < this.w && this.data[row + x] === color) x++;
          const sx = runStart * scale;
          const sy = y * scale;
          const sw = (x - runStart) * scale;
          parts.push(`M${sx} ${sy}h${sw}v${scale}h-${sw}z`);
        } else {
          x++;
        }
      }
    }
    return parts.join('');
  }
}

// --- 1. SOLID CHISELED 2X-PIXELATED MOUNTAINS (120x180 -> 240x360) & PINE FOREST (240x400) ---
// Zero dot-patterns or checkerboard grids — pure solid pixel rock facets, stepped cliff ledges & sharp ridges.
// Mountain Palette indices:
// 1 = farMtn, 2 = nearMtn, 3 = mtnMid, 4 = mtnLit, 5 = mtnEdge, 6 = mtnSnow
// Pine Palette indices:
// 7 = pineFar, 8 = pineNear, 9 = pineRim, 10 = pineSnow, 11 = pineFarRim
export interface MountainPaths {
  farMtn: string;
  nearMtn: string;
  mtnMid: string;
  mtnLit: string;
  mtnEdge: string;
  mtnSnow: string;
  pineFar: string;
  pineFarRim: string;
  pineNear: string;
  pineRim: string;
  pineSnow: string;
}

function buildPeakProfile(
  gx0: number,
  gx1: number,
  baseGY: number,
  peakGX: number,
  peakGY: number,
  crags: readonly [number, number][]
): number[] {
  const ys: number[] = [];
  for (let gx = gx0; gx < gx1; gx++) {
    const isLeft = gx <= peakGX;
    const span = isLeft ? Math.max(1, peakGX - gx0) : Math.max(1, gx1 - peakGX);
    const t = Math.min(1, Math.abs(gx - peakGX) / span);
    const baseSlope = peakGY + Math.pow(t, 1.08) * (baseGY - peakGY);
    let notch = 0;
    for (const [cx, amp] of crags) {
      const dist = Math.abs(gx - cx);
      if (dist < 7) notch += Math.round((1 - dist / 7) * amp);
    }
    const tooth = ((gx * 5 + (isLeft ? 2 : 1)) % 3) - 1;
    const gy = Math.max(peakGY, Math.min(baseGY, Math.round(baseSlope + notch + tooth * 0.45)));
    ys.push(gy);
  }
  return ys;
}

function drawPixelConifer(
  buf: PixelBuffer,
  cx: number,
  baseY: number,
  h: number,
  bodyCol: number,
  rimCol: number,
  snowCol: number,
  seed: number
) {
  const tipY = baseY - h;
  buf.set(cx, tipY, rimCol || bodyCol);
  buf.set(cx, tipY + 1, bodyCol);
  for (let dy = 2; dy <= h; dy++) {
    const y = tipY + dy;
    const progress = dy / h;
    const tierPhase = (dy + (seed % 3)) % 4;
    const tierBoost = tierPhase === 0 ? -1 : tierPhase === 2 ? 1.4 : tierPhase === 3 ? 2.1 : 0.4;
    const halfW = Math.max(1, Math.round(progress * h * 0.25 + tierBoost));
    const jitterL = hash2d(cx - halfW, y, seed) > 0.65 ? 1 : 0;
    const jitterR = hash2d(cx + halfW, y, seed) > 0.65 ? 1 : 0;
    const xL = cx - halfW - jitterL;
    const xR = cx + halfW + jitterR;
    for (let x = xL; x <= xR; x++) {
      if ((x === xL || x === xR) && tierPhase === 1 && hash2d(x, y, seed + 7) > 0.55) continue;
      buf.set(x, y, bodyCol);
    }
    if (rimCol && halfW >= 2 && tierPhase >= 2) {
      buf.set(xR, y, rimCol);
      if (halfW >= 4) buf.set(xR - 1, y, rimCol);
    }
    if (snowCol && tierPhase === 2 && halfW >= 2) {
      for (let x = cx; x <= xR; x++) {
        if (hash2d(x, y, seed + 19) > 0.35) buf.set(x, y, snowCol);
      }
    }
  }
}

function buildMountainPaths(): MountainPaths {
  // 120x180 grid -> scaled x2 to 240x360
  const mtnBuf = new PixelBuffer(120, 180);

  // 1. Flanking peaks tucked cleanly below the canopy & Moon
  const farLeft = buildPeakProfile(1, 56, 176, 24, 122, [[13, -2], [33, 3], [42, -2]]);
  for (let i = 0; i < farLeft.length; i++) {
    const gx = 1 + i;
    const top = farLeft[i];
    for (let gy = top; gy < 177; gy++) {
      const dy = gy - 122;
      const spine = 24 + (dy < 14 ? Math.floor(dy / 4) : 3 + Math.floor((dy - 14) / 6));
      const depth = gy - top;
      let col = 1; // farMtn shadow
      if (gx >= spine && depth < 14 + ((gx & 1) ? 2 : 0)) {
        col = 3; // solid lit flank
        if (gx >= spine && gx <= spine + 1 && dy < 16) col = 5;
      } else if (gx >= 12 && gx <= 18 && depth < 3) {
        col = 3;
      }
      mtnBuf.set(gx, gy, col);
    }
  }

  const farRight = buildPeakProfile(68, 120, 176, 106, 126, [[86, 2], [96, -2], [112, 2]]);
  for (let i = 0; i < farRight.length; i++) {
    const gx = 68 + i;
    const top = farRight[i];
    for (let gy = top; gy < 177; gy++) {
      const dy = gy - 126;
      const spine = 106 + Math.floor(dy / 5);
      const depth = gy - top;
      let col = 1;
      if (gx >= spine && depth < 14 + ((gx & 1) ? 2 : 0)) {
        col = 3;
        if (gx <= spine + 1 && dy < 16) col = 5;
      } else if (gx >= 94 && gx <= 101 && depth < 3) {
        col = 3;
      }
      mtnBuf.set(gx, gy, col);
    }
  }

  // 2. GRAND CENTRAL PIXEL MOUNTAIN (summit at gx=58, gy=90 -> (116, 180) cleanly below header & left of moon)
  const mainStart = 8;
  const mainEnd = 116;
  const mainBase = 177;
  const mainTop = buildPeakProfile(mainStart, mainEnd, mainBase, 58, 90, [
    [22, -2], [30, 3], [38, -3], [46, 3], [52, -2], [66, 2], [75, -3], [86, 3], [98, -2],
  ]);

  // Jagged stepped main ridge spine
  const spineAt = (dy: number): number => {
    if (dy < 10) return 58 + Math.floor(dy / 3);
    if (dy < 24) return 61 - Math.floor((dy - 10) / 5);
    if (dy < 42) return 58 + Math.floor((dy - 24) / 4);
    if (dy < 60) return 62 + Math.floor((dy - 42) / 5);
    return 65 + Math.floor((dy - 60) / 7);
  };

  for (let i = 0; i < mainTop.length; i++) {
    const gx = mainStart + i;
    const top = mainTop[i];
    for (let gy = top; gy < mainBase; gy++) {
      const dy = gy - 90;
      const spine = spineAt(dy);
      const depth = gy - top;
      let col = 2; // nearMtn dark western shadow

      if (gx < spine) {
        // Western shadow slope: 3 solid stepped diagonal cliff shelves (zero dots!)
        const shelf1 = 108 + (52 - gx) * 0.85;
        const shelf2 = 128 + (38 - gx) * 0.82;
        const shelf3 = 144 + (27 - gx) * 0.78;
        const onS1 = gx >= 39 && gx <= 52 && gy >= shelf1 - 2 && gy <= shelf1 + 4;
        const onS2 = gx >= 24 && gx <= 38 && gy >= shelf2 - 2 && gy <= shelf2 + 3;
        const onS3 = gx >= 14 && gx <= 25 && gy >= shelf3 - 1 && gy <= shelf3 + 3;

        if (onS1 || onS2 || onS3) {
          const sY = onS1 ? shelf1 : onS2 ? shelf2 : shelf3;
          col = gy < sY ? 3 : 1; // crisp solid lit top bevel + solid slate rock face
        } else if (depth <= 1 && gx >= 44) {
          col = gx >= 53 ? 5 : 3; // crisp summit-left rim
        } else if (depth <= 3 && gx >= 50) {
          col = 1;
        }
      } else {
        // Eastern lit slope: solid angular descending rock ridges separated by dark ravines (NO horizontal cutoffs, NO dot grids!)
        col = 1; // solid farMtn base

        const spur1 = spine + 4 + Math.floor(dy * 0.44);
        const spur2 = spine + 10 + Math.floor(Math.max(0, dy - 14) * 0.62);
        const spur3 = spine + 15 + Math.floor(Math.max(0, dy - 26) * 0.75);

        // Angled ridge boundaries (follow diagonal rock geometry rather than flat horizontal lines)
        const maxLitA = 48 - Math.abs(gx - spine) * 1.4;
        const maxMidA = 64 - Math.abs(gx - spine) * 1.1;
        const maxLitB = 46 - Math.abs(gx - spur1) * 1.6;
        const maxMidB = 64 - Math.abs(gx - spur1) * 1.2;
        const maxLitC = 48 - Math.abs(gx - spur2) * 1.7;
        const maxMidC = 64 - Math.abs(gx - spur2) * 1.3;
        const maxMidD = 62 - Math.abs(gx - spur3) * 1.6;

        // Crisp V-shaped dark ravines between rock tongues
        const ravine1 = dy >= 14 && dy < 54 && Math.abs(gx - (spine + 3 + Math.floor((dy - 14) * 0.25))) <= 1;
        const ravine2 = dy >= 22 && dy < 58 && Math.abs(gx - (spine + 8 + Math.floor((dy - 22) * 0.48))) <= 1;
        const ravine3 = dy >= 30 && dy < 60 && Math.abs(gx - (spine + 13 + Math.floor((dy - 30) * 0.64))) <= 1;

        if (ravine1 || ravine2 || ravine3) {
          col = 2; // solid dark shadow gully
        } else if (dy < maxLitA || dy < maxLitB || dy < maxLitC) {
          col = 4; // bright upper granite facet
          if (
            gx === spine ||
            (dy < maxLitB && gx === spur1 + 1) ||
            (dy < maxLitC && gx === spur2 + 1)
          ) {
            col = 5; // crisp ridge crest line
          }
        } else if (dy < maxMidA || dy < maxMidB || dy < maxMidC || dy < maxMidD) {
          col = 3; // solid mid-rock slope
          if (gx === spine && dy < 56) col = 4;
        } else if (depth < 5 && dy < 56) {
          col = depth < 2 ? 4 : 3;
        }

        // Solid low foothill rock outcrops near base (stepped pixel blocks, zero single-pixel dots)
        if (col === 1 && ((gx >= 66 && gx <= 73 && gy >= 146 && gy <= 152) || (gx >= 82 && gx <= 89 && gy >= 150 && gy <= 156))) {
          col = gy <= (gx < 75 ? 147 : 151) ? 3 : 2;
        }
      }

      // Solid jagged summit snow / moonlit alpine crown (gy = 90..124) with sharp rock clefts
      if (gx >= 50 && gx <= 80 && gy <= 126) {
        const snowLimit =
          gx < 56 ? 98 + (56 - gx) * 0.85
          : gx <= 62 ? 117 - Math.abs(gx - 59) * 1.4
          : gx <= 71 ? 119 - Math.abs(gx - 66) * 1.6
          : 120 - (gx - 71) * 1.25;
        const cleft1 = (gx === 61 || gx === 62) && gy >= 102;
        const cleft2 = gx === 69 && gy >= 106;
        const cleft3 = gx === 55 && gy >= 99;
        if (!cleft1 && !cleft2 && !cleft3 && (gx >= 56 || depth <= 2) && gy <= snowLimit) {
          col = gy <= snowLimit - 1 ? 6 : 5;
        }
      }

      mtnBuf.set(gx, gy, col);
    }
  }

  // 3. Layered pixel pine-forest treeline covering y=292..356 (KEPT EXACTLY AS USER LIKED!)
  const pineBuf = new PixelBuffer(SKY_WIDTH, SKY_HEIGHT);
  pineBuf.rect(0, 344, SKY_WIDTH, 56, 7);
  const farTrees: readonly [number, number, number][] = [
    [26, 350, 28], [38, 348, 34], [52, 350, 30], [64, 348, 36], [78, 350, 28],
    [92, 350, 26], [106, 348, 32], [118, 350, 26], [132, 348, 30], [146, 350, 32],
    [160, 348, 36], [174, 348, 40], [190, 346, 46], [206, 346, 52], [222, 346, 58], [235, 346, 64],
  ];
  farTrees.forEach(([cx, by, h], i) => drawPixelConifer(pineBuf, cx, by, h, 7, 11, 0, 500 + i * 17));

  pineBuf.rect(0, 350, SKY_WIDTH, 50, 8);
  const nearTrees: readonly [number, number, number][] = [
    [32, 355, 24], [46, 355, 30], [60, 355, 22], [74, 355, 26], [90, 355, 22],
    [104, 354, 28], [118, 354, 24], [134, 354, 30], [148, 354, 26], [164, 352, 32],
    [180, 353, 27], [196, 354, 34], [212, 354, 44], [228, 354, 54],
  ];
  nearTrees.forEach(([cx, by, h], i) => drawPixelConifer(pineBuf, cx, by, h, 8, 9, 10, 800 + i * 23));

  return {
    farMtn: mtnBuf.toPath(1, 88, 180, 2),
    nearMtn: mtnBuf.toPath(2, 88, 180, 2),
    mtnMid: mtnBuf.toPath(3, 88, 180, 2),
    mtnLit: mtnBuf.toPath(4, 88, 180, 2),
    mtnEdge: mtnBuf.toPath(5, 88, 180, 2),
    mtnSnow: mtnBuf.toPath(6, 88, 180, 2),
    pineFar: pineBuf.toPath(7, 275, 400, 1),
    pineFarRim: pineBuf.toPath(11, 275, 400, 1),
    pineNear: pineBuf.toPath(8, 275, 400, 1),
    pineRim: pineBuf.toPath(9, 275, 400, 1),
    pineSnow: pineBuf.toPath(10, 275, 400, 1),
  };
}

// --- 2. HIGH-DETAIL CHUNKY 2X-PIXELATED TREE TRUNK, BRANCHES, MOSS & PIXEL LEAF ROSETTES (120x190 -> 240x380) ---
export interface TreePaths {
  trunkDark: string;
  trunkMid: string;
  trunkLit: string;
  trunkRim: string;
  leafDark: string;
  leafMid: string;
  leafEdge: string;
  leafTip: string;
  leafFire: string;
  frost: string;
}

function drawPixelBranch(
  buf: PixelBuffer,
  pts: readonly [number, number][],
  rStart: number,
  rEnd: number
) {
  for (let s = 0; s < pts.length - 1; s++) {
    const [x0, y0] = pts[s];
    const [x1, y1] = pts[s + 1];
    const segLen = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= segLen; i++) {
      const localT = i / segLen;
      const globalT = (s + localT) / (pts.length - 1);
      const cx = Math.round(x0 + (x1 - x0) * localT);
      const cy = Math.round(y0 + (y1 - y0) * localT);
      const r = rStart + (rEnd - rStart) * globalT;
      if (r <= 0.65) {
        buf.set(cx, cy, 1);
        buf.set(cx, cy - 1, 3);
      } else {
        const ri = Math.ceil(r);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy > r * r + 0.25) continue;
            let col = 1;
            if (dy < 0 && dx >= 0) col = 3;
            else if (dy === -ri || dx === ri) col = 1;
            else if (Math.abs(dx) < r * 0.7 && Math.abs(dy) < r * 0.7) col = 2;
            if (dy === -ri + 1 && dx >= 0 && r >= 1.2) col = 4;
            buf.set(cx + dx, cy + dy, col);
          }
        }
      }
    }
  }
}

const PX_CLOVER = [
  '.34.3.',
  '233133',
  '321122',
  '.1..1.',
] as const;

const PX_SPRAY_R = [
  '...34.',
  '.32233',
  '121123',
  '.1..1.',
] as const;

const PX_SPRAY_L = [
  '.43...',
  '33223.',
  '321121',
  '.1..1.',
] as const;

const PX_TRIO = [
  '.34.',
  '3213',
  '.1.1',
] as const;

const PX_LEAF = [
  '.34',
  '21.',
] as const;

const PX_TENDRIL = [
  '23',
  '12',
  '.3',
  '.1',
] as const;

const PX_DOT = [
  '3',
] as const;

type SprigKind = 'clover' | 'sprayR' | 'sprayL' | 'trio' | 'leaf' | 'tendril' | 'dot';
type SprigTone = 'deep' | 'shadow' | 'mid' | 'lit';

function getSprigBitmap(kind: SprigKind): readonly string[] {
  switch (kind) {
    case 'clover': return PX_CLOVER;
    case 'sprayR': return PX_SPRAY_R;
    case 'sprayL': return PX_SPRAY_L;
    case 'trio': return PX_TRIO;
    case 'leaf': return PX_LEAF;
    case 'tendril': return PX_TENDRIL;
    case 'dot': return PX_DOT;
  }
}

function stampChunkyLeaf(
  buf: PixelBuffer,
  cx: number,
  cy: number,
  kind: SprigKind,
  tone: SprigTone,
  options?: { keepWood?: boolean; fireUnder?: boolean; frostTop?: boolean }
) {
  const rows = getSprigBitmap(kind);
  const h = rows.length;
  const w = rows[0].length;
  const ox = Math.round(cx - w / 2);
  const oy = Math.round(cy - h / 2);

  for (let ry = 0; ry < h; ry++) {
    const row = rows[ry];
    for (let rx = 0; rx < w; rx++) {
      const ch = row[rx];
      if (ch === '.') continue;
      const px = ox + rx;
      const py = oy + ry;

      if (options?.keepWood) {
        const existing = buf.get(px, py);
        if (existing >= 1 && existing <= 4) continue;
      }

      let col = 5;
      if (tone === 'deep') {
        col = ch === '4' ? 6 : 5;
      } else if (tone === 'shadow') {
        col = ch === '4' ? 7 : ch === '3' ? 6 : 5;
      } else if (tone === 'mid') {
        col = ch === '4' || ch === '3' ? 7 : ch === '2' ? 6 : 5;
      } else {
        col = ch === '4' ? 8 : ch === '3' ? 7 : ch === '2' ? 6 : 5;
      }

      if (options?.fireUnder && ry >= h - 1 && (ch === '1' || ch === '2' || ch === '3')) {
        col = 9;
      }
      if (options?.frostTop && ry === 0 && (ch === '3' || ch === '4')) {
        col = 10;
      }

      buf.set(px, py, col);
    }
  }
}

function buildTreePaths(): TreePaths {
  // 120x190 grid -> scaled x2 to 240x380
  const buf = new PixelBuffer(120, 190);

  // 1. Continuous gnarled pixel trunk with layered bark plates, grooves & bright rim flecks
  for (let gy = 0; gy <= 184; gy++) {
    let xL: number;
    let xR: number;
    if (gy >= 132) {
      const rootFlare = Math.max(0, gy - 169);
      const bend = Math.round(rootFlare * rootFlare / 72);
      const sway = Math.round(Math.sin((gy - 132) * 0.17));
      xL = 5 + sway - Math.min(2, Math.floor(rootFlare / 5)) + bend;
      xR = 8 + sway + Math.floor(rootFlare / 5) + bend
        + Math.min(7, Math.floor(Math.max(0, gy - 138) / 4));
    } else {
      const climb = (132 - gy) / 132;
      const curve = Math.pow(climb, 1.32) * 15;
      const halfW = 2.0 + Math.pow(climb, 1.55) * 3.3;
      const sway = Math.sin(gy * 0.11) * 0.55;
      xL = Math.max(0, Math.round(6.5 + curve - halfW + sway));
      xR = Math.round(6.5 + curve + halfW + sway);
    }
    for (let gx = xL; gx <= xR; gx++) {
      const norm = (gx - xL) / Math.max(1, xR - xL);
      let col = 1;
      if (norm <= 0.18 || norm >= 0.92) col = 1;
      else if (norm >= 0.54) col = 3;
      else col = 2;

      if (((gx + Math.floor(gy / 7)) % 3 === 0) && norm > 0.22 && norm < 0.7) {
        col = 1;
      }
      if (norm >= 0.32 && norm <= 0.48 && (gy % 9 === 2 || gy % 9 === 3)) {
        col = 3;
      }
      if (norm >= 0.72 && norm <= 0.86 && gy % 4 < 2) {
        col = 4;
      }
      buf.set(gx, gy, col);
    }
  }

  // Root ends sit on the same pixel grid as the bark above.
  drawPixelBranch(buf, [[6, 174], [6, 178], [4, 182], [2, 184]], 1, 0.4);
  drawPixelBranch(buf, [[15, 174], [17, 179], [20, 183], [23, 184]], 1, 0.4);
  buf.rect(6, 151, 1, 4, 1);
  buf.set(7, 153, 4);
  buf.rect(5, 161, 1, 5, 1);
  buf.set(7, 165, 4);

  buf.rect(7, 104, 1, 3, 1);
  buf.set(8, 105, 4);
  buf.rect(9, 75, 1, 3, 1);
  buf.set(10, 76, 4);
  buf.rect(12, 50, 1, 2, 1);
  buf.set(13, 51, 4);

  // 2. Curved branches + extra fine forked pixel twigs reaching into outer canopy
  drawPixelBranch(buf, [[6, 146], [14, 142], [22, 139], [29, 137], [37, 139]], 1.2, 0.4);
  drawPixelBranch(buf, [[21, 139], [25, 134], [31, 131]], .55, 0.4);
  drawPixelBranch(buf, [[28, 137], [33, 134], [39, 134]], .5, 0.4);
  stampChunkyLeaf(buf, 30, 131, 'sprayR', 'mid', { keepWood: true });
  stampChunkyLeaf(buf, 37, 137, 'clover', 'mid', { keepWood: true });
  drawPixelBranch(buf, [[7, 129], [17, 125], [29, 123], [42, 125], [51, 128]], 1.2, 0.4);
  drawPixelBranch(buf, [[23, 124], [27, 119], [34, 116]], 0.6, 0.4);
  drawPixelBranch(buf, [[34, 124], [39, 120], [47, 118]], 0.5, 0.4);

  drawPixelBranch(buf, [[8, 108], [17, 103], [27, 100], [36, 101]], 1.0, 0.4);
  drawPixelBranch(buf, [[19, 102], [24, 96], [31, 93]], 0.5, 0.4);

  drawPixelBranch(buf, [[10, 83], [23, 77], [37, 73], [49, 74], [58, 77]], 1.4, 0.4);
  drawPixelBranch(buf, [[26, 76], [33, 69], [43, 65]], 0.7, 0.4);
  drawPixelBranch(buf, [[39, 73], [47, 67], [55, 65]], 0.5, 0.4);

  drawPixelBranch(buf, [[12, 57], [27, 49], [43, 44], [59, 45], [69, 48]], 1.5, 0.4);
  drawPixelBranch(buf, [[29, 48], [37, 40], [49, 36]], 0.8, 0.4);
  drawPixelBranch(buf, [[46, 44], [56, 37], [65, 36]], 0.6, 0.4);

  drawPixelBranch(buf, [[16, 31], [33, 22], [52, 17], [70, 17], [84, 21]], 1.6, 0.4);
  drawPixelBranch(buf, [[32, 22], [41, 13], [55, 8]], 0.8, 0.4);
  drawPixelBranch(buf, [[53, 17], [64, 9], [76, 6]], 0.7, 0.4);
  drawPixelBranch(buf, [[14, 21], [6, 11], [1, 5]], 1.2, 0.4);

  drawPixelBranch(buf, [[120, 11], [110, 15], [98, 18]], 0.9, 0.4);
  drawPixelBranch(buf, [[120, 30], [111, 34], [103, 38]], 0.7, 0.4);

  stampChunkyLeaf(buf, 5, 117, 'leaf', 'mid');
  stampChunkyLeaf(buf, 6, 94, 'leaf', 'mid');
  stampChunkyLeaf(buf, 9, 71, 'leaf', 'lit');

  // 3. Rich Multi-Layered Chunky Pixel Leaf Canopy
  const deepLeaves: readonly [number, number, SprigKind][] = [
    [6, 8, 'clover'], [16, 7, 'sprayR'], [26, 7, 'clover'], [38, 8, 'sprayR'], [50, 8, 'clover'], [62, 9, 'trio'],
    [10, 18, 'clover'], [22, 17, 'sprayR'], [34, 16, 'clover'], [46, 15, 'sprayR'], [58, 17, 'clover'], [68, 18, 'trio'],
    [8, 30, 'clover'], [20, 28, 'sprayR'], [32, 26, 'clover'], [44, 26, 'trio'],
    [8, 43, 'clover'], [20, 40, 'sprayR'], [32, 38, 'clover'], [44, 38, 'trio'],
    [8, 56, 'clover'], [19, 52, 'sprayR'], [31, 49, 'clover'], [42, 48, 'trio'],
    [7, 70, 'clover'], [18, 67, 'sprayR'], [29, 66, 'clover'], [40, 68, 'trio'],
    [22, 79, 'sprayR'], [34, 76, 'clover'], [45, 76, 'trio'],
    [18, 102, 'sprayR'], [28, 99, 'trio'],
    [11, 125, 'clover'], [22, 122, 'sprayR'], [33, 121, 'clover'], [43, 124, 'trio'],
    [114, 7, 'clover'], [106, 10, 'trio'], [115, 19, 'clover'], [108, 21, 'trio'], [115, 32, 'clover'], [114, 130, 'clover'],
  ];
  for (const [gx, gy, kind] of deepLeaves) {
    stampChunkyLeaf(buf, gx, gy, kind, 'deep', { keepWood: true });
  }

  const midLeaves: readonly [number, number, SprigKind, SprigTone][] = [
    [4, 6, 'clover', 'shadow'], [14, 10, 'sprayL', 'mid'], [24, 6, 'clover', 'mid'],
    [34, 10, 'sprayR', 'shadow'], [44, 7, 'clover', 'mid'], [56, 10, 'sprayR', 'mid'], [67, 8, 'trio', 'mid'],
    [8, 19, 'clover', 'shadow'], [19, 21, 'sprayL', 'mid'], [30, 15, 'clover', 'mid'],
    [40, 20, 'sprayR', 'shadow'], [52, 16, 'clover', 'mid'], [64, 19, 'sprayR', 'mid'], [74, 19, 'trio', 'mid'],
    [6, 32, 'clover', 'shadow'], [18, 32, 'sprayL', 'mid'], [29, 25, 'clover', 'mid'],
    [39, 28, 'sprayR', 'mid'], [50, 26, 'trio', 'mid'],
    [5, 44, 'clover', 'shadow'], [17, 43, 'sprayL', 'mid'], [28, 39, 'clover', 'mid'],
    [39, 39, 'sprayR', 'mid'], [50, 38, 'trio', 'mid'], [61, 38, 'trio', 'mid'],
    [4, 57, 'clover', 'shadow'], [16, 55, 'sprayL', 'mid'], [26, 49, 'clover', 'mid'],
    [37, 47, 'sprayR', 'mid'], [48, 47, 'trio', 'mid'], [58, 48, 'trio', 'mid'],
    [4, 71, 'clover', 'shadow'], [15, 69, 'sprayL', 'mid'], [26, 65, 'clover', 'mid'],
    [37, 67, 'sprayR', 'mid'], [47, 68, 'trio', 'mid'],
    [19, 80, 'sprayL', 'mid'], [30, 77, 'clover', 'mid'], [41, 75, 'sprayR', 'mid'], [51, 76, 'trio', 'mid'],
    [16, 101, 'sprayL', 'mid'], [24, 98, 'clover', 'mid'], [32, 100, 'trio', 'mid'],
    [13, 14, 'trio', 'mid'], [27, 20, 'trio', 'mid'], [15, 36, 'trio', 'mid'],
    [22, 51, 'trio', 'mid'], [12, 64, 'trio', 'mid'], [33, 62, 'trio', 'mid'],
    [8, 126, 'clover', 'shadow'], [18, 123, 'sprayL', 'mid'], [27, 120, 'clover', 'mid'],
    [36, 121, 'sprayR', 'mid'], [45, 125, 'trio', 'mid'], [24, 128, 'trio', 'mid'], [35, 128, 'trio', 'mid'],
    [115, 8, 'clover', 'shadow'], [108, 11, 'sprayL', 'mid'],
    [116, 20, 'clover', 'shadow'], [109, 21, 'sprayL', 'mid'],
    [116, 33, 'clover', 'shadow'], [109, 35, 'trio', 'mid'],
    [116, 46, 'trio', 'mid'],
    [115, 130, 'clover', 'mid'], [108, 132, 'trio', 'mid'],
  ];
  for (const [gx, gy, kind, tone] of midLeaves) {
    const fireUnder = gy >= 126 && gy <= 132 && gx >= 17 && gx <= 42;
    stampChunkyLeaf(buf, gx, gy, kind, tone, { fireUnder });
  }

  const litLeaves: readonly [number, number, SprigKind, boolean?][] = [
    [11, 4, 'clover', true], [26, 3, 'sprayR', true], [43, 4, 'clover', true],
    [60, 5, 'trio', true], [74, 7, 'leaf', false], [84, 5, 'dot', false], [79, 11, 'dot', false],
    [22, 12, 'clover', false], [38, 12, 'sprayR', false], [56, 13, 'trio', false], [71, 14, 'leaf', false], [84, 17, 'leaf', false], [90, 21, 'dot', false],
    [28, 22, 'clover', false], [45, 22, 'sprayR', false], [60, 23, 'trio', false], [72, 24, 'leaf', false],
    [26, 35, 'clover', false], [43, 34, 'sprayR', false], [58, 35, 'trio', false], [68, 37, 'leaf', false], [74, 34, 'dot', false],
    [24, 46, 'clover', false], [42, 44, 'sprayR', false], [56, 45, 'trio', false], [68, 48, 'leaf', false], [76, 49, 'dot', false],
    [23, 62, 'clover', false], [39, 62, 'sprayR', false], [52, 64, 'trio', false], [61, 66, 'leaf', false], [66, 70, 'dot', false],
    [30, 74, 'clover', false], [45, 73, 'sprayR', false], [57, 75, 'leaf', false], [64, 77, 'dot', false],
    [23, 84, 'dot', false], [34, 82, 'dot', false],
    [61, 30, 'tendril', false], [51, 53, 'tendril', false], [43, 81, 'tendril', false], [46, 129, 'tendril', false],
    [24, 94, 'trio', false], [33, 96, 'leaf', false], [39, 99, 'dot', false], [17, 106, 'dot', false],
    [12, 121, 'trio', false], [24, 117, 'clover', true], [38, 118, 'sprayR', true],
    [49, 122, 'trio', false], [56, 126, 'leaf', false], [52, 132, 'dot', false],
    [106, 6, 'trio', true], [97, 10, 'leaf', false], [92, 14, 'dot', false],
    [106, 17, 'trio', false], [97, 20, 'leaf', false], [92, 23, 'dot', false],
    [106, 30, 'trio', false], [99, 34, 'leaf', false], [95, 38, 'dot', false],
    [110, 42, 'leaf', false], [106, 47, 'dot', false],
    [108, 128, 'trio', false], [101, 132, 'dot', false],
  ];
  for (const [gx, gy, kind, frostTop] of litLeaves) {
    const fireUnder = gy >= 126 && gy <= 132 && gx >= 17 && gx <= 42;
    stampChunkyLeaf(buf, gx, gy, kind, 'lit', { fireUnder, frostTop });
  }

  return {
    trunkDark: buf.toPath(1, 0, 190, 2),
    trunkMid: buf.toPath(2, 0, 190, 2),
    trunkLit: buf.toPath(3, 0, 190, 2),
    trunkRim: buf.toPath(4, 0, 190, 2),
    leafDark: buf.toPath(5, 0, 145, 2),
    leafMid: buf.toPath(6, 0, 145, 2),
    leafEdge: buf.toPath(7, 0, 145, 2),
    leafTip: buf.toPath(8, 0, 145, 2),
    leafFire: buf.toPath(9, 0, 145, 2),
    frost: buf.toPath(10, 0, 145, 2),
  };
}

export const CAMP_MOUNTAIN_PATHS: MountainPaths = buildMountainPaths();
export const CAMP_TREE_PATHS: TreePaths = buildTreePaths();
