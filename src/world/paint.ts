import fogBounds from './fogBounds.json';
import { WORLD_MAPS } from '../types/arcana';
import type { ContractStatus } from './progress';
import { displayBossName } from '../components/RaidBossCard';
import { mapDetail, toScreen, toWorld, type Camera, type Viewport } from './camera';
import { WORLD, SPRITES, NPC_PROFILES, local, type Place, type Point, type Sprite } from './places';

import { art, characterArt, locationArt, scenes, type EnvironmentArt } from './artLibrary';
import { layoutPlaces, overlaps, placeLabels, type PlaceIndex } from './layout';

const assetUrls = import.meta.glob('../assets/world/**/*', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const asset = (file: string) => assetUrls[`../assets/world/${file}`];
const tilePreview = 'overview.webp';
export type MapModel = {
  places: PlaceIndex;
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
        if (images.size > 46) {
          const stale = [...images.keys()].find((key) => key.startsWith('land-') && key !== file);
          if (stale) {
            images.get(stale)!.onload = null;
            images.delete(stale);
          }
        }
      } else if (file.startsWith('land-')) {
        images.delete(file);
        images.set(file,image);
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

function sprite(ctx: CanvasRenderingContext2D, atlas: HTMLImageElement, id: Sprite, x: number, y: number, size: number, cell = 48) {
  ctx.drawImage(atlas, SPRITES.indexOf(id) * cell, 0, cell, cell, Math.round(x-size/2), Math.round(y-size*.77), Math.round(size), Math.round(size));
}

function paintCell(ctx: CanvasRenderingContext2D, image: HTMLImageElement, index: number,
  sheet: Pick<typeof art.environment,'cell' | 'columns' | 'anchor'>, x: number, y: number, size: number) {
  const { cell, columns, anchor } = sheet;
  ctx.drawImage(image, (index % columns) * cell, Math.floor(index / columns) * cell, cell, cell,
    Math.round(x - size * anchor[0]), Math.round(y - size * anchor[1]), Math.round(size), Math.round(size));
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
  const [left, top] = toWorld(camera, view, [0,0]);
  const [right, bottom] = toWorld(camera, view, [width,height]);
  const [ox, oy] = toScreen(camera, view, [0,0]);
  const ocean = textures.get('ocean.webp');
  if (ocean) {
    const size = 768;
    for (let y=Math.floor(top/size)*size;y<bottom;y+=size) for (let x=Math.floor(left/size)*size;x<right;x+=size) {
      const px = Math.round(ox+x*zoom), py = Math.round(oy+y*zoom);
      ctx.drawImage(ocean,px,py,Math.round(ox+(x+size)*zoom)-px,Math.round(oy+(y+size)*zoom)-py);
    }
  }
  const boxes = fogBounds as Record<string,number[]>;
  const inViewport = ([x0,y0,x1,y1]: number[]) => x0<right && x1>left && y0<bottom && y1>top;
  if (WORLD.biomes.some((biome,index) => model.locked.has(biome.id) &&
    boxes[biome.id] && inViewport(boxes[biome.id]) && !textures.get(`fog-${index+1}.png`))) return;
  function drawWorldLayer(image: HTMLImageElement, bounds = [0,0,WORLD.width,WORLD.height], drift = 0) {
    const [west,north,east,south] = bounds;
    const x0 = Math.max(west,left-drift), y0 = Math.max(north,top);
    const x1 = Math.min(east,right-drift), y1 = Math.min(south,bottom);
    if (x1 <= x0 || y1 <= y0) return;
    const sx = image.width/(east-west), sy = image.height/(south-north);
    const x = Math.round(ox+(x0+drift)*zoom), y = Math.round(oy+y0*zoom);
    ctx.drawImage(image,(x0-west)*sx,(y0-north)*sy,(x1-x0)*sx,(y1-y0)*sy,
      x,y,Math.round(ox+(x1+drift)*zoom)-x,Math.round(oy+y1*zoom)-y);
  }
  const overview = textures.get(tilePreview);
  if (overview) drawWorldLayer(overview);

  const { chunk } = WORLD;
  const firstRow = Math.max(0,Math.floor(top/chunk)), lastRow = Math.min(WORLD.height/chunk-1,Math.floor(bottom/chunk));
  const firstCol = Math.max(0,Math.floor(left/chunk)), lastCol = Math.min(WORLD.width/chunk-1,Math.floor(right/chunk));
  const chunkCount = (lastRow-firstRow+1)*(lastCol-firstCol+1);
  if (!overview || mapDetail(zoom,view) !== 'world' && chunkCount <= 28) {
    for (let row = firstRow; row <= lastRow; row++) {
      for (let col = firstCol; col <= lastCol; col++) {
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
  const people = zoom >= .45 ? textures.get('npc-world.png') : undefined;
  const environment = zoom >= .48 ? textures.get(art.environment.file) : undefined;
  const propsAtlas = zoom >= .48 ? textures.get(art.environment.detailFile) : undefined;
  const characters = zoom >= .45 ? textures.get(art.characters.file) : undefined;
  const closeAtlas = zoom > 1.35 ? textures.get('landmarks-close.png') : undefined;
  const closeMix = Math.min(1,Math.max(0,(zoom-1.35)/.48));
  if (atlas && zoom >= .45) for (const [i, route] of WORLD.seaRoutes.entries()) {
    if (model.locked.has(i < 3 ? 'map-6' : 'map-10')) continue;
    const phase = ((now/8300+i*.29)%(2*(route.length-1)));
    const step = phase <= route.length-1 ? phase : 2*(route.length-1)-phase;
    const index = Math.min(route.length-2,Math.floor(step));
    const [ax,ay] = route[index], [bx,by] = route[index+1];
    const blend = step-index;
    const [x,y] = toScreen(camera,view,[ax+(bx-ax)*blend,ay+(by-ay)*blend]);
    if (visible(x,y,view,40)) {
      if (propsAtlas && zoom >= 1.35 && i % 2 === 0) paintEnvironment('brig',x,y,Math.max(22,43*zoom));
      else sprite(ctx,closeAtlas ?? atlas,i%2 ? 'junk' : 'sloop',x,y,Math.max(22,39*zoom),closeAtlas ? 96 : 48);
    }
  }
  if (zoom >= 1.3) for (const [fx,fy] of WORLD.falls) {
    const [x,y]=toScreen(camera,view,[fx,fy]);
    if (!visible(x,y,view,24)) continue;
    ctx.fillStyle='#cee1d3ab';
    for (const dx of [-5,1,5]) {
      const flow=((now/90+dx+16)%12)*zoom;
      ctx.fillRect(Math.round(x+dx*zoom),Math.round(y-5*zoom+flow),Math.max(1,zoom),Math.max(2,2*zoom));
    }
  }
  const layout = layoutPlaces(model.places,camera,view,model.selected);
  const hero = textures.get(model.hero);
  const [hx,hy] = toScreen(camera,view,heroPoint);
  function paintHero() {
    if (!visible(hx,hy,view,40)) return;
    const size = Math.max(21,40*zoom);
    ctx.fillStyle = '#e8c68a';
    ctx.fillRect(Math.round(hx-3),Math.round(hy+3),6,2);
    if (hero) ctx.drawImage(hero,Math.round(hx-size*.375),Math.round(hy-size*.86),Math.round(size*.75),Math.round(size));
  }
  function paintEnvironment(asset: EnvironmentArt, x: number, y: number, size: number) {
    const index = art.environment.sprites[asset];
    const sheet = index < 12 ? environment : propsAtlas;
    if (sheet) paintCell(ctx,sheet,index % 12,art.environment,x,y,size);
  }
  function hasEnvironment(asset: EnvironmentArt) {
    return art.environment.sprites[asset] < 12 ? environment : propsAtlas;
  }
  const props: { asset: EnvironmentArt; x: number; y: number; size: number; alpha: number }[] = [];
  if (environment || propsAtlas) for (const scene of scenes) {
    if (model.locked.has(scene.biome)) continue;
    const [x,y] = toScreen(camera,view,scene.center);
    if (!visible(x,y,view,scene.radius*zoom)) continue;
    for (const [asset,px,py,width,close] of scene.props) {
      const alpha = close ? closeMix : Math.min(1,Math.max(0,(zoom-.48)/.25));
      if (!alpha) continue;
      const [x,y] = toScreen(camera,view,[px,py]);
      const size = width*zoom;
      if (visible(x,y,view,size)) props.push({ asset,x,y,size,alpha });
    }
  }
  props.sort((a,b) => a.y-b.y);
  let propIndex = 0;
  let heroPainted = false;
  function paintBefore(depth: number) {
    while (propIndex < props.length && props[propIndex].y < depth) {
      const { asset,x,y,size,alpha } = props[propIndex++];
      if (!heroPainted && hy < y) { paintHero(); heroPainted = true; }
      ctx.globalAlpha = alpha;
      paintEnvironment(asset,x,y,size);
      ctx.globalAlpha = 1;
    }
    if (!heroPainted && hy < depth) { paintHero(); heroPainted = true; }
  }
  if (atlas) for (const { place,x,y,size } of [...layout].sort((a,b)=>a.y-b.y)) {
    paintBefore(y);
    const person = place.kind === 'npc' ? NPC_PROFILES.indexOf(place.id) : -1;
    const character = person < 0 ? undefined : characterArt(place.id);
    const prop = locationArt(place);
    if (characters && character !== undefined) {
      paintCell(ctx,characters,character,art.characters,x,y,size);
    } else if (prop && hasEnvironment(prop)) {
      paintEnvironment(prop,x,y,size*1.14);
    } else if (people && person >= 0) {
      ctx.drawImage(people,person*64,0,64,64,Math.round(x-size/2),Math.round(y-size*.77),Math.round(size),Math.round(size));
    } else {
      sprite(ctx,atlas,place.sprite,x,y,size);
      if (closeAtlas) {
        ctx.globalAlpha = closeMix;
        sprite(ctx,closeAtlas,place.sprite,x,y,size,96);
        ctx.globalAlpha = 1;
      }
    }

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
      const sx = Math.round(x);
      const sy = Math.round(y-size*.77-4);
      const trim = status === 'ready' ? '#9acbb2' : status === 'new' ? '#dbb17a' : '#ae96cf';
      ctx.fillStyle = '#241a2d';
      ctx.fillRect(sx-5,sy+2,11,9);
      ctx.fillRect(sx-3,sy,7,13);
      ctx.fillStyle = trim;
      ctx.fillRect(sx-3,sy,7,1);
      ctx.fillRect(sx-3,sy+12,7,1);
      ctx.fillRect(sx-5,sy+2,1,9);
      ctx.fillRect(sx+5,sy+2,1,9);
      const glyph = status === 'ready' ? ['111','001','011','010','000','010']
        : status === 'new' ? ['010','010','010','010','000','010']
          : ['000','010','111','111','010','000'];
      for (const [row, line] of glyph.entries()) for (let column=0;column<3;column++) {
        if (line[column] === '1') ctx.fillRect(sx-1+column,sy+3+row,1,1);
      }
    }
  }
  paintBefore(Infinity);

  for (const [index, biome] of WORLD.biomes.entries()) {
    const opacity = model.locked.has(biome.id) ? 1 : fog.get(biome.id) ?? 0;
    if (opacity <= 0 || !boxes[biome.id] || !inViewport(boxes[biome.id])) continue;
    const cloud = textures.get(`fog-${index+1}.png`);
    ctx.globalAlpha = opacity;
    if (cloud) {
      drawWorldLayer(cloud,boxes[biome.id]);
      // Drift a sparse highlight layer without moving the opaque cover off the boundary.
      ctx.globalAlpha = opacity*.22;
      drawWorldLayer(cloud,boxes[biome.id],Math.sin(now/2100)*5);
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

  if (mapDetail(zoom, view) === 'world') {
    ctx.font = '600 14px "Pixelify Sans", monospace';
    const occupied = layout.map(({ box }) => box);
    for (const [i, biome] of WORLD.biomes.entries()) {
      if (model.locked.has(biome.id)) continue;
      const [x,y] = toScreen(camera, view, [biome.label[0],biome.label[1]]);
      if (!visible(x,y,view,16)) continue;
      const zone = WORLD_MAPS[i];
      const title = (model.de ? zone.nameDe : zone.name).split(' · ')[1];
      const half = ctx.measureText(title).width / 2 + 5;
      const center = Math.max(half + 6, Math.min(width - half - 6, x));
      for (const baseline of [y, y - 17, y + 17, y - 34, y + 34]) {
        const box = {left:center-half,right:center+half,top:baseline-13,bottom:baseline+4};
        if (box.top < 65 || box.bottom > height - 33 || occupied.some(area => overlaps(area,box))) continue;
        occupied.push(box);
        label(ctx,title,center,baseline,true);
        break;
      }
    }
  } else {
    ctx.font = '600 11px Inter, sans-serif';
    const eligible = layout.filter(({ place, priority }) => zoom >= 1.45 || priority >= 4
      || place.kind === 'region' && zoom >= .72);
    for (const item of placeLabels(eligible,view,text=>ctx.measureText(text).width,
      place=>place.kind==='boss' ? place.region.name : local(place.name,model.de),layout)) {
      label(ctx,item.text,item.x,item.y);
    }
  }
}
