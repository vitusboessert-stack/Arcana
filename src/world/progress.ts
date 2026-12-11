import { readAdventure } from '../engine/adventure';
import { isMapUnlocked, isRegionUnlocked, getStoryArcDef, today } from '../engine/game';
import { addTodo } from '../engine/camp';
import type { HeroSave } from '../types/arcana';
import { local, PLACE_BY_ID, type Place } from './places';

export function canSeePlace(save: HeroSave, place: Place) {
  const { region, stageIndex } = place;
  if (!isMapUnlocked(save, region.mapId)) return false;
  if (place.detail?.district || place.detail?.worldVisible) return true;
  if (place.commissionRoute !== undefined) {
    const commission = readAdventure(save).commissions[region.mapId];
    if (!commission?.completedOn || commission.route !== place.commissionRoute) return false;
  }
  // Campaign encounters unlock by chapter stage. Travel still follows regional requirements.
  if (stageIndex !== undefined) {
    return stageIndex <= (save.storyArc?.stageByArc?.[region.mapId] ?? 0)
      || Boolean(save.storyArc?.completedArcs?.includes(region.mapId));
  }
  return isRegionUnlocked(save, region) || save.world.currentRegionId === region.id && place.kind === 'region';
}

export type ContractStatus = 'new' | 'active' | 'ready' | 'complete';

export function contractStatus(save: HeroSave, place: Place): ContractStatus {
  const contract = save.world.atlas?.contracts?.[place.id];
  if (!contract) return 'new';
  if (contract.reportedOn) return 'complete';
  if (contract.completedOn || save.todos.some(({ id, done }) => id === contract.todoId && done)) return 'ready';
  return save.todos.some(({ id }) => id === contract.todoId) ? 'active' : 'new';
}

export function acceptAtlasContract(save: HeroSave, placeId: string) {
  const place = PLACE_BY_ID.get(placeId);
  const task = place?.detail?.task;
  if (!place || !task || !canSeePlace(save, place) || contractStatus(save, place) !== 'new') return false;
  addTodo(save, local(task.title, save.language === 'de'), '', 'B', task.domain);
  const atlas = save.world.atlas ??= {};
  (atlas.contracts ??= {})[placeId] = { todoId: save.todos[0].id };
  return true;
}

export function discoverAtlasPlace(save: HeroSave, placeId: string) {
  const place = PLACE_BY_ID.get(placeId);
  if (!place || !canSeePlace(save, place)) return;
  const atlas = save.world.atlas ??= {};
  const sites = atlas.discoveredSites ??= [];
  if (!sites.includes(placeId)) sites.push(placeId);
}

export function stageFor(place: Place) {
  return place.stageIndex === undefined ? undefined : getStoryArcDef(place.region.mapId).stages[place.stageIndex];
}

export function reportAtlasContract(save: HeroSave, placeId: string) {
  const place = PLACE_BY_ID.get(placeId);
  const contract = save.world.atlas?.contracts?.[placeId];
  if (!place || !contract || !canSeePlace(save, place) || contractStatus(save, place) !== 'ready') return false;
  contract.reportedOn = today();
  return true;
}
