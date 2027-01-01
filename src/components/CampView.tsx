import { SceneAction } from './SceneAction';
import { CompanionMotionSheet } from './CompanionMotionSheet';
import { visibleClock } from "../engine/visibleClock";
import { FireRim } from './FireRim';
import { WeeklyCamp } from './WeeklyCamp';
import { sundayEvening } from '../engine/sunday';
import { FilledIcon } from './FilledIcon';
import { paintPetFromBehind } from '../sprites/paintedPets';
import { useDraggableDialog } from './sheetDrag';
import { createPortal } from 'react-dom';
import { phase as battlePhase, preparationProgress } from '../engine/encounters';
import { HabitArt } from './HabitArt';
import type { AtmosphereOverride } from '../types/arcana';
import { PaintedCamp } from './PaintedLocations';
import { flushSync } from 'react-dom';
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Play, ChevronRight, X } from 'lucide-react';
import { CampRitual } from './CampRitual';
import { inferDomain, computeAnalytics, getCurrentBossDef, getCurrentBossMaxHp, isHabitDue, shiftDate, today } from '../engine/game';
import { ATMOSPHERE_PRESETS, getAtmosphereState } from '../engine/atmosphere';
import { type HeroSave, type RealmSection } from '../types/arcana';
import { CampSeatedAvatar } from './CampSeatedAvatar';
import { getBossPortrait } from '../sprites/bossPortraits';
import { BossSprite, MerlinAvatar, PetSprite } from './PixelSprite';
import { displayBossName } from './RaidBossCard';

const SECONDARY = 'min-h-10 rounded-full border border-white/12 bg-[#24212c] px-3 py-2 text-xs font-semibold text-[#eae3f5]';
interface CampProps {
  showTrip:()=>void;
  openTask:(task:HeroSave['habits'][number]|HeroSave['todos'][number])=>void;
  showTasks:(kind:'habits'|'todos')=>void;
  eveningRequested: boolean;
  onCloseEvening: () => void;
  save: HeroSave;
  updatePlan: (fn: (s:HeroSave)=>void)=>void;
  blocked: boolean;
  onOpenRealm: (section: RealmSection) => void;
  onPrepareTask: (key: string) => void;
  onResume: () => void;
  onChangeAtmosphere: (mode: AtmosphereOverride) => void;
  onStrike: () => void;
  atmosphereAudioCard: ReactNode;
}

export function CampView(props: CampProps) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const refresh = () => setNow(new Date());
    const stop = visibleClock(refresh);
    // Commit any due modal in the same paint as the splash handoff.
    const onOpened = () => flushSync(refresh);
    document.addEventListener('arcana:opened', onOpened);
    return () => {
      stop();
      document.removeEventListener('arcana:opened', onOpened);
    };
  }, []);
  const date = today(now);
  return <CampDay key={date} {...props} now={now} date={date} hour={now.getHours()} sunday={now.getDay() === 0} />;
}

