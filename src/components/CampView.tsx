import { HabitArt } from './HabitArt';
import type { AtmosphereOverride } from '../types/arcana';
import { PaintedCamp } from './PaintedLocations';
import { getDomainLabel } from '../i18n/translations';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Play, ChevronRight, X } from 'lucide-react';
import { CampRitual, duration } from './CampRitual';
import { inferDomain, computeAnalytics, getCurrentBossDef, getCurrentBossMaxHp, isHabitDue, shiftDate, today } from '../engine/game';
import { ATMOSPHERE_PRESETS, useAtmosphere } from '../engine/atmosphere';
import { WORLD_REGIONS, type HeroSave, type RealmSection } from '../types/arcana';
import { CampSeatedAvatar } from './CampSeatedAvatar';
import { BossSprite, MerlinAvatar, PetSprite } from './PixelSprite';
import { MerlinDialogue } from './MerlinDialogue';
import { displayBossName } from './RaidBossCard';

const SECONDARY = 'min-h-10 rounded-full border border-white/12 bg-[#24212c] px-3 py-2 text-xs font-semibold text-[#eae3f5]';
interface CampProps {
  save: HeroSave;
  updatePlan: (fn: (s:HeroSave)=>void)=>void;
  blocked: boolean;
  onMerlinReviewDismissed: (date: string) => void;
  onOpenRealm: (section: RealmSection) => void;
  onPrepareTask: (key: string) => void;
  onResume: () => void;
  onOpenInventory: () => void;
  onChangeAtmosphere: (mode: AtmosphereOverride) => void;
  onStrike: () => void;
  atmosphereAudioCard: ReactNode;
}

