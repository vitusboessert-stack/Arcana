import type { WorldCameraState } from '../types/arcana';
import { WORLD, type Point } from './places';

export type Viewport = { width: number; height: number };
export type Camera = WorldCameraState;
const MAX_ZOOM = 3.2;
export const overviewZoom = ({ width, height }: Viewport) => Math.min(width / WORLD.width, height / WORLD.height);
const clamp = (x: number, min: number, max: number) => Math.max(min, Math.min(max, x));

export function constrain(camera: Camera, viewport: Viewport): Camera {
  const scale = clamp(camera.scale, overviewZoom(viewport), MAX_ZOOM);
  const dx = Math.min(WORLD.width / 2, viewport.width / (scale * 2));
  const dy = Math.min(WORLD.height / 2, viewport.height / (scale * 2));
  return { x: clamp(camera.x, dx, WORLD.width - dx), y: clamp(camera.y, dy, WORLD.height - dy), scale };
}
export function toWorld(camera: Camera, view: Viewport, [x, y]: Point): Point {
  return [camera.x + (x - view.width / 2) / camera.scale, camera.y + (y - view.height / 2) / camera.scale];
}
export function toScreen(camera: Camera, view: Viewport, [x, y]: Point): Point {
  return [(x - camera.x) * camera.scale + view.width / 2, (y - camera.y) * camera.scale + view.height / 2];
}
export function anchorZoom(camera: Camera, view: Viewport, start: Point, end: Point, factor: number): Camera {
  const [x, y] = toWorld(camera, view, start);
  const scale = clamp(camera.scale * factor, overviewZoom(view), MAX_ZOOM);
  return constrain({ x: x - (end[0] - view.width / 2) / scale, y: y - (end[1] - view.height / 2) / scale, scale }, view);
}
export function mapDetail(scale: number, view: Viewport) {
  const overviewLimit = Math.max(.48, overviewZoom(view) * 1.18);
  const explorationLimit = Math.max(1.45, overviewLimit * 1.55);
  return scale < overviewLimit ? 'world' : scale < explorationLimit ? 'region' : 'explore';
}
export function atlasHome(point: Point): Camera {
  return { x: point[0], y: point[1], scale: 1.07 };
}
export function validCamera(value: Camera | undefined): value is Camera {
  return !!value && Number.isFinite(value.x) && Number.isFinite(value.y) && value.scale > 0 && Number.isFinite(value.scale);
}
