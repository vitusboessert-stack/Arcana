import type { BossArtKind, BossMechanicKind, StoryArcDef, WorldMapDef, WorldRegionDef } from '../types/arcana';

type Translation = readonly [de: string, en: string];
type Landmark = {
  id: string;
  name: string;
  boss: Translation;
  lore: Translation;
  art: BossArtKind;
  mechanic: BossMechanicKind;
};
type Frontier = {
  id: WorldMapDef['id'];
  chapter: string;
  title: Translation;
  description: Translation;
  level: number;
  previous: string;
  color: string;
  trophy: Translation;
  sites: readonly [Landmark, Landmark, Landmark];
};

export const FRONTIERS: readonly Frontier[] = [
  {
    id: 'map-6', chapter: 'VI', title: ['Versunkene Inseln', 'Sunken Isles'], level: 52,
    previous: 'meridian-observatory', color: '#81c7ad', trophy: ['Perle der Gezeiten', 'Tide Pearl'],
    description: ['Riffhäfen und versunkene Tempel liegen entlang alter Segelrouten.', 'Reef harbors and drowned temples follow old sailing routes.'],
    sites: [
      { id: 'brinehook-harbor', name: 'Brinehook Harbor', boss: ['Die Flagge ohne Namen','The Nameless Flag'], art: 'shadowblade', mechanic: 'priority-a-armor',
        lore: ['Eine Kaperkapitänin bewacht die letzte freie Anlegestelle.','A privateer captain guards the last free landing.'] },
      { id: 'drowned-steps', name: 'Drowned Steps', boss: ['Korallenwache','The Coral Watch'], art: 'golem', mechanic: 'routine-sync',
        lore: ['Bei Ebbe erhebt sich eine Wache aus den überwachsenen Tempelstufen.','At low tide, a watchman rises from the overgrown temple stairs.'] },
      { id: 'pearl-trench', name: 'Pearl Trench', boss: ['Nacre, die Riffmutter','Nacre, Mother of Reefs'], art: 'reef-serpent', mechanic: 'focus-ward',
        lore: ['Nacre trägt die Laternen versunkener Schiffe auf ihrem Rücken.','Nacre carries the lamps of sunken ships along her back.'] },
    ],
  },
  {
    id: 'map-7', chapter: 'VII', title: ['Hohlmark', 'Hollowreach'], level: 61,
    previous: 'pearl-trench', color: '#b097b5', trophy: ['Glocke der Schlucht', 'Ravine Bell'],
    description: ['Um die tiefen Schluchten stehen Glockentürme und verlassene Klöster.', 'Bell towers and abandoned cloisters overlook the ravines.'],
    sites: [
      { id: 'fallow-belfry', name: 'Fallow Belfry', boss: ['Totengräber Orven','Orven the Gravedigger'], art: 'lich', mechanic: 'clean-oath',
        lore: ['Orven läutet täglich für einen Namen, den die Stadt vergessen hat.','Orven rings each day for a name the town has forgotten.'] },
      { id: 'cloister-below', name: 'Cloister Below', boss: ['Der stumme Kantor','The Silent Cantor'], art: 'plaguelich', mechanic: 'focus-ward',
        lore: ['Ein Chor aus Stein singt nur, wenn niemand die Treppe betritt.','A stone choir sings only when nobody walks on the stair.'] },
      { id: 'hollow-cathedral', name: 'Hollow Cathedral', boss: ['Eidrichter Vesper','Vesper the Oathkeeper'], art: 'bell-knight', mechanic: 'priority-a-armor',
        lore: ['Vesper hält den geborstenen Schlussstein mit einem alten Eid zusammen.','Vesper holds the cracked keystone together with an ancient oath.'] },
    ],
  },
  {
    id: 'map-8', chapter: 'VIII', title: ['Goldene Weite', 'Golden Expanse'], level: 70,
    previous: 'hollow-cathedral', color: '#e5ba79', trophy: ['Linse der Mittagsglut', 'Noonday Lens'],
    description: ['Karawanen folgen Windschatten und Oasen zwischen goldenen Tafelbergen.', 'Caravans follow sheltered ridges and oases between golden mesas.'],
    sites: [
      { id: 'saffron-oasis', name: 'Saffron Oasis', boss: ['Der Messing-Zöllner','The Brass Tollkeeper'], art: 'titan', mechanic: 'routine-sync',
        lore: ['Jede Karawane streicht mit einem Stück Messing über seinen Stab.','Every caravan brushes a piece of brass against his staff.'] },
      { id: 'sandglass-vault', name: 'Sandglass Vault', boss: ['Die Sandchronistin','The Sand Chronicler'], art: 'warlock', mechanic: 'domain-resonance',
        lore: ['Unter dem Sand bewahrt sie jedes ungeschriebene Wort.','Under the sand she keeps every word left unwritten.'] },
      { id: 'sunwell-temple', name: 'Sunwell Temple', boss: ['Aru, die Sonnensphinx','Aru, the Sun Sphinx'], art: 'sun-sphinx', mechanic: 'priority-a-armor',
        lore: ['Aru folgt dem Licht, das durch die bronzenen Schlitze des Tempels wandert.','Aru follows the light through the bronze slits in the temple.'] },
    ],
  },
  {
    id: 'map-9', chapter: 'IX', title: ['Smaragdwildnis', 'Emerald Wilds'], level: 79,
    previous: 'sunwell-temple', color: '#93cf83', trophy: ['Kern der Erstwurzel', 'Firstroot Heart'],
    description: ['Urwaldpfade führen von Wasserfällen zu Siedlungen in den Wipfeln.', 'Old forest trails run from waterfalls to settlements in the canopy.'],
    sites: [
      { id: 'fernmarket', name: 'Fernmarket', boss: ['Der Flechtenwächter','The Lichen Guard'], art: 'cyclops', mechanic: 'clean-oath',
        lore: ['Unter den Stegen wacht ein Tier mit Flechten über den Augen.','A beast with lichen over its eyes guards the walkways from below.'] },
      { id: 'vinefall-terrace', name: 'Vinefall Terrace', boss: ['Die Dornweberin','The Thorn Weaver'], art: 'hydra', mechanic: 'routine-sync',
        lore: ['Der Wasserfall lässt im Abendwind ihre Dornenbögen schwingen.','The waterfall sets her thorn arches swaying in the evening wind.'] },
      { id: 'firstroot-sanctum', name: 'Firstroot Sanctum', boss: ['Elda, Erstwurzel','Elda of the First Root'], art: 'root-colossus', mechanic: 'domain-resonance',
        lore: ['Elda erinnert sich, wo jeder Samen des Waldes zuerst die Erde berührte.','Elda remembers where every forest seed first touched earth.'] },
    ],
  },
  {
    id: 'map-10', chapter: 'X', title: ['Astrale Höhen', 'Astral Highlands'], level: 88,
    previous: 'firstroot-sanctum', color: '#a5baf1', trophy: ['Scherbe des Zenits', 'Zenith Shard'],
    description: ['Alte Observatorien verbinden schwebende Schollen mit steinernen Brücken.', 'Ancient observatories connect airborne shelves with stone bridges.'],
    sites: [
      { id: 'silvermoor-landing', name: 'Silvermoor Landing', boss: ['Die Glasbotin','The Glass Courier'], art: 'shadowblade', mechanic: 'focus-ward',
        lore: ['Sie trägt den Himmel des Vortages in einer Glasampulle.','She carries yesterday’s sky in a glass vial.'] },
      { id: 'orrery-spire', name: 'Orrery Spire', boss: ['Uhrwerk der Dämmerung','The Duskwork'], art: 'golem', mechanic: 'routine-sync',
        lore: ['Ein Uhrwerk zählt die Bahnen jener Sterne, die längst erloschen sind.','A clockwork counts the orbits of stars long extinguished.'] },
      { id: 'zenith-vault', name: 'Zenith Vault', boss: ['Caelum, der letzte Meridian','Caelum, Last Meridian'], art: 'astral-manta', mechanic: 'focus-ward',
        lore: ['Caelum spannt Licht zwischen den Schollen, ehe der Himmel bleicht.','Caelum stretches light between the shelves before the sky turns pale.'] },
    ],
  },
];

