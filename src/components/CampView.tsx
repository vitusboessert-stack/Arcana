import { CampExpedition } from './CampExpedition';
import type { AtmosphereOverride, ExpeditionState } from '../types/arcana';
import { CampEffects, CampMoon, CampSkyExtension, CampUpperCanopy, type CampDayPhase } from './CampEffects';
import { getDomainLabel } from '../i18n/translations';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Check, ChevronRight, Pencil, Plus, X } from 'lucide-react';
import { campQuestConflicts, campQuestKey, parseCampQuests, type CampQuest } from '../engine/camp';
import { computeAnalytics, getCurrentBossDef, getCurrentBossMaxHp, isHabitDue, shiftDate, today } from '../engine/game';
import { ATMOSPHERE_PRESETS, useAtmosphere, type TimePhase } from '../engine/atmosphere';
import { expeditionProgress } from '../world/expedition';
import { LIFE_DOMAINS, WORLD_REGIONS, type CampReflection, type HeroSave, type RealmSection } from '../types/arcana';
import { HeroAvatar, MerlinAvatar, PetSprite } from './PixelSprite';
import { MerlinDialogue } from './MerlinDialogue';
import { sceneUrl } from './sceneArt';
import { displayBossName } from './RaidBossCard';

const SCENES = {
  'map-1': 'camp-eldoria',
  'map-2': 'camp-frostfang',
  'map-3': 'camp-aetherium',
  'map-4': 'camp-ashen',
  'map-5': 'camp-moonveil',
  'map-6': 'camp-moonveil',
  'map-7': 'camp-aetherium',
  'map-8': 'camp-ashen',
  'map-9': 'camp-eldoria',
  'map-10': 'camp-frostfang',
} as const;

const PHASE_MAP: Record<TimePhase, CampDayPhase> = {
  dawn: 'morning',
  day: 'day',
  dusk: 'evening',
  night: 'night',
};

const PRIMARY = 'min-h-10 rounded-full bg-[#f5f5f7] px-4 py-2 text-sm font-bold text-[#15131a] disabled:opacity-40';
const SECONDARY = 'min-h-10 rounded-full border border-white/12 bg-[#24212c] px-3 py-2 text-xs font-semibold text-[#eae3f5]';
const FIELD = 'w-full min-w-0 rounded-xl border border-white/12 bg-[#121118] p-2.5 text-sm text-[#f3eef8]';

interface CampProps {
  save: HeroSave;
  onSeen: (date: string) => void;
  onDraft: (date: string, text: string) => void;
  onImport: (date: string, quests: CampQuest[], inviteMerlin: boolean) => number;
  onMerlinVisit: (date: string) => void;
  onMerlinReviewDismissed: (date: string) => void;
  onReflection: (date: string, reflection: CampReflection) => void;
  onOpenRealm: (section: RealmSection) => void;
  onContinueJourney: () => void;
  onBeginExpedition: (trip: ExpeditionState) => void;
  onOpenInventory: () => void;
  onChangeAtmosphere: (mode: AtmosphereOverride) => void;
  onStrike: () => void;
  atmosphereAudioCard: ReactNode;
}

