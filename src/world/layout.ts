import { mapDetail, toScreen, toWorld, type Camera, type Viewport } from './camera';
import type { Place, Point } from './places';

type Box = { left: number; top: number; right: number; bottom: number };
export type Landmark = { place: Place; x: number; y: number; size: number; box: Box; priority: number };
const CELL = 256;
export type PlaceIndex = ReadonlyMap<string, Place[]>;

export function indexPlaces(places: Place[]): PlaceIndex {
  const bossRegions = new Set(places.filter(({ kind }) => kind === 'boss').map(({ region }) => region.id));
  const result = new Map<string, Place[]>();
  for (const place of places) {
    if (place.kind === 'region' && bossRegions.has(place.region.id)) continue;
    const [x,y] = place.point;
    const key = `${Math.floor(x/CELL)},${Math.floor(y/CELL)}`;
    const list = result.get(key);
    if (list) list.push(place);
    else result.set(key, [place]);
  }
  return result;
}

export const overlaps = (a: Box, b: Box) =>
  a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;

export function layoutPlaces(index: PlaceIndex, camera: Camera, view: Viewport, selected?: string) {
  const detail = mapDetail(camera.scale, view);
  const [left,top] = toWorld(camera,view,[-100,-100]);
  const [right,bottom] = toWorld(camera,view,[view.width+100,view.height+100]);
  const candidates: Landmark[] = [];
  for (let cy=Math.floor(top/CELL);cy<=Math.floor(bottom/CELL);cy++) {
    for (let cx=Math.floor(left/CELL);cx<=Math.floor(right/CELL);cx++) {
      for (const place of index.get(`${cx},${cy}`) ?? []) {
        const major = place.detail?.district || place.kind === 'boss' || place.kind === 'region' && ['Citadel','Castle','Village'].includes(place.region.biome);
        if (detail === 'world' && !major && !place.detail?.worldVisible) continue;
        if (detail === 'region' && place.kind === 'landmark' && !major && !place.detail?.worldVisible && camera.scale < .8) continue;
        const [x,y] = toScreen(camera,view,place.point);
        const size = Math.max(19,(place.detail?.district ? 46 : major ? 58 : place.kind === 'region' ? 45 : 35)*camera.scale);
        const box = {left:x-size*.33, right:x+size*.33, top:y-size*.64, bottom:y+size*.17};
        if (box.left>view.width || box.right<0 || box.top>view.height || box.bottom<0) continue;
        candidates.push({place,x,y,size,box,priority:place.id===selected ? 5 : major ? 4 : place.kind==='region' || place.kind==='camp' ? 3 : 2});
      }
    }
  }
  const visible: Landmark[] = [];
  candidates.sort((a,b)=>b.priority-a.priority || a.y-b.y);
  for (const item of candidates) {
    if (!visible.some(({box}) => overlaps(item.box,box))) visible.push(item);
  }
  return visible;
}

export function hitPlace(layout: Landmark[], [x,y]: Point) {
  return [...layout].sort((a,b)=>b.y-a.y).find(({box}) =>
    x>=box.left-5 && x<=box.right+5 && y>=box.top-5 && y<=box.bottom+5)?.place;
}

export function placeLabels(layout: Landmark[], view: Viewport, measure: (text: string) => number, name: (place: Place) => string, spriteLayout = layout) {
  const occupied: Box[] = spriteLayout.map(({box})=>box);
  const result: {text:string; x:number; y:number}[] = [];
  for (const item of layout) {
    const text = name(item.place);
    const half = measure(text)/2 + 3;
    const options = [
      {x:item.x,y:item.box.bottom+14},
      {x:item.x,y:item.box.top-5},
      {x:item.box.right+half+4,y:item.y},
      {x:item.box.left-half-4,y:item.y},
    ];
    for (const {x,y} of options) {
      const area = {left:x-half,right:x+half,top:y-11,bottom:y+3};
      if (area.left<5 || area.right>view.width-5 || area.top<65 || area.bottom>view.height-30 || occupied.some(box=>overlaps(box,area))) continue;
      occupied.push(area);
      result.push({text,x,y});
      break;
    }
  }
  return result;
}
