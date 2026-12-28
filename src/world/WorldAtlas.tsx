import { useDraggableDialog } from '../components/sheetDrag';
import { expeditionPoint, expeditionProgress } from './expedition';
import { refinedLandmark, refinementRows } from './artRefinement';
import refinedAtlas from '../assets/world/rebuild/refined.webp';
import { artCell, rebuildLandmark } from './artRebuild';
import rebuiltAtlas from '../assets/world/rebuild/overworld.webp';
import { ArrowLeft, Crosshair, List, Maximize, Minus, Plus, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { getActiveStoryArc, getCurrentBossMaxHp, getBossMechanicInfo, getRegionMastery, getRegionTrialThreshold, getHeroExplorationPower, isMapUnlocked, isRegionUnlocked, canScoutRegionToday, getHeroMaxStreak, getHeroStatSum, getMaxDomainLevel, type RegionEncounterResult } from '../engine/game';
import { CAMP_QUESTS, readAdventure, type CampStatue } from '../engine/adventure';
import { WORLD_MAPS, type HeroSave, type RealmSection, type WorldCameraState, type WorldMapId } from '../types/arcana';
import { mapHeroImage, npcImages } from './characters';
import { BossSprite } from '../components/PixelSprite';
import { displayBossName } from '../components/RaidBossCard';
import { CampAdventure } from '../components/AdventureViews';
import { FormattedRewardText, RewardValue } from '../components/RewardIcons';
import { local, PLACE_BY_ID, PLACES, SPRITES, WORLD, type Place, type Point } from './places';
import { canSeePlace, contractStatus, stageFor, type ContractStatus } from './progress';
import { indexPlaces } from './layout';
import { atlasHome } from './camera';
import { useWorldCamera } from './useWorldCamera';
import { NPCDialogue } from './NPCDialogue';
import { localEncounters, npcCommission, NPCSummary, PlaceEncounters } from './MapEncounters';
import { sceneUrl } from '../components/sceneArt';
import landmarks from '../assets/world/landmarks.png';
import './atlas.css';

type Props = {
  save: HeroSave;
  centerOnHero?: boolean;
  onBack: () => void;
  onTravel: (regionId: string) => void;
  onExplore: (regionId: string, mode?: 'scout' | 'trial') => RegionEncounterResult | undefined;
  onAcknowledgeMap: (mapId: WorldMapId) => void;
  onChooseCommission: (mapId: WorldMapId, route: 0 | 1, todoId?: string) => void;
  onPlaceCamp: (item: { banner: WorldMapId | null } | { statue: CampStatue | null }) => void;
  onOpenRealm: (section: RealmSection) => void;
  onOpenCamp: () => void;
  onSelectStoryArc?: (mapId: WorldMapId) => void;
  onOpenStoryCutscene?: (arcId: WorldMapId, stageId?: string, mode?: 'stage' | 'victory') => void;
  onSaveCamera: (camera: WorldCameraState) => void;
  onDiscover: (id: string) => void;
  onAcceptContract: (id: string) => void;
  onReportContract: (id: string) => void;
  onOpenTasks: () => void;
};

const kindNames: Record<Place['kind'], readonly [string, string]> = {
  region: ['Schauplatz','Location'], camp: ['Rastplatz','Rest stop'], npc: ['Begegnung','Encounter'],
  side: ['Nebenauftrag','Side quest'], boss: ['Bossarena','Boss arena'], landmark: ['Wegpunkt','Landmark'],
};

const controlIcons = {
  back: ArrowLeft, plus: Plus, minus: Minus, center: Crosshair, overview: Maximize, index: List, close: X,
};

function Control({ icon, label, onClick }: { icon: keyof typeof controlIcons; label: string; onClick: () => void }) {
  const Icon = controlIcons[icon];
  return <button type="button" className="atlas-control" data-sheet-close={icon === "close" || undefined} title={label} aria-label={label} onClick={onClick}>
    <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
  </button>;
}

export default function WorldAtlas(props: Props) {
  const { save, onBack, onSaveCamera, onDiscover } = props;
  const atlasElement = useRef<HTMLElement>(null);
  const exitAnimation = useRef<Animation | null>(null);
  useEffect(() => () => exitAnimation.current?.cancel(), []);

  function leaveMap() {
    if (exitAnimation.current) return;
    const element = atlasElement.current;
    if (!element?.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onBack();
      return;
    }
    element.inert = true;
    const animation = element.animate(
      [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(.98)' }],
      { duration: 180, easing: 'ease-in', fill: 'forwards' },
    );
    exitAnimation.current = animation;
    void animation.finished.then(onBack, () => {});
  }

  const de = save.language === 'de';
  const [selected, setSelected] = useState<string>();
  const [ancestors, setAncestors] = useState<string[]>([]);
  const [talking, setTalking] = useState(false);
  const [encounter, setEncounter] = useState<RegionEncounterResult>();
  const [level, setLevel] = useState<'world' | 'region' | 'explore'>('region');
  const sheet = useRef<HTMLDialogElement>(null);
  const attachSheet = useDraggableDialog(sheet);
  const canvas = useRef<HTMLCanvasElement>(null);
  const hero = useMemo(() => mapHeroImage(save), [save.avatar, save.className, save.equipped, save.costume, save.costumeMode]);
  const locked = useMemo(() => new Set<string>(WORLD_MAPS.filter(({ id }) => !isMapUnlocked(save,id)).map(({ id }) => id)), [save]);
  const places = useMemo(() => PLACES.filter((place) => canSeePlace(save,place)), [save]);
  const placeIndex = useMemo(() => indexPlaces(places),[places]);
  const statuses = useMemo(() => {
    const status = new Map<string, ContractStatus>();
    for (const place of places) {
      if (place.detail?.task) status.set(place.id,contractStatus(save,place));
      if (place.kind === 'npc' && !place.detail?.destination && !place.detail?.task) {
        const commission = readAdventure(save).commissions[place.region.mapId];
        status.set(place.id, commission?.completedOn ? 'complete' : commission ? 'active' : 'new');
      }
    }
    return status;
  },[save,places]);
  const home = PLACE_BY_ID.get(save.world.currentRegionId) ?? PLACES[0];
  const discovery = WORLD_MAPS.find(({ id }) => id !== 'map-1' && !locked.has(id) && !save.world.acknowledgedMaps?.includes(id));
  const pendingFog = WORLD_MAPS.filter(({ id }) => id !== 'map-1' && !locked.has(id) && !save.world.acknowledgedMaps?.includes(id)).map(({ id }) => id);

  function open(id: string, from?: string) {
    const target = places.find((item) => item.id === id);
    if (id !== 'index' && !target) return;
    if (target) onDiscover(id);
    setAncestors(previous => from ? [...previous,from] : []);
    setTalking(false);
    setEncounter(undefined);
    setSelected(id);
    if (!sheet.current?.open) sheet.current?.showModal();
  }

  function back() {
    if (talking) {
      setTalking(false);
      requestAnimationFrame(() => sheet.current?.querySelector<HTMLButtonElement>('.atlas-talk-button')?.focus());
    } else if (ancestors.length) {
      setSelected(ancestors.at(-1));
      setAncestors(ancestors.slice(0,-1));
      setEncounter(undefined);
    } else {
      sheet.current?.close();
    }
  }
  const trip = save.world.atlas?.expedition;
  const journeyPoint = trip && expeditionProgress(trip,Date.now()).phase !== 'complete' ? expeditionPoint(trip,Date.now()) : home.point;
  const controls = useWorldCamera(canvas, props.centerOnHero ? atlasHome(journeyPoint) : save.world.atlas?.camera, { de, hero, locked, places: placeIndex, heroPoint: home.point, expedition:trip, status: statuses, selected, pendingFog }, (id) => {
    open(id);
  }, onSaveCamera, setLevel, props.centerOnHero);

  const place = places.find(({ id }) => id === selected);
  const rebuiltPlace = place && rebuildLandmark(place);
  const detail = place && refinedLandmark(place);
  const placeCell = detail
    ? { x:detail.index%4*96, y:Math.floor(detail.index/4)*96 }
    : rebuiltPlace ? artCell(rebuiltPlace) : undefined;
  const npcPortrait = place?.kind === 'npc' ? npcImages(place.id)?.portrait : undefined;
  const scene = place && sceneUrl(({
    'map-1':'camp-eldoria', 'map-2':'camp-frostfang', 'map-3':'camp-aetherium',
    'map-4':'camp-ashen', 'map-5':'camp-moonveil', 'map-6':'avatar-glasswater',
    'map-7':'moonlit-ruins', 'map-8':'forgotten-kingdom', 'map-9':'whispering-woods', 'map-10':'silver-citadel',
  } satisfies Record<WorldMapId,string>)[place.region.mapId]);
  const title = place ? place.kind === 'boss' ? displayBossName(local(place.name,de)) : local(place.name,de) : de ? 'Entdeckbare Orte' : 'Places to explore';
  return (
    <section ref={atlasElement} className="world-atlas" aria-label={de ? 'Interaktive Weltkarte' : 'Interactive world map'}>
      <canvas ref={canvas} tabIndex={0} aria-label={de
        ? 'Weltkarte. Pfeiltasten verschieben, Plus und Minus zoomen, Pos1 zentriert den Helden.'
        : 'World map. Pan with arrows, zoom with plus and minus, center on your hero with Home.'} />
      <header className="atlas-header">
        <Control icon="back" label={de ? 'Zurück zu Realm' : 'Back to Realm'} onClick={leaveMap} />
        <div><h1>{de ? 'Weltkarte' : 'World Map'}</h1><p>{home.region.name}</p></div>
        <Control icon="index" label={de ? 'Ortsverzeichnis öffnen' : 'Open place index'} onClick={() => open('index')} />
      </header>
      {discovery && <aside className="atlas-discovery" role="status">
        <button type="button" onClick={() => {
          const zone = WORLD.biomes.find(({ id }) => id === discovery.id);
          if (zone) controls.current?.focus([zone.x,zone.y]);
          props.onAcknowledgeMap(discovery.id);
        }}>{(de ? discovery.nameDe : discovery.name).split(' · ')[1]} {de ? 'entdeckt' : 'discovered'}</button>
        <Control icon="close" label={de ? 'Meldung schließen' : 'Dismiss discovery'} onClick={() => props.onAcknowledgeMap(discovery.id)} />
      </aside>}
      <div className="atlas-controls">
        <Control icon="plus" label={de ? 'Hineinzoomen' : 'Zoom in'} onClick={() => controls.current?.zoom(1)} />
        <Control icon="minus" label={de ? 'Herauszoomen' : 'Zoom out'} onClick={() => controls.current?.zoom(-1)} />
        <Control icon="center" label={de ? 'Auf Held zentrieren' : 'Center on hero'} onClick={() => controls.current?.home()} />
        <Control icon="overview" label={de ? 'Weltübersicht' : 'World overview'} onClick={() => controls.current?.overview()} />
      </div>
      <p className="atlas-scale" data-detail={level}>{level === 'world'
        ? de ? 'Welt' : 'World'
        : level === 'region' ? de ? 'Region' : 'Region' : de ? 'Erkundung' : 'Exploration'}</p>

      <dialog ref={attachSheet} className={talking ? 'atlas-sheet atlas-cutscene' : 'atlas-sheet'}
        aria-labelledby={talking ? undefined : 'atlas-place-title'}
        aria-label={talking && place ? local(place.name,de) : undefined}
        onCancel={(event) => {
          if (!talking && !ancestors.length) return;
          event.preventDefault();
          back();
        }}
        onClick={(event) => {
          if (!talking && event.target === event.currentTarget) {
            const box = event.currentTarget.getBoundingClientRect();
            if (event.clientY < box.top || event.clientX < box.left || event.clientX > box.right) event.currentTarget.close();
          }
        }} onClose={() => {
          if (sheet.current?.open) return;
          setSelected(undefined);
          setTalking(false);
          setAncestors([]);
          canvas.current?.focus({ preventScroll: true });
        }}>
        {talking && place?.kind === 'npc' ? <div className="atlas-cutscene-stage" style={{ backgroundImage: scene ? `url(${scene})` : undefined }}>
          <div className="atlas-cutscene-top"><Control icon="back" label={de ? 'Zum NPC zurück' : 'Back to character'} onClick={back} /></div>
          {npcImages(place.id)?.world && <img className="atlas-cutscene-character" alt="" src={npcImages(place.id)?.world} />}
          <NPCEncounter key={place.id} place={place} props={props} close={back} exit={() => sheet.current?.close()} />
        </div> : <div className="atlas-sheet-body" key={selected}>
        <div className="atlas-sheet-grabber" aria-hidden="true" />
        <div className="atlas-sheet-head">
          {ancestors.length > 0 && <Control icon="back" label={de ? 'Zurück' : 'Back'} onClick={back} />}
          {npcPortrait ? <img className="atlas-npc-portrait" alt="" src={npcPortrait} /> : place && <span className="atlas-place-art" aria-hidden="true"
            style={placeCell ? {
              backgroundImage: `url(${detail ? refinedAtlas : rebuiltAtlas})`,
              backgroundPosition: `-${placeCell.x/2}px -${placeCell.y/2}px`,
              backgroundSize: detail ? `192px ${48*refinementRows}px` : '192px 144px',
            } : { backgroundImage: `url(${landmarks})`, backgroundPositionX: `-${SPRITES.indexOf(place.sprite)*48}px` }} />}
          <div className="min-w-0 flex-1">
            {place && <p className="atlas-eyebrow">{local(kindNames[place.kind],de)}{save.world.atlas?.discoveredSites?.includes(place.id) ? (de ? ' · Entdeckt' : ' · Discovered') : ''}</p>}
            <h2 id="atlas-place-title">{title}</h2>
          </div>
          <Control icon="close" label={de ? 'Schließen' : 'Close'} onClick={() => sheet.current?.close()} />
        </div>
        {selected === 'index' && <div className="atlas-sheet-copy">
          {WORLD_MAPS.map((zone) => {
            const items = places.filter(({ region }) => region.mapId === zone.id);
            return items.length > 0 && <section key={zone.id} className="atlas-directory">
              <h3>{de ? zone.nameDe : zone.name}</h3>
              {items.map((item) => <button key={item.id} type="button" onClick={() => {
                controls.current?.focus(item.point);
                open(item.id,'index');
              }}><span>{item.kind === 'boss' ? displayBossName(local(item.name,de)) : local(item.name,de)}</span><small>{local(kindNames[item.kind],de)}</small></button>)}
            </section>;
          })}
        </div>}
        {place?.kind === 'npc' && <NPCSummary place={place} save={save} onTalk={() => setTalking(true)} />}
        {place && place.kind !== 'npc' && <>
          <PlacePanel key={place.id} place={place} props={props} encounter={encounter} setEncounter={setEncounter}
            close={() => sheet.current?.close()} showRegion={() => open(place.region.id,place.id)} showBoss={(id) => open(id,place.id)} focus={(point) => controls.current?.focus(point)} />
          <PlaceEncounters items={localEncounters(place,places)} save={save} onOpen={(item) => open(item.id,place.id)} />
        </>}
        </div>}
      </dialog>
    </section>
  );
}

function NPCEncounter({ place, props, close, exit }: { place: Place; props: Props; close: () => void; exit: () => void }) {
  const { save } = props;
  const de = save.language === 'de';
  const mapId = place.region.mapId;
  const destination = place.detail?.destination;
  const task = place.detail?.task;
  const quest = npcCommission(place);
  const commission = quest ? readAdventure(save).commissions[mapId] : undefined;
  const status = task ? contractStatus(save,place) : commission?.completedOn ? 'complete' : commission ? 'active' : undefined;
  const [todoId, setTodoId] = useState(commission?.todoId ?? '');
  const openTodos = save.todos.filter((todo) => !todo.done);
  const route = commission && quest?.routes[commission.route];
  const commissionText = quest && (commission?.completedOn && route
    ? [{ text: local(route.place,de), highlighted: true }, { text: '. ' + local(route.result,de) }]
    : [{ text: local(quest.title,de), highlighted: true }, { text: '. ' + local(quest.pitch,de) }]);
  const action = (label: string, onClick: () => void, disabled = false) =>
    <button type="button" className="arcana-speech-primary" onClick={onClick} disabled={disabled}>{label} →</button>;
  let actions: ReactNode;
  if (destination) {
    const label = de ? ({ Market: 'Markt', 'Skill Tree': 'Talentbaum', 'Travel Album': 'Reisealbum' } as Record<string,string>)[destination] ?? destination : destination;
    actions = action(de ? `${label} öffnen` : `Open ${label}`, () => { exit(); props.onOpenRealm(destination); });
  } else if (status === 'new') {
    actions = action(de ? 'Auftrag annehmen' : 'Accept quest', () => props.onAcceptContract(place.id));
  } else if (status === 'ready') {
    actions = action(de ? 'Erfolg melden' : 'Report back', () => props.onReportContract(place.id));
  } else if (task && status === 'active') {
    actions = action(de ? 'Zu den To-Dos' : 'Open to-dos', () => { exit(); props.onOpenTasks(); });
  } else if (quest && !commission?.completedOn) {
    const todoLabel = de ? 'Offenes To-Do wählen' : 'Choose an open to-do';
    actions = <>
      {action(de ? '25 Min. Fokus' : '25 min focus', () => props.onChooseCommission(mapId,0), Boolean(save.focus.active))}
      {openTodos.length > 0 && <div className="arcana-speech-task">
        <select aria-label={todoLabel} value={openTodos.some(({ id }) => id === todoId) ? todoId : ''} onChange={(event) => setTodoId(event.target.value)}>
          <option value="">{todoLabel}</option>
          {openTodos.map(({ id, title }) => <option key={id} value={id}>{title}</option>)}
        </select>
        {action(de ? 'Verknüpfen' : 'Link', () => props.onChooseCommission(mapId,1,todoId), !openTodos.some(({ id }) => id === todoId))}
      </div>}
    </>;
  }
  return <NPCDialogue place={place} de={de} status={status} commissionRoute={commission?.route}
    hasQuest={Boolean(task || quest)} chapterCleared={Boolean(save.storyArc?.completedArcs?.includes(mapId))} onLeave={close} extraPage={commissionText}>{actions}</NPCDialogue>;
}

function Action({ children, onClick, disabled, primary }: {
  children: ReactNode; onClick: () => void; disabled?: boolean; primary?: boolean;
}) {
  return <button type="button" className={primary ? 'atlas-action atlas-primary' : 'atlas-action'} disabled={disabled} onClick={onClick}>{children}</button>;
}

function PlacePanel({ place, props, encounter, setEncounter, close, showRegion, showBoss, focus }: {
  place: Place; props: Props; encounter?: RegionEncounterResult; setEncounter: (result?: RegionEncounterResult) => void;
  close: () => void; showRegion: () => void; showBoss: (id: string) => void; focus: (point: Point) => void;
}) {
  const { save, onTravel, onExplore, onChooseCommission, onPlaceCamp, onOpenRealm, onOpenCamp, onSelectStoryArc, onOpenStoryCutscene, onAcceptContract, onReportContract, onOpenTasks } = props;
  const de = save.language === 'de';
  const { region } = place;
  const stage = stageFor(place);
  const regionBoss = PLACES.find((site) => site.kind === 'boss' && site.region.id === place.region.id && canSeePlace(save,site));
  const destination = place.detail?.destination;
  const story = getActiveStoryArc(save);
  const stageDone = place.stageIndex !== undefined && ((save.storyArc?.stageByArc?.[region.mapId] ?? 0) > place.stageIndex
    || save.storyArc?.completedArcs?.includes(region.mapId));
  const activeStage = Boolean(stage && story.stage?.id === stage.id);
  const mechanic = stage && getBossMechanicInfo(stage.mechanic,stage.mechanicDomain,save.language);
  const maxHp = activeStage ? getCurrentBossMaxHp(save) : stage?.hp ?? 1;
  const hp = stageDone ? 0 : activeStage ? save.bossHp : maxHp;
  const isHere = save.world.currentRegionId === region.id;
  const visitable = isRegionUnlocked(save,region);
  const scoutable = visitable && canScoutRegionToday(save,region.id);
  const discovered = save.world.claimedChests.includes(region.id);
  const status = place.detail?.task ? contractStatus(save,place) : undefined;
  const showCamp = place.kind === 'camp'
    || place.kind === 'region' && isHere;
  const arrival = () => { onTravel(region.id); focus(place.point); };
  const realm = (section: RealmSection) => { close(); onOpenRealm(section); };
  return <div className="atlas-sheet-copy">
    {stage && <>
      <div className="atlas-boss">
        <BossSprite wins={save.bossWins} art={stage.art} name={stage.bossName} glow={false} className="atlas-boss-sprite" />
        <div className="min-w-0 flex-1">
          <p className="atlas-eyebrow">{stageDone ? de ? 'Besiegt' : 'Defeated' : activeStage ? de ? 'Aktueller Boss' : 'Current boss' : de ? 'Kampagnenboss' : 'Campaign boss'}</p>
          <p className="atlas-hp-label">{hp.toLocaleString()} / {maxHp.toLocaleString()} HP</p>
          <progress className="atlas-hp" aria-label={de ? 'Boss-Lebenspunkte' : 'Boss HP'} max={maxHp} value={hp} />
        </div>
      </div>
      <p>{local(place.text,de)}</p>
      {mechanic && <p className="atlas-detail">{mechanic.title} · {mechanic.shortHint}</p>}
      <div className="atlas-actions">
        {visitable && <Action onClick={showRegion}>{de ? 'Schauplatz erkunden' : 'Explore the location'}</Action>}
        {activeStage && <Action primary onClick={() => realm('World Map')}>{de ? 'Bossbegegnung öffnen' : 'Open boss encounter'}</Action>}
        {!activeStage && !stageDone && onSelectStoryArc && <Action primary onClick={() => { close(); onSelectStoryArc(region.mapId); }}>{de ? 'Kapitel aktivieren' : 'Activate chapter'}</Action>}
        {onOpenStoryCutscene && <Action onClick={() => { close(); onOpenStoryCutscene(region.mapId,stage.id,'stage'); }}>{de ? 'Merlins Geschichte' : 'Merlin’s story'}</Action>}
        {stageDone && onOpenStoryCutscene && save.storyArc?.completedArcs?.includes(region.mapId) && <Action onClick={() => { close(); onOpenStoryCutscene(region.mapId,undefined,'victory'); }}>{de ? 'Kapitelabschluss' : 'Chapter ending'}</Action>}
      </div>
    </>}
    {!stage && <>
      <p>{local(place.text,de)}</p>
      {place.detail?.history && <details className="atlas-camp-details">
        <summary>{de ? 'Spuren der Vergangenheit' : 'Traces of the past'}</summary>
        <p>{local(place.detail.history,de)}</p>
      </details>}
      {place.kind === 'region' && <>
        <p className="atlas-detail">{region.lore}</p>
        <p className="atlas-eyebrow">{de ? 'Wachposten' : 'Guardian'} · {de ? region.guardianNameDe : region.guardianName}</p>
        <p className="atlas-detail">{de ? 'Meisterschaft' : 'Mastery'} {getRegionMastery(save,region.id)} · {de ? 'Prüfung' : 'Trial'} {getHeroExplorationPower(save)} / {getRegionTrialThreshold(region)}</p>
        {!visitable && <Requirements save={save} region={region} />}
      </>}
      {encounter && <div className="atlas-outcome" role="status">
        <strong>{de ? encounter.titleDe : encounter.titleEn}</strong>
        <p>{de ? encounter.descDe : encounter.descEn}</p>
        <FormattedRewardText text={encounter.rewardSummary} />
      </div>}
      {status && <p className="atlas-eyebrow">{status === 'complete' ? de ? 'Abgeschlossen' : 'Complete' : status === 'ready' ? de ? 'Abgabebereit' : 'Ready to report' : status === 'active' ? de ? 'Aktiv' : 'Active' : de ? 'Verfügbar' : 'Available'}</p>}
      <div className="atlas-actions">
        {place.kind === 'region' && <>
          {regionBoss && <Action onClick={() => showBoss(regionBoss.id)}>{de ? 'Boss ansehen' : 'View boss'}</Action>}
          <Action onClick={arrival} disabled={isHere || !visitable}>{isHere ? de ? 'Du bist hier' : 'You are here' : de ? 'Hierhin reisen' : 'Travel here'}</Action>
          <Action primary disabled={!scoutable} onClick={() => setEncounter(onExplore(region.id,'scout'))}
            >{!scoutable ? de ? 'Heute bereits erkundet' : 'Explored today' : discovered ? de ? 'Auf Erkundung gehen' : 'Scout the area' : de ? 'Entdeckertruhe bergen' : 'Find discovery chest'}</Action>
          {discovered && <Action disabled={!scoutable} onClick={() => setEncounter(onExplore(region.id,'trial'))}>{de ? 'Prüfung antreten' : 'Attempt trial'}</Action>}
          {!discovered && <span className="atlas-reward"><RewardValue kind="xp" value={region.rewardXp} /><RewardValue kind="gold" value={region.rewardGold} /></span>}
        </>}
        {place.kind === 'camp' && <>
          <Action primary disabled={!isHere && !visitable} onClick={() => {
            if (!isHere) onTravel(region.id);
            close();
            onOpenCamp();
          }}>{isHere ? de ? 'Camp öffnen' : 'Open Camp' : de ? 'Anreisen & rasten' : 'Travel and rest'}</Action>
        </>}
        {destination && <Action primary onClick={() => realm(destination)}>{de ? 'Öffnen' : 'Open'} · {de ? ({ Market: 'Markt', 'Skill Tree': 'Talentbaum', 'Travel Album': 'Reisealbum' } as Record<string,string>)[destination] ?? destination : destination}</Action>}
        {status === 'new' && <Action primary onClick={() => onAcceptContract(place.id)}>{de ? 'Als To-Do annehmen' : 'Accept as a to-do'}</Action>}
        {status === 'ready' && <Action primary onClick={() => onReportContract(place.id)}>{de ? 'Erfolg melden' : 'Report back'}</Action>}
        {status === 'active' && <Action primary onClick={() => { close(); onOpenTasks(); }}>{de ? 'Zu den To-Dos' : 'Open to-dos'}</Action>}
      </div>
      {showCamp && <details className="atlas-camp-details">
        <summary>{local(CAMP_QUESTS[region.mapId].title,de)}</summary>
        <CampAdventure save={save} mapId={region.mapId} onChoose={onChooseCommission} onPlace={onPlaceCamp} showCamp={isHere} onAlbum={() => realm('World Map')} />
      </details>}
    </>}
  </div>;
}

function Requirements({ save, region }: { save: HeroSave; region: Place['region'] }) {
  const de = save.language === 'de';
  const missing = [
    save.level < region.reqLevel && `Lv. ${region.reqLevel}`,
    save.habitChecks + save.todoChecks < region.reqChecks && `${region.reqChecks} ${de ? 'Abschlüsse' : 'check-offs'}`,
    save.focus.totalMinutes < region.reqFocusMin && `${region.reqFocusMin} ${de ? 'Fokusminuten' : 'focus minutes'}`,
    save.bossWins < region.reqBossWins && `${region.reqBossWins} ${de ? 'Boss-Siege' : 'boss wins'}`,
    region.reqStreak && getHeroMaxStreak(save) < region.reqStreak && `${region.reqStreak} ${de ? 'Tage Serie' : 'day streak'}`,
    region.reqStatSum && getHeroStatSum(save) < region.reqStatSum && `${region.reqStatSum} ${de ? 'Attributpunkte' : 'stat points'}`,
    region.reqDomainLv && getMaxDomainLevel(save) < region.reqDomainLv && `${de ? 'Talentstufe' : 'Skill level'} ${region.reqDomainLv}`,
  ].filter(Boolean);
  return <p className="atlas-detail">{de ? 'Voraussetzungen' : 'Requirements'} · {missing.join(' · ')}</p>;
}
