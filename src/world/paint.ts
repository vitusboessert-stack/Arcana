import type { ContractStatus } from './progress';
import { displayBossName } from '../components/RaidBossCard';
import { mapDetail, toScreen, toWorld, type Camera, type Viewport } from './camera';
import { WORLD, SPRITES, PLACES, local, type Place, type Point, type Sprite } from './places';

const assetUrls = import.meta.glob('../assets/world/*', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const asset = (file: string) => assetUrls[`../assets/world/${file}`];
const tilePreview = 'overview.webp';
export type MapModel = {
  places: Place[];
  locked: Set<string>;
  hero: string;
  heroPoint: Point;
  de: boolean;
  status: Map<string, ContractStatus>;
  selected?: string;
  pendingFog: string[];
};
type TextureCache = {
  get: (file: string) => HTMLImageElement | undefined;
  dispose: () => void;
};
export function createTextures(redraw: () => void): TextureCache {
  const images = new Map<string, HTMLImageElement>();
  let disposed = false;
  return {
    get(file) {
      let image = images.get(file);
      if (!image) {
        const url = file.startsWith('data:') ? file : asset(file);
        if (!url || disposed) return;
        image = new Image();
        image.decoding = 'async';
        image.onload = redraw;
        image.src = url;
        images.set(file, image);
      }
      return image.complete && image.naturalWidth ? image : undefined;
    },
    dispose() {
      disposed = true;
      for (const image of images.values()) image.onload = null;
      images.clear();
    },
  };
}

function sprite(ctx: CanvasRenderingContext2D, atlas: HTMLImageElement, id: Sprite, x: number, y: number, size: number) {
  ctx.drawImage(atlas, SPRITES.indexOf(id) * 48, 0, 48, 48, Math.round(x-size/2), Math.round(y-size*.77), Math.round(size), Math.round(size));
}

function canDraw(place: Place, scale: number, view: Viewport) {
  const detail = mapDetail(scale, view);
  if (detail === 'world') return place.kind === 'region' && place.region.biome === 'Citadel';
  if (detail === 'region') return place.kind !== 'landmark' || scale >= .8;
  return true;
}

export function landmarkSize(place: Place, scale: number) {
  const size = place.kind === 'boss' ? 63 : place.kind === 'npc' || place.kind === 'side' ? 35 : place.kind === 'region' ? 49 : 42;
  return Math.max(19, size * scale);
}

export function pickPlace(places: Place[], camera: Camera, view: Viewport, point: Point) {
  let nearest: Place | undefined;
  let distance = Infinity;
  for (const place of places) {
    if (!canDraw(place, camera.scale, view)) continue;
    const [x, y] = toScreen(camera, view, place.point);
    const size = landmarkSize(place, camera.scale);
    const d = Math.hypot(x - point[0], y - size * .25 - point[1]);
    if (d < Math.max(16, size * .4) && d < distance) {
      nearest = place;
      distance = d;
    }
  }
  return nearest;
}

const visible = (x: number, y: number, view: Viewport, padding: number) =>
  x >= -padding && y >= -padding && x <= view.width+padding && y <= view.height+padding;

function label(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, big = false) {
  ctx.font = big ? '600 14px "Pixelify Sans", monospace' : '600 11px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.lineWidth = big ? 3 : 2.5;
  ctx.strokeStyle = '#171822';
  ctx.strokeText(text, Math.round(x), Math.round(y));
  ctx.fillStyle = big ? '#f0d7b1' : '#f5e8d5';
  ctx.fillText(text, Math.round(x), Math.round(y));
}

const waterGlints: Point[] = [[148,483],[167,467],[193,452],[551,481],[586,568],[623,656],[608,802],[673,895],[749,957],[1064,916],[1121,920],[1152,949],[1111,579],[1119,627],[1168,845],[1425,327],[1469,348],[411,247],[448,263],[804,395],[1766,1072],[1895,998],[1591,1079]];

export function paintWorld(ctx: CanvasRenderingContext2D, view: Viewport, camera: Camera, model: MapModel, textures: TextureCache, now: number, fog: Map<string, number>, heroPoint: Point) {
  const { width, height } = view;
  const zoom = camera.scale;
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = '#172736';
  ctx.fillRect(0, 0, width, height);
  // Wait for the cover before revealing terrain in that direction.
  const loadingFog = WORLD.biomes.map((biome, index) => model.locked.has(biome.id) && !textures.get(`fog-${index+1}.png`));
  if (loadingFog.some(Boolean)) return;
  const [left, top] = toWorld(camera, view, [0,0]);
  const [right, bottom] = toWorld(camera, view, [width,height]);
  const [ox, oy] = toScreen(camera, view, [0,0]);
  function drawWorldLayer(image: HTMLImageElement, drift = 0) {
    const x0 = Math.max(0, left - drift);
    const y0 = Math.max(0, top);
    const x1 = Math.min(WORLD.width, right - drift);
    const y1 = Math.min(WORLD.height,bottom);
    if (x1 <= x0 || y1 <= y0) return;
    const sx = image.width / WORLD.width;
    const sy = image.height / WORLD.height;
    const x = Math.round(ox + (x0 + drift)*zoom);
    const y = Math.round(oy + y0*zoom);
    ctx.drawImage(image, x0*sx, y0*sy, (x1-x0)*sx, (y1-y0)*sy,
      x, y, Math.round(ox+(x1+drift)*zoom)-x, Math.round(oy+y1*zoom)-y);
  }
  const overview = textures.get(tilePreview);
  if (overview) drawWorldLayer(overview);

  if (zoom >= .38 || !overview) {
    const { chunk } = WORLD;
    for (let row = Math.max(0, Math.floor(top / chunk)); row <= Math.min(WORLD.height / chunk - 1, Math.floor(bottom / chunk)); row++) {
      for (let col = Math.max(0, Math.floor(left / chunk)); col <= Math.min(WORLD.width / chunk - 1, Math.floor(right / chunk)); col++) {
        const texture = textures.get(`land-${col}-${row}.webp`);
        if (!texture) continue;
        const x = Math.round(ox + col*chunk*zoom);
        const y = Math.round(oy + row*chunk*zoom);
        ctx.drawImage(texture, x, y, Math.round(ox+(col+1)*chunk*zoom)-x, Math.round(oy+(row+1)*chunk*zoom)-y);
      }
    }
  }

  if (zoom >= .48) for (const [i, point] of waterGlints.entries()) {
    const [x,y] = toScreen(camera, view, point);
    if (!visible(x,y,view,10)) continue;
    const offset = Math.floor((now / 180 + i*11) % 8);
    ctx.fillStyle = offset > 4 ? '#b1c6b251' : '#80a8a74b';
    ctx.fillRect(Math.round(x+offset*zoom), Math.round(y), Math.max(2, 6*zoom), Math.max(1, zoom));
  }

  const atlas = textures.get('landmarks.png');
  const labelPoints: { text: string; x: number; y: number }[] = [];
  if (atlas) for (const place of model.places) {
    if (!canDraw(place, zoom, view)) continue;
    const [x,y] = toScreen(camera, view, place.point);
    const size = landmarkSize(place, zoom);
    if (!visible(x,y,view,size)) continue;
    sprite(ctx, atlas, place.sprite, x,y,size);

    // Low-frequency, localised sprite effects.
    if (zoom >= .65 && (place.sprite === 'camp' || place.sprite === 'portal' || place.sprite === 'beacon' || place.sprite === 'keep' || place.sprite === 'citadel')) {
      const t = Math.floor(now/150) % 5;
      if (place.sprite === 'keep' || place.sprite === 'citadel') {
        ctx.fillStyle = '#bf7b74';
        ctx.fillRect(Math.round(x+zoom),Math.round(y-size*.65),Math.round(zoom*(3+t%3)),Math.max(1,2*zoom));
      } else {
        const fx = place.sprite === 'camp' ? x + size*.28 : x;
        const fy = y - size*(place.sprite === 'portal' ? .14 : .28);
        ctx.fillStyle = place.sprite === 'portal' ? '#dcb6e2' : '#ffcc80';
        ctx.fillRect(Math.round(fx), Math.round(fy-t*zoom), Math.max(1, 2*zoom), Math.max(1, zoom));
        if (place.sprite === 'camp') {
          ctx.fillStyle = '#cebcaa77';
          ctx.fillRect(Math.round(fx+t*zoom), Math.round(fy-(5+t)*zoom), Math.max(1,2*zoom), Math.max(1,zoom));
        }
      }
    }
    const status = model.status.get(place.id);
    if (status && status !== 'complete') {
      ctx.fillStyle = '#201926';
      ctx.fillRect(Math.round(x-5),Math.round(y-size*.76-4),10,13);
      ctx.fillStyle = status === 'ready' ? '#b9dec7' : status === 'new' ? '#edc485' : '#bda3df';
      const sx = Math.round(x);
      const sy = Math.round(y-size*.76-2);
      if (status === 'ready') {
        ctx.fillRect(sx-3,sy,6,2);
        ctx.fillRect(sx+1,sy+2,2,2);
        ctx.fillRect(sx-1,sy+4,3,1);
        ctx.fillRect(sx-1,sy+7,2,2);
      } else {
        ctx.fillRect(sx-1,sy,2,status === 'new' ? 5 : 6);
        if (status === 'new') ctx.fillRect(sx-1,sy+7,2,2);
        else ctx.fillRect(sx-3,sy+2,6,2);
      }
    }
    if (zoom >= 1.45 || model.selected === place.id || zoom >= .58 && (place.kind === 'region' || place.kind === 'boss')) {
      labelPoints.push({ text: place.kind === 'boss' ? displayBossName(local(place.name, model.de)) : local(place.name, model.de), x, y: y+size*.25+8 });
    }
  }

  const hero = textures.get(model.hero);
  const [hx,hy] = toScreen(camera, view, heroPoint);
  if (visible(hx,hy,view,40)) {
    const size = Math.max(21, 40*zoom);
    ctx.fillStyle = '#e8c68a';
    ctx.fillRect(Math.round(hx-3),Math.round(hy+3),6,2);
    if (hero) ctx.drawImage(hero,Math.round(hx-size*.375),Math.round(hy-size*.86),Math.round(size*.75),Math.round(size));
  }

  for (const [index, biome] of WORLD.biomes.entries()) {
    const opacity = model.locked.has(biome.id) ? 1 : fog.get(biome.id) ?? 0;
    if (opacity <= 0) continue;
    const cloud = textures.get(`fog-${index+1}.png`);
    ctx.globalAlpha = opacity;
    if (cloud) {
      drawWorldLayer(cloud);
      // Drift a sparse highlight layer without moving the opaque cover off the boundary.
      ctx.globalAlpha = opacity*.22;
      drawWorldLayer(cloud, Math.sin(now/2100)*5);
    }
    ctx.globalAlpha = 1;
  }

  if (zoom >= .48 && !model.locked.has('map-2')) {
    for (let i=0;i<34;i++) {
      const [x,y] = toScreen(camera, view, [280+(i*193)%525, 94+(i*53+now/80)%285]);
      if (!visible(x,y,view,5)) continue;
      ctx.fillStyle = i % 4 === 0 ? '#e2e8e4a0' : '#b7c8ce75';
      ctx.fillRect(Math.round(x),Math.round(y),Math.max(1,zoom),Math.max(1,zoom));
    }
  }

  if (mapDetail(zoom, view) === 'world') for (const [i, biome] of WORLD.biomes.entries()) {
    const [x,y] = toScreen(camera, view, [biome.label[0],biome.label[1]]);
    if (!visible(x,y,view,0)) continue;
    const names = model.de ? ['Eldoria','Frostzahn','Ätherium','Aschenmark','Mondschleier'] : ['Eldoria','Frostfang','Aetherium','Ashen Marches','Moonveil'];
    if (!model.locked.has(biome.id)) label(ctx,names[i],x,y,true);
  }
  const drawn: typeof labelPoints = [];
  for (const item of labelPoints) {
    if (drawn.some((other) => Math.abs(other.y-item.y) < 14 && Math.abs(other.x-item.x) < (other.text.length+item.text.length)*2.8)) continue;
    label(ctx,item.text,item.x,item.y);
    drawn.push(item);
  }
}
