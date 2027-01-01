import {TaskBonusSheet} from './TaskBonus';
import { SceneAction } from './SceneAction';
import { visibleClock } from "../engine/visibleClock";
import { useDraggableDialog } from './sheetDrag';
import { FilledIcon } from './FilledIcon';
import { AchievementArt, FocusChest } from './AchievementArt';
import { playSfx } from '../engine/sound';
import { useLayoutEffect, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ChevronUp, ChevronRight, Link2, Pause, Play, RotateCcw, Square, Timer, X } from 'lucide-react';
import { getActivePet, getClassSpecBonuses, getCurrentBossDef, getRankBonuses, getSkillTreeBonuses, isHabitDue, today } from '../engine/game';
import { getDomainLabel } from '../i18n/translations';
import type { HeroSave, LifeDomain } from '../types/arcana';
import { RewardIcon, RewardList, type RewardChipItem } from './RewardIcons';
import { CompanionMotionSheet, dismissMotionSheet, openMotionSheet } from './CompanionMotionSheet';
import { FocusScene } from './FocusScene';
import './focusRoom.css';

export interface FocusClaimResult {
  bonus?:import('../engine/questlines').TaskBonus;
  xp: number;
  gold: number;
  domainXp: number;
  roomsCleared: number;
  bossDmg: number;
  questCompleted: boolean;
  leveledUp: boolean;
}

interface FocusDungeonViewProps {
  initialQuestKey: string;
  save: HeroSave;
  lastResult: FocusClaimResult | null;
  onStartFocus: (
    durationMin: number,
    questRefType: 'habit' | 'todo' | 'free',
    questRefId: string,
    questTitle: string,
    domain: LifeDomain,
    pomodoroMode?: boolean
  ) => void;
  onCompleteFocus: () => void;
  onCancelFocus: () => void;
  onTimerAction: (action: 'toggle' | 'restart') => void;
  onBreak: (until?: number) => void;
  onDismissResult: () => void;
}

const DURATIONS = { classic: [15, 25, 45, 60, 90], pomodoro: [30, 60, 90, 120] };

// Recalculate from the persisted deadline. Browser timers can be suspended for hours.
function useFocusClock(active: HeroSave['focus']['active']) {
  const [now, setNow] = useState(Date.now);
  const start = active?.startedAt;
  const pausedAt = active?.pausedAt;
  const duration = active?.durationMin;
  useLayoutEffect(() => {
    if (start === undefined || pausedAt !== undefined || !duration) return;
    const deadline = start + duration * 60000;
    let timer: number | undefined;
    function sync() {
      window.clearTimeout(timer);
      if (document.hidden) return;
      const time = Date.now();
      setNow(time);
      const left = deadline - time;
      if (left > 0) timer = window.setTimeout(sync, left % 1000 || 1000);
    }
    sync();
    document.addEventListener('visibilitychange', sync);
    window.addEventListener('pageshow', sync);
    window.addEventListener('focus', sync);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', sync);
      window.removeEventListener('pageshow', sync);
      window.removeEventListener('focus', sync);
    };
  }, [start, pausedAt, duration]);
  return pausedAt ?? now;
}

const clock = (seconds: number) => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

function SessionDock({de, time, status, progress, toggle, children}: {
  de:boolean; time:string; status:string; progress?:number; toggle?:React.ReactNode; children:React.ReactNode;
}) {
  const [expanded, setExpanded] = useState(false);
  return <>
    <div className="session-dock">
      {progress !== undefined && <div className="session-progress" role="progressbar"
        aria-label={de ? 'Fokuszeit' : 'Focus time'} aria-valuenow={Math.round(progress * 100)}>
        <span style={{width: `${progress * 100}%`}} />
      </div>}
      <button className="session-summary" aria-haspopup="dialog" aria-expanded={expanded} onClick={() => setExpanded(true)}>
        <span className="session-hourglass"><AchievementArt id="epic-focus-120" /></span>
        <span><strong role="timer">{time}</strong><small>{status}</small></span>
        <ChevronUp size={18} />
      </button>
      {toggle}
    </div>
    {expanded && <CompanionMotionSheet dragToClose className="companion-sheet portal-sheet session-sheet"
      label={status} onClose={() => setExpanded(false)}>
      {dismiss => <>
        <div className="portal-grip"/>
        <button type="button" data-sheet-close aria-label={de ? 'Schließen' : 'Close'} onClick={() => dismiss()}><X size={18}/></button>
        {children}
      </>}
    </CompanionMotionSheet>}
  </>;
}

