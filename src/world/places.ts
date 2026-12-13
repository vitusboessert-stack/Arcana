import { CAMP_QUESTS } from '../engine/adventure';
import { WORLD_MAPS, WORLD_REGIONS, STORY_ARCS, type WorldMapId, type WorldRegionDef, type LifeDomain, type RealmSection } from '../types/arcana';
import { FRONTIER_SITES, FRONTIER_LANDMARKS } from './frontierSites';
import geography from './geography.json';

export const WORLD = geography;
export type Point = readonly [number, number];
export type LocalText = readonly [string, string];
export const local = (value: LocalText, de: boolean) => value[de ? 0 : 1];

export const SPRITES = ['camp', 'village', 'crypt', 'keep', 'observatory', 'citadel', 'warden', 'merchant', 'mage', 'smith', 'fisher', 'quest', 'bridge', 'shrine', 'wreck', 'portal', 'arena', 'beacon', 'peddler', 'harbormaster', 'ice-merchant', 'stargazer', 'mender', 'archivist', 'reef-harbor', 'coral-temple', 'reef-arena', 'bell-tower', 'cloister', 'cathedral', 'oasis-bazaar', 'sand-vault', 'sun-temple', 'tree-market', 'terrace', 'root-sanctum', 'sky-dock', 'orrery', 'zenith', 'sloop', 'junk', 'caravan', 'herbalist', 'templar', 'pirate', 'astronomer', 'valley-cottage', 'winter-lodge', 'winter-harbor', 'forge-hall'] as const;
export type Sprite = typeof SPRITES[number];
export type Detail = { district?: boolean; worldVisible?: boolean; history?: LocalText; name: LocalText; text: LocalText; sprite: Sprite; unlockAt?: string; role?: LocalText; followUp?: LocalText; destination?: RealmSection; task?: { title: LocalText; domain: LifeDomain } };
export type Place = {
  id: string;
  region: WorldRegionDef;
  point: Point;
  sprite: Sprite;
  kind: 'region' | 'camp' | 'npc' | 'side' | 'boss' | 'landmark';
  name: LocalText;
  text: LocalText;
  detail?: Detail;
  stageIndex?: number;
  commissionRoute?: 0 | 1;
};

const anchors = WORLD.anchors as Record<string, number[]>;
const regionSprites: Record<WorldRegionDef['biome'], Sprite> = { Forest: 'camp', Village: 'village', Dungeon: 'crypt', Castle: 'keep', Sanctuary: 'observatory', Citadel: 'citadel' };
function regionById(id: string) {
  const region = WORLD_REGIONS.find((item) => item.id === id);
  if (!region) throw new Error(`Unknown world region: ${id}`);
  return region;
}

