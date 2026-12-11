import { expeditionPoint, expeditionProgress } from './expedition';
import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';
import { anchorZoom, atlasHome, constrain, mapDetail, overviewZoom, validCamera, type Camera, type Viewport } from './camera';
import { hitPlace, layoutPlaces } from './layout';
import { WORLD, type Point } from './places';
import { createTextures, paintWorld, type MapModel } from './paint';

type Controls = {
  zoom: (direction: number) => void;
  home: () => void;
  overview: () => void;
  focus: (point: Point) => void;
  invalidate: () => void;
};
const distance = (a: Point, b: Point) => Math.hypot(a[0]-b[0], a[1]-b[1]);
const midpoint = (a: Point,b: Point): Point => [(a[0]+b[0])/2,(a[1]+b[1])/2];

export function useWorldCamera(
  canvas: RefObject<HTMLCanvasElement | null>,
  initial: Camera | undefined,
  model: MapModel,
  onPick: (id: string) => void,
  onSave: (camera: Camera) => void,
  onLevel: (level: ReturnType<typeof mapDetail>) => void,
  journey = false,
) {
  const snapshot = useRef({ model, onPick, onSave, onLevel });
  const start = useRef(initial);
  const controls = useRef<Controls | null>(null);
  useEffect(() => {
    snapshot.current = { model, onPick, onSave, onLevel };
    controls.current?.invalidate();
  }, [model, onPick, onSave, onLevel]);

  useLayoutEffect(() => {
    const element = canvas.current;
    if (!element) return;
    const context = element.getContext('2d', { alpha: false });
    if (!context) return;
    let viewport: Viewport = { width: 1, height: 1 };
    let camera = validCamera(start.current) ? { ...start.current } : atlasHome(snapshot.current.model.heroPoint);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let journeyPending = journey && !reduced.matches;
    const journeyReadyAt = performance.now() + 180;
    if (journeyPending) camera.scale *= .76;
    let scheduledFrame = 0;
    let disposed = false;
    let idle = 0;
    let previousFrame = 0;
    let saveTimer = 0;
    let cameraChanged = false;
    let motion: { from: Camera; to: Camera; time: number } | null = null;
    let stride: { from: Point; to: Point; time: number } | null = null;
    let velocity: Point = [0,0];
    let heroPoint = snapshot.current.model.heroPoint;
    let level: ReturnType<typeof mapDetail> | undefined;
    let pgLocks = new Set([...snapshot.current.model.locked, ...snapshot.current.model.pendingFog]);
    const fades = new Map<string, number>();
    const reveal = new Map<string, number>();
    const pointers = new Map<number, Point>();
    let tap: Point | null = null;
    let previousMove = 0;
    let lastZoom = -Infinity;

    function frame(time: number) {
      scheduledFrame = 0;
      if (document.hidden) return;
      const data = snapshot.current.model;
      const dt = Math.min(34, time - (previousFrame || time));
      previousFrame = time;
      for (const id of pgLocks) if (!data.locked.has(id) && !reduced.matches) reveal.set(id, time);
      pgLocks = new Set(data.locked);
      const fadeTime = 1300;
      for (const [id, since] of reveal) {
        const opacity = 1 - (time - since)/fadeTime;
        if (opacity > 0) fades.set(id, opacity);
        else { reveal.delete(id); fades.delete(id); }
      }
      const trip = data.expedition;
      const journeyTime = Date.now();
      const traveling = Boolean(trip && expeditionProgress(trip,journeyTime).phase !== 'complete');
      if (traveling && trip) { heroPoint = expeditionPoint(trip,journeyTime); stride = null; }
      if (!traveling && distance(heroPoint, data.heroPoint) > 0 && (!stride || distance(stride.to, data.heroPoint) > 0)) {
        const near = distance(heroPoint, data.heroPoint) <= 235;
        if (reduced.matches || !near) { heroPoint = data.heroPoint; stride = null; }
        else stride = { from: heroPoint, to: data.heroPoint, time };
      }
      if (stride) {
        const q = Math.min(1,(time-stride.time)/430);
        heroPoint = [stride.from[0]+(stride.to[0]-stride.from[0])*q, stride.from[1]+(stride.to[1]-stride.from[1])*q];
        if (q === 1) stride = null;
      }
      if (motion) {
        const q = Math.min(1, (time-motion.time)/360);
        const t = 1-(1-q)**3;
        const { from, to } = motion;
        camera = constrain({ x: from.x+(to.x-from.x)*t, y: from.y+(to.y-from.y)*t, scale: from.scale+(to.scale-from.scale)*t },viewport);
        if (q === 1) { motion = null; saveLater(); }
      }
      if (!pointers.size && !motion && Math.hypot(...velocity) > .015) {
        const before = camera;
        camera = constrain({ ...camera, x: camera.x+velocity[0]*dt, y: camera.y+velocity[1]*dt },viewport);
        const damp = .87**(dt/16);
        velocity = [(camera.x === before.x ? 0 : velocity[0]*damp), (camera.y === before.y ? 0 : velocity[1]*damp)];
        saveLater();
      }
      if (journeyPending && (reduced.matches || time >= journeyReadyAt && textures.get('overview.webp'))) {
        journeyPending = false;
        aim(centered(heroPoint));
      }
      const next = mapDetail(camera.scale, viewport);
      if (next !== level) { level = next; snapshot.current.onLevel(next); }
      const deferTiles = Boolean(motion) || pointers.size > 1 || time-lastZoom < 90;
      if (context) paintWorld(context, viewport, camera, data, textures, reduced.matches ? 0 : time, fades, heroPoint,!deferTiles,traveling);
      if (journeyPending || motion || stride || reveal.size || (!pointers.size && Math.hypot(...velocity) > .015)) render();
      else if (traveling || deferTiles || !reduced.matches && (data.locked.size > 0 || next !== 'world')) idle = window.setTimeout(render, reduced.matches ? 500 : 92);
    }

    function render() {
      window.clearTimeout(idle);
      if (!disposed && !scheduledFrame && !document.hidden) scheduledFrame = requestAnimationFrame(frame);
    }
    const textures = createTextures(render);
    function saveLater() {
      cameraChanged = true;
      window.clearTimeout(saveTimer);
      saveTimer = window.setTimeout(() => {
        snapshot.current.onSave(camera);
        cameraChanged = false;
      }, 260);
    }
    function resize() {
      if (!element || !context) return;
      viewport = { width: Math.max(1,element.clientWidth), height: Math.max(1,element.clientHeight) };
      const dpr = Math.min(window.devicePixelRatio || 1,2);
      element.width = Math.round(viewport.width*dpr);
      element.height = Math.round(viewport.height*dpr);
      context.setTransform(dpr,0,0,dpr,0,0);
      camera = constrain(camera, viewport);
      render();
    }
    function aim(target: Camera) {
      journeyPending = false;
      if (reduced.matches) {
        camera = constrain(target,viewport);
        saveLater();
      } else {
        motion = { from: camera, to: constrain(target,viewport), time: performance.now() };
      }
      velocity = [0,0];
      render();
    }
    function center(): Point { return [viewport.width/2,viewport.height/2]; }
    function centered(point: Point) {
      return { ...atlasHome(point), scale: Math.max(1.07, overviewZoom(viewport)*1.43) };
    }
    controls.current = {
      zoom: (direction) => aim(anchorZoom(motion?.to ?? camera, viewport,center(),center(),1.42**direction)),
      home: () => aim(centered(heroPoint)),
      overview: () => aim({ x: WORLD.width/2, y: WORLD.height/2, scale: overviewZoom(viewport) }),
      focus: (point) => aim({ ...centered(point), scale: Math.max(centered(point).scale,camera.scale) }),
      invalidate: render,
    };

    function point(event: MouseEvent): Point {
      const rect = element!.getBoundingClientRect();
      return [event.clientX - rect.left,event.clientY - rect.top];
    }
    function down(event: PointerEvent) {
      if ((event.pointerType === 'mouse' && event.button !== 0) || pointers.size >= 2) return;
      event.preventDefault();
      element!.focus({ preventScroll: true });
      element!.setPointerCapture(event.pointerId);
      journeyPending = false;
      motion = null;
      velocity = [0,0];
      const p = point(event);
      pointers.set(event.pointerId,p);
      tap = pointers.size === 1 ? p : null;
      previousMove = performance.now();
    }
    function move(event: PointerEvent) {
      const old = pointers.get(event.pointerId);
      if (!old) return;
      const p = point(event);
      pointers.set(event.pointerId,p);
      const time = performance.now();
      if (pointers.size === 2) {
        const other = [...pointers.entries()].find(([id]) => id !== event.pointerId)![1];
        camera = anchorZoom(camera,viewport,midpoint(old,other),midpoint(p,other),distance(p,other)/Math.max(1,distance(old,other)));
        velocity = [0,0];
      } else {
        if (tap && distance(tap,p) <= 7) return;
        tap = null;
        const s = camera.scale;
        const dx = (old[0]-p[0])/s;
        const dy = (old[1]-p[1])/s;
        const dt = Math.max(12,time-previousMove);
        velocity = reduced.matches ? [0,0] : [Math.max(-2.2,Math.min(2.2,dx/dt)),Math.max(-2.2,Math.min(2.2,dy/dt))];
        camera = constrain({ ...camera,x: camera.x+dx,y: camera.y+dy },viewport);
      }
      previousMove = time;
      render();
    }
    function up(event: PointerEvent) {
      const old = pointers.get(event.pointerId);
      if (!old) return;
      pointers.delete(event.pointerId);
      const end = point(event);
      if (event.type === 'pointerup' && tap && !pointers.size && distance(tap,end) <= 7) {
        const place = hitPlace(layoutPlaces(snapshot.current.model.places,camera,viewport,snapshot.current.model.selected),end);
        if (place) snapshot.current.onPick(place.id);
      }
      tap = null;
      if (event.type !== 'pointerup' || performance.now()-previousMove > 90) velocity = [0,0];
      if (!pointers.size) saveLater();
      render();
    }
    function wheel(event: WheelEvent) {
      lastZoom = performance.now();
      event.preventDefault();
      const p = point(event);
      const pixels = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? viewport.height : 1);
      journeyPending = false;
      motion = null;
      velocity = [0,0];
      camera = anchorZoom(camera,viewport,p,p,Math.exp(Math.max(-.45,Math.min(.45,-pixels*.0028))));
      saveLater();
      render();
    }
    function key(event: KeyboardEvent) {
      const step = 55/camera.scale;
      const moves: Record<string, Point> = { ArrowLeft: [-step,0], ArrowRight: [step,0], ArrowUp: [0,-step], ArrowDown: [0,step] };
      const move = moves[event.key];
      if (move) { event.preventDefault(); aim({ ...camera, x: camera.x+move[0], y: camera.y+move[1] }); }
      else if (['=', '+', '-'].includes(event.key)) { event.preventDefault(); controls.current?.zoom(event.key === '-' ? -1 : 1); }
      else if (event.key === 'Home') { event.preventDefault(); controls.current?.home(); }
    }
    function visibility() {
      if (document.hidden) {
        if (scheduledFrame) cancelAnimationFrame(scheduledFrame);
        scheduledFrame = 0;
        window.clearTimeout(idle);
        return;
      }
      previousFrame = 0;
      render();
    }
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    element.addEventListener('pointerdown',down);
    element.addEventListener('pointermove',move);
    element.addEventListener('pointerup',up);
    element.addEventListener('pointercancel',up);
    element.addEventListener('lostpointercapture',up);
    element.addEventListener('wheel',wheel,{ passive:false });
    element.addEventListener('keydown',key);
    document.addEventListener('visibilitychange',visibility);
    reduced.addEventListener('change',render);
    void document.fonts?.load('600 14px "Pixelify Sans"').then(render);
    resize();
    if (journey) {
      cancelAnimationFrame(scheduledFrame);
      frame(performance.now());
    }
    return () => {
      disposed = true;
      controls.current = null;
      observer.disconnect();
      textures.dispose();
      cancelAnimationFrame(scheduledFrame);
      window.clearTimeout(idle);
      window.clearTimeout(saveTimer);
      if (cameraChanged || motion) snapshot.current.onSave(motion?.to ?? camera);
      element.removeEventListener('pointerdown',down);
      element.removeEventListener('pointermove',move);
      element.removeEventListener('pointerup',up);
      element.removeEventListener('pointercancel',up);
      element.removeEventListener('lostpointercapture',up);
      element.removeEventListener('wheel',wheel);
      element.removeEventListener('keydown',key);
      document.removeEventListener('visibilitychange',visibility);
      reduced.removeEventListener('change',render);
    };
  },[canvas]);

  return controls;
}