export function CampView(props: CampProps) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const refresh = () => setNow(new Date());
    const timer = window.setInterval(refresh, 15000);
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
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
  updatePlan, blocked,
  onMerlinReviewDismissed,
  onOpenRealm,
  onPrepareTask, onResume,
  onOpenInventory,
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
  const [sheet, setSheet] = useState<'morning'|'evening'|null>(hour < 12 && !evening && camp?.briefingDate !== date ? 'morning' : null);
  const openSheet = sheet ?? (recap && !recap.dismissed ? 'evening' : null);
  const reviewCard = useRef<HTMLDivElement>(null);
  const [replayReview, setReplayReview] = useState(false);
  const merlinAtFire = sunday && save.campPlanning?.merlinVisitDate === date;
  const showReview = merlinAtFire && (replayReview || save.campPlanning?.merlinReviewDismissedDate !== date);
  const canInviteMerlin = sunday && hour >= 6 && hour < 12 && !merlinAtFire;
  const scrollToReview = () => requestAnimationFrame(() => reviewCard.current?.scrollIntoView({
    block: 'nearest',
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
  }));
  const atmosphereDialog = useRef<HTMLDialogElement>(null);
  const pet = save.pets.find((item) => item.id === save.activePetId) ?? null;

  const atmos = useAtmosphere(save.atmosphereMode || 'auto');


  const region = WORLD_REGIONS.find((item) => item.id === save.world.currentRegionId) ?? WORLD_REGIONS[0];
  const boss = getCurrentBossDef(save);
  const habits = save.habits.filter((habit) => isHabitDue(habit, date));
  const pending = save.todos.filter((task) => !task.done);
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
  const queue = [
    ...habits.filter(h => h.kind === 'good' && !h.doneDates.includes(date))
      .map(task => ({ type: 'habit' as const, task, overdue: false })),
    ...pending.filter(t => !t.dueDate || t.dueDate <= date)
      .map(task => ({ type: 'todo' as const, task, overdue: !!task.dueDate && task.dueDate < date })),
  ];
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
    priorityIndex(a) - priorityIndex(b) ||
    Number(!!b.task.pinnedToBoard) - Number(!!a.task.pinnedToBoard) ||
    rank(a) - rank(b) ||
    (a.task.priority ?? 'B').localeCompare(b.task.priority ?? 'B')
  );
  const next = queue[0];
  const completed = habits.filter(h => h.kind === 'good' && h.doneDates.includes(date)).length
    + (record?.todosCompleted ?? 0);
  const total = completed + queue.length;
  const progress = total ? completed / total : 0;
  const domain = next && (next.task.domain ?? inferDomain(next.task.title));
  const maxHp = getCurrentBossMaxHp(save);
  const bossHpPercent = Math.min(100, Math.max(0, save.bossHp / Math.max(1, maxHp) * 100));
  const fitViewport = !showReview;
  const phase = evening ? 'evening' : hour >= 12 || plan || camp?.briefingDate === date ? 'adventure' : 'morning';
  const focusDone = save.focus.history.reduce((sum, session) =>
    session.date === date && session.domain === plan?.domain ? sum + session.minutes : sum, 0);
  return (
    <section data-phase={phase} className={fitViewport ? 'camp-view-fit' : 'space-y-4 pb-4'} aria-label="Camp">
      <div className="camp-hero">
        <div className="camp-stage painted-camp-stage">
          <div className="camp-scene-frame painted-camp-frame">
            <PaintedCamp phase={openSheet && (!save.atmosphereMode || save.atmosphereMode === 'auto') ? openSheet === 'morning' ? 'dawn' : 'dusk' : atmos.timePhase} weather={atmos.weather} />
            <div className="painted-camp-actions">
              <button type="button" className="camp-lantern-seat"
                aria-haspopup="dialog" aria-label={de ? 'Musik und Atmosphäre öffnen' : 'Open music and atmosphere'}
                onClick={() => atmosphereDialog.current?.showModal()} />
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
            onClick={() => setSheet('evening')}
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
          </div>
        </div>
        <div className="camp-greeting relative px-4 pb-1 pt-1 text-center">
          <div className="camp-region-divider" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M12 2.5C13.6 7.1 16.9 10.4 21.5 12C16.9 13.6 13.6 16.9 12 21.5C10.4 16.9 7.1 13.6 2.5 12C7.1 10.4 10.4 7.1 12 2.5Z"
                stroke="currentColor" strokeWidth="1.7" />
            </svg>
          </div>
          <button className="camp-region-label camp-phase" type="button" onClick={()=>setSheet(evening?'evening':'morning')}>
            {region.name} · {evening ? recap?.rested ? de?'Ausgeruht':'Rested' : de?'Abend':'Evening' : plan ? getDomainLabel(plan.domain,save.language)+' '+duration(focusDone)+' / '+duration(plan.minutes) : de?'Tagesplan':'Plan day'}
          </button>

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

      {openSheet && !blocked && <CampRitual save={save} date={date} evening={openSheet==='evening'} invite={canInviteMerlin} update={updatePlan} close={()=>setSheet(null)} strike={onStrike} />}

      <button type="button" onClick={event => { event.currentTarget.focus({ preventScroll: true }); onOpenRealm('Boss'); }} className="camp-boss-card" aria-haspopup="dialog">
        <span className="camp-boss-portrait">
          <BossSprite wins={save.bossRotationIndex ?? save.bossWins} art={boss.art} name={boss.name} />
        </span>
        <span className="camp-boss-meta">
          <span className="camp-boss-row">
            <strong>{displayBossName(boss.name)}</strong>
            <span className="camp-boss-pct font-mono-num">{save.bossHp} / {maxHp}</span>
          </span>
          <span className="camp-boss-track" role="progressbar" aria-label={de ? 'Boss-Lebenspunkte' : 'Boss HP'} aria-valuemin={0} aria-valuemax={maxHp} aria-valuenow={save.bossHp}>
            <span className="camp-boss-fill" style={{ transform: `scaleX(${bossHpPercent / 100})` }} />
          </span>
        </span>
        <ChevronRight size={16} className="camp-boss-chevron" aria-hidden="true" />
      </button>

      <section className="camp-next" aria-labelledby="camp-next-title">
        <div className="camp-next-heading">
          <h2 id="camp-next-title">{de ? 'Nächste Aufgabe' : 'Next task'}</h2>
          <div className="camp-next-progress" role="progressbar"
            aria-label={de ? 'Tagesfortschritt' : 'Daily progress'}
            aria-valuemin={0} aria-valuemax={total || 1} aria-valuenow={completed}>
            {[0, 1, 2, 3].map(i => (
              <span key={i}><i style={{ transform: `scaleX(${Math.max(0, Math.min(1, progress * 4 - i))})` }} /></span>
            ))}
          </div>
          <small>{de ? `${queue.length} offen` : `${queue.length} left`}</small>
        </div>
        {next ? <div className="camp-next-task">
          <HabitArt title={next.task.title} domain={domain} />
          <h3 title={next.task.title}>{next.task.title}</h3>
        </div> : <p className="py-3 text-sm">{de ? 'Keine offenen Aufgaben für heute.' : 'No open tasks for today.'}</p>}
        {save.focus.active ? <button onClick={onResume} type="button">
          <Play size={14} fill="currentColor" />{de ? 'Zur Fokus-Sitzung' : 'Return to session'}
        </button> : next && <button type="button" onClick={() => onPrepareTask(`${next.type}:${next.task.id}`)}>
          <Play size={14} fill="currentColor" />{de ? 'Jetzt starten' : 'Start now'}
        </button>}
      </section>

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

    </section>
  );
}
