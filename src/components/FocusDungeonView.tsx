import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, BarChart3, ChevronRight, Crosshair, Link2, Music2, PackageOpen, Pause, Play, RotateCcw, Settings, SkipBack, SkipForward, Sparkles, Square, Timer, X } from 'lucide-react';
import { getActivePet, getClassSpecBonuses, getCurrentBossDef, getHomeBonuses, getRankBonuses, getSkillTreeBonuses, isHabitDue, today } from '../engine/game';
import { AMBIENT_SOUNDSCAPES, unlockAudio } from '../engine/sound';
import { getDomainLabel } from '../i18n/translations';
import type { AmbientSoundscapeId, HeroSave, LifeDomain } from '../types/arcana';
import { RewardList, type RewardChipItem } from './RewardIcons';
import { AmbientMiniPlayer } from './AmbientMiniPlayer';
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
  ambientEnabled: boolean;
  ambientTrackId: AmbientSoundscapeId;
  onToggleAmbient: (enabled: boolean) => void;
  onSelectAmbientTrack: (trackId: AmbientSoundscapeId) => void;
}

const DURATIONS = { classic: [15, 25, 35, 50, 90, 120], pomodoro: [30, 60, 90, 120] };

export function FocusDungeonView({
  save, nowMs, lastResult, onStartFocus, onCompleteFocus, onCancelFocus, onDismissResult,
  onTimerAction, onBack, onStats, onSettings, ambientEnabled, ambientTrackId, onToggleAmbient, onSelectAmbientTrack,
}: FocusDungeonViewProps) {
  const lang = save.language || 'en';
  const de = lang === 'de';
  const [selectedDuration, setSelectedDuration] = useState(25);
  const [pomodoroSetup, setPomodoroSetup] = useState(false);
  const [selectedQuestKey, setSelectedQuestKey] = useState('free');
  const [confirmAbandon, setConfirmAbandon] = useState(false);
  const [showMusic, setShowMusic] = useState(false);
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
      }, 460);
    }, 500);
  }

  const soundtrackIndex = Math.max(0, AMBIENT_SOUNDSCAPES.findIndex(track => track.id === ambientTrackId));
  const soundtrack = AMBIENT_SOUNDSCAPES[soundtrackIndex];
  function stepSoundtrack(offset: number) {
    unlockAudio();
    const tracks = AMBIENT_SOUNDSCAPES;
    onSelectAmbientTrack(tracks[(soundtrackIndex + offset + tracks.length) % tracks.length].id);
  }

  return (
    <section className="focus-room" data-active={Boolean(active)} data-entering={entering}>
      <div className="focus-room-hero">
        <FocusScene active={Boolean(active)} studying={Boolean(active && !paused && !rest && !complete && !entering)} save={save} pet={pet} />
        {active && <div className="focus-room-actions">
          <button type="button" onClick={onBack} aria-label={de ? 'Zum Camp' : 'Back to camp'}><ArrowLeft size={17} /></button>
          <div>
            <button type="button" onClick={() => setShowMusic(!showMusic)} aria-pressed={showMusic} aria-label={de ? 'Musik' : 'Music'}><Music2 size={17} /></button>
            <button type="button" onClick={onStats} aria-label={de ? 'Statistik' : 'Statistics'}><BarChart3 size={17} /></button>
            <button type="button" onClick={onSettings} aria-label={de ? 'Einstellungen' : 'Settings'}><Settings size={17} /></button>
          </div>
        </div>}
      </div>
      <div className="focus-room-panel">
        <div className="focus-room-divider" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24"><path d="M12 2.5C13.6 7.1 16.9 10.4 21.5 12C16.9 13.6 13.6 16.9 12 21.5C10.4 16.9 7.1 13.6 2.5 12C7.1 10.4 10.4 7.1 12 2.5Z" fill="none" stroke="currentColor" strokeWidth="1.7" /></svg>
        </div>
        <p className="focus-room-kicker">{active ? de ? 'Fokus-Sitzung' : 'Focus Session' : 'Focus Room'}</p>
        <p className="focus-room-clock" role="timer">{clock}</p>
        {active && <p className="focus-room-caption">{complete ? (de ? 'Sitzung abgeschlossen' : 'Session complete') : paused ? (de ? 'Pausiert' : 'Paused') : rest ? (de ? 'Pomodoro-Pause' : 'Pomodoro break') : active?.questRefType !== 'free' && active ? active.questTitle : (de ? 'Zeit für konzentriertes Arbeiten' : 'Deep Work Session')}</p>}
        {active ? <>
          {complete ? <button className="focus-enter w-full" type="button" onClick={onCompleteFocus}><Sparkles size={16} /> {de ? 'Belohnung abholen' : 'Claim rewards'}</button> :
            <div className="focus-room-transport">
              <button type="button" onClick={() => setConfirmAbandon(true)} aria-label={de ? 'Sitzung beenden' : 'End session'}><Square size={18} fill="currentColor" /></button>
              <button type="button" onClick={() => onTimerAction('toggle')} aria-label={paused ? (de ? 'Fortsetzen' : 'Resume') : (de ? 'Pausieren' : 'Pause')}>{paused ? <Play size={24} fill="currentColor" /> : <Pause size={24} fill="currentColor" />}</button>
              <button type="button" onClick={() => onTimerAction('restart')} aria-label={de ? 'Timer neu starten' : 'Restart timer'}><RotateCcw size={19} /></button>
            </div>}
          {confirmAbandon && <div className="focus-room-confirm">
            <p>{de ? 'Fokus-Sitzung vorzeitig beenden?' : 'End this focus session early?'}</p>
            <button type="button" onClick={() => setConfirmAbandon(false)}>{de ? 'Weiter' : 'Continue'}</button>
            <button type="button" onClick={() => { setConfirmAbandon(false); onCancelFocus(); }}>{de ? 'Sitzung beenden' : 'End session'}</button>
          </div>}
          {showMusic && <AmbientMiniPlayer lang={lang} enabled={ambientEnabled} trackId={ambientTrackId} onToggle={onToggleAmbient} onSelectTrack={onSelectAmbientTrack} />}
        </> : <>
          <div className="focus-setup-transport">
            <button type="button" onClick={() => stepSoundtrack(-1)} aria-label={de ? 'Vorheriger Track' : 'Previous track'}><SkipBack size={20} fill="currentColor" /></button>
            <button type="button" className="focus-setup-start" onClick={handleBegin} disabled={entering} aria-label={de ? 'Fokusraum betreten' : 'Enter Focus Room'}><Play size={26} fill="currentColor" /></button>
            <button type="button" onClick={() => stepSoundtrack(1)} aria-label={de ? 'Nächster Track' : 'Next track'}><SkipForward size={20} fill="currentColor" /></button>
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
              <div className="focus-duration-detail">
                <span>{selectedDuration} min</span>
                {pomodoroSetup && <span>{de ? '25 Min Fokus · 5 Min Pause' : '25m focus · 5m rest'}</span>}
              </div>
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
            <details className="focus-duration">
              <summary className="focus-option-row">
                <Music2 size={16} aria-hidden="true" />
                <span>{de ? 'Musik' : 'Music'}</span>
                <span className="focus-option-value">{de ? soundtrack.nameDe : soundtrack.name}</span>
                <ChevronRight className="focus-duration-chevron" size={15} aria-hidden="true" />
              </summary>
              <AmbientMiniPlayer lang={lang} enabled={ambientEnabled} trackId={ambientTrackId} onToggle={onToggleAmbient} onSelectTrack={onSelectAmbientTrack} />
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
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-[#a1a1aa]">
                {de ? 'Belohnungen' : 'Rewards'}
              </span>
              <span className="font-mono-num font-semibold text-[#f5f5f7]">
                <RewardList
                  iconClassName="h-3.5 w-3.5"
                  items={
                    [
                      { kind: 'xp', value: `+${previewRewards.xp}` },
                      { kind: 'gold', value: `+${previewRewards.gold}` },
                      { kind: 'dmg', value: `+${previewRewards.dmg}` },
                    ] as RewardChipItem[]
                  }
                />
              </span>
            </div>
          </div>

        </div>

        </>}
      {lastResult && !active && (
        <div className="ui-card-radius border border-[#eab949]/40 bg-gradient-to-b from-[#272013] to-[#1a1711] p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#eab949]/40 bg-[#eab949]/15 text-[#fde047]">
                <PackageOpen className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#fef08a]">
                  {de ? 'Schatztruhe geöffnet!' : 'Dungeon Treasure Chest Opened!'}
                </p>
                <div className="font-mono-num mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs font-semibold text-[#f5f5f7]">
                  <span>
                    {lastResult.roomsCleared} {de ? 'Kammern geräumt' : 'chambers cleared'} ·
                  </span>
                  <RewardList
                    iconClassName="h-3.5 w-3.5"
                    items={[
                      { kind: 'xp', value: `+${lastResult.xp}` },
                      { kind: 'gold', value: `+${lastResult.gold}` },
                      { kind: 'dmg', value: `+${lastResult.bossDmg}` },
                    ]}
                  />
                </div>
                {lastResult.questCompleted && (
                  <p className="mt-1 text-[11px] font-semibold text-[#30d158]">
                    {de ? 'Verknüpfte Quest ebenfalls abgeschlossen ✓' : 'Linked quest also completed ✓'}
                  </p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={onDismissResult}
              aria-label="Close"
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-[#a1a1aa] hover:bg-white/[0.06] hover:text-[#f5f5f7]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}


      </div>
      {entering && <div className="focus-portal-transition" aria-hidden="true"><div /></div>}
    </section>
  );
}