export const FRONTIER_MAPS: WorldMapDef[] = FRONTIERS.map((f) => ({
  id: f.id, name: `${f.chapter} · ${f.title[1]}`, nameDe: `${f.chapter} · ${f.title[0]}`,
  subtitle: f.description[1], subtitleDe: f.description[0], accent: f.color,
  levelRange: `Lv. ${f.level}–${f.level + 9}`, unlockReqLevel: f.level, unlockPrevRegionId: f.previous,
}));

export const FRONTIER_REGIONS: WorldRegionDef[] = FRONTIERS.flatMap((f, chapter) => f.sites.map((site, stage) => ({
  id: site.id, name: site.name, mapId: f.id,
  biome: (['Village', 'Dungeon', 'Citadel'] as const)[stage],
  difficulty: (['Perilous', 'Mythic', 'Abyssal'] as const)[stage],
  guardianName: site.boss[1], guardianNameDe: site.boss[0], desc: site.lore[1], lore: f.description[1],
  reqLevel: f.level + stage*3, reqChecks: 420+chapter*120+stage*40,
  reqFocusMin: 540+chapter*180+stage*40, reqBossWins: 25+chapter*4+stage,
  trialLabelEn: 'Regional guardian trial', trialLabelDe: 'Prüfung des Wächters',
  rewardXp: 980+chapter*150+stage*65, rewardGold: 640+chapter*85+stage*40,
  mapX: 16+stage*33, mapY: stage===1 ? 35 : 60, color: f.color,
})));