function RestCard({until, de, end}: {until:number; de:boolean; end:()=>void}) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    return visibleClock(() => setNow(Date.now()), 1000, until);
  }, [until]);
  useEffect(() => { if (now >= until) end(); }, [now, until, end]);
  const time = clock(Math.max(0, Math.ceil((until-now)/1000)));
  const status = de ? 'Erholungspause' : 'Focus break';
  return <SessionDock de={de} time={time} status={status}>
    <div className="camp-encounter focus-session-card focus-rest">
      <span>{status}</span>
      <strong role="timer">{time}</strong>
      <button className="focus-setup-start" onClick={end}>{de ? 'Pause beenden' : 'End break'}</button>
    </div>
  </SessionDock>;
}

export function FocusDungeonView({
  save, lastResult, onStartFocus, onCompleteFocus, onCancelFocus, onDismissResult, onBreak,
  onTimerAction, initialQuestKey,
}: FocusDungeonViewProps) {
  const lang = save.language || 'en';
  const de = lang === 'de';
  const [selectedDuration, setSelectedDuration] = useState(25);
  const [pomodoroSetup, setPomodoroSetup] = useState(false);
  const [selectedQuestKey, setSelectedQuestKey] = useState(initialQuestKey);
  const [setupOpen, setSetupOpen] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const abandonSheet = useRef<HTMLDialogElement>(null);
  const [entering, setEntering] = useState(false);
  const entranceTimer = useRef<number | null>(null);
  useEffect(() => () => {
    if (entranceTimer.current !== null) window.clearTimeout(entranceTimer.current);
  }, []);

  const active = save.focus.active;
  const pet = getActivePet(save);
  const isPomodoro = active ? Boolean(active.pomodoroMode) : pomodoroSetup;
  const activeDuration = active?.durationMin ?? selectedDuration;
  const paused = active?.pausedAt !== undefined;
  const nowMs = useFocusClock(active);
  const elapsedSec = active ? Math.floor(Math.max(0, nowMs - active.startedAt) / 1000) : 0;
  const remaining = Math.max(0, activeDuration * 60 - elapsedSec);
  const complete = Boolean(active && remaining === 0);
  const rest = Boolean(active && isPomodoro && !complete && elapsedSec % 1800 >= 1500);
  const elapsed = activeDuration * 60 - remaining;

  const focusTitle = active?.questRefType === 'free' ? (de ? 'Freier Fokus' : 'Free focus') : active?.questTitle;
  const sessionState = complete ? (de ? 'Abgeschlossen' : 'Session complete')
    : paused ? (de ? 'Pausiert' : 'Paused')
    : rest ? (de ? 'Pomodoro-Pause' : 'Pomodoro break')
    : isPomodoro ? 'Pomodoro' : (de ? 'Konzentriertes Arbeiten' : 'Deep Work Session');
  const day=today();
  const hasFocusWeakness = useMemo(()=>getCurrentBossDef(save).mechanic === 'focus-ward',[save,day]);
  const openHabits = useMemo(()=>save.habits.filter(habit =>
    habit.kind === 'good' && isHabitDue(habit,day) && !habit.doneDates.includes(day)),[save.habits,day]);
  const openTodos = useMemo(()=>save.todos.filter(todo =>
    !todo.done && !todo.skippedDates?.includes(day)),[save.todos,day]);

  const linkedQuest = openHabits.find(h => selectedQuestKey === `habit:${h.id}`)
    ?? openTodos.find(t => selectedQuestKey === `todo:${t.id}`);

  const previewRewards = useMemo(() => {
    const skillB = getSkillTreeBonuses(save);
    const rankB = getRankBonuses(save);
    const specB = getClassSpecBonuses(save);
    const dur = activeDuration;
    const rooms = isPomodoro ? Math.max(1, Math.round((dur / 30) * 5)) : Math.max(1, Math.floor(dur / 5));
    const baseXp =
      dur >= 120 ? 130 : dur >= 90 ? 90 : dur >= 50 ? 45 : dur >= 25 ? 20 : Math.round(dur * 0.8);
    const baseGold =
      dur >= 120
        ? 54
        : dur >= 90
          ? 36
          : dur >= 50
            ? 18
            : dur >= 25
              ? 8
              : Math.max(4, Math.round(dur * 0.35));
    const xp =
      Math.round(baseXp * skillB.focusXpMult * rankB.focusXpMult * specB.focusXpMult) +
      rooms * 3;
    const gold =
      Math.round(
        (baseGold + rooms * 2 + (dur >= 120 ? 16 : dur >= 50 ? 10 : dur >= 25 ? 4 : 1)) * specB.focusGoldMult
      );
    const dmgBase =
      Math.round(Math.max(5, Math.round(dur * 0.36)) * specB.focusDmgMult * specB.bossDmgMult);
    const dmg = hasFocusWeakness ? Math.round(dmgBase * 2.2) : dmgBase;
    return { rooms, xp, gold, dmg };
  }, [save, activeDuration, hasFocusWeakness, isPomodoro]);


  function handleBegin() {
    if (entranceTimer.current !== null || active) return;
    onDismissResult();
    playSfx('portal', save.soundEnabled);
    const quest = linkedQuest;
    const type = !quest ? 'free' : selectedQuestKey.startsWith('habit:') ? 'habit' : 'todo';
    onStartFocus(selectedDuration, type, quest?.id ?? '',
        quest?.title ?? (pomodoroSetup ? 'Pomodoro' : de ? 'Fokus-Sitzung' : 'Focus Session'),
        quest?.domain ?? (!quest && save.campPlanning?.plan?.date === today()
          ? save.campPlanning.plan.domain : 'Discipline'), pomodoroSetup);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setEntering(true);
    entranceTimer.current = window.setTimeout(() => {
      entranceTimer.current = null;
      setEntering(false);
    }, 520);
  }

  const toggle = !complete && <button type="button" className="focus-timer-toggle" onClick={() => onTimerAction('toggle')}
    aria-label={paused ? (de ? 'Fortsetzen' : 'Resume') : (de ? 'Pausieren' : 'Pause')}>
    {paused ? <Play size={18} fill="currentColor" /> : <Pause size={18} fill="currentColor" />}
  </button>;

  const rewardPreview = (
    <RewardList
      className="focus-reward-values"
      separator=""
      iconClassName="h-5 w-5"
      items={[
        { kind: 'xp', value: `+${previewRewards.xp}` },
        { kind: 'gold', value: `+${previewRewards.gold}` },
        { kind: 'dmg', value: `+${previewRewards.dmg}` },
      ]}
    />
  );

  return (
    <section className="focus-room" data-active={Boolean(active || lastResult || save.focus.breakUntil)} data-entering={entering}>
      <div className="focus-room-hero">
        <FocusScene progress={active?elapsed/(activeDuration*60):lastResult||save.focus.breakUntil?1:0} finished={complete || Boolean(lastResult || save.focus.breakUntil)} active={Boolean(active || lastResult || save.focus.breakUntil)} studying={Boolean(active && !paused && !rest && !complete && !entering)} save={save} pet={pet} />
      </div>
      {active ? <SessionDock de={de} time={clock(elapsed)} status={sessionState} progress={elapsed / (activeDuration * 60)} toggle={toggle}>
      <div className="camp-encounter focus-session-card">
        <div className="camp-boss-card">
          <div className="camp-boss-row">
            <span className="session-hourglass"><AchievementArt id="epic-focus-120" /></span>
            <div className="camp-boss-copy">
              <small>{de ? 'Fokus-Sitzung' : 'Focus Session'}</small>
              <strong role="timer">{clock(elapsed)}</strong>
              <p>{sessionState}</p>
            </div>
            {toggle}
          </div>
          <div className="camp-health">
            <span className="camp-boss-track" role="progressbar" aria-label={de ? 'Fokuszeit' : 'Focus time'} aria-valuenow={elapsed} aria-valuemax={activeDuration * 60}>
              <span className="camp-boss-fill" style={{transform: `scaleX(${elapsed / (activeDuration * 60)})`}} />
            </span>
            <span>{clock(elapsed)} / {clock(activeDuration * 60)}</span>
          </div>
        </div>
        <button className="session-quest" type="button" onClick={() => setShowDetails(true)} aria-haspopup="dialog">
          <span><small>{de ? 'Aktueller Fokus' : 'Current Focus'}</small><strong>{focusTitle}</strong></span>
          <ChevronRight size={17} strokeWidth={3} className="camp-boss-chevron" />
        </button>
        {showDetails && <CompanionMotionSheet dragToClose className="companion-sheet task-details" label={focusTitle} onClose={() => setShowDetails(false)}>
          {dismiss => <div className="companion-sheet-body">
            <header className="flex items-center justify-between gap-3"><h2 className="break-words min-w-0">{focusTitle}</h2><button className="shrink-0" data-sheet-close aria-label={de ? 'Schließen' : 'Close'} onClick={() => dismiss()}><X /></button></header>
            <p>{de ? 'Verbleibend' : 'Remaining'} · {clock(remaining)}</p>
            {!complete && <button className="camp-start" onClick={() => dismiss(() => onTimerAction('restart'))}><RotateCcw size={17}/>{de ? 'Timer neu starten' : 'Restart timer'}</button>}
          </div>}
        </CompanionMotionSheet>}
        {complete ? <button className="camp-start" type="button" onClick={onCompleteFocus}>{de ? 'Belohnung abholen' : 'Claim rewards'}</button> :
          <button className="camp-start" type="button" onClick={event => { if (abandonSheet.current) openMotionSheet(abandonSheet.current, event.currentTarget); }}>
            <Square size={15} fill="currentColor" />{de ? 'Sitzung beenden' : 'End Session'}
          </button>}
        {!complete && <FocusAbandonSheet key={active.startedAt} dialog={abandonSheet} de={de} onConfirm={onCancelFocus} />}
      </div>
      </SessionDock> : save.focus.breakUntil ? <RestCard until={save.focus.breakUntil} de={de} end={() => onBreak()} /> : !lastResult && <>
        <SceneAction scene="focus" de={de} expanded={setupOpen} disabled={entering}
          subtitle={linkedQuest?.title} onOpen={()=>setSetupOpen(true)}/>
        {setupOpen && <CompanionMotionSheet dragToClose className="companion-sheet portal-sheet"
          label={de ? 'Fokus-Sitzung' : 'Focus Session'} onClose={() => setSetupOpen(false)}>
          {dismiss => <div className="focus-room-panel">
            <div className="sheet-tools"><div className="portal-grip"/>
              <p className="focus-room-clock" role="timer">{clock(remaining)}</p>
              <button type="button" data-sheet-autofocus data-sheet-close aria-label={de ? 'Schließen' : 'Close'} onClick={() => dismiss()} /></div>
            <div className="focus-settings focus-setup">
              <div className="focus-options-card">
                <details className="focus-duration">
                  <summary className="focus-option-row">
                    <Timer size={16} aria-hidden="true" />
                    <span>{de ? 'Dauer' : 'Duration'}</span>
                    <span className="focus-option-value">{selectedDuration} min</span>
                    <ChevronRight className="focus-duration-chevron" size={15} aria-hidden="true" />
                  </summary>
                  {pomodoroSetup && <div className="focus-duration-detail">
                    <span>{de ? '25 Min Fokus · 5 Min Pause' : '25m focus · 5m rest'}</span>
                  </div>}
                  <div className="focus-duration-options" role="group" aria-label={de ? 'Dauer' : 'Duration'}>
                    {(pomodoroSetup ? DURATIONS.pomodoro : DURATIONS.classic).map((min) => (
                      <button key={min} type="button" onClick={() => setSelectedDuration(min)}
                        aria-pressed={selectedDuration === min} className="focus-duration-option font-mono-num">
                        {min}m
                      </button>
                    ))}
                  </div>
                </details>
                <details className="focus-duration">
                  <summary className="focus-option-row">
                    <FilledIcon name="layers" size={18} />
                    <span>{de ? 'Modus' : 'Mode'}</span>
                    <span className="focus-option-value">{pomodoroSetup ? 'Pomodoro' : de ? 'Fokus' : 'Focus'}</span>
                    <ChevronRight className="focus-duration-chevron" size={15} aria-hidden="true" />
                  </summary>
                  <div className="focus-duration-options" role="group" aria-label={de ? 'Fokus-Rhythmus' : 'Focus rhythm'}>
                    {[false, true].map(mode => <button key={String(mode)} type="button" className="focus-duration-option" aria-pressed={pomodoroSetup === mode} onClick={() => {
                      setPomodoroSetup(mode);
                      if (!DURATIONS[mode ? 'pomodoro' : 'classic'].includes(selectedDuration)) setSelectedDuration(mode ? 30 : 25);
                    }}>{mode ? 'Pomodoro' : de ? 'Fokus' : 'Focus'}</button>)}
                  </div>
                </details>
                <div className="focus-option-row focus-quest-row">
                  <Link2 size={16} aria-hidden="true" />
                  <label htmlFor="focus-quest-select">{de ? 'Verknüpfte Quest' : 'Linked Quest'}</label>
                  <span className="focus-option-value" aria-hidden="true">
                    {linkedQuest ? `${linkedQuest.title} · ${getDomainLabel(linkedQuest.domain || 'Discipline', lang)}` : (de ? 'Keine' : 'None')}
                  </span>
                  <ChevronRight size={15} aria-hidden="true" />
                  <select
                    id="focus-quest-select"
                    value={selectedQuestKey}
                    onChange={(e) => setSelectedQuestKey(e.target.value)}
                    className="focus-quest-select"
                  >
                    <option value="free">
                      {de ? 'Keine' : 'None'}
                    </option>
                    {openHabits.length > 0 && (
                      <optgroup label={de ? 'Offene Gewohnheiten' : 'Due Habits'}>
                        {openHabits.map((h) => (
                          <option key={h.id} value={`habit:${h.id}`}>
                            {h.title} · {getDomainLabel(h.domain || 'Discipline', lang)}
                          </option>
                        ))}
                      </optgroup>
                    )}
                    {openTodos.length > 0 && (
                      <optgroup label={de ? 'Offene Aufgaben' : 'Open To-Dos'}>
                        {openTodos.map((td) => (
                          <option key={td.id} value={`todo:${td.id}`}>
                            {td.title} · {getDomainLabel(td.domain || 'Discipline', lang)}
                          </option>
                        ))}
                      </optgroup>
                    )}
                  </select>
                </div>
              </div>

              <div className="focus-reward-row">
                <p className="focus-reward-title">{de ? 'Belohnungen' : 'Rewards'}</p>
                {rewardPreview}
              </div>
              <button type="button" className="focus-setup-start" onClick={() => dismiss(handleBegin)} disabled={entering} aria-busy={entering}>
                <Play size={17} fill="currentColor" />{de ? 'Fokus starten' : 'Start Focus'}
              </button>
            </div>
          </div>}
        </CompanionMotionSheet>}
      </>}
      {lastResult && !active && <FocusRewardSheet onRest={() => onBreak(Date.now() + 300000)} result={lastResult} de={de} onClose={onDismissResult} />}
      {entering && <div className="focus-portal-transition" aria-hidden="true"><div /></div>}
    </section>
  );
}

