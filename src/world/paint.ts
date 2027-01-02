import { campCell, refinedLandmark, refinementSheet, workshopCell } from './artRefinement';
import { artCell, artSheet, rebuildFeatures, rebuildLandmark, type RebuildSprite } from './artRebuild';
import { getPreparedWorldTexture, releaseWorldTextures } from './entry';
import fogBounds from './fogBounds.json';
import fogFallback from './fogFallback.json';
import { WORLD_MAPS, type ExpeditionState } from '../types/arcana';
import type { ContractStatus } from './progress';
import { displayBossName } from '../components/RaidBossCard';
import { mapDetail, toScreen, toWorld, type Camera, type Viewport } from './camera';
import { WORLD, SPRITES, local, type Place, type Point, type Sprite } from './places';

import { paintCastleBanner } from './castleBanners';
import { paintNpcActivity } from './npcActivities';
import { npcWorldImage } from './characters';
import settlements from './settlements.json';
import { layoutPlaces, overlaps, placeLabels, type PlaceIndex } from './layout';

const assetUrls = import.meta.glob('../assets/world/**/*', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const asset = (file: string) => assetUrls[`../assets/world/${file}`];
const tilePreview = 'overview.webp';
export type MapModel = {
  places: PlaceIndex;
  locked: Set<string>;
  hero: string;
  heroPoint: Point;
  expedition?: ExpeditionState;
  de: boolean;
  status: Map<string, ContractStatus>;
  selected?: string;
  pendingFog: string[];
};
type TextureCache = {
  get: (file: string, allowLoad?: boolean) => HTMLImageElement | undefined;
  dispose: () => void;
};
export function createTextures(redraw: () => void): TextureCache {
  const images = new Map<string, HTMLImageElement>();
  const chunks = new Map<string, HTMLImageElement>();
  let disposed = false;
  return {
    get(file, allowLoad = true) {
      const prepared = getPreparedWorldTexture(file);
      if (prepared) return prepared;
      const isChunk = file.startsWith('land-');
      const cache = isChunk ? chunks : images;
      let image = cache.get(file);
      if (!image) {
        const url = file.startsWith('data:') ? file : asset(file);
        if (!allowLoad || !url || disposed) return;
        image = new Image();
        image.decoding = 'async';
        image.onload = redraw;
        image.src = url;
        cache.set(file,image);
        if (isChunk && chunks.size > 34) {
          const stale = chunks.keys().next().value;
          if (stale) {
            chunks.get(stale)!.onload = null;
            chunks.delete(stale);
          }
        }
      } else if (isChunk) {
        chunks.delete(file);
        chunks.set(file,image);
      }
      return image.complete && image.naturalWidth ? image : undefined;
    },
    dispose() {
      disposed = true;
      releaseWorldTextures();
      for (const image of images.values()) image.onload = null;
      for (const image of chunks.values()) image.onload = null;
      images.clear();
      chunks.clear();
    },
  };
}

const coverPaths = new Map<string, Path2D>();
function fallbackCover(id: string) {
  const cached = coverPaths.get(id);
  if (cached) return cached;
  const path = new Path2D();
  for (const [x,y,width] of (fogFallback as Record<string,number[][]>)[id] ?? []) {
    path.rect(x,y,width,12);
  }
  coverPaths.set(id,path);
  return path;
}

function sprite(ctx: CanvasRenderingContext2D, atlas: HTMLImageElement, id: Sprite, x: number, y: number, size: number, cell = 48) {
  ctx.drawImage(atlas, SPRITES.indexOf(id) * cell, 0, cell, cell, Math.round(x-size/2), Math.round(y-size*.77), Math.round(size), Math.round(size));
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

export function paintWorld(ctx: CanvasRenderingContext2D, view: Viewport, camera: Camera, model: MapModel, textures: TextureCache, now: number, fog: Map<string, number>, heroPoint: Point, loadTiles = true, traveling = false) {
  const { width, height } = view;
  const zoom = camera.scale;
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = '#172736';
  ctx.fillRect(0, 0, width, height);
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
        const texture = textures.get(`land-${col}-${row}.webp`,loadTiles || !overview);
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
    if (visible(x,y,view,40)) sprite(ctx,closeAtlas ?? atlas,i%2 ? 'junk' : 'sloop',x,y,Math.max(22,39*zoom),closeAtlas ? 96 : 48);
  }
  if (zoom >= 1.3 && !model.locked.has('map-3')) {
    const [x,y] = toScreen(camera,view,[1127,498]);
    if (visible(x,y,view,24)) {
      ctx.fillStyle = '#bcded493';
      for (let i=0;i<4;i++) {
        const phase = ((now/210 + i*2)%7)*zoom;
        ctx.fillRect(Math.round(x+(i*3-5)*zoom),Math.round(y+phase),Math.max(1,zoom),Math.max(1,zoom));
      }
    }
  }
  const layout = layoutPlaces(model.places,camera,view,model.selected);
  const hero = textures.get(model.hero);
  const [hx,hy] = toScreen(camera,view,heroPoint);
  if (traveling && model.expedition) {
    ctx.save();
    ctx.strokeStyle = '#edd8ab';
    ctx.lineWidth = Math.max(1.5,zoom*1.3);
    ctx.setLineDash([Math.max(3,zoom*4),Math.max(2,zoom*3)]);
    ctx.beginPath();
    for (const [i,point] of model.expedition.path.entries()) {
      const [x,y]=toScreen(camera,view,point);
      if (i===0) ctx.moveTo(x,y);
      else ctx.lineTo(x,y);
    }
    ctx.stroke();
    ctx.restore();
  }
  function paintHero() {
    if (!visible(hx,hy,view,40)) return;
    const size = Math.max(21,40*zoom);
    ctx.fillStyle = '#e8c68a';
    ctx.fillRect(Math.round(hx-3),Math.round(hy+3),6,2);
    if (hero) ctx.drawImage(hero,Math.round(hx-size*.375),Math.round(hy-size*.86),Math.round(size*.75),Math.round(size));
    if (traveling) {
      const px=Math.round(hx-4), py=Math.round(hy-size*.79-8);
      ctx.fillStyle='#322536'; ctx.fillRect(px,py+1,9,7);
      ctx.fillStyle='#d5a068'; ctx.fillRect(px+2,py+2,5,5); ctx.fillRect(px+3,py,3,2);
      ctx.fillStyle='#745342'; ctx.fillRect(px+2,py+4,5,1);
    }
  }
  const rebuilt = textures.get(artSheet);
  const refined = textures.get(refinementSheet);
  function paintRefined(index: number,x: number,y: number,extent: number) {
    if (!refined) return;
    ctx.drawImage(refined,index%4*96,Math.floor(index/4)*96,96,96,
      Math.round(x-extent/2),Math.round(y-extent*.82),Math.round(extent),Math.round(extent));
  }
  const sceneDetail = mapDetail(zoom,view);
  function paintRebuilt(id: RebuildSprite,x: number,y: number,size: number) {
    if (!rebuilt) return;
    const source = artCell(id);
    ctx.drawImage(rebuilt,source.x,source.y,96,96,
      Math.round(x-size/2),Math.round(y-size*.82),Math.round(size),Math.round(size));
  }
  if (rebuilt) for (const feature of rebuildFeatures) {
    if (model.locked.has(feature.biome) || (feature.detail && sceneDetail !== 'explore')) continue;
    const [x,y] = toScreen(camera,view,feature.point);
    const size = feature.width*zoom;
    if (visible(x,y,view,size)) paintRebuilt(feature.art,x,y,size);
  }
  const props: { asset: Sprite; x: number; y: number; size: number; alpha: number; cell?: number; district: typeof WORLD_MAPS[number]['id'] }[] = [];
  if (atlas) for (const settlement of settlements) {
    const propMinZoom = 'showAtWorld' in settlement && settlement.showAtWorld ? .28 : .55;
    if (zoom < propMinZoom || model.locked.has(settlement.map)) continue;
    for (const site of settlement.sites) {
      if (rebuilt && settlement.useRebuiltCottages && (site.sprite === 'valley-cottage' || site.sprite === 'winter-lodge')) continue;
      const [x,y] = toScreen(camera,view,[site.x,site.y]);
      const size = site.width*zoom;
      const alpha = site.close ? closeMix : Math.min(1,(zoom-propMinZoom)/.15);
      if (alpha && visible(x,y,view,size)) props.push({ asset:site.sprite as Sprite,x,y,size,alpha,district:settlement.map as typeof WORLD_MAPS[number]['id'],
        cell:site.sprite === 'camp' ? campCell(`camp-${site.x}-${site.y}`) : site.sprite === 'keep' ? workshopCell('settlement-keep')?.index : undefined });
    }
  }
  props.sort((a,b) => a.y-b.y);
  let propIndex = 0;
  let heroPainted = false;
  function paintBefore(depth: number) {
    while (propIndex < props.length && props[propIndex].y < depth) {
      const { asset,x,y,size,alpha,cell,district } = props[propIndex++];
      if (!heroPainted && hy < y) { paintHero(); heroPainted = true; }
      ctx.globalAlpha = alpha;
      if (cell !== undefined) paintRefined(cell,x,y,size);
      else if (atlas) sprite(ctx,closeAtlas ?? atlas,asset,x,y,size,closeAtlas ? 96 : 48);
      if (asset === 'keep') paintCastleBanner(ctx,district,x,y,size,now);
      ctx.globalAlpha = 1;
    }
    if (!heroPainted && hy < depth) { paintHero(); heroPainted = true; }
  }
  if (atlas) for (const { place,x,y,size } of [...layout].sort((a,b)=>a.y-b.y)) {
    paintBefore(y);
    const url = place.kind === 'npc' ? npcWorldImage(place.id) : undefined;
    const person = url ? textures.get(url) : undefined;
    // Oakwater's deck is baked into the terrain. Its place supplies the label and hit area.
    const detail = refinedLandmark(place);
    if (person) {
      const shift = sceneDetail !== 'world' ? paintNpcActivity(ctx,place.id,x,y,size,now) : 0;
      ctx.drawImage(person,Math.round(x-size*.375),Math.round(y-size*.86)+shift,Math.round(size*.75),Math.round(size));
    } else if (!url && place.id !== 'river-span') {
      const replacement = rebuilt && rebuildLandmark(place);
      if (detail) paintRefined(detail.index,x,y,size*detail.scale);
      else if (replacement) paintRebuilt(replacement,x,y,size*1.35);
      else sprite(ctx,atlas,place.sprite,x,y,size);
      if (closeAtlas && !replacement && !detail) {
        ctx.globalAlpha = closeMix;
        sprite(ctx,closeAtlas,place.sprite,x,y,size,96);
        ctx.globalAlpha = 1;
      }
    }

    const extent = size*(detail?.scale ?? 1);
    if (place.sprite === 'keep' || place.sprite === 'citadel' || (place.kind === 'boss' || place.kind === 'region') && place.region.biome === 'Citadel') {
      paintCastleBanner(ctx,place.region.mapId,x,y,detail ? extent : size*1.35,now);
    }

    // Low-frequency, localised sprite effects.
    const wantsEffect = detail ? place.sprite === 'camp' || detail.index === 20
      : ['camp','portal','beacon'].includes(place.sprite);
    if (zoom >= .65 && wantsEffect) {
      const t = Math.floor(now/150) % 5;
      const campfire = place.sprite === 'camp';
      const fx = x + (campfire ? extent*.31 : detail?.index === 20 ? extent*.08 : 0);
      const fy = y - extent*(campfire ? .10 : place.sprite === 'beacon' ? .63 : .14);
      ctx.fillStyle = place.sprite === 'portal' ? '#dcb6e2' : '#ffcc80';
      ctx.fillRect(Math.round(fx),Math.round(fy-t*zoom),Math.max(1,zoom),Math.max(1,zoom));
      if (campfire) {
        ctx.fillStyle = '#cebcaa77';
        ctx.fillRect(Math.round(fx+t*zoom),Math.round(fy-(5+t)*zoom),Math.max(1,zoom),Math.max(1,zoom));
      }
    }
    const status = model.status.get(place.id);
    if (status && status !== 'complete') {
      const sx = Math.round(x);
      const sy = Math.round(y-size*(detail?.scale ?? 1)*.77-4);
      const trim = status === 'ready' ? '#9acbb2' : status === 'new' ? '#dbb17a' : '#ae96cf';
      ctx.fillStyle = '#292638';
      ctx.fillRect(sx-5,sy,10,9);
      ctx.fillRect(sx-3,sy-1,6,11);
      ctx.fillStyle = trim;
      const glyph = status === 'ready' ? ['00001','00010','10100','01000']
        : status === 'new' ? ['00100','00100','00100','00000','00100']
          : ['00100','01110','11111','01110','00100'];
      for (const [row, line] of glyph.entries()) for (let column=0;column<5;column++) {
        if (line[column] === '1') ctx.fillRect(sx-2+column,sy+2+row,1,1);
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
      drawWorldLayer(cloud,boxes[biome.id],model.locked.has(biome.id) ? 0 : (1-opacity)*74);
      // Drift a sparse highlight layer without moving the opaque cover off the boundary.
      ctx.globalAlpha = opacity*.22;
      drawWorldLayer(cloud,boxes[biome.id],Math.sin(now/2100)*5);
    } else {
      ctx.save();
      ctx.translate(ox,oy);
      ctx.scale(zoom,zoom);
      ctx.fillStyle = '#8995a8';
      ctx.fill(fallbackCover(biome.id));
      ctx.restore();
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
    const eligible = layout.filter(({ place, priority }) => (zoom >= 1.45 && (place.kind !== 'landmark' || zoom >= 2.0 || place.id === 'river-span')) || priority >= 4
      || place.kind === 'region' && zoom >= .72);
    for (const item of placeLabels(eligible,view,text=>ctx.measureText(text).width,
      place=>place.kind==='boss' ? place.region.name : local(place.name,model.de),layout)) {
      label(ctx,item.text,item.x,item.y);
    }
  }
}