export const FRONTIER_ARCS: StoryArcDef[] = FRONTIERS.map((f, chapter) => ({
  id:f.id, chapterNumeral:f.chapter, titleEn:f.title[1], titleDe:f.title[0],
  summaryEn:f.description[1], summaryDe:f.description[0],
  rewardXp:1900+chapter*260, rewardGold:1120+chapter*160, rewardEggs:2, rewardTrophyId:`${f.id}-relic`,
  victoryTitleEn:`${f.title[1]} cleared`, victoryTitleDe:`${f.title[0]} bezwungen`,
  victoryMerlinEn:`The road is clear. The **${f.trophy[1]}** belongs to you.`,
  victoryMerlinDe:`Der Weg ist frei. **${f.trophy[0]}** gehört dir.`,
  stages:f.sites.map((site,stage)=>({
    id:`${f.id}-stage-${stage+1}`, regionId: site.id,
    bossName:site.boss[1], bossSubtitleEn:site.lore[1], bossSubtitleDe:site.lore[0],
    hp:2050+chapter*470+stage*155, color:f.color, art:site.art, mechanic:site.mechanic,
    mechanicDomain:site.mechanic === 'domain-resonance' ? f.id === 'map-9' ? 'Mindfulness' : 'Knowledge' : undefined,
    cutsceneTitleEn:`Chapter ${f.chapter} · ${site.name}`, cutsceneTitleDe:`Kapitel ${f.chapter} · ${site.name}`,
    merlinTextEn:site.lore[1], merlinTextDe:site.lore[0],
  })),
}));

export const FRONTIER_TROPHIES = Object.fromEntries(FRONTIERS.map((f) => [`${f.id}-relic`, {
  name:f.trophy[1], nameDe:f.trophy[0], desc:f.description[1], descDe:f.description[0], color:f.color,
}]));