function CampDay({
  save,
  now,
  date,
  hour,
  sunday,
  showTasks,showTrip,openTask,updatePlan, blocked, eveningRequested, onCloseEvening,
  onOpenRealm,
  onPrepareTask, onResume,
  onChangeAtmosphere,
  onStrike,
  atmosphereAudioCard,
}: CampProps & { now: Date; date: string; hour: number; sunday: boolean }) {
  const de = save.language === 'de';
  const camp = save.campPlanning;
  const plan = camp?.plan?.date === date ? camp.plan : undefined;
  const recap = camp?.evening?.date === date ? camp.evening : undefined;
  const record = save.dailyHistory[date];
  const evening = hour >= 18 || !!record?.resolved;
  const [automaticSheet, setSheet] = useState<'morning'|'evening'|null>(null);
  const openSheet = eveningRequested ? 'evening' : automaticSheet;
  // Paint the final scene lighting under the splash. Native modal dialogs
  // enter the browser top layer, so only open them when the splash is gone.
  const dueSheet = hour >= 6 && hour < 18 && !record?.resolved && camp?.briefingDate !== date
    ? 'morning'
    : hour >= 18 && !recap?.dismissed && camp?.reflectionShownDate !== date ? 'evening' : null;
  const sceneSheet = openSheet ?? (blocked ? null : dueSheet);
  useLayoutEffect(() => {
    if (blocked || openSheet || !dueSheet || document.hidden || document.documentElement.classList.contains('opening')) return;
    setSheet(dueSheet);
    updatePlan(s => {
      const planning = s.campPlanning ??= {};
      if (dueSheet === 'morning') planning.briefingDate = date;
      else planning.reflectionShownDate = date;
    });
  }, [blocked, openSheet, dueSheet, now, date, updatePlan]);
  const weekly = sundayEvening(now);
  const [journeyOpen, setJourneyOpen] = useState(false);
  const [review,showReview]=useState(false);
  const merlinAtFire = weekly || (sunday && save.campPlanning?.merlinVisitDate === date);
  const canInviteMerlin = sunday && hour >= 6 && hour < 12 && !merlinAtFire;
  const [showAudio, setShowAudio] = useState(false);
  const atmosphereDialog = useRef<HTMLDialogElement>(null);
  const attachSheet = useDraggableDialog(atmosphereDialog);
  const press = useRef<{id:number; x:number; y:number; timer:number} | null>(null);
  const [petted, setPetted] = useState(false);
  const heartTimer = useRef<number>(0);
  function cancelPress() {
    if (press.current) clearTimeout(press.current.timer);
    press.current = null;
  }
  useEffect(() => {
    window.addEventListener('blur', cancelPress);
    return () => {
      window.removeEventListener('blur', cancelPress);
      cancelPress();
      clearTimeout(heartTimer.current);
    };
  }, []);
  function strokePet(el: HTMLButtonElement) {
    setPetted(true);
    clearTimeout(heartTimer.current);
    heartTimer.current = window.setTimeout(() => setPetted(false), 850);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      el.animate?.([{translate:'0 0'}, {translate:'0 -8px',rotate:'-5deg'}, {translate:'0 0'}],
        {duration:360,easing:'ease-out'});
  }
  const pet = save.pets.find((item) => item.id === save.activePetId) ?? null;

  const atmos = getAtmosphereState(save.atmosphereMode || "auto", now);


  const boss = getCurrentBossDef(save);
  const bossPortrait = getBossPortrait(boss.name, boss.art);
  const habits = save.habits.filter((habit) => isHabitDue(habit, date));
  const pending = save.todos.filter((task) => !task.done && !task.skippedDates?.includes(date));
  const queue = [
    ...habits.filter(h => h.kind === 'good' && !h.doneDates.includes(date))
      .map(task => ({ type: 'habit' as const, task, overdue: false })),
    ...pending.filter(t => t.pinnedToBoard || !t.dueDate || t.dueDate <= date)
      .map(task => ({ type: 'todo' as const, task, overdue: !!task.dueDate && task.dueDate < date })),
  ];
  const waiting=queue.filter(i=>i.type==='habit').length
  const arrived=save.village?.trip && save.village.trip.end<=now.getTime()
  const reflectionDue = hour>=18 && !camp?.reflections?.[date] && !record?.note;
  const action=arrived ? {heading:de?'Zurück von der Reise':'Expedition returned',subtitle:de?'Hol deine Belohnung ab':'Collect your rewards',run:showTrip}
    :reflectionDue?{heading:de?'Dein Tag im Rückblick':'A day worth remembering',subtitle:de?'Schreib deinen Tagesrückblick':'Write your evening reflection',run:()=>onOpenRealm('Adventurer Journal')}
    :hour<12&&waiting?{heading:(de?'Guten Morgen, ':'Good morning, ')+save.name,subtitle:de?'Offene Habits: '+waiting:'Habits waiting: '+waiting}
    :queue.length===1?{heading:de?'Noch eine Aufgabe':'One step remaining',subtitle:queue[0].task.title}:undefined
  const slot = { morning: 0, day: 1, evening: 2, any: 0 };
  const currentSlot = hour < 12 ? 0 : hour < 18 ? 1 : 2;
  const rank = ({ task, overdue }: typeof queue[number]) =>
    overdue ? -1 : Math.max(0, slot[task.timeOfDay ?? 'any'] - currentSlot);
  const priorityIndex = ({type,task}: typeof queue[number]) => {
    if (type !== "todo") return Infinity;
    const index = plan?.priorities.indexOf(task.id) ?? -1;
    return index < 0 ? Infinity : index;
  };
  queue.sort((a, b) =>
    Number(a.task.snoozedOn === date) - Number(b.task.snoozedOn === date) ||
    Number(!!b.task.pinnedToBoard) - Number(!!a.task.pinnedToBoard) ||
    priorityIndex(a) - priorityIndex(b) ||
    rank(a) - rank(b) ||
    (a.task.priority ?? 'B').localeCompare(b.task.priority ?? 'B')
  );
  const next = queue[0];
  const prepareNext = () => { if (next) onPrepareTask(`${next.type}:${next.task.id}`); };
  const domain = next && (next.task.domain ?? inferDomain(next.task.title));
  const maxHp = getCurrentBossMaxHp(save);
  const preparing = save.encounter && !save.encounter.started;
  const prep = preparationProgress(save.encounter);
  const bossHpPercent = Math.min(100, Math.max(0, save.bossHp / Math.max(1, maxHp) * 100));
  const reveal = save.encounter?.revealPending && !blocked && !sceneSheet;
  const [revealing,setRevealing] = useState(false);
  useEffect(() => {
    if (!reveal || document.hidden || document.documentElement.classList.contains('opening')) return;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setRevealing(true);
    updatePlan(s => { if (s.encounter) delete s.encounter.revealPending; });
  }, [reveal, now]);
  const seated = hour >= 12 && hour < 18;
  const petSleeping = hour < 6 || hour >= 20;
  const phase = evening ? 'evening' : hour >= 12 || plan || camp?.briefingDate === date ? 'adventure' : 'morning';
  return (
    <section data-phase={phase} data-sunday={weekly} className="camp-view-fit" aria-label="Camp">
      <div className="camp-hero">
        <div className="camp-stage painted-camp-stage">
          <div className="camp-scene-frame painted-camp-frame">
            <PaintedCamp hour={!save.atmosphereMode || save.atmosphereMode === 'auto' ? hour + now.getMinutes()/60 : undefined} phase={atmos.timePhase} weather={atmos.weather} />
            <div className="painted-camp-actions">
              <button type="button" className="camp-lantern-seat"
                aria-haspopup="dialog" aria-label={de ? 'Musik und Atmosphäre öffnen' : 'Open music and atmosphere'}
                onClick={() => { setShowAudio(true); atmosphereDialog.current?.showModal(); }} />
          {/* 3. Charakter -> Ausrüstung ansehen */}
          {(
            <button
              type="button"
              className="camp-avatar absolute"
              aria-label={de ? 'Ausrüstung ansehen' : 'View equipment'}
              onClick={() => onOpenRealm('Equipment')}
            >
              <CampSeatedAvatar save={save} />
            </button>
          )}

          {/* 4. Pet -> Companion verwalten */}
          {pet && (
            <button
              type="button"
              className="camp-pet-seat absolute" data-pet={pet.id}
              data-awake={!petSleeping}
              aria-label={de ? `${pet.name} streicheln, halten zum Wechseln` : `Pet ${pet.name}, hold to change companion`}
              onContextMenu={event => event.preventDefault()}
              onPointerDown={event => {
                if (!event.isPrimary || event.button !== 0) return;
                cancelPress();
                event.currentTarget.setPointerCapture(event.pointerId);
                press.current = {id:event.pointerId, x:event.clientX, y:event.clientY,
                  timer:window.setTimeout(() => {
                    press.current = null;
                    onOpenRealm('Pets');
                  }, 500)};
              }}
              onPointerMove={event => {
                const start = press.current;
                if (start?.id === event.pointerId && Math.hypot(event.clientX-start.x, event.clientY-start.y)>10) cancelPress();
              }}
              onPointerCancel={cancelPress}
              onLostPointerCapture={cancelPress}
              onPointerUp={event => {
                if (press.current?.id !== event.pointerId) return;
                cancelPress();
                strokePet(event.currentTarget);
              }}
              onClick={event => {
                if (event.detail === 0) strokePet(event.currentTarget);
              }}
              onKeyDown={event => {
                if (event.key === 'Enter' && event.shiftKey) {
                  event.preventDefault();
                  onOpenRealm('Pets');
                }
              }}
            >
              {petted && <span className="pet-heart" aria-hidden>♥</span>}
              {seated
                ? <svg aria-hidden="true" className="h-full w-full" viewBox="0 0 28 28"><FireRim pet><g dangerouslySetInnerHTML={{__html:paintPetFromBehind(pet,true)}}/></FireRim></svg>
                : <PetSprite firelit pet={pet} sleeping={petSleeping} className="h-full w-full" />}
            </button>
          )}

          {merlinAtFire && <button type="button" className="camp-merlin-seat absolute"
            aria-label={weekly ? (de?'Wochenabschluss':'Weekly review') : de ? "Merlins Tipp öffnen" : "Open Merlin’s tip"} onClick={() => weekly ? showReview(true) : onOpenRealm("Analytics")}>
            <MerlinAvatar seated includeBackground={false} classNameWrapper="h-full w-full" />
          </button>}
            </div>
          </div>
        </div>
      </div>

      {openSheet && !blocked && <CampRitual save={save} date={date} evening={openSheet==='evening'} invite={canInviteMerlin} update={updatePlan} close={() => { setSheet(null); if (eveningRequested) onCloseEvening(); }} strike={onStrike} />}

      {revealing && createPortal(<button className="boss-awakens" onClick={()=>setRevealing(false)}
        onAnimationEnd={event=>{if(event.target===event.currentTarget)setRevealing(false);}}>
        <small>{de?'Boss enthüllt':'Boss revealed'}</small>
        <BossSprite name={boss.name} art={boss.art} wins={save.bossRotationIndex ?? save.bossWins} glow={false}/>
        <strong>{boss.name}</strong>
      </button>, document.body)}
      {weekly && review && !blocked && !openSheet && <WeeklyCamp save={save} date={date} update={updatePlan} close={()=>showReview(false)}/>}
      <SceneAction scene="camp" de={de} heading={action?.heading} subtitle={action?.subtitle}
        expanded={journeyOpen} onOpen={()=>setJourneyOpen(true)}/>
      {journeyOpen && !openSheet && !blocked && <CompanionMotionSheet dragToClose className="companion-sheet journey-sheet"
        label={de?'Setze deine Reise fort':'Continue your journey'} onClose={()=>setJourneyOpen(false)}>
        {dismiss => (
          <section className="camp-encounter">
            <div className="sheet-tools">
              <div className="portal-grip"/>
              <button type="button" data-sheet-close data-sheet-autofocus aria-label={de?'Schließen':'Close'} onClick={()=>dismiss()}/>
            </div>
            {weekly && <button className="week-invite" onClick={()=>dismiss(()=>showReview(true))}>
              <FilledIcon name="chest"/>{de?'Wochenabschluss mit Merlin':'Week by the fire with Merlin'}<ChevronRight size={16}/>
            </button>}
            <button type="button" onClick={()=>dismiss(()=>onOpenRealm('Boss'))} className="camp-boss-card" aria-haspopup="dialog">
              <span style={{'--discover': prep.fraction*.8} as React.CSSProperties} className="camp-boss-row" data-concealed={!save.encounter?.started}>
                {/* Let prepareScreen decode the displayed portrait directly before Camp appears. */}
                {bossPortrait ? (
                  <img width={40} height={40} className="camp-boss-icon" src={bossPortrait} alt="" loading="eager" fetchPriority="high" />
                ) : (
                  <BossSprite className="camp-boss-icon" glow={false} name={boss.name} art={boss.art}
                    wins={save.bossRotationIndex ?? save.bossWins} />
                )}
                <span className="camp-boss-copy">
                  <small>Boss · {!save.encounter ? (de ? 'Nächste Begegnung' : 'Upcoming encounter') :
                    save.encounter.started ? 'Phase ' + 'I'.repeat(battlePhase(save.bossHp,maxHp)) :
                    (de ? 'Vorbereitung' : 'Preparation') + ' · ' + prep.done + '/3'}</small>
                  <strong>{displayBossName(boss.name)}</strong>
                </span>
                <ChevronRight size={17} strokeWidth={3} className="camp-boss-chevron" aria-hidden />
              </span>
              <span className="camp-health">
                <span className="camp-boss-track" role="progressbar" aria-label={preparing ? (de ? 'Vorbereitung' : 'Preparation') : 'Boss HP'} aria-valuemin={0} aria-valuemax={preparing ? 100 : maxHp} aria-valuenow={preparing ? Math.round(prep.fraction * 100) : save.bossHp}>
                  <span className="camp-boss-fill" style={{ transform: `scaleX(${preparing ? prep.fraction : bossHpPercent / 100})` }} />
                </span>
                <span className="font-mono-num">{preparing ? Math.round(prep.fraction * 100) + "%" : `${save.bossHp} / ${maxHp}`}</span>
              </span>
            </button>
            <div className="camp-destinations">
              {(['habits','todos'] as const).map(kind => (
                <button type="button" key={kind} onClick={()=>dismiss(()=>showTasks(kind))}>
                  <FilledIcon name={kind} size={19}/>
                  {kind==='habits' ? 'Habits' : 'To-Dos'}
                  <span>{kind==='habits' ? waiting : queue.length-waiting}</span>
                  <ChevronRight size={16} aria-hidden/>
                </button>
              ))}
            </div>
            {action?.run &&
              <button className="week-invite" onClick={()=>dismiss(action.run)}>{action.subtitle}<ChevronRight size={16}/></button>}
            {next ? <button type="button" className="camp-next-task" onClick={()=>dismiss(()=>openTask(next.task))}>
              <HabitArt title={next.task.title} domain={domain} />
              <span title={next.task.title}>{next.task.title}</span>
              <ChevronRight size={17} strokeWidth={3} className="camp-boss-chevron" aria-hidden />
            </button> : <p className="py-3 text-sm">{de ? 'Keine offenen Aufgaben für heute.' : 'No open tasks for today.'}</p>}
            {(save.focus.active || next) && <button className="camp-start" type="button" onClick={()=>dismiss(save.focus.active ? onResume : prepareNext)}>
              <Play size={17} fill="currentColor" />{save.focus.active ? (de ? 'Zur Fokus-Sitzung' : 'Return to session') : (de ? 'Jetzt starten' : 'Start now')}
            </button>}
          </section>
        )}
      </CompanionMotionSheet>}

      {/* Laterne -> Musik & Atmosphäre */}
      <dialog
        ref={attachSheet}
        onClose={() => setShowAudio(false)}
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
            <button type="submit" data-sheet-close aria-label={de ? 'Schließen' : 'Close'} className={SECONDARY}>
              <X size={16} aria-hidden="true" />
            </button>
          </form>
        </header>
        <div className="mt-4 space-y-4">
          {showAudio && atmosphereAudioCard}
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

    </section>
  );
}