export type FieldSites = { base: string; entries: readonly (readonly [string, Point, Place['kind'], Detail])[] };
const fieldSites: Record<WorldMapId, FieldSites> = {
  ...FRONTIER_SITES,
  'map-1': {
    base: 'whispering-woods', entries: [
      ['pineward-fire', [227, 743], 'camp', { name: ['Kiefernwacht', 'Pineward Camp'], text: ['Im Schutz der Kiefern wartet ein gedeckter Rastplatz.', 'A sheltered rest stop beneath the pines.'], sprite: 'camp' }],
      ['warden-lysa', [365, 738], 'npc', { name: ['Waldhüterin Lysa', 'Warden Lysa'], text: ['Heute fehlen die Glocken des Händlers. Am Feuer können wir seine Route besprechen.', 'The merchant’s bells are silent today. We can go over his route by the fire.'], sprite: 'warden' }],
      ['fenwick', [218, 815], 'npc', { name: ['Fenwick der Trödler', 'Fenwick the Peddler'], text: ['Ich halte einen Platz in meinem Wagen für alles frei, was auf deiner Liste herumgeistert.', 'I always leave room in my wagon for whatever is still haunting your list.'], sprite: 'peddler', destination: 'Market' }],
      ['pineway-ledger', [321, 862], 'side', { name: ['Die offene Rechnung', 'The Unfinished Ledger'], text: ['Fenwick bittet dich, eine aufgeschobene Kleinigkeit aus dem Weg zu räumen.', 'Fenwick asks you to settle one small thing you have been putting off.'], sprite: 'quest', task: { title: ['Eine aufgeschobene Kleinigkeit erledigen', 'Finish one small thing you have put off'], domain: 'Discipline' } }],
      ['mossstone-ring', [305, 654], 'landmark', { name: ['Moossteinring', 'Mossstone Ring'], text: ['In den verwitterten Steinen ist die Form einer alten Übung eingeritzt.', 'The weathered stones hold the shape of an old exercise.'], sprite: 'shrine', destination: 'Achievements' }],
      ['wayfarer-post', [207, 891], 'side', { name: ['Briefe am Wegesrand', 'Letters at the Wayside'], text: ['Am Wegpfosten steckt ein Brief. Nimm dir Zeit für die Nachricht, die du selbst noch schreiben wolltest.', 'A letter waits at the signpost. Make time for the message you have been meaning to write.'], sprite: 'quest', task: { title: ['Eine offene Nachricht beantworten', 'Reply to a pending message'], domain: 'Mindfulness' } }],
      ['river-span', [623, 657], 'landmark', { name: ['Eichenwasserbrücke', 'Oakwater Crossing'], text: ['Die alte Straße folgt dem Fluss bis zu den Toren von Oakhaven.', 'The old road follows the river to the gates of Oakhaven.'], sprite: 'bridge' }],
      ['wildwood-trial', [282, 946], 'landmark', { name: ['Treants Lichtung', 'Treant’s Clearing'], text: ['Der Moosrücken wartet dort, wo die Kiefern auseinanderweichen.', 'Mossback waits where the pines thin out.'], sprite: 'arena' }],
      ['citadel-watch', [761, 522], 'side', { unlockAt: 'sunspire-keep', name: ['Wache an der Zinne', 'Watch at the Battlement'], text: ['Die Wache bittet dich, eine Verpflichtung zu klären, bevor sie weiter anwächst.', 'The watch asks you to resolve one commitment before it grows.'], sprite: 'quest', task: { title: ['Eine offene Verpflichtung klären', 'Resolve one outstanding commitment'], domain: 'Discipline' } }],
      ['old-astrolabe', [812, 739], 'side', { unlockAt: 'astral-observatory', name: ['Das alte Astrolabium', 'The Old Astrolabe'], text: ['Die Sternwarte sammelt Aufzeichnungen von Lernenden.', 'The observatory collects records from scholars in training.'], sprite: 'quest', task: { title: ['Eine neue Erkenntnis mit einem Beispiel festhalten', 'Record one thing you learned with an example'], domain: 'Knowledge' } }],
    ],
  },
  'map-2': {
    base: 'frosthaven-port', entries: [
      ['saltwatch', [648, 459], 'camp', { name: ['Salzwacht', 'Saltwatch Camp'], text: ['Ein zäher Wind bläst gegen das Zelt am Anleger.', 'A stiff wind pulls at the tent by the landing.'], sprite: 'camp' }],
      ['harbor-halda', [697, 363], 'npc', { name: ['Hafenmeisterin Halda', 'Harbormaster Halda'], text: ['Das Leuchtfeuer ist aus. Unser letztes Schiff hätte längst zurück sein müssen.', 'The beacon is out. Our last ship should have come home hours ago.'], sprite: 'harbormaster' }],
      ['icecart-jorren', [578, 405], 'npc', { name: ['Jorren vom Eiskarren', 'Jorren of the Ice Cart'], text: ['Nimm trockene Vorräte mit, wenn du über den Eispass gehst.', 'Take dry supplies if you are heading over the ice pass.'], sprite: 'ice-merchant', destination: 'Market' }],
      ['salt-chart', [672, 322], 'side', { name: ['Karten aus Salz', 'Saltwater Charts'], text: ['Zeichne deinen nächsten Arbeitsschritt so genau auf wie einen sicheren Kurs.', 'Write your next step as clearly as a safe heading through the ice.'], sprite: 'quest', task: { title: ['Die nächsten drei Schritte eines Projekts notieren', 'Write down the next three steps of a project'], domain: 'Knowledge' } }],
      ['white-signal', [733, 454], 'side', { name: ['Das weiße Signal', 'The White Signal'], text: ['Halda zählt auf einen einzelnen, verlässlichen Handgriff.', 'Halda is counting on one small, reliable action.'], sprite: 'quest', task: { title: ['Einen Arbeitsplatz für morgen vorbereiten', 'Prepare a workspace for tomorrow'], domain: 'Discipline' } }],
      ['icebound-keel', [817, 359], 'landmark', { name: ['Eisgekieltes Wrack', 'Icebound Wreck'], text: ['Ein hölzerner Kiel ragt aus der zugefrorenen Bucht.', 'A timber keel breaks through the frozen inlet.'], sprite: 'wreck' }],
      ['iceward-pack', [430, 199], 'side', { unlockAt: 'glacier-spire', name: ['Gepäck am Eispass', 'Pack at the Ice Pass'], text: ['Eine vergessene Ausrüstungstasche liegt am Pass. Was brauchst du für deinen eigenen nächsten Aufbruch?', 'An abandoned pack lies at the pass. What will you need for your next departure?'], sprite: 'quest', task: { title: ['Ausrüstung für den nächsten Termin bereitlegen', 'Lay out what you need for your next appointment'], domain: 'Discipline' } }],
      ['last-coal', [758, 332], 'side', { unlockAt: 'valkyrie-bastion', name: ['Die letzte Kohle', 'The Last Coal'], text: ['Die Wachen teilen ihre letzte Kohle. Gib heute ebenfalls etwas Zeit weiter.', 'The guards share their last coal. Give someone some of your time today.'], sprite: 'quest', task: { title: ['Einer Person bei einem konkreten Anliegen helfen', 'Help someone with one concrete request'], domain: 'Mindfulness' } }],
    ],
  },
  'map-3': {
    base: 'shattered-gate', entries: [
      ['splitstone-fire', [1010, 428], 'camp', { name: ['Spaltsteinlager', 'Splitstone Camp'], text: ['Das Feuer liegt windgeschützt zwischen zwei Portalfragmenten.', 'Two pieces of the portal shelter this fire.'], sprite: 'camp' }],
      ['magister-vey', [1159, 392], 'npc', { name: ['Magister Vey', 'Magister Vey'], text: ['Für jede ruhige Minute zeichnet die Uhr einen weiteren Stern.', 'For every quiet minute, the clock charts another star.'], sprite: 'mage' }],
      ['stellarch', [1060, 328], 'npc', { name: ['Ione die Sterndeuterin', 'Ione the Stargazer'], text: ['Jede deiner Fähigkeiten findet irgendwann ihren Platz im Sternbild.', 'Every skill finds its place in the constellation eventually.'], sprite: 'stargazer', destination: 'Achievements' }],
      ['rift-notes', [1186, 468], 'side', { name: ['Randnotizen am Riss', 'Notes at the Rift'], text: ['Ione sammelt Antworten auf Fragen, für die sich selten jemand Zeit nimmt.', 'Ione collects answers to questions people rarely make time for.'], sprite: 'quest', task: { title: ['Eine offene Frage nachschlagen und die Antwort notieren', 'Look up an open question and note the answer'], domain: 'Knowledge' } }],
      ['portal-debris', [1122, 283], 'landmark', { name: ['Splitterbogen', 'Shard Arch'], text: ['Zwischen zwei Steinen wandert ein schwacher Lichtbogen.', 'A faint arc of light moves between two stones.'], sprite: 'portal' }],
      ['quiet-orbit', [965, 396], 'side', { name: ['Stille Umlaufbahn', 'Quiet Orbit'], text: ['Vey rät dir, einen Ablenkungspunkt bewusst auszuschalten.', 'Vey suggests removing one distraction on purpose.'], sprite: 'quest', task: { title: ['Eine unnötige Ablenkung aus dem Arbeitsbereich entfernen', 'Remove one distraction from your workspace'], domain: 'Mindfulness' } }],
      ['broken-prism', [1244, 223], 'side', { unlockAt: 'starforge-crucible', name: ['Das doppelte Prisma', 'The Double Prism'], text: ['In der Schmiede prüft man ein Prisma aus zwei Richtungen.', 'At the forge, a prism is tested from two directions.'], sprite: 'quest', task: { title: ['Eine Entscheidung aus zwei Blickwinkeln prüfen', 'Examine a decision from two points of view'], domain: 'Knowledge' } }],
      ['long-shadow', [1468, 448], 'side', { unlockAt: 'eternity-apex', name: ['Der lange Schatten', 'The Long Shadow'], text: ['Am Fuß der Spitze gibt es einen ruhigen Ort, von dem aus du den nächsten Aufstieg planen kannst.', 'At the foot of the Apex there is a quiet spot to plan the next climb.'], sprite: 'quest', task: { title: ['Eine wichtige Aufgabe in zwei machbare Schritte teilen', 'Split one important task into two manageable steps'], domain: 'Discipline' } }],
    ],
  },
  'map-4': {
    base: 'cinder-road', entries: [
      ['watch-of-coals', [1328, 553], 'camp', { name: ['Glutwacht', 'Emberwatch Camp'], text: ['Eine Basaltmauer hält die Asche vom Feuer fern.', 'A basalt wall keeps ash out of the fire.'], sprite: 'camp' }],
      ['smith-ada', [1505, 556], 'npc', { name: ['Schmiedin Ada', 'Smith Ada'], text: ['Die Esse hält noch. Ich brauche jemanden, der sich um den nächsten Schritt kümmert.', 'The forge still holds. I need someone to take care of the next step.'], sprite: 'smith' }],
      ['slag-mender', [1463, 636], 'npc', { name: ['Varek der Flicker', 'Varek the Mender'], text: ['Ich bringe selbst aus der Schlacke noch brauchbare Werkzeuge hervor.', 'Even slag can yield a useful tool if you work at it.'], sprite: 'mender', destination: 'Market' }],
      ['forge-order', [1442, 498], 'side', { name: ['Werkstattauftrag', 'Workshop Order'], text: ['Ada bittet dich, etwas zu reparieren, bevor es ganz kaputtgeht.', 'Ada asks you to mend something before it breaks for good.'], sprite: 'quest', task: { title: ['Eine kleine Reparatur erledigen', 'Make one small repair'], domain: 'Strength' } }],
      ['coal-causeway', [1528, 629], 'landmark', { name: ['Kohledamm', 'Coal Causeway'], text: ['Unter dem Pflaster fließt ein alter Lavakanal.', 'An old lava channel runs beneath the stonework.'], sprite: 'bridge' }],
      ['black-slag', [1323, 646], 'side', { name: ['Aus der Schlacke', 'Out of the Slag'], text: ['Varek hat einen Rat für alles, das sich über Wochen angesammelt hat.', 'Varek has advice for anything that has piled up for weeks.'], sprite: 'quest', task: { title: ['Einen aufgeschobenen Bereich zehn Minuten lang aufräumen', 'Spend ten minutes tidying a neglected area'], domain: 'Discipline' } }],
      ['foundry-inventory', [1573, 762], 'side', { unlockAt: 'emberglass-foundry', name: ['Zeugnis der Gießerei', 'Foundry Inventory'], text: ['Die Gießerei hält genau fest, was sie benutzt und was sich stapelt.', 'The foundry keeps careful count of what gets used and what piles up.'], sprite: 'quest', task: { title: ['Einen Vorrat prüfen und Fehlendes notieren', 'Check one supply and note what is missing'], domain: 'Knowledge' } }],
      ['iron-vow', [1814, 868], 'side', { unlockAt: 'sunken-iron-throne', name: ['Der eiserne Schwur', 'The Iron Vow'], text: ['Auf einer Platte unter der Asche steht eine einzige Zeile über ein gehaltenes Versprechen.', 'A slab beneath the ash carries a single line about a promise kept.'], sprite: 'quest', task: { title: ['Eine Zusage einlösen, die schon länger offen ist', 'Keep one promise that has been pending'], domain: 'Strength' } }],
    ],
  },
  'map-5': {
    base: 'glasswater-harbor', entries: [
      ['stillwater-rest', [870, 930], 'camp', { name: ['Rast am Stillwasser', 'Stillwater Rest'], text: ['Ein niedriges Feuer spiegelt sich zwischen den Schilfhalmen.', 'A low fire reflects between the reeds.'], sprite: 'camp' }],
      ['fisher-mira', [889, 822], 'npc', { name: ['Fischerin Mira', 'Mira the Fisher'], text: ['Im Nebel siehst du nur den nächsten Pfahl. Das genügt, wenn du weißt, wohin du willst.', 'In the fog you can only see the next post. That is enough if you know where you are going.'], sprite: 'fisher' }],
      ['archive-tender', [982, 802], 'npc', { name: ['Archivar Sen', 'Archivist Sen'], text: ['Was du über deine Reise aufschreibst, übersteht selbst das Hochwasser.', 'What you write about your journey survives even the highest tide.'], sprite: 'archivist', destination: 'World Map' }],
      ['mirror-page', [1004, 851], 'side', { name: ['Eine Seite im Spiegel', 'A Page in the Mirror'], text: ['Sen bittet dich um eine Erinnerung, die du sonst vielleicht vergessen würdest.', 'Sen asks for a memory you might otherwise forget.'], sprite: 'quest', task: { title: ['Eine Erinnerung in drei Sätzen festhalten', 'Capture a memory in three sentences'], domain: 'Mindfulness' } }],
      ['tide-stones', [819, 877], 'landmark', { name: ['Gezeitensteine', 'Tide Stones'], text: ['Kleine Markierungen zeigen, wie hoch das Spiegelwasser steigen kann.', 'Small markings show how high the mirrorwater can rise.'], sprite: 'shrine' }],
      ['moon-reed', [908, 998], 'side', { name: ['Mondschilf', 'Moon Reed'], text: ['Mira hält jeden Abend kurz inne, bevor sie die Netze auslegt.', 'Mira pauses for a moment every evening before laying out her nets.'], sprite: 'quest', task: { title: ['Eine kurze Abendreflexion schreiben', 'Write a short evening reflection'], domain: 'Mindfulness' } }],
      ['archive-copy', [1053, 1082], 'side', { unlockAt: 'mirrorfen-archive', name: ['Die trockene Abschrift', 'The Dry Copy'], text: ['Die Archivare bewahren von jedem wichtigen Blatt eine trockene Kopie auf.', 'The archivists keep a dry copy of every important sheet.'], sprite: 'quest', task: { title: ['Eine wichtige Datei sichern oder sinnvoll ablegen', 'Back up or file one important document'], domain: 'Knowledge' } }],
      ['meridian-signal', [1360, 962], 'side', { unlockAt: 'meridian-observatory', name: ['Signal am Meridian', 'Meridian Signal'], text: ['Bei Tagesanbruch prüfen die Beobachter, was sie am Vortag übersehen haben.', 'At dawn the observers check what they missed the day before.'], sprite: 'quest', task: { title: ['Einen vergangenen Arbeitstag kurz auswerten', 'Briefly review one past workday'], domain: 'Mindfulness' } }],
    ],
  },
};