export function CampView(props: CampProps) {
  const [now, setNow] = useState(() => new Date());
  const trip = props.save.world.atlas?.expedition;
  const hasActiveTrip = Boolean(trip && expeditionProgress(trip, now.getTime()).phase !== 'complete');
  useEffect(() => {
    const refresh = () => setNow(new Date());
    const timer = window.setInterval(refresh, hasActiveTrip ? 1000 : 15000);
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [hasActiveTrip]);
  const date = today(now);
  return <CampDay key={date} {...props} now={now} date={date} hour={now.getHours()} sunday={now.getDay() === 0} />;
}

function CampDay({
  save,
  now,
  date,
  hour,
  sunday,
  onSeen,
  onDraft,
  onImport,
  onMerlinVisit,
  onMerlinReviewDismissed,
  onReflection,
  onOpenRealm,
  onContinueJourney,
  onBeginExpedition,
  onOpenInventory,
  onChangeAtmosphere,
  onStrike,
  atmosphereAudioCard,
}: CampProps & { now: Date; date: string; hour: number; sunday: boolean }) {
  const de = save.language === 'de';
  const [planning, setPlanning] = useState(save.campPlanning?.briefingDate !== date);
  const reviewCard = useRef<HTMLDivElement>(null);
  const [replayReview, setReplayReview] = useState(false);
  const merlinAtFire = sunday && save.campPlanning?.merlinVisitDate === date;
  const showReview = merlinAtFire && (replayReview || save.campPlanning?.merlinReviewDismissedDate !== date);
  const canInviteMerlin = sunday && hour >= 6 && hour < 12 && !merlinAtFire;
  const scrollToReview = () => requestAnimationFrame(() => reviewCard.current?.scrollIntoView({
    block: 'nearest',
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
  }));
  const planningCard = useRef<HTMLDivElement>(null);
  const reflectionDialog = useRef<HTMLDialogElement>(null);
  const atmosphereDialog = useRef<HTMLDialogElement>(null);
  const journalDialog = useRef<HTMLDialogElement>(null);
  const [text, setText] = useState(save.campPlanning?.dump?.date === date ? save.campPlanning.dump.text : '');
  const [quests, setQuests] = useState<CampQuest[] | null>(null);
  const [feedback, setFeedback] = useState('');
  const [reflection, setReflection] = useState<CampReflection>(save.campPlanning?.reflections?.[date] ?? { wentWell: '', improve: '', tomorrow: '' });

  useEffect(() => {
    if (save.campPlanning?.briefingDate !== date) onSeen(date);
  }, [date, save.campPlanning?.briefingDate, onSeen]);

  const pet = save.pets.find((item) => item.id === save.activePetId) ?? null;

  const atmos = useAtmosphere(save.atmosphereMode || 'auto');
  const dayPhase = PHASE_MAP[atmos.timePhase];
  const isWinter = atmos.season === 'christmas' || atmos.weather === 'snow';

  const trip = save.world.atlas?.expedition;
  const tripProgress = trip && expeditionProgress(trip, now.getTime());
  const isOnExpedition = Boolean(tripProgress && tripProgress.phase !== 'complete');
  const expeditionDestination = trip ? WORLD_REGIONS.find((r) => r.id === trip.destinationId) : null;

  const region = WORLD_REGIONS.find((item) => item.id === save.world.currentRegionId) ?? WORLD_REGIONS[0];
  const boss = getCurrentBossDef(save);
  const habits = save.habits.filter((habit) => isHabitDue(habit, date));
  const record = save.dailyHistory?.[date];
  const checkedHabits = habits.filter((habit) =>
    habit.doneDates.includes(date) || (record?.resolved && habit.kind === 'bad' && !habit.slips.includes(date))
  ).length;
  const pending = save.todos.filter((task) => !task.done);
  const plannedForToday = pending.some((task) => task.dueDate === date);
  const weekly = showReview ? computeAnalytics(save, 'week', shiftDate(date, -1)) : null;
  const bestHabit = weekly && save.habits
    .filter((habit) => habit.kind === 'good')
    .map((habit) => ({
      title: habit.title,
      completions: new Set(habit.doneDates.filter((day) => day >= weekly.dailyCompletions[0].date && day < date)).size,
    }))
    .filter((habit) => habit.completions > 0)
    .sort((a, b) => b.completions - a.completions)[0];
  const reviewHighlight = bestHabit
    ? (de ? `${bestHabit.completions} von 7 Tagen` : `${bestHabit.completions} of the last 7 days`)
    : weekly?.totalCompleted
      ? (de ? `${weekly.totalCompleted} Abschlüsse` : `${weekly.totalCompleted} completions`)
      : weekly?.focusMinutes ? `${weekly.focusMinutes} ${de ? 'Fokusminuten' : 'focus minutes'}` : '';
  const reviewText = bestHabit
    ? (de ? `„${bestHabit.title}“ hast du an ${reviewHighlight} erledigt.` : `You completed “${bestHabit.title}” on ${reviewHighlight}.`)
    : reviewHighlight
      ? (de ? `Du hast in den letzten sieben Tagen ${reviewHighlight} gesammelt.` : `You logged ${reviewHighlight} over the last seven days.`)
      : (de ? 'Für die letzten sieben Tage sind keine Abschlüsse oder Fokusminuten erfasst. Was möchtest du diese Woche angehen?' : 'There are no completions or focus minutes logged for the last seven days. What would you like to tackle this week?');
  const todosDone = record?.todosCompleted ?? save.todos.filter((task) => task.done).length;
  const todosPlanned = todosDone + pending.length;
  const focusMinutes = record?.focusMinutes ?? 0;
  const conflicts = campQuestConflicts(save);
  const available = (quests ?? []).filter(({ title }) => {
    const key = campQuestKey(title);
    if (!key || conflicts.has(key)) return false;
    conflicts.add(key);
    return true;
  });
  const availableIds = new Set(available.map(({ id }) => id));
  const tasksTotal = habits.length + todosPlanned;
  const tasksDone = checkedHabits + todosDone;
  const tasksAllDone = tasksTotal > 0 && tasksDone >= tasksTotal;
  const segmentCount = Math.max(1, Math.min(24, tasksTotal));
  const filledSegments = tasksTotal ? tasksDone * segmentCount / tasksTotal : 0;
  const bossHpPercent = Math.min(100, Math.max(0, Math.round(save.bossHp / Math.max(1, getCurrentBossMaxHp(save)) * 100)));
  const journey = [
    [de ? 'Gewohnheiten' : 'Habits', `${checkedHabits}/${habits.length}`],
    ['To-Dos', `${todosDone}/${todosPlanned}`],
    ['Focus', `${focusMinutes} min`],
  ];
  const journal = Object.entries(save.campPlanning?.reflections ?? {}).sort(([a], [b]) => b.localeCompare(a));
  const updateQuest = (id: number, patch: Partial<CampQuest>) =>
    setQuests((items) => items?.map((item) => item.id === id ? { ...item, ...patch } : item) ?? null);

  const activeGear = save.costumeMode ? save.costume : save.equipped;
  const campActivity = tasksAllDone ? 'fire' : 'read';
  const fitViewport = !planning && !showReview;
  const sceneId = SCENES[region.mapId];

  return (
    <section className={fitViewport ? 'camp-view-fit' : 'space-y-4 pb-4'} aria-label="Camp">
      <div className="camp-hero">
        <div className={`camp-stage camp-stage-${dayPhase}`}>
          <div className="camp-scene-frame">
            <CampSkyExtension dayPhase={dayPhase} sceneId={sceneId} weather={atmos.weather} isWinter={isWinter} />
            <CampMoon dayPhase={dayPhase} sceneId={sceneId} weather={atmos.weather} />
            <div className={`camp-landscape camp-${dayPhase}`}>
              <img src={sceneUrl(sceneId)} alt="" className="pixel-svg block h-full w-full" />
              <CampEffects
                dayPhase={dayPhase}
                sceneId={sceneId}
                weather={atmos.weather}
                isWinter={isWinter}
                className={save.className}
                equippedWeapon={activeGear?.Weapon}
                isOnExpedition={isOnExpedition}
                tasksAllDone={tasksAllDone}
              />

          {/* 1. Laterne -> Musik und Atmosphäre */}
          <button
            type="button"
            className="camp-lantern-seat"
            aria-haspopup="dialog"
            aria-label={de ? 'Musik und Atmosphäre öffnen' : 'Open music and atmosphere'}
            onClick={() => atmosphereDialog.current?.showModal()}
          />

          {/* 2. Zelt -> Expeditionen verwalten */}
          <CampExpedition save={save} onBegin={onBeginExpedition} onMap={onContinueJourney} />

          {/* 3. Charakter -> Ausrüstung ansehen (unterwegs während aktiver Expedition) */}
          {!isOnExpedition && (
            <button
              type="button"
              className="camp-avatar absolute"
              aria-label={de ? 'Ausrüstung ansehen' : 'View equipment'}
              onClick={() => onOpenRealm('Equipment')}
            >
              <HeroAvatar
                avatar={save.avatar}
                className={save.className}
                equipped={save.equipped}
                costume={save.costume}
                costumeMode={save.costumeMode}
                activeCosmetics={save.activeCosmetics}
                activePet={null}
                includeBackground={false}
                hideWeapon
                campActivity={campActivity}
                plainPortrait
                seated
                blink
                classNameWrapper="h-full w-full"
              />
            </button>
          )}

          {/* 4. Pet -> Companion verwalten (schlafend mit drei Zs neben Charakter & Feuer) */}
          {pet && (
            <button
              type="button"
              className="camp-pet-seat absolute"
              aria-label={de ? `${pet.name} – Companion verwalten` : `${pet.name} – Manage companion`}
              onClick={() => onOpenRealm('Pets')}
            >
              <PetSprite pet={pet} sleeping className="h-full w-full" />
            </button>
          )}

          {/* 5. Lagerfeuer -> Daily Reflection */}
          <button
            type="button"
            className="camp-fire-seat absolute"
            aria-haspopup="dialog"
            aria-label={de ? 'Tagesreflexion öffnen' : 'Open daily reflection'}
            onClick={() => reflectionDialog.current?.showModal()}
          />

          {/* 6. Schatztruhe -> Inventar */}
          <button
            type="button"
            className="camp-chest-seat absolute"
            aria-label={de ? 'Inventar öffnen' : 'Open inventory'}
            onClick={onOpenInventory}
          />

          {merlinAtFire && <button type="button" className="camp-merlin-seat absolute"
            aria-label={de ? 'Merlins Wochenrückblick öffnen' : "Open Merlin’s weekly review"} onClick={() => {
              setReplayReview(true);
              scrollToReview();
            }}>
            <MerlinAvatar seated includeBackground={false} classNameWrapper="h-full w-full" />
          </button>}
            </div>
            <CampUpperCanopy dayPhase={dayPhase} sceneId={sceneId} isWinter={isWinter} />
          </div>
        </div>
        <div className="camp-greeting relative px-4 pb-1 pt-1 text-center">
          <div className="camp-region-divider" aria-hidden="true">
            <svg viewBox="0 0 16 16" shapeRendering="crispEdges">
              <path d="M7 0h2v2h2v2h2v2h2v4h-2v2h-2v2H9v2H7v-2H5v-2H3v-2H1V6h2V4h2V2h2z" fill="#806391" />
              <path d="M7 3h2v2h2v2h2v2h-2v2H9v2H7v-2H5V9H3V7h2V5h2z" fill="#241b31" />
              <path d="M7 5h2v2h2v2H9v2H7V9H5V7h2z" fill="#b68ed1" />
              <path d="M7 5h2v2H7z" fill="#e1c4ef" />
            </svg>
          </div>
          <p className="camp-region-label">{region.name}</p>
          {isOnExpedition && expeditionDestination && (
            <p className="mt-0.5 text-xs text-[#cbb8dc]">
              {de ? `Auf Expedition nach ${expeditionDestination.name}` : `On expedition to ${expeditionDestination.name}`}
            </p>
          )}
        </div>
      </div>

      {showReview && (
        <div ref={reviewCard} className="scroll-mt-24">
          <MerlinDialogue title={de ? 'Wochenrückblick am Lagerfeuer' : 'Weekly Review by the Fire'}
            emphasis={reviewHighlight} text={reviewText}>
            <button type="button" onClick={() => {
              onMerlinReviewDismissed(date);
              setReplayReview(false);
            }}>{de ? 'Schließen' : 'Close'}</button>
          </MerlinDialogue>
        </div>
      )}

      {planning && (
        <div ref={planningCard} className="scroll-mt-24">
          <MerlinDialogue title={de ? 'Merlins Tagesbriefing' : "Merlin's Daily Briefing"}
            emphasis={de ? "heute erreichen" : "wish to accomplish"}
            text={de ? `Ein neuer Tag wartet, ${save.name}. Was möchtest du heute erreichen?` : `A new day awaits, ${save.name}. What do you wish to accomplish today?`} />
          {quests === null ? (
            <form className="mt-4 space-y-3" onSubmit={(event) => {
              event.preventDefault();
              const parsed = parseCampQuests(text);
              if (!parsed.length) { setFeedback(de ? 'Schreib mindestens eine Aufgabe auf.' : 'Write at least one task.'); return; }
              setQuests(parsed);
              setFeedback('');
            }}>
              <label className="block min-w-0 text-base font-semibold text-white">
                <span className="flex items-center gap-2"><Pencil size={18} className="text-[#e7b864]" aria-hidden="true" />{de ? 'Aufgaben sammeln' : 'Daily Quest Dump'}</span>
                <textarea className={`${FIELD} mt-2 border-[#665174]/60 bg-[#201b28]`} rows={3} maxLength={3000} value={text}
                  onChange={(event) => { setText(event.target.value); onDraft(date, event.target.value); }}
                  placeholder={de ? '• Rechnung bezahlen morgen !A\n• 10 Seiten lesen #Knowledge' : '• Pay invoice tomorrow !A\n• Read 10 pages #Knowledge'} />
              </label>
              <div className="flex flex-wrap gap-2">
                <button type="submit" className={PRIMARY}><Plus size={15} className="mr-1 inline" aria-hidden="true" />{de ? 'Aufgaben vorbereiten' : 'Prepare My Quests'}</button>
                {canInviteMerlin && plannedForToday && !text.trim() && <button type="button" className={SECONDARY}
                  onClick={() => {
                    onMerlinVisit(date);
                    setPlanning(false);
                    scrollToReview();
                  }}>{de ? 'Tagesplanung abschließen' : 'Finish planning'}</button>}
                <button type="button" className={SECONDARY} onClick={() => setPlanning(false)}>{de ? 'Vorerst überspringen' : 'Skip for now'}</button>
              </div>
            </form>
          ) : (
            <div className="mt-3 space-y-3">
              {quests.map((quest) => (
                <fieldset key={quest.id} className="space-y-2 border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2">
                    <input className={FIELD} aria-label={de ? 'Aufgabe' : 'Quest title'} maxLength={90} value={quest.title} onChange={(event) => updateQuest(quest.id, { title: event.target.value })} />
                    <button type="button" className={SECONDARY} aria-label={de ? 'Aufgabe entfernen' : 'Remove quest'} onClick={() => setQuests(quests.filter(({ id }) => id !== quest.id))}>×</button>
                  </div>
                  <div className="grid grid-cols-[1fr_auto] gap-2">
                    <select className={FIELD} aria-label={de ? 'Kategorie' : 'Category'} value={quest.domain} onChange={(event) => updateQuest(quest.id, { domain: event.target.value as CampQuest['domain'] })}>
                      {LIFE_DOMAINS.map((item) => <option key={item} value={item}>{getDomainLabel(item, save.language)}</option>)}
                    </select>
                    <select className={FIELD} aria-label={de ? 'Priorität' : 'Priority'} value={quest.priority} onChange={(event) => updateQuest(quest.id, { priority: event.target.value as CampQuest['priority'] })}>
                      {['A', 'B', 'C'].map((item) => <option key={item}>{item}</option>)}
                    </select>
                    <input className={FIELD} aria-label={de ? 'Frist' : 'Deadline'} type="date" value={quest.dueDate} onChange={(event) => updateQuest(quest.id, { dueDate: event.target.value })} />
                  </div>
                  {!availableIds.has(quest.id) && <p className="text-xs text-[#efc589]">{de ? 'Leer oder bereits vorhanden' : 'Empty or already on your list'}</p>}
                </fieldset>
              ))}
              <div className="flex flex-wrap gap-2">
                <button type="button" className={PRIMARY} disabled={!available.length} onClick={() => {
                  const count = onImport(date, available, canInviteMerlin);
                  if (!count) {
                    setFeedback(de ? 'Keine neuen Aufgaben hinzugefügt.' : 'No new tasks added.');
                    return;
                  }
                  if (canInviteMerlin) scrollToReview();
                  setFeedback(de ? `${count} Aufgaben hinzugefügt` : `${count} quests added`);
                  setText(''); setQuests(null); setPlanning(false);
                }}>{de ? 'In To-Dos übernehmen' : 'Import into To-Dos'} · {available.length}</button>
                <button type="button" className={SECONDARY} onClick={() => setQuests(null)}>{de ? 'Zurück' : 'Back'}</button>
                <button type="button" className={SECONDARY} onClick={() => setPlanning(false)}>{de ? 'Vorerst überspringen' : 'Skip for now'}</button>
              </div>
            </div>
          )}
        </div>
      )}
      {feedback && <p role="status" className="text-sm text-[#e5ca9f]">{feedback}</p>}

      <section className="camp-today" aria-labelledby="camp-today-title">
        <div className="flex items-center justify-between gap-3">
          <h2 id="camp-today-title">{de ? 'Heute' : 'Today'}</h2>
          <span className="font-mono-num camp-today-count">{tasksDone} / {tasksTotal}</span>
        </div>
        <div role="progressbar" aria-labelledby="camp-today-title" aria-valuemin={0} aria-valuemax={tasksTotal || 1}
          aria-valuenow={tasksDone} aria-valuetext={`${tasksDone} / ${tasksTotal}`} className="camp-progress">
          {Array.from({ length: segmentCount }, (_, index) => (
            <span key={index} aria-hidden="true">
              <i style={{ width: `${100 * Math.max(0, Math.min(1, filledSegments - index))}%` }} />
            </span>
          ))}
        </div>
      </section>

      <button type="button" onClick={() => onOpenRealm('Boss')} className="camp-boss-card">
        <svg className="camp-boss-banner" viewBox="0 0 32 64" preserveAspectRatio="none" shapeRendering="crispEdges" aria-hidden="true">
          <path fill="#26151f" d="M3 0h26v2h2v60h-6v-4h-4v-4h-4v-3h-2v3h-4v4H7v4H1V2h2z" />
          <path fill="var(--pennant-trim)" d="M4 2h24v2h1v55h-3v-4h-4v-4h-4v-3h-4v3h-4v4H6v4H3V4h1z" />
          <path fill="var(--pennant)" d="M6 4h20v48h-2v-3h-4v-3h-8v3H8v3H6z" />
          <path fill="#150e21" opacity=".27" d="M6 4h20v5h-3v2h-4V9h-5V8H9v2H6zM6 13h2v29H6zM24 13h2v29h-2z" />
          <path fill="var(--pennant-trim)" opacity=".74" d="M6 4h20v2h-3v1h-4V6H9v1H6zM4 8h1v4H4zM27 8h1v4h-1zM4 48h1v4H4zM27 48h1v4h-1z" />
          <g fill="#f9d29d">
            <path d="M7 16h4v2h2v2h2v2h2v2h2v2h2v-2h2v4h-2v2h2v2h2v2h-3v-2h-2v-2h-2v2h-4v-2h2v-2h-2v-2h-2v-2h-2v-2H8v-2H7z" />
            <path d="M25 16h-4v2h-2v2h-2v2h-2v2h-2v2h-2v-2H9v4h2v2H9v2H7v2h3v-2h2v-2h2v2h4v-2h-2v-2h2v-2h2v-2h2v-2h2v-2h1z" />
          </g>
          <path fill="#fff2cb" d="M8 17h2v2H8zM22 17h2v2h-2zM13 22h2v2h-2zM17 22h2v2h-2z" />
        </svg>
        <span className="camp-boss-meta">
          <span className="camp-boss-tag">Boss</span>
          <span className="camp-boss-row">
            <strong>{displayBossName(boss.name)}</strong>
            <span className="camp-boss-pct font-mono-num">{bossHpPercent}%</span>
          </span>
          <span className="camp-boss-track" role="progressbar" aria-label={de ? 'Boss-Lebenspunkte' : 'Boss HP'} aria-valuemin={0} aria-valuemax={100} aria-valuenow={bossHpPercent}>
            <span className="camp-boss-fill" style={{ width: `${bossHpPercent}%` }} />
          </span>
        </span>
        <ChevronRight size={16} className="camp-boss-chevron" aria-hidden="true" />
      </button>

      {/* Laterne -> Musik & Atmosphäre */}
      <dialog
        ref={atmosphereDialog}
        aria-labelledby="camp-atmosphere-heading"
        className="camp-dialog"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <header className="flex items-center justify-between gap-3">
          <h2 id="camp-atmosphere-heading" className="font-semibold text-white">
            {de ? 'Musik & Atmosphäre' : 'Music & Atmosphere'}
          </h2>
          <form method="dialog">
            <button type="submit" aria-label={de ? 'Schließen' : 'Close'} className={SECONDARY}>
              <X size={16} aria-hidden="true" />
            </button>
          </form>
        </header>
        <div className="mt-4 space-y-4">
          {atmosphereAudioCard}
          <section className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#b6a6c7]">
              {de ? 'Tageszeit & Wetter' : 'Time of Day & Weather'}
            </h3>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {ATMOSPHERE_PRESETS.map((preset) => {
                const active = (save.atmosphereMode || 'auto') === preset.id;
                const label = preset.id === 'auto' ? 'Auto' : de ? preset.labelDe : preset.labelEn;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onChangeAtmosphere(preset.id)}
                    className={`min-h-10 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                      active
                        ? 'border-white/30 bg-[#3a2e4d] text-white'
                        : 'border-white/10 bg-[#25202e] text-[#cfc2df] hover:bg-[#31293d]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </dialog>

      {/* Lagerfeuer -> Daily Reflection */}
      <dialog
        ref={reflectionDialog}
        aria-labelledby="camp-reflection-heading"
        className="camp-dialog"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <header className="flex items-center justify-between gap-3">
          <h2 id="camp-reflection-heading" className="font-semibold text-white">{de ? 'Daily Reflection' : 'Daily Reflection'}</h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className={SECONDARY}
              onClick={() => {
                reflectionDialog.current?.close();
                journalDialog.current?.showModal();
              }}
            >
              {de ? 'Journal' : 'Journal'}
            </button>
            <form method="dialog"><button type="submit" aria-label={de ? 'Schließen' : 'Close'} className={SECONDARY}><X size={16} aria-hidden="true" /></button></form>
          </div>
        </header>
        <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-[#ddd1e9]">
          {[...journey, ['XP', record?.xpEarned ?? 0], [de ? 'Gold verdient' : 'Gold earned', record?.goldEarned ?? 0], [de ? 'Boss-Schaden bereit' : 'Queued Boss Damage', save.damageQueued]].map(([label, value]) =>
            <p key={label} className="rounded-lg bg-[#221e2a] p-2">{label} <strong className="block text-white">{value}</strong></p>)}
        </div>
        <div className="mt-3 space-y-2">
          {([
            ['wentWell', de ? 'Was lief gut?' : 'What went well?'],
            ['improve', de ? 'Was kannst du verbessern?' : 'What could you improve?'],
            ['tomorrow', de ? 'Was hat morgen Priorität?' : "What is tomorrow's main priority?"],
          ] as const).map(([field, label]) => <label key={field} className="block text-xs text-[#cabcda]">{label}
            <textarea className={`${FIELD} mt-1`} maxLength={400} rows={2} value={reflection[field]} onChange={(event) => setReflection({ ...reflection, [field]: event.target.value })} />
          </label>)}
          <div className="flex flex-wrap gap-2">
            <button type="button" className={SECONDARY} onClick={() => { onReflection(date, reflection); setFeedback(de ? 'Reflexion gespeichert' : 'Reflection saved'); reflectionDialog.current?.close(); }}><Check size={14} className="mr-1 inline" />{de ? 'Speichern' : 'Save reflection'}</button>
            <button type="button" className={PRIMARY} disabled={record?.resolved} onClick={() => { reflectionDialog.current?.close(); onStrike(); }}>
              {record?.resolved ? (de ? 'Tag ausgewertet' : 'Day resolved') : (de ? 'Tag beenden & Boss angreifen' : 'End Day & Strike Boss')}
            </button>
          </div>
        </div>
      </dialog>

      <dialog
        ref={journalDialog}
        aria-labelledby="camp-journal-heading"
        className="camp-dialog"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <header className="flex items-center justify-between gap-3">
          <h2 id="camp-journal-heading" className="font-semibold text-white">{de ? 'Lagerjournal' : 'Camp Journal'}</h2>
          <form method="dialog"><button type="submit" aria-label={de ? 'Schließen' : 'Close'} className={SECONDARY}><X size={16} aria-hidden="true" /></button></form>
        </header>
        {journal.length ? journal.map(([day, entry]) => (
          <article key={day} className="mt-3 border-t border-white/10 pt-2 text-xs text-[#dacde6]">
            <h3 className="font-bold text-white">{day}</h3>
            {[entry.wentWell, entry.improve, entry.tomorrow].filter(Boolean).map((value, index) => <p key={index} className="mt-1 whitespace-pre-wrap break-words">{value}</p>)}
          </article>
        )) : <p className="mt-2 text-xs text-[#b8adc6]">{de ? 'Hier erscheinen deine Reflexionen.' : 'Your reflections will appear here.'}</p>}
      </dialog>
    </section>
  );
}
