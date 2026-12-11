import { ChevronRight, Sun } from 'lucide-react';
import { CAMP_QUESTS, readAdventure } from '../engine/adventure';
import type { HeroSave } from '../types/arcana';
import { npcImages } from './characters';
import { local, type Place } from './places';
import { contractStatus } from './progress';

export function npcCommission(place: Place) {
  return place.kind === 'npc' && !place.detail?.destination && !place.detail?.task
    ? CAMP_QUESTS[place.region.mapId] : undefined;
}

function questTitle(place: Place) {
  return place.detail?.task?.title ?? npcCommission(place)?.title;
}

function questStatus(save: HeroSave, place: Place) {
  const de = save.language === 'de';
  const commission = npcCommission(place) && readAdventure(save).commissions[place.region.mapId];
  const status = place.detail?.task ? contractStatus(save,place)
    : commission?.completedOn ? 'complete' : commission ? 'active' : 'new';
  const labels = {
    new:['Verfügbar','Available'],
    active:['Aktiv','Active'],
    ready:['Abgabebereit','Ready to report'],
    complete:['Abgeschlossen','Complete'],
  } as const;
  return local(labels[status],de);
}

export function localEncounters(location: Place, places: readonly Place[]) {
  const type = (place: Place) => place.kind === 'npc' || place.kind === 'side';
  const [x,y] = location.point;
  return places.filter(place => type(place) && place.id !== location.id && (
    place.region.id === location.region.id || place.region.mapId === location.region.mapId &&
      Math.hypot(place.point[0]-x,place.point[1]-y) <= 165
  ));
}

export function PlaceEncounters({ items, save, onOpen }: { items: Place[]; save: HeroSave; onOpen: (place: Place) => void }) {
  const de = save.language === 'de';
  const npcs = items.filter(place => place.kind === 'npc');
  const tasks = items.filter(place => place.kind === 'side');
  return <section className="atlas-encounters">
    {npcs.length > 0 && <>
      <h3>{de ? 'Personen vor Ort' : 'People nearby'}</h3>
      {npcs.map(place => {
        const name = local(place.name,de);
        const quest = questTitle(place);
        const image = npcImages(place.id)?.portrait;
        return <button key={place.id} type="button" className="atlas-encounter-row" onClick={() => onOpen(place)}>
          {image && <img src={image} alt="" />}
          <span><strong>{name}</strong>{quest && <small>{local(quest,de)} · {questStatus(save,place)}</small>}</span>
          <span className="atlas-encounter-sun"><Sun aria-hidden="true" size={19} /></span>
        </button>;
      })}
    </>}
    {tasks.length > 0 && <>
      <h3>{de ? 'Nebenaufträge' : 'Side quests'}</h3>
      {tasks.map(place => <button key={place.id} type="button" className="atlas-encounter-row" onClick={() => onOpen(place)}>
        <span><strong>{local(place.name,de)}</strong><small>{questStatus(save,place)}</small></span><ChevronRight aria-hidden="true" size={17} />
      </button>)}
    </>}
  </section>;
}

export function NPCSummary({ place, save, onTalk }: { place: Place; save: HeroSave; onTalk: () => void }) {
  const de = save.language === 'de';
  const quest = questTitle(place);
  return <div className="atlas-sheet-copy atlas-npc-summary">
    {place.detail?.role && <p className="atlas-detail">{local(place.detail.role,de)}</p>}
    {quest && <div className="atlas-npc-quest">
      <small>{questStatus(save,place)}</small>
      <strong>{local(quest,de)}</strong>
    </div>}
    <button type="button" className="atlas-talk-button" onClick={onTalk}>
      {de ? 'Sprechen' : 'Talk'} <ChevronRight size={17} aria-hidden="true" />
    </button>
  </div>;
}
