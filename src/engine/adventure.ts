import { FRONTIERS } from '../world/frontiers';
import { STORY_ARCS, WORLD_REGIONS, type HeroSave, type WorldMapId } from '../types/arcana';

type Text = readonly [de: string, en: string];
type Route = { title: Text; place: Text; result: Text; target: string };

type CampQuestLine = { title: Text; pitch: Text; routes: [Route, Route] };

const OLD_CAMP_QUESTS = {
  'map-1': {
    title: ['Der vermisste Händler', 'The Missing Merchant'],
    pitch: ['Ein Waldhüter bittet dich am Feuer, einen verschwundenen Händler zu finden.', 'A warden at the fire asks you to find a missing merchant.'],
    routes: [
      { title: ['Spuren lesen', 'Read the Tracks'], place: ['Verlassene Hütte', 'Abandoned Cabin'], target: 'moss-catacombs',
        result: ['Du findest den Händler in einer verlassenen Hütte. Er wartet nun am Lagerfeuer in Whispering Woods.', 'You find the merchant in an abandoned cabin. He now waits by the fire in Whispering Woods.'] },
      { title: ['Die Straße sichern', 'Secure the Road'], place: ['Dorfbrücke', 'Village Bridge'], target: 'oakhaven-village',
        result: ['Der Händler kehrt über die Dorfbrücke zurück und bleibt am Lagerfeuer in Whispering Woods.', 'The merchant returns across the village bridge and stays by the fire in Whispering Woods.'] },
    ],
  },
  'map-2': {
    title: ['Ein Schiff im Sturm', 'A Ship in the Storm'],
    pitch: ['Am Hafen fehlt ein Schiff. Das Licht ist erloschen, und die Ebbe legt ein altes Wrack frei.', 'A ship is missing. The harbor light is out, and low tide has exposed a wreck.'],
    routes: [
      { title: ['Das Leuchtfeuer entzünden', 'Light the Beacon'], place: ['Heimgekehrtes Schiff', 'Ship Safely Home'], target: 'tempest-lighthouse',
        result: ['Das Leuchtfeuer führt das Schiff sicher in den Hafen.', 'The beacon guides the ship safely into harbor.'] },
      { title: ['Bei Ebbe suchen', 'Search at Low Tide'], place: ['Wrack mit Logbuch', "Wreck with a Captain’s Log"], target: 'wyrmbone-atoll',
        result: ['Du findest das Logbuch im Wrack. Die Mannschaft konnte sich an Land retten.', 'You find the log in the wreck. The crew made it ashore.'] },
    ],
  },
  'map-3': {
    title: ['Die verstummte Sternwarte', 'The Silent Observatory'],
    pitch: ['Eine defekte Uhr und eine alte Energieleitung versperren zwei Wege in den Rift.', 'A broken clock and an old power line bar two paths into the Rift.'],
    routes: [
      { title: ['Die Uhr reparieren', 'Repair the Clock'], place: ['Erwachte Sternwarte', 'Awakened Observatory'], target: 'void-observatory',
        result: ['Die Uhr läuft wieder, und das Tor zur stillgelegten Sternwarte öffnet sich.', 'The clock runs again and opens the shuttered observatory.'] },
      { title: ['Die Energie umleiten', 'Reroute the Power'], place: ['Verlassene Werkstatt', 'Abandoned Workshop'], target: 'starforge-crucible',
        result: ['Eine Brücke erwacht und führt dich zu einer verlassenen Werkstatt.', 'A bridge comes alive, leading to an abandoned workshop.'] },
    ],
  },
  'map-4': {
    title: ['Die letzte Glut', 'The Last Ember'],
    pitch: ['In der Asche liegt eine alte Schmiede. Der Ofen droht zu erlöschen, und im Schacht ist ein Durchgang verschüttet.', 'An old forge lies in the ash. Its fire is dying, and a passage in the mine has collapsed.'],
    routes: [
      { title: ['Den Ofen retten', 'Save the Furnace'], place: ['Schmied am Ofen', 'Smith at the Furnace'], target: 'emberglass-foundry',
        result: ['Der Schmied kehrt zurück und hält die Glut am Leben.', 'The smith returns and keeps the embers alive.'] },
      { title: ['Den Schacht öffnen', 'Open the Shaft'], place: ['Geöffnete Abkürzung', 'Opened Shortcut'], target: 'sunken-iron-throne',
        result: ['Der geräumte Schacht zeichnet eine Abkürzung durch die Asche auf deiner Karte ein.', 'The cleared shaft reveals a shortcut through the ash on your map.'] },
    ],
  },
  'map-5': {
    title: ['Ein Licht im Nebel', 'A Light in the Mist'],
    pitch: ['Ein Licht bewegt sich im Nebel, während unter dem Spiegelwasser ein Dach schimmert.', 'A light drifts through the mist while a roof glimmers beneath the still water.'],
    routes: [
      { title: ['Dem Licht folgen', 'Follow the Light'], place: ['Fischerin im Nebel', 'Fisher in the Mist'], target: 'glasswater-harbor',
        result: ['Eine Fischerin zeigt dir, wie du sicher durch den Nebel zurückfindest.', 'A fisher shows you the safe way back through the mist.'] },
      { title: ['Das Spiegelwasser untersuchen', 'Examine the Mirrorwater'], place: ['Versunkene Bibliothek', 'Sunken Library'], target: 'mirrorfen-archive',
        result: ['Unter dem Wasser entdeckst du die versunkene Bibliothek und ihre versiegelten Bücher.', 'Beneath the water you discover a sunken library and its sealed books.'] },
    ],
  },
} satisfies Record<string, CampQuestLine>;

