import geography from './geography.json';
import type { WorldAtlasState } from '../types/arcana';

export function hydrateWorldAtlas(raw?: WorldAtlasState): WorldAtlasState | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const { camera } = raw;
  const contracts: NonNullable<WorldAtlasState['contracts']> = {};
  if (raw.contracts && typeof raw.contracts === 'object') {
    for (const [id, value] of Object.entries(raw.contracts).slice(0, 400)) {
      if (!/^[a-z0-9][a-z0-9-]{0,80}$/.test(id) || !value || typeof value.todoId !== 'string') continue;
      contracts[id] = {
        todoId: value.todoId,
        completedOn: typeof value.completedOn === 'string' ? value.completedOn : undefined,
        reportedOn: typeof value.reportedOn === 'string' ? value.reportedOn : undefined,
      };
    }
  }
  const trip = raw.expedition;
  const expedition = trip && Object.hasOwn(geography.anchors,trip.destinationId) && Number.isFinite(trip.startedAt) &&
    Number.isFinite(trip.travelMs) && trip.travelMs >= 20_000 && trip.travelMs <= 120_000 &&
    Array.isArray(trip.path) && trip.path.length >= 2 && trip.path.length <= 3000 &&
    trip.path.every(point => Array.isArray(point) && point.length === 2 && point.every(Number.isFinite) && point[0] >= 0 && point[0] <= geography.width && point[1] >= 0 && point[1] <= geography.height)
    ? trip : undefined;
  return {
    expedition,
    camera: camera && Number.isFinite(camera.x) && Number.isFinite(camera.y) && Number.isFinite(camera.scale) && camera.scale > 0
      ? { x: camera.x, y: camera.y, scale: camera.scale } : undefined,
    discoveredSites: Array.isArray(raw.discoveredSites)
      ? [...new Set(raw.discoveredSites.filter((id) => typeof id === 'string' && /^[a-z0-9][a-z0-9-]{0,80}$/.test(id)))].slice(0,400)
      : [],
    contracts,
  };
}