const regionArchitecture: Partial<Record<string, Sprite>> = {
  'oakhaven-village':'valley-cottage', 'frosthaven-port':'winter-harbor',
  'emberglass-foundry':'forge-hall',
};
function regionSprite(region: WorldRegionDef): Sprite {
  const localArchitecture = regionArchitecture[region.id];
  if (localArchitecture) return localArchitecture;
  return FRONTIER_LANDMARKS[region.id] ?? (region.id === 'tempest-lighthouse' ? 'beacon'
    : region.id === 'shattered-gate' ? 'portal' : regionSprites[region.biome]);
}

const localSites: [string, Point, string, Detail][] = [
  ['glacierstead', [322,309], 'glacier-spire', {
    district:true, sprite:'winter-lodge',
    name:['Frostweid','Glacierstead'],
    text:['Unterhalb der Burg stehen Schieferhütten um einen Dorfplatz nahe der Westküste.','Slate-roofed cottages huddle around a square near the western shore.'],
  }],
  ['fenwicks-market', [191,833], 'whispering-woods', {
    district:true, sprite:'village', destination:'Market',
    name:['Fenwicks Marktweiler','Fenwick’s Market Hamlet'],
    text:['Fenwick lädt seinen Wagen am Marktbrunnen ab. Zwischen den Häusern stehen die Stände der Töpfer und Kräuterhändler.','Fenwick unloads his wagon at the market well. Potters and herb sellers keep stalls between the cottages.'],
  }],
  ['southtide', [850,1139], 'glasswater-harbor', {
    district:true, sprite:'reef-harbor',
    name:['Südsteg','Southtide'],
    text:['An der Moonveil-Mündung ziehen Fischer ihre Netze ein. Zwei Boote liegen vor dem Steg.','Fishers draw in their nets at the Moonveil river mouth. Two boats moor beyond the pier.'],
  }],
  ['old-west-road', [168,764], 'whispering-woods', {
    sprite:'crypt', name:['Ruinen der Weststraße','Old West Road Ruins'],
    text:['Zwei Pfeiler und eingefallene Mauern säumen das Kopfsteinpflaster.','Two pillars and collapsed walls flank a strip of cobblestone.'],
    history:['Hier stand Eldorias altes Zollhaus. Als sich der Flusslauf änderte, rückten die Händler nach Westen. Aus ihrer Rast entstand Fenwicks Marktweiler.','Eldoria’s old tollhouse stood here. When the river changed course, traders moved west. Their overnight stop became Fenwick’s Market Hamlet.'],
  }],
  ['abandoned-snow-post', [500,298], 'frosthaven-port', {
    sprite:'crypt', name:['Verlassene Schneewacht','Abandoned Snow Watch'],
    text:['Unter dem Schnee liegen der Stumpf eines Signalmasts und ein Ring aus Stein.','The stump of a signal mast and a ring of stone lie beneath the snow.'],
    history:['Von hier warnten die Bergwachen Glacier Spire vor Stürmen. Die letzte Tafel verzeichnet drei Feuer. Beim dritten sollten alle die Häuser am Hang verlassen.','From here, mountain watchkeepers warned Glacier Spire of storms. The final tablet records three fires. At the third, everyone was to leave the houses on the slope.'],
  }],
  ['broken-survey', [1215,376], 'shattered-gate', {
    sprite:'crypt', name:['Ruinen des Sternenhofs','Star Court Ruins'],
    text:['Im rissigen Hof sind Kerben für Messgeräte erhalten.','Notches for survey instruments survive in the cracked courtyard.'],
    history:['Vor dem Riss verglichen die Sternkundigen hier ihre Aufzeichnungen. Bronzeabschriften der letzten Karten wurden in das Messingarchiv gebracht.','Before the Rift, stargazers compared their records here. Bronze copies of the final charts were taken to the Brass Archive.'],
  }],
  ['buried-kilns', [1389,705], 'cinder-road', {
    sprite:'crypt', name:['Verschüttete Brennöfen','Buried Kilns'],
    text:['Niedrige Bögen und Scherben ragen aus der Asche.','Low arches and broken pottery protrude from the ash.'],
    history:['Die Brennöfen lieferten Ziegel für Cinder Road. Die Häuser am Hügel tragen noch die dunklen Ziegel der letzten Charge.','These kilns supplied roof tiles for Cinder Road. The houses on the hill still wear the dark tiles of the last firing.'],
  }],
  ['drowned-towpath', [907,1010], 'glasswater-harbor', {
    sprite:'crypt', name:['Versunkener Treidelpfad','Drowned Towpath'],
    text:['An alten Steinen sitzen noch eiserne Ringe.','Iron rings are still fixed to the old stones.'],
    history:['Bevor die Flut das Ufer verschob, zogen Hafenleute hier beladene Kähne den Kanal hinauf. Bei Niedrigwasser lässt sich die alte Strecke noch verfolgen.','Before the flood shifted the shore, harbor workers hauled loaded barges up the canal here. At low tide the old route can still be traced.'],
  }],
  ['rift-boundary-ruins', [1285,495], 'shattered-gate', {
    worldVisible:true, sprite:'crypt', name:['Ruinen der Risswacht','Riftwatch Ruins'],
    text:['Eine geborstene Ringmauer und ein Rest des Torbogens stehen zwischen den Bäumen.','A broken ring wall and the remains of a gateway stand among the trees.'],
    history:['Hier kontrollierte die Risswacht die Straße zwischen Aetherium und der Aschenmark. Die letzten Grenzmarken liegen noch auf der Hofseite.','The Riftwatch once guarded the road between Aetherium and the Ashen Marches. The last boundary stones still lie inside the courtyard.'],
  }],
  ['ash-reservoir-ruins', [1414,865], 'cinder-road', {
    worldVisible:true, sprite:'crypt', name:['Altes Aschenbecken','Ashen Cistern Ruins'],
    text:['Ein steinerner Beckenrand und zwei abgebrochene Wasserbögen ragen aus der Asche.','A stone basin and two broken aqueduct arches rise from the ash.'],
    history:['Die Zisterne fing Wasser von den Berghängen auf. Vor dem großen Ascheregen versorgte sie die Werkstätten am Südhang.','This cistern caught runoff from the mountains. Before the great ashfall, it supplied the workshops on the southern slope.'],
  }],
  ['eastshore-quay-ruins', [1850,751], 'emberglass-foundry', {
    worldVisible:true, sprite:'crypt', name:['Ruinen der Ostkaje','East Quay Ruins'],
    text:['Tiefe Risse durchziehen den alten Kai. Am äußersten Pfeiler hängt noch ein eiserner Ring.','Deep cracks split the old quay. An iron ring still hangs from its outermost pier.'],
    history:['Über diese Kaje verschiffte Emberglass seine ersten Ofenplatten. Nach dem Bruch der Küstenstraße verlagerte die Gießerei den Handel ins Landesinnere.','Emberglass shipped its first furnace plates from this quay. When the coastal road broke, the foundry moved its trade inland.'],
  }],
];