const frontierCommissions: Record<string, { title: Text; pitch: Text; first: Text; second: Text }> = {
  'map-6': { title: ['Die vergessene Lotsenfahrt','The Forgotten Pilot'], pitch: ['Der Hafen braucht eine ruhige Hand, bevor die Rinnen wieder befahrbar sind.','The harbor needs a steady hand before the channels can reopen.'], first: ['Das Riff ausloten','Sound the reef'], second: ['Die Lotsenkarte ergänzen','Complete the pilot chart'] },
  'map-7': { title: ['Die Nachtglocke','The Night Bell'], pitch: ['Die Glocke läutet zweimal, obwohl der Strick längst gerissen ist.','The bell rings twice, though its rope broke years ago.'], first: ['Auf den zweiten Schlag warten','Listen for the second toll'], second: ['Den Glockenstrick flicken','Mend the bell rope'] },
  'map-8': { title: ['Wasser für den letzten Zug','Water for the Last Caravan'], pitch: ['Ein Brunnen auf der alten Route ist unter Sand verschwunden.','A well on the old caravan route has vanished beneath the sand.'], first: ['Die Dünen lesen','Read the dunes'], second: ['Die Tränke freilegen','Clear the watering trough'] },
  'map-9': { title: ['Die Wurzelbrücke','The Rootbridge'], pitch: ['Eine lebende Brücke hat sich im Hochwasser geschlossen.','A living bridge folded in on itself during the flood.'], first: ['Die Strömung beobachten','Watch the current'], second: ['Die Stege entlasten','Clear the walkways'] },
  'map-10': { title: ['Die fehlende Umlaufbahn','The Missing Orbit'], pitch: ['Das Orrery bildet einen Stern seit drei Nächten falsch ab.','For three nights the Orrery has charted one star incorrectly.'], first: ['Den Stern beobachten','Observe the star'], second: ['Das Zahnrad ausrichten','Align the gear'] },
};
type FrontierMapId = Exclude<WorldMapId, keyof typeof OLD_CAMP_QUESTS>;
export const CAMP_QUESTS: Record<WorldMapId, CampQuestLine> = {
  ...OLD_CAMP_QUESTS,
  ...Object.fromEntries(FRONTIERS.map(({ id, sites, title }) => {
    const quest = frontierCommissions[id];
    const routes: [Route, Route] = [quest.first, quest.second].map((route, i) => ({
      title: route, place: [sites[i+1].name, sites[i+1].name] as Text, target: sites[i+1].id,
      result: [`Deine Hilfe hat in ${title[0]} einen Weg geöffnet.`, `Your work opened a route through ${title[1]}.`] as Text,
    })) as [Route, Route];
    return [id, { title: quest.title, pitch: quest.pitch, routes }];
  })) as Record<FrontierMapId, CampQuestLine>,
};

