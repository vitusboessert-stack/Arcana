import { playSfx } from '../engine/sound';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ChartNoAxesCombined, ChevronRight, Crosshair, Link2, Pause, Play, RotateCcw, Settings, Sparkles, Square, Timer, X } from 'lucide-react';
import { getActivePet, getClassSpecBonuses, getCurrentBossDef, getHomeBonuses, getRankBonuses, getSkillTreeBonuses, isHabitDue, today } from '../engine/game';
import { getDomainLabel } from '../i18n/translations';
import type { HeroSave, LifeDomain } from '../types/arcana';
import { RewardIcon, RewardList, type RewardChipItem } from './RewardIcons';
import { CompanionMotionSheet, dismissMotionSheet, openMotionSheet } from './CompanionMotionSheet';
import { FocusScene } from './FocusScene';
import './focusRoom.css';

export interface FocusClaimResult {
  xp: number;
  gold: number;
  domainXp: number;
  roomsCleared: number;
  bossDmg: number;
  questCompleted: boolean;
  leveledUp: boolean;
}

interface FocusDungeonViewProps {
  save: HeroSave;
  nowMs: number;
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
  onBack: () => void;
  onStats: () => void;
  onSettings: () => void;
  onDismissResult: () => void;
}

const DURATIONS = { classic: [15, 25, 35, 50, 90, 120], pomodoro: [30, 60, 90, 120] };

