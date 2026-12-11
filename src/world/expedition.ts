import { isMapUnlocked, isRegionUnlocked } from '../engine/game';
import { WORLD_REGIONS, type ExpeditionState, type HeroSave } from '../types/arcana';
import geography from './geography.json';
import settlements from './settlements.json';

type Point = [number, number];
type RoadNode = { point: Point; links: Set<RoadNode> };
const anchors: Record<string,number[]> = geography.anchors;
const anchor = (id: string): Point | undefined => {
  const entry = anchors[id];
  return entry && [entry[0],entry[1]];
};
export const expeditionExploreMs = 30_000;
const distance = (a: Point, b: Point) => Math.hypot(a[0]-b[0], a[1]-b[1]);

function onLand([x,y]: Point) {
  function inside(polygon: number[][]) {
    let hit = false;
    for (let i=0,j=polygon.length-1;i<polygon.length;j=i++) {
      const [ax,ay] = polygon[j], [bx,by] = polygon[i];
      if ((ay > y) !== (by > y) && x < (bx-ax)*(y-ay)/(by-ay)+ax) hit = !hit;
    }
    return hit;
  }
  return geography.land.some(inside) && !geography.lakes.some(inside);
}

let roadGraph: RoadNode[] | undefined;
function roads() {
  if (roadGraph) return roadGraph;
  const nodes: RoadNode[] = [];
  const bins = new Map<string,RoadNode[]>();
  const bucket = 9;
  for (const road of [...geography.roads,...settlements.flatMap(group => group.paths)]) {
    const points: Point[] = [];
    // Sample the same Catmull–Rom road curves as the terrain baker.
    for (let i=0;i<road.length-1;i++) {
      const a=road[Math.max(0,i-1)], b=road[i], c=road[i+1], d=road[Math.min(road.length-1,i+2)];
      const steps=Math.max(2,Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/5));
      for (let j=0;j<steps;j++) {
        const t=j/steps;
        const axis = (k: number) => .5*(2*b[k]+(-a[k]+c[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(-a[k]+3*b[k]-3*c[k]+d[k])*t*t*t);
        points.push([axis(0),axis(1)]);
      }
    }
    const last=road.at(-1)!;
    points.push([last[0],last[1]]);
    let previous: RoadNode | undefined;
    let crossingEnd = -1;
    for (let i=0;i<points.length;i++) {
      const point=points[i];
      if (i > crossingEnd && !onLand(point)) {
        const start=i;
        while(i+1<points.length && !onLand(points[i+1])) i++;
        const wetDistance=points.slice(start,i+1).reduce((sum,p,j) => sum + distance(p,points[start+j-1] ?? p),0);
        // Long sea legs have no walkable bridge in the terrain.
        if (wetDistance>36 || !previous || i===points.length-1) { previous=undefined; continue; }
        crossingEnd=i;
        i=start;
      }
      const node: RoadNode={point,links:new Set()};
      if (previous) { node.links.add(previous); previous.links.add(node); }
      const gx=Math.floor(point[0]/bucket), gy=Math.floor(point[1]/bucket);
      for (let dy=-1;dy<=1;dy++) for(let dx=-1;dx<=1;dx++) {
        for (const other of bins.get(`${gx+dx},${gy+dy}`) ?? []) {
          if (distance(point,other.point)<=5.3) { node.links.add(other); other.links.add(node); }
        }
      }
      const key=`${gx},${gy}`;
      const bin=bins.get(key);
      if (bin) bin.push(node);
      else bins.set(key,[node]);
      nodes.push(node);
      previous=node;
    }
  }
  return roadGraph=nodes;
}

function nearest(point: Point) {
  let best: RoadNode | undefined;
  let gap=40;
  for (const node of roads()) {
    const d=distance(point,node.point);
    if (d>=gap) continue;
    best=node;
    gap=d;
  }
  return best;
}

export function expeditionChoices(save: HeroSave) {
  const origin=anchor(save.world.currentRegionId);
  const start=origin && nearest(origin);
  if (!start) return [];
  const lengths=new Map([[start,0]]);
  const predecessors=new Map<RoadNode,RoadNode>();
  const queue=new Set([start]);
  while (queue.size) {
    let current: RoadNode = queue.values().next().value!;
    for (const node of queue) if (lengths.get(node)! < lengths.get(current)!) current=node;
    queue.delete(current);
    const length=lengths.get(current)!;
    for (const next of current.links) {
      const candidate=length+distance(current.point,next.point);
      if (candidate >= (lengths.get(next) ?? Infinity)) continue;
      lengths.set(next,candidate);
      predecessors.set(next,current);
      queue.add(next);
    }
  }
  return WORLD_REGIONS.flatMap(region => {
    if (region.id===save.world.currentRegionId || !isMapUnlocked(save,region.mapId) || !isRegionUnlocked(save,region)) return [];
    const destination=anchor(region.id);
    const end=destination && nearest(destination);
    if (!end || end===start || !lengths.has(end)) return [];
    const path: Point[]=[];
    for (let node: RoadNode | undefined=end;node;node=predecessors.get(node)) path.push(node.point.map(Math.round) as Point);
    path.reverse();
    const travelMs=Math.min(120_000,Math.max(20_000,Math.round(lengths.get(end)!/11)*1000));
    return [{region,path,travelMs}];
  });
}

export function expeditionProgress(trip: ExpeditionState, now: number) {
  const elapsed=Math.max(0,now-trip.startedAt);
  const total=trip.travelMs*2+expeditionExploreMs;
  const phase: 'departure' | 'exploration' | 'returning' | 'complete'=elapsed<trip.travelMs ? 'departure' : elapsed<trip.travelMs+expeditionExploreMs ? 'exploration' : elapsed<total ? 'returning' : 'complete';
  const position=phase==='departure' ? elapsed/trip.travelMs : phase==='exploration' ? 1 :
    phase==='returning' ? (total-elapsed)/trip.travelMs : 0;
  return {phase,position,remaining:Math.max(0,total-elapsed),fraction:Math.min(1,elapsed/total),total};
}

const distances=new WeakMap<ExpeditionState,number[]>();
export function expeditionPoint(trip: ExpeditionState, now: number): Point {
  let cumulative=distances.get(trip);
  const {path}=trip;
  if (!cumulative) {
    cumulative=[0];
    for(let i=1;i<path.length;i++) cumulative.push(cumulative[i-1]+distance(path[i-1],path[i]));
    distances.set(trip,cumulative);
  }
  const along=expeditionProgress(trip,now).position*cumulative.at(-1)!;
  const i=cumulative.findIndex(length=>length>=along);
  if(i<1)return path[0];
  const progress=(along-cumulative[i-1])/(cumulative[i]-cumulative[i-1]);
  return [path[i-1][0]+(path[i][0]-path[i-1][0])*progress,path[i-1][1]+(path[i][1]-path[i-1][1])*progress];
}