export type CampCommission = { route: 0 | 1; todoId?: string; completedOn?: string };
export type CampStatue = 'warden' | 'owl';
export type CampProgress = { activeDays: string[]; focusSessions: number; banner?: WorldMapId; statue?: CampStatue };
export type AdventureChain = { id: string; title: string; steps: string[]; next: number; todoId?: string };

export interface AdventureState {
  commissions: Partial<Record<WorldMapId, CampCommission>>;
  camps: Record<string, CampProgress>;
  chains: AdventureChain[];
  memories: Partial<Record<WorldMapId, string>>;
}

export function readAdventure(save: HeroSave): AdventureState {
  return save.adventure ?? { commissions: {}, camps: {}, chains: [], memories: {} };
}

export function writeAdventure(save: HeroSave): AdventureState {
  return save.adventure ??= readAdventure(save);
}

export function hydrateAdventure(raw?: AdventureState): AdventureState {
  const clean: AdventureState = { commissions: {}, camps: {}, chains: [], memories: {} };
  for (const { id } of STORY_ARCS) {
    const quest = raw?.commissions?.[id];
    if (quest?.route === 0 || quest?.route === 1) clean.commissions[id] = quest;
    const note = raw?.memories?.[id];
    if (typeof note === 'string') clean.memories[id] = note.slice(0, 360);
  }
  for (const { id } of WORLD_REGIONS) {
    const camp = raw?.camps?.[id];
    if (!camp || !Array.isArray(camp.activeDays)) continue;
    clean.camps[id] = {
      activeDays: [...new Set(camp.activeDays.filter((day) => typeof day === 'string'))].sort().slice(-7),
      focusSessions: Math.min(10, Math.max(0, Number(camp.focusSessions) || 0)),
      banner: STORY_ARCS.some(({ id: arc }) => arc === camp.banner) ? camp.banner : undefined,
      statue: camp.statue === 'warden' || camp.statue === 'owl' ? camp.statue : undefined,
    };
  }
  if (Array.isArray(raw?.chains)) {
    clean.chains = raw.chains.filter((chain) =>
      typeof chain?.id === 'string' && typeof chain.title === 'string' &&
      Array.isArray(chain.steps) && chain.steps.length >= 2 && chain.steps.every((step) => typeof step === 'string') &&
      Number.isInteger(chain.next) && chain.next >= 0 && chain.next <= chain.steps.length);
  }
  return clean;
}

export function campProgress(save: HeroSave, id = save.world.currentRegionId): CampProgress {
  return readAdventure(save).camps[id] ?? { activeDays: [], focusSessions: 0 };
}

export function recordCampActivity(save: HeroSave, date: string, focus = false, regionId = save.world.currentRegionId) {
  const camp = writeAdventure(save).camps[regionId] ??= { activeDays: [], focusSessions: 0 };
  if (!camp.activeDays.includes(date) && camp.activeDays.length < 7) camp.activeDays.push(date);
  if (focus) camp.focusSessions = Math.min(10, camp.focusSessions + 1);
}

export function finishCommission(save: HeroSave, date: string, ref: string, route: 0 | 1) {
  const matches = Object.entries(readAdventure(save).commissions).filter(([id, quest]) =>
    quest.route === route && !quest.completedOn && (route === 0 ? ref === `camp:${id}` : quest.todoId === ref));
  for (const [, quest] of matches) quest.completedOn = date;
}

export function completedChapters(save: HeroSave) {
  return STORY_ARCS.filter(({ id, stages }) =>
    save.storyArc?.completedArcs?.includes(id) || (save.storyArc?.stageByArc?.[id] ?? 0) >= stages.length);
}