export const PLACES: Place[] = [
  ...WORLD_REGIONS.map((region): Place => {
    const [x, y] = anchors[region.id];
    const sprite = regionSprite(region);
    return { id: region.id, region, point: [x, y], kind: 'region', sprite, name: [region.name, region.name], text: [region.desc, region.desc] };
  }),
  ...WORLD_MAPS.flatMap(({ id }) => {
    const group = fieldSites[id];
    const region = regionById(group.base);
    return group.entries.map(([id, point, kind, detail]): Place => ({ id, point, kind, detail, region: detail.unlockAt ? regionById(detail.unlockAt) : region, ...detail }));
  }),
  ...localSites.map(([id,point,regionId,detail]): Place => ({
    id, point, region:regionById(regionId), kind:'landmark', detail, ...detail,
  })),
  ...STORY_ARCS.flatMap(({ stages }) => stages.map((stage, stageIndex): Place => {
    const region = regionById(stage.regionId);
    const [x, y] = anchors[region.id];
    return {
      id: stage.id, region, stageIndex, point: [x, y], kind: 'boss', sprite: regionSprite(region),
      name: [stage.bossName, stage.bossName], text: [stage.bossSubtitleDe, stage.bossSubtitleEn],
    };
  })),
  ...WORLD_MAPS.flatMap(({ id }) => CAMP_QUESTS[id].routes.map((route, index): Place => {
    const region = regionById(id === 'map-1' ? fieldSites[id].base : route.target);
    const [x,y] = anchors[region.id];
    const sprite: Sprite = id === 'map-1' ? 'merchant' : id === 'map-2' ? 'wreck'
      : id === 'map-3' ? 'observatory' : id === 'map-4' ? index === 0 ? 'smith' : 'crypt' : index === 0 ? 'fisher' : 'shrine';
    return {
      id: `${id}-commission-${index}`, kind: 'landmark', region, point: [x+34,y+33],
      name: route.place, text: route.result, sprite, commissionRoute: index === 0 ? 0 : 1,
    };
  })),
];

export const PLACE_BY_ID = new Map(PLACES.map((place) => [place.id, place]));