function FocusRewardSheet({ result, de, onClose, onRest }: { onRest: () => void; result: FocusClaimResult; de: boolean; onClose: () => void }) {
  const [showBonus,setShowBonus]=useState(Boolean(result.bonus));
  if(showBonus && result.bonus)return <TaskBonusSheet bonus={result.bonus} de={de} close={()=>setShowBonus(false)}/>;
  const rewards = [
    { kind: 'xp', label: de ? 'Erfahrung' : 'Experience', value: `+${result.xp} XP` },
    { kind: 'gold', label: 'Gold', value: `+${result.gold} Gold` },
    { kind: 'dmg', label: de ? 'Boss-Schaden' : 'Boss Damage', value: `+${result.bossDmg}` },
  ] as const;
  return <CompanionMotionSheet className="completion-sheet focus-reward-sheet" labelledBy="focus-reward-title" onClose={onClose}>{dismiss => (
    <div className="completion-sheet-content">
      <div className="completion-toolbar">
        <span />
        <div className="completion-emblem focus-reward-emblem" aria-hidden="true">
          <FocusChest />
        </div>
        <button type="button" onClick={() => dismiss()} data-sheet-close aria-label={de ? 'Schließen' : 'Close'}><X size={17} /></button>
      </div>
      <p className="completion-divider">{de ? 'Fokus abgeschlossen' : 'Focus completed'}</p>
      <h2 id="focus-reward-title" tabIndex={-1} data-sheet-autofocus className="completion-task-name">{de ? 'Schatztruhe geöffnet' : 'Treasure chest opened'}</h2>
      <p className="completion-details">{result.roomsCleared} {result.roomsCleared===1?(de?'Kammer geräumt':'chamber cleared'):(de?'Kammern geräumt':'chambers cleared')}
        {result.questCompleted && (de ? ' · Verknüpfte Quest erledigt' : ' · Linked quest completed')}</p>
      <dl className="completion-rewards">
        {rewards.map(reward => <div key={reward.kind}>
          <dt><span aria-hidden="true"><RewardIcon kind={reward.kind} /></span>{reward.label}</dt>
          <dd>{reward.value}</dd>
        </div>)}
      </dl>
      <button type="button" className="completion-continue" onClick={() => dismiss(onRest)}>{de ? '5 Minuten Pause' : 'Take a 5-minute break'}</button>
      <button type="button" className="completion-continue" onClick={() => dismiss()}>{de ? 'Weiter' : 'Continue'} <ArrowLeft className="rotate-180" size={17} /></button>
    </div>
  )}</CompanionMotionSheet>;
}