export function FocusDungeonView({
  save, nowMs, lastResult, onStartFocus, onCompleteFocus, onCancelFocus, onDismissResult,
  onTimerAction, onBack, onStats, onSettings,
}: FocusDungeonViewProps) {
  const lang = save.language || 'en';
  const de = lang === 'de';
  const [selectedDuration, setSelectedDuration] = useState(25);
  const [pomodoroSetup, setPomodoroSetup] = useState(false);
  const [selectedQuestKey, setSelectedQuestKey] = useState('free');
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
  const elapsedSec = active ? Math.floor(Math.max(0, (active.pausedAt ?? nowMs) - active.startedAt) / 1000) : 0;
  const remaining = Math.max(0, activeDuration * 60 - elapsedSec);
  const complete = Boolean(active && remaining === 0);
  const rest = Boolean(active && isPomodoro && !complete && elapsedSec % 1800 >= 1500);
  const clock = `${String(Math.floor(remaining / 60)).padStart(2, '0')}:${String(remaining % 60).padStart(2, '0')}`;
  const hasFocusWeakness = getCurrentBossDef(save).mechanic === 'focus-ward';
  const openHabits = save.habits.filter(habit => habit.kind === 'good' && isHabitDue(habit) && !habit.doneDates.includes(today()));
  const openTodos = save.todos.filter(todo => !todo.done);

  const previewRewards = useMemo(() => {
    const skillB = getSkillTreeBonuses(save);
    const homeB = getHomeBonuses(save);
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
      Math.round(baseXp * skillB.focusXpMult * homeB.focusXpMult * rankB.focusXpMult * specB.focusXpMult) +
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
    const [type, id] = selectedQuestKey.split(':');
    const habit = type === 'habit' ? openHabits.find(item => item.id === id) : undefined;
    const todo = type === 'todo' ? openTodos.find(item => item.id === id) : undefined;
    const quest = habit ?? todo;
    const begin = () => {
      onStartFocus(selectedDuration, habit ? 'habit' : todo ? 'todo' : 'free', quest?.id ?? '',
        quest?.title ?? (pomodoroSetup ? 'Pomodoro' : de ? 'Fokus-Sitzung' : 'Focus Session'),
        quest?.domain ?? 'Discipline', pomodoroSetup);
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      begin();
      return;
    }
    setEntering(true);
    entranceTimer.current = window.setTimeout(() => {
      begin();
      entranceTimer.current = window.setTimeout(() => {
        entranceTimer.current = null;
        setEntering(false);
      }, 520);
    }, 560);
  }

  return (
    <section className="focus-room" data-ui-sound="off" data-active={Boolean(active || lastResult)} data-entering={entering}>
      <div className="focus-room-hero">
        <FocusScene active={Boolean(active || lastResult)} studying={Boolean(active && !paused && !rest && !complete && !entering)} save={save} pet={pet} />
        {active && <div className="focus-room-actions">
          <button type="button" onClick={onBack} aria-label={de ? 'Zum Camp' : 'Back to camp'}><ArrowLeft size={17} /></button>
          <div>
            <button type="button" onClick={onStats} aria-label={de ? 'Statistik' : 'Statistics'}><ChartNoAxesCombined size={17} /></button>
            <button type="button" onClick={onSettings} aria-label={de ? 'Einstellungen' : 'Settings'}><Settings size={17} /></button>
          </div>
        </div>}
      </div>
      <div className="focus-room-panel" hidden={Boolean(lastResult && !active)}>
        <div className="focus-room-divider" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24"><path d="M12 2.5C13.6 7.1 16.9 10.4 21.5 12C16.9 13.6 13.6 16.9 12 21.5C10.4 16.9 7.1 13.6 2.5 12C7.1 10.4 10.4 7.1 12 2.5Z" fill="none" stroke="currentColor" strokeWidth="1.7" /></svg>
        </div>
        <p className="focus-room-kicker">{active ? de ? 'Fokus-Sitzung' : 'Focus Session' : 'Focus Room'}</p>
        <p className="focus-room-clock" role="timer">{clock}</p>
        {active && <p className="focus-room-caption">{complete ? (de ? 'Sitzung abgeschlossen' : 'Session complete') : paused ? (de ? 'Pausiert' : 'Paused') : rest ? (de ? 'Pomodoro-Pause' : 'Pomodoro break') : active?.questRefType !== 'free' && active ? active.questTitle : (de ? 'Zeit für konzentriertes Arbeiten' : 'Deep Work Session')}</p>}
        {active ? <>
          {complete ? <button className="focus-enter w-full" type="button" onClick={onCompleteFocus}><Sparkles size={16} /> {de ? 'Belohnung abholen' : 'Claim rewards'}</button> :
            <div className="focus-room-transport">
              <button type="button" onClick={event => { if (abandonSheet.current) openMotionSheet(abandonSheet.current, event.currentTarget); }} aria-label={de ? 'Sitzung beenden' : 'End session'}><Square size={18} fill="currentColor" /></button>
              <button type="button" className="focus-timer-toggle" onClick={() => onTimerAction('toggle')} aria-label={paused ? (de ? 'Fortsetzen' : 'Resume') : (de ? 'Pausieren' : 'Pause')}>{paused ? <Play size={24} fill="currentColor" /> : <Pause size={24} fill="currentColor" />}</button>
              <button type="button" onClick={() => onTimerAction('restart')} aria-label={de ? 'Timer neu starten' : 'Restart timer'}><RotateCcw size={19} /></button>
            </div>}
          {!complete && <FocusAbandonSheet key={active.startedAt} dialog={abandonSheet} de={de} onConfirm={onCancelFocus} />}
        </> : <>
          <div className="focus-setup-transport">
            <button type="button" className="focus-setup-start" onClick={handleBegin} disabled={entering} aria-busy={entering} aria-label={de ? 'Fokusraum betreten' : 'Enter Focus Room'}><Play size={19} fill="currentColor" /></button>
          </div>
        <div className="focus-settings focus-setup">
          <div className="focus-options-card">
            <details className="focus-duration">
              <summary className="focus-option-row">
                <Timer size={16} aria-hidden="true" />
                <span>{de ? 'Dauer' : 'Duration'}</span>
                <span className="focus-option-value">{selectedDuration} min</span>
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
                <Crosshair size={16} aria-hidden="true" />
                <span>{de ? 'Modus' : 'Mode'}</span>
                <span className="focus-option-value">{pomodoroSetup ? 'Pomodoro' : 'Focus'}</span>
                <ChevronRight className="focus-duration-chevron" size={15} aria-hidden="true" />
              </summary>
              <div className="focus-duration-options" role="group" aria-label={de ? 'Fokus-Rhythmus' : 'Focus rhythm'}>
                {[false, true].map(mode => <button key={String(mode)} type="button" className="focus-duration-option" aria-pressed={pomodoroSetup === mode} onClick={() => {
                  setPomodoroSetup(mode);
                  if (!DURATIONS[mode ? 'pomodoro' : 'classic'].includes(selectedDuration)) setSelectedDuration(mode ? 30 : 25);
                }}>{mode ? 'Pomodoro' : 'Focus'}</button>)}
              </div>
            </details>
            <div className="focus-option-row focus-quest-row">
              <Link2 size={16} aria-hidden="true" />
              <label htmlFor="focus-quest-select">{de ? 'Verknüpfte Quest' : 'Linked quest'}</label>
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
          </div>

        </div>

        </>}
      </div>
      {lastResult && !active && <FocusRewardSheet result={lastResult} de={de} onClose={onDismissResult} />}
      {entering && <div className="focus-portal-transition" aria-hidden="true"><div /></div>}
    </section>
  );
}

function FocusRewardSheet({ result, de, onClose }: { result: FocusClaimResult; de: boolean; onClose: () => void }) {
  const rewards = [
    { kind: 'xp', label: de ? 'Erfahrung' : 'Experience', value: `+${result.xp} XP` },
    { kind: 'gold', label: 'Gold', value: `+${result.gold}` },
    { kind: 'dmg', label: de ? 'Boss-Schaden' : 'Boss Damage', value: `+${result.bossDmg}` },
  ] as const;
  return <CompanionMotionSheet className="completion-sheet focus-reward-sheet" labelledBy="focus-reward-title" silentClose onClose={onClose}>{dismiss => (
    <div className="completion-sheet-content">
      <div className="completion-toolbar">
        <span />
        <div className="completion-emblem focus-reward-emblem" aria-hidden="true">
          <svg viewBox="0 0 48 48" width="36" height="36">
            <path className="focus-chest-light" d="M10 22L5 7l11 7L24 3l8 11 11-7-5 15Z" fill="#ffe5a5" opacity=".65" />
            <path d="M7 22h34l-2 17H9Z" fill="#9b5c37" stroke="#e8b66f" strokeWidth="2" />
            <path d="M13 26v11m22-11v11M9 37h30" fill="none" stroke="#e8b66f" strokeWidth="2" />
            <g className="focus-chest-lid">
              <path d="M7 23v-4q0-8 8-8h18q8 0 8 8v4Z" fill="#b87243" stroke="#f1c781" strokeWidth="2" />
              <path d="M13 23v-6q0-4 3-6m19 12v-6q0-4-3-6" fill="none" stroke="#f1c781" strokeWidth="2" />
            </g>
            <path d="M21 23h6v7h-6Z" fill="#f6d18d" stroke="#6e4028" />
          </svg>
        </div>
        <button type="button" onClick={() => dismiss()} aria-label={de ? 'Schließen' : 'Close'}><X size={17} /></button>
      </div>
      <p className="completion-divider">{de ? 'Fokus abgeschlossen' : 'Focus completed'}</p>
      <h2 id="focus-reward-title" tabIndex={-1} data-sheet-autofocus className="completion-task-name">{de ? 'Schatztruhe geöffnet' : 'Treasure chest opened'}</h2>
      <p className="completion-details">{result.roomsCleared} {de ? 'Kammern geräumt' : 'chambers cleared'}
        {result.questCompleted && (de ? ' · Verknüpfte Quest erledigt' : ' · Linked quest completed')}</p>
      <dl className="completion-rewards">
        {rewards.map(reward => <div key={reward.kind}>
          <dt><span aria-hidden="true"><RewardIcon kind={reward.kind} /></span>{reward.label}</dt>
          <dd>{reward.value}</dd>
        </div>)}
      </dl>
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

  return <dialog ref={dialog} className="motion-sheet focus-abandon-sheet" aria-labelledby="focus-abandon-title"
    aria-describedby="focus-abandon-description" onClose={stop} onCancel={event => { event.preventDefault(); close(); }} onClick={event => {
      if (event.target !== event.currentTarget) return;
      const bounds = event.currentTarget.getBoundingClientRect();
      if (event.clientY < bounds.top || event.clientX < bounds.left || event.clientX > bounds.right) close();
    }}>
    <span className="focus-abandon-handle" aria-hidden="true" />
    <button type="button" className="focus-abandon-close" onClick={close} aria-label={de ? 'Schließen' : 'Close'}><X size={20} /></button>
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