const ABANDON_HOLD_MS = 10_000;

function FocusAbandonSheet({ dialog, de, onConfirm }: {
  dialog: React.RefObject<HTMLDialogElement | null>;
  de: boolean;
  onConfirm: () => void;
}) {
  const attachSheet = useDraggableDialog(dialog);
  const [holding, setHolding] = useState(false);
  const timeout = useRef<number | null>(null);
  const latestConfirm = useRef(onConfirm);
  useEffect(() => { latestConfirm.current = onConfirm; }, [onConfirm]);
  const stop = () => {
    if (timeout.current === null) return;
    window.clearTimeout(timeout.current);
    timeout.current = null;
    setHolding(false);
  };
  useEffect(() => {
    const cancelWhenHidden = () => { if (document.hidden) stop(); };
    window.addEventListener('blur', stop);
    document.addEventListener('visibilitychange', cancelWhenHidden);
    return () => {
      window.removeEventListener('blur', stop);
      document.removeEventListener('visibilitychange', cancelWhenHidden);
      if (timeout.current !== null) window.clearTimeout(timeout.current);
    };
  }, []);
  const close = () => {
    stop();
    if (dialog.current) dismissMotionSheet(dialog.current);
  };
  const start = () => {
    if (timeout.current !== null || !dialog.current?.open || dialog.current.dataset.closing) return;
    setHolding(true);
    timeout.current = window.setTimeout(() => {
      stop();
      if (!dialog.current?.open || document.hidden) return;
      dismissMotionSheet(dialog.current, () => latestConfirm.current());
    }, ABANDON_HOLD_MS);
  };
  const isHoldKey = (key: string) => key === ' ' || key === 'Enter';

  return <dialog ref={attachSheet} className="motion-sheet focus-abandon-sheet" aria-labelledby="focus-abandon-title"
    aria-describedby="focus-abandon-description" onClose={stop} onCancel={event => { event.preventDefault(); close(); }} onClick={event => {
      if (event.target !== event.currentTarget) return;
      const bounds = event.currentTarget.getBoundingClientRect();
      if (event.clientY < bounds.top || event.clientX < bounds.left || event.clientX > bounds.right) close();
    }}>
    <span className="focus-abandon-handle" aria-hidden="true" />
    <button type="button" className="focus-abandon-close" onClick={close} data-sheet-close aria-label={de ? 'Schließen' : 'Close'}><X size={20} /></button>
    <svg className="focus-abandon-portal" width="72" height="58" viewBox="0 0 72 58" aria-hidden="true">
      <path d="M17 53V29a19 19 0 0 1 38 0v24H17Z" fill="#655173" stroke="#9983aa" strokeWidth="1.5" />
      <path d="M23 53V29a13 13 0 0 1 26 0v24H23Z" fill="#382449" />
      <path d="M29 53V32q7-15 14 0v21H29Z" fill="#79558e" />
      <path d="M18 42h5m-5-9h5m26 9h5m-5-9h5M24 15l4 5m20-5-4 5M36 10v6" stroke="#ae96bb" strokeWidth="1.3" />
      <path d="m36 34 1.5 4.5L42 40l-4.5 1.5L36 46l-1.5-4.5L30 40l4.5-1.5ZM8 27l1 3 3 1-3 1-1 3-1-3-3-1 3-1ZM64 27l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z" fill="#c6a4d5" />
    </svg>
    <h2 id="focus-abandon-title">{de ? 'Den Fokusraum verlassen?' : 'Leave the focus room?'}</h2>
    <p id="focus-abandon-description">{de ? 'Die Sitzung vorzeitig beenden und zum Camp zurückkehren?' : 'End your focus session early and return to Camp?'}</p>
    <button type="button" className="focus-abandon-keep" autoFocus onClick={close}>{de ? 'Weiter fokussieren' : 'Keep focusing'}</button>
    <button type="button" className="focus-abandon-hold" data-holding={holding}
      onPointerDown={event => {
        if (!event.isPrimary || event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        start();
      }}
      onPointerMove={event => {
        const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect();
        if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) stop();
      }}
      onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={stop} onBlur={stop}
      onContextMenu={event => event.preventDefault()}
      onKeyDown={event => {
        if (!isHoldKey(event.key)) return;
        event.preventDefault();
        if (!event.repeat) start();
      }}
      onKeyUp={event => {
        if (!isHoldKey(event.key)) return;
        event.preventDefault();
        stop();
      }}>
      <span>{de ? '10 Sek. halten zum Beenden' : 'Hold 10 seconds to end session'}</span>
    </button>
  </dialog>;
}
