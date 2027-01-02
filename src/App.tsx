import { flushBackup } from './engine/saveStorage';
import {type Present, immediate, sameRow, useRowAction, useCheckTransition} from './components/taskRows';
import { profiling, taskMark } from './engine/taskProfile';
import {projectFor} from './engine/questlines';
import { draftSave } from './engine/saveDraft';
import { DockMeters } from "./components/DockMeters";
import { visibleClock } from "./engine/visibleClock";
import { accents, validAccent } from './engine/preferences';
import { HabitHistory } from './components/HabitHistory';
import { gearImpact } from './engine/haptics';
import { SlowDay } from './components/SlowDay';
import { startSlothDay } from './engine/sloth';
import { TimeOfDayIcon } from './components/TimeOfDayIcon';
import { flushSync } from 'react-dom';
import { VillageSwitch } from './components/VillageSwitch';
import { Activity, lazy, memo, Suspense, useMemo } from 'react';
import { Village } from "./components/Village";
import { navigatePage } from './components/pageMotion';
import { showOpening } from './opening';
import { InventorySheet } from './components/InventorySheet';
import { HabitArt } from './components/HabitArt';
import { CompanionMotionSheet } from './components/CompanionMotionSheet';
import { NavigationPages } from './components/NavigationPages';
import { FilledIcon } from './components/FilledIcon';
import { syncCompanions } from './engine/companions';
import { CompletionSheet, type CompletedTask } from './components/CompletionSheet';
import { awardCompletionEvent } from './engine/completionEvents';
import { HabitCalendar } from './components/HabitCalendar';
import { TodoWorkspace } from './components/TodoWorkspace';
import { acceptAtlasContract, discoverAtlasPlace, reportAtlasContract } from './world/progress';
import { TaskMeta } from './components/TaskMeta';
import { PerfectDay } from './components/PerfectDay';
import { merlinRevealDuration, MerlinDialogue } from './components/MerlinDialogue';
import type { Task, TaskAction } from './components/TaskDetails';
import { TaskDetails } from './components/TaskDetails';
import { addTodo, campRecap } from './engine/camp';
import { TaskChecklist } from './components/TaskFormFields';
import { reserveTaskStake, settleTaskStake } from './engine/taskExtras';
import { DAILY_CHALLENGE_POOL, WEEKLY_CHALLENGE_POOL, type TaskExtras } from './types/arcana';
import { CAMP_QUESTS, campProgress, completedChapters, writeAdventure } from './engine/adventure';
import {clearViews} from './components/viewMemory';
import {deliver} from './engine/letters';
import {SlipNote} from './components/SlipNote';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronRight,
  Minus,
  RotateCcw,
  Settings,
  X,
} from 'lucide-react';
import {
  type AvatarConfig,
  type ClassName,
  type EquipSlot,
  type HeroSave,
  type RealmSection,
  type TabId,
  type TimeOfDay,
  type TodoResetMode,
  type WorldMapId,
} from './types/arcana';
import {
  activateCosmetic,
  toggleQuestPin,
  addHabit,
  isMapUnlocked,
  addLog,
  buyCosmetic,
  buyItem,
  sellMarketItem,
  buyQuestItemWithDetail,
  useSupply,
  cancelFocusSession,
  claimDailyChallenge,
  claimWeeklyChallenge,
  cloneSave,
  completeFocusSession,
  completeHabit,
  completeTodo,
  defaultSave,
  ensureValidClassWeapon,
  equipGear,
  exploreRegion,
  exportSaveJson,
  getCurrentBossDef,
  getIsoWeekKey,
  claimOnboardingReward,
  hydrate,
  inferDomain,
  favoredTask,
  isHabitDue,
  shiftDate,
  joinDailyChallenge,
  joinWeeklyChallenge,
  loadSave,
  clearSave,
  flushSave,
  hasPendingSave,
  markCutsceneSeen,
  migrateV1,
  persistSave,
  recordSlip,
  resolveDays,
  selectClassSpecialization,
  selectStoryArc,
  setTodoPriority,
  setTodoResetMode,
  startFocusSession,
  xpNeeded,
  switchHeroClass,
  syncDailyQuestBoard,
  today,
  travelToRegion,
  unequipSlot,
  unlockSkillNode,
  updateHabit,
  useClassSkill,
} from './engine/game';
import { useAtmosphere } from './engine/atmosphere';
import { generateMerlinSpeech, type MerlinSpeech } from './engine/merlin';
import { setAudioMix, sceneSounds, playSfx, setAmbientVolume, stopAmbientSoundscape, syncAmbientAudio } from './engine/sound';
import { getT, getTimeOfDayLabel } from './i18n/translations';
import { CampView } from './components/CampView';
import type { FocusClaimResult } from './components/FocusDungeonView';
import { FocusDungeonView } from "./components/FocusDungeonView";
import type { ActiveModal } from './components/Modals';
const loadModals = () => import('./components/Modals').then(m => ({ default: m.Modals }));
const LazyModals = lazy(loadModals);
let readyModals: typeof import('./components/Modals').Modals | undefined;

// Activity disconnects effects while hidden. Keep the last rendered subtree
// until reactivation so unrelated saves don't re-render a background list.
type WorkspaceProps = {active: boolean; children: () => React.ReactElement};
const WorkspaceContent = memo(({children}: WorkspaceProps) => children(),
  (_, next) => !next.active);
function Workspace(props: WorkspaceProps) {
  return <Activity mode={props.active ? 'visible' : 'hidden'}>
    <WorkspaceContent {...props} />
  </Activity>;
}
import { goals, efforts } from './components/Journey';
const loadOnboardingFlow = () => import('./components/OnboardingFlow');
const OnboardingFlow = lazy(() => loadOnboardingFlow().then(m => ({default: m.OnboardingFlow})));
import { PWAInstallButton } from './components/PwaControls';
const loadRealm = () => import('./components/RealmViews');
const RealmViews = lazy(() => loadRealm().then(m => ({ default: m.RealmViews })));
const BossSection = lazy(() => loadRealm().then(m => ({ default: m.BossSection })));
const CompanionSheet = lazy(() => loadRealm().then(m => ({ default: m.CompanionSheet })));
const AmbientPlayerCard = lazy(() => loadRealm().then(m => ({ default: m.AmbientPlayerCard })));

import {
  FormattedRewardText,
  RewardList,
  RewardValue,
} from './components/RewardIcons';

type AppScreen = 'onboarding' | 'game';

// Refresh the meters on save changes and day rollover, not on navigation.
const NavigationMeters = memo(DockMeters);
const TIME_SLOT_ORDER: TimeOfDay[] = ['morning', 'day', 'evening', 'any'];

function ListBoundary({phase}: {phase: string}) {
  taskMark(phase);
  return null;
}

type RowHabit = HeroSave['habits'][number];
const HabitRow = memo(function HabitRow({h, currentDay, lang, long, goal, favored, celebrate, pinned, direct, setDetails, check, toggle}: {
  h: RowHabit; currentDay: string; lang: HeroSave['language']; long: boolean; goal?: string;
  direct: boolean; favored: boolean; celebrate: boolean; pinned: boolean;
  setDetails: (h: RowHabit) => void;
  check: (h: RowHabit, minimal: boolean, present?: Present) => void;
  toggle: (id: string, index: number) => void;
}) {
  const [pending, submit] = useCheckTransition();
  const isGood = h.kind === 'good';
  const done = pending || h.doneDates.includes(currentDay);
  const slipped = h.slips.includes(currentDay);
  const blessed = !done && favored;
  const minimal = goal !== undefined;
  const domain = h.domain || inferDomain(h.title);

  return (
    <div className={long && !h.steps?.length ? "habit-long-row" : undefined}>
      <div
        data-pinned={pinned} data-favored={blessed} className="habit-task-card bg-[#19191c] transition-colors hover:bg-[#1d1d22]"
      >
        <button type="button" className="habit-task-edit ui-touch" onClick={() => setDetails(h)}>
          <HabitArt icon={h.icon} title={h.title} domain={domain} />
          <span className="min-w-0 flex-1">
            <span className={`compact-task-title block ${minimal?'break-words':'truncate'}`}>{minimal ? goal : h.title}</span>
            {minimal && <small className="block text-secondary">{h.title}</small>}
            <span className="task-row-meta">
              <TaskMeta task={h} lang={lang} blessed={blessed}/>
              {h.minimalDates?.includes(currentDay) && (
                <span className="truncate text-[#cba9e8]">{lang === 'de' ? 'Minimalziel erreicht' : 'Minimum goal reached'}</span>
              )}
            </span>
          </span>
        </button>
        <button
          type="button"
          disabled={isGood ? done : slipped}
          onClick={() => direct ? submit(present => check(h, minimal, present)) : check(h, minimal)}
          aria-label={
            isGood
              ? `Complete ${minimal ? goal : h.title}`
              : `Log slip on ${h.title}`
          }
          data-done={isGood && done} className="habit-check-button ui-touch grid shrink-0 place-items-center"
        >
          {isGood ? (
            <span
              className={`habit-task-check grid place-items-center rounded-md border ${
                done
                  ? 'is-complete'
                  : 'border-white/[0.16] bg-white/[0.08] text-transparent hover:border-white/35 hover:bg-white/[0.14]'
              }`}
            >
              {done && <Check className={`h-3.5 w-3.5 stroke-[3] ${pending || celebrate ? 'animate-check-pop' : ''}`} />}
            </span>
          ) : (
            <span
              className={`habit-task-check grid place-items-center rounded-md border ${
                slipped
                  ? 'border-[#eab949]/60 bg-[#eab949]/20 text-[#eab949]'
                  : 'border-white/[0.14] bg-white/[0.06] text-secondary hover:border-[#eab949]/50 hover:text-[#eab949]'
              }`}
            >
              <Minus className="h-3 w-3 stroke-[2.5]" />
            </span>
          )}
        </button>
      </div>
      {h.steps && h.steps.length > 0 && <TaskChecklist steps={h.steps} day={currentDay} de={lang === 'de'}
        onToggle={index => toggle(h.id, index)} />}
    </div>
  );
}, sameRow);

export default function App() {
  const [save, setSave] = useState<HeroSave | null>(() => {
    const loaded = loadSave();
    if (loaded) {
      resolveDays(loaded);
      deliver(loaded,today());
      persistSave(loaded);
    }
    return loaded;
  });
  useLayoutEffect(()=>{
    const root=document.documentElement;
    const name=save?.accent;
    if(validAccent(name) && name!=='Arcane Lavender'){
      root.style.setProperty('--chosen-accent',accents[name]);
      root.dataset.accent=name;
    }else{
      delete root.dataset.accent;
      root.style.removeProperty('--chosen-accent');
    }
  },[save?.accent]);
  const [, refreshStorage] = useState(0);
  useEffect(() => {
    function retry() {
      flushBackup();
      if (!hasPendingSave()) return;
      flushSave();
      if (!hasPendingSave()) refreshStorage(n => n + 1);
    }
    const preserve = () => { void navigator.storage?.persist?.().catch(() => false); };
    window.addEventListener('pointerdown', preserve, {once: true});
    window.addEventListener('focus', retry);
    window.addEventListener('pagehide', retry);
    document.addEventListener('visibilitychange', retry);
    return () => {
      window.removeEventListener('pointerdown', preserve);
      window.removeEventListener('focus', retry);
      window.removeEventListener('pagehide', retry);
      document.removeEventListener('visibilitychange', retry);
    };
  }, []);
  const gameShellRef = useRef<HTMLDivElement>(null);
  const switchVeil = useRef<HTMLDivElement>(null);
  const gameScrollRef = useRef<HTMLDivElement>(null);
  const [screen, setScreen] = useState<AppScreen>(() => (save ? 'game' : 'onboarding'));
  const [tab, setTab] = useState<TabId>(() => save?.focus.active || save?.focus.breakUntil ? 'focus' : 'camp');
  const [inVillage, setInVillage] = useState(false);
  const villageOpen = tab === 'camp' && inVillage;
  const villageDestination = useRef<RealmSection>('');
  const realmOrigin = useRef<TabId>('camp');
  const showDock = tab !== 'realm';
  const tabScrollPositions = useRef(new Map<TabId, number>());
  const lastRealm=useRef<RealmSection>('');
  const [realmSection, setRealmSection] = useState<RealmSection>('');
  const [inventoryOpen, setInventoryOpen] = useState(false);
  const [eveningRequested, setEveningRequested] = useState(false);
  const [campPetsOpen, setCampPetsOpen] = useState(false);
  const [campBossOpen, setCampBossOpen] = useState(false);
  const [centerWorldOnHero, setCenterWorldOnHero] = useState(false);
  const [selectedHabitDate, setSelectedHabitDate] = useState<string>();
  const [slip,reflect]=useState<{id:string,day:string,lost:number}>()
  const [tripRequested,requestTrip]=useState(false)
  const [slothSheet,setSlothSheet] = useState(false);
  const currentDay = today();
  const habitDate = selectedHabitDate ?? currentDay;
  const sloth = save?.slothDay?.date === currentDay ? save.slothDay : undefined;
  const minimal = !!sloth?.active && habitDate === currentDay;
  const favor = save && favoredTask(save, currentDay);
  const habits = save?.habits;
  const {dueHabits, bySlot} = useMemo(() => {
    const dueHabits = (habits ?? []).filter(h => isHabitDue(h, currentDay) &&
      (!minimal || (h.kind === 'good' && sloth.steps[h.id])));
    const groups = new Map<TimeOfDay, typeof dueHabits>();
    for (const habit of dueHabits) {
      const slot = habit.timeOfDay || 'any';
      const group = groups.get(slot);
      if (group) group.push(habit);
      else groups.set(slot, [habit]);
    }
    const bySlot = new Map(Array.from(groups, ([slot, slotHabits]) => {
      slotHabits.sort((a, b) => Number(favor === 'habit:' + b.id) - Number(favor === 'habit:' + a.id)
        || Number(a.snoozedOn === currentDay) - Number(b.snoozedOn === currentDay));
      const slotGood = slotHabits.filter(h => h.kind === 'good');
      const slotDoneCount = slotGood.filter(h => h.doneDates.includes(currentDay)).length;
      const isSlotComplete = slotGood.length > 0 && slotDoneCount === slotGood.length;
      return [slot, {slotHabits, slotGood, slotDoneCount, isSlotComplete}] as const;
    }));
    return {dueHabits, bySlot};
  }, [habits, currentDay, minimal, sloth, favor]);
  const [details, setDetails] = useState<Task | null>(null);
  const [modal, setModal] = useState<ActiveModal>(null);
  // Keep AnimatePresence mounted after the first open for exit animations.
  const [workspaceVersion, resetWorkspaces] = useState(0);
  const [visited, setVisited] = useState({habits:false, todos:false});
  const Modals = readyModals ?? LazyModals;
  useEffect(() => {
    if (screen !== 'game' || readyModals) return;
    const warm = () => void loadModals().then(m => { readyModals = m.default; }).catch(() => {});
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(warm, {timeout: 1500});
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(warm, 400);
    return () => clearTimeout(id);
  }, [screen]);
  const [usedModal, setUsedModal] = useState(false);
  useEffect(() => { if (modal && !usedModal) setUsedModal(true); }, [modal, usedModal]);
  const [merlinSpeech, setMerlinSpeech] = useState<MerlinSpeech | null>(null);
  const [toast, setToast] = useState<{ message: string; undo: boolean; id: number } | null>(null);
  const toastId = useRef(0);
  const [completedTask, setCompletedTask] = useState<CompletedTask | null>(null);
  const [undoSnapshot, setUndoSnapshot] = useState<HeroSave | null>(null);
  const [focusQuestKey, setFocusQuestKey] = useState("free");
  const [lastFocusResult, setLastFocusResult] = useState<FocusClaimResult | null>(null);
  const toastTimer = useRef<number | null>(null);
  const [slotOpenOverrides, setSlotOpenOverrides] = useState<Record<string, boolean>>({});
  useEffect(()=>setSlotOpenOverrides({}),[save?.autoCollapseHabits]);
  const [shimmerSlots, setShimmerSlots] = useState<Record<string, boolean>>({});
  const prevSlotCompleteRef = useRef<Record<string, boolean> | null>(null);
  const slotTimersRef = useRef<Record<string, number>>({});

  const atmos = useAtmosphere(save?.atmosphereMode || 'auto');
  useLayoutEffect(() => {
    setAudioMix(save?.masterVolume ?? 1, save?.soundEnabled ? save.effectsVolume ?? .75 : 0);
  }, [save?.masterVolume, save?.effectsVolume, save?.soundEnabled]);
  const soundScene = tab === 'camp' && !inVillage ? 'camp'
    : tab === 'realm' && realmSection === 'The Forge' ? 'forge' : null;
  useEffect(() => {
    if (screen === 'game' && soundScene && save?.soundEnabled)
      return sceneSounds(.45, atmos.timePhase, soundScene);
  }, [screen, soundScene, save?.soundEnabled, atmos.timePhase]);

  const notify = (msg: string, undo = false) => {
    setToast({ message: msg, undo, id: ++toastId.current });
    setCompletedTask(null);
    setUndoSnapshot(null);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    const animateExit = undo && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    toastTimer.current = window.setTimeout(() => setToast(null), animateExit ? 3100 : 2800);
  };

  const [rating,rate] = useState<{id:string;mode?:'full'|'minimal'}>();
  const lastReminder = useRef('');
  useEffect(()=>{
    if (screen !== 'game' || !save?.journey || modal || completedTask) return;
    const check = () => {
      const now = new Date();
      const minute = now.getHours()*60+now.getMinutes();
      const key = today()+'-'+minute;
      if (document.hidden || key===lastReminder.current ||
          !save.journey?.times.some(t=>t.enabled && t.minutes===minute)) return;
      const habit = save.habits.find(h=>h.kind==='good' && isHabitDue(h) && !h.doneDates.includes(today()));
      if (habit) {
        lastReminder.current = key;
        notify('Merlin · '+habit.title);
      }
    };
    if (!save.journey.times.some(t=>t.enabled)) return;
    check();
    return visibleClock(check);
  },[screen,save,modal,completedTask]);

  const showCompletion = (task: CompletedTask, snapshot: HeroSave) => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    setToast(null);
    toastTimer.current = null;
    setUndoSnapshot(snapshot);
    setCompletedTask(task);
  };

  const dismissCompletion = () => {
    setCompletedTask(null);
    setUndoSnapshot(null);
  };

  useLayoutEffect(() => {
    const scroll = gameScrollRef.current;
    if (!scroll) return;
    const top = tabScrollPositions.current.get(tab) ?? 0;
    scroll.scrollTop = top;
    // Lazy realm content can initially be shorter than the saved offset.
    if (scroll.scrollTop >= top - 1 || !scroll.firstElementChild) return;
    const observer = new ResizeObserver(() => {
      scroll.scrollTop = top;
      if (scroll.scrollTop >= top - 1) stop();
    });
    const stop = () => {
      observer.disconnect();
      scroll.removeEventListener('pointerdown', stop);
      scroll.removeEventListener('wheel', stop);
    };
    observer.observe(scroll.firstElementChild);
    scroll.addEventListener('pointerdown', stop);
    scroll.addEventListener('wheel', stop);
    return stop;
  }, [tab]);

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
      Object.values(slotTimersRef.current).forEach((tid) => window.clearTimeout(tid));
      stopAmbientSoundscape();
    };
  }, []);

  useEffect(() => {
    if (!merlinSpeech || tab !== 'habits') return;
    const duration = Math.max(10000, merlinRevealDuration([merlinSpeech.text, merlinSpeech.tip].filter(Boolean).join(' ')) + 4500);
    const timer = window.setTimeout(() => setMerlinSpeech(null), duration);
    return () => window.clearTimeout(timer);
  }, [tab, merlinSpeech]);

  useEffect(() => {
    if (!save) return;
    const todayKey = today();
    const dueList = save.habits.filter((h) => isHabitDue(h));
    const nextStatus: Record<string, boolean> = {};

    for (const slot of TIME_SLOT_ORDER) {
      const slotGood = dueList.filter((h) => (h.timeOfDay || 'any') === slot && h.kind === 'good');
      nextStatus[`habit:${slot}`] =
        slotGood.length > 0 && slotGood.every((h) => h.doneDates.includes(todayKey));

      const slotTodos = save.todos.filter((td) => (td.timeOfDay || 'any') === slot);
      nextStatus[`todo:${slot}`] =
        slotTodos.length > 0 && slotTodos.every((td) => td.done);
    }

    const prev = prevSlotCompleteRef.current;
    if (prev !== null) {
      const newlyDone: string[] = [];
      const reopened: string[] = [];

      for (const key of Object.keys(nextStatus)) {
        if (nextStatus[key] && !prev[key]) newlyDone.push(key);
        else if (!nextStatus[key] && prev[key]) reopened.push(key);
      }

      if (newlyDone.length > 0) {
        setShimmerSlots((curr) => {
          const copy = { ...curr };
          newlyDone.forEach((k) => {
            copy[k] = true;
          });
          return copy;
        });
        newlyDone.forEach((k) => {
          const sTimerKey = `shimmer:${k}`;
          if (slotTimersRef.current[sTimerKey]) window.clearTimeout(slotTimersRef.current[sTimerKey]);
          slotTimersRef.current[sTimerKey] = window.setTimeout(() => {
            setShimmerSlots((curr) => {
              if (!curr[k]) return curr;
              const copy = { ...curr };
              delete copy[k];
              return copy;
            });
          }, 1450);
        });
      }

      if (reopened.length > 0) {
        setSlotOpenOverrides((curr) => {
          const copy = { ...curr };
          reopened.forEach((k) => {
            delete copy[k];
          });
          return copy;
        });
      }
    }

    prevSlotCompleteRef.current = nextStatus;
  }, [save]);


  useEffect(() => {
    if (!save || screen !== 'game') {
      stopAmbientSoundscape();
      return;
    }
    const effectiveTrack = save.ambientAutoWeather
      ? atmos.recommendedTrack
      : save.ambientTrack || 'guild-hall';
    const volume = typeof save.ambientVolume === 'number' ? save.ambientVolume : 0.45;
    syncAmbientAudio(
      Boolean(save.ambientEnabled),
      effectiveTrack,
      volume
    );
  }, [
    screen,
    save?.ambientEnabled,
    save?.ambientTrack,
    save?.ambientVolume,
    save?.ambientAutoWeather,
    atmos.recommendedTrack,
  ]);

  // Auto-rollover check when app regains focus or midnight passes while open
  useEffect(() => {
    if (screen !== 'game') return;
    const checkRollover = () => {
      setSave((prev) => {
        if (!prev || prev.lastDay === today()) return prev;
        const draft = draftSave(prev);
        resolveDays(draft);
        deliver(draft,today());
        persistSave(draft);
        return draft;
      });
    };
    return visibleClock(checkRollover);
  }, [screen]);

  function equipItem(id: string) {
    if (!save || !mutate(draft => equipGear(draft, id, draft.costumeMode))) return false;
    gearImpact();
    playSfx('equip', save.soundEnabled);
    return true;
  }

  const mutate = <T,>(
    fn: (draft: HeroSave) => T,
    opts?: { suppressRankModal?: boolean; present?: Present }
  ): T | undefined => {
    if (!save) return undefined;
    const present = opts?.present ?? immediate;
    present(dismissCompletion);
    taskMark('start');
    const draft = draftSave(save);
    taskMark('draft');
    const result = fn(draft);
    claimOnboardingReward(draft);
    if (draft.gold > save.gold) playSfx("gold", draft.soundEnabled);
    taskMark('reward');
    persistSave(draft);
    taskMark('persist');
    present(() => setSave(draft));
    return result;
  };

  useEffect(() => {
    const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!themeColor) return;
    const root = document.documentElement;
    const updateColor = () => {
      const color = root.classList.contains('opening')
        ? '#19191c'
        : getComputedStyle(root).getPropertyValue('--app-bottom-surface').trim();
      if (color && themeColor.content !== color) themeColor.content = color;
    };
    updateColor();
    const observer = new MutationObserver(updateColor);
    observer.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, [screen, tab, realmSection, modal?.type]);

  useLayoutEffect(() => {
    const shell = gameShellRef.current;
    const standalone = import.meta.env.MODE === 'ios' || (navigator as Navigator & { standalone?: boolean }).standalone
      || window.matchMedia('(display-mode: standalone)').matches;
    if (!shell) return;

    if (standalone && /iPhone/.test(navigator.userAgent)) shell.setAttribute('data-iphone-standalone', '');
    return () => shell.removeAttribute('data-iphone-standalone');
  }, [screen]);

  const lang = save?.language || 'en';
  useLayoutEffect(()=>{document.documentElement.lang=lang},[lang]);
  const t = getT(lang);

  const handleUndo = () => {
    if (!undoSnapshot) return;
    const restored = draftSave(undoSnapshot);
    persistSave(restored);
    setSave(restored);
    setUndoSnapshot(null);
    setMerlinSpeech(null);
    setModal((current) => current?.type === 'rank-up' ? null : current);
    notify(t.undone, true);
  };

  const checkHabit = useRowAction((h: RowHabit, minimal: boolean, present?: Present) => {
    if (h.kind === 'good') completeHabitWithUndo(h.id, minimal ? 'minimal' : undefined, undefined, present);
    else logSlip(h);
  });
  const toggleHabitStep = useRowAction((id: string, index: number) => mutate(d => {
    const step = d.habits.find(item => item.id === id)?.steps?.[index];
    if (step) step.checkedOn = step.checkedOn === today() ? undefined : today();
  }));

  if (screen === 'onboarding' || !save) {
    return (
      <>
        <Suspense fallback={<span role="status">…</span>}><OnboardingFlow
          existingHeroName={save?.name}
          initialAvatar={save?.avatar}
          initialClass={save?.className}
          previous={save?.journey}
          unavailable={goals.flatMap((goal,i)=>{
            const h = save?.habits.find(h=>h.kind==='good' && h.title.toLowerCase()===goal[2].toLowerCase());
            return (h ? h.doneDates.includes(today()) || !isHabitDue(h,today()) : save?.journey?.selected.includes(i)) ? [i] : [];
          })}
          onExit={() => setScreen("game")}
          onComplete={(heroName: string, avatar: AvatarConfig, className: ClassName, plan, first, effort) => {
            if (first !== undefined && !plan.selected.includes(first)) plan = {...plan, selected: [first]};
            const applyPlan = (hero: HeroSave) => {
              for (const i of [...plan.selected].reverse()) {
                const title = goals[i][2];
                const existing = hero.habits.find(h => h.kind === 'good' && h.title.toLowerCase() === title.toLowerCase());
                const effort = efforts[plan.effort][3];
                const priority = effort === 'ask' ? 'B' : effort;
                if (hero.journey?.selected.includes(i)) {
                  // Respect renamed or removed habits when replaying the introduction.
                  if (existing && hero.journey.effort !== plan.effort) existing.priority = priority;
                  continue;
                }
                if (existing) continue;
                const slot = i === 1 ? 'evening' : i === 3 ? 'morning' : 'any';
                addHabit(hero, title, 'good', 'daily', 1, [], priority, undefined, slot);
              }
              hero.journey = plan;
              syncDailyQuestBoard(hero);
            };
            const hero = save ? cloneSave(save) : defaultSave(heroName, className, avatar);
            if (save) {
              hero.name = heroName;
              hero.avatar = avatar;
              hero.className = className;
              ensureValidClassWeapon(hero);
              addLog(hero, 'Updated hero via Merlin onboarding');
            }
            applyPlan(hero);
            if (save) claimOnboardingReward(hero);
            if (first !== undefined) {
              const habit = hero.habits.find(h => h.kind === 'good' && h.title.toLowerCase() === goals[first][2].toLowerCase());
              if (habit && !habit.doneDates.includes(today()) && isHabitDue(habit, today())) {
                const snapshot = cloneSave(hero);
                const result = completeHabit(hero, habit.id, 'full', effort);
                if (result.ok) {
                  const event = awardCompletionEvent(hero, 'habit:' + habit.id);
                  claimOnboardingReward(hero);
                  playSfx('completion', hero.soundEnabled);
                  showCompletion({ details: '', key: 'habit:' + habit.id, title: habit.title, xp: result.xp, gold: result.gold,
                    domainReward: result.domainReward, streak: habit.streak, event,
                    perfectDay: hero.habits.every(h => h.kind !== 'good' || !isHabitDue(h, today()) || h.doneDates.includes(today()))
                  }, snapshot);
                }
              }
            }
            persistSave(hero);
            setSave(hero);
            setTab('camp');
            setScreen('game');
            setRealmSection('');
            if (first === undefined) notify(lang === 'de' ? 'Dein Abenteuer beginnt!' : 'Your adventure begins!');
          }}
        /></Suspense>
        {toast && <ToastBanner key={toast.id} message={toast.message} undo={toast.undo} />}
      </>
    );
  }

  const completeHabitWithUndo = (habitId: string, mode?: 'full' | 'minimal', effort?: 'A'|'B'|'C', present: Present = immediate) => {
    const habit = save.habits.find(({ id }) => id === habitId);
    if (!mode && habit?.minimalGoal) {
      setModal({ type: 'habit-complete', habit });
      return;
    }
    if (save.journey?.effort===3 && !effort) {
      rate({id:habitId, mode});
      return;
    }
    const snapshot = save;
    const out = mutate((d) => {
      const res = completeHabit(d, habitId, mode, effort);
      if (!res.ok) return null;
      const h = d.habits.find((x) => x.id === habitId);
      const speech = generateMerlinSpeech(d, 'good-habit', {
        title: h?.title || 'Habit',
        streak: h?.streak,
        priority: h?.priority,
        timeOfDay: h?.timeOfDay,
        leveledUp: res.leveledUp,
        bossHpAfter: d.bossHp,
        bossName: getCurrentBossDef(d).name,
      });
      const day = today();
      const perfectDay = h?.kind === 'good' && isHabitDue(h, day) &&
        d.habits.every(item => item.kind !== 'good' || !isHabitDue(item, day) || item.doneDates.includes(day));
      return { res, speech, perfectDay, streak: h?.streak, event: awardCompletionEvent(d, `habit:${habitId}`) };
    }, {present});
    if (out) {
      const { res, speech, streak, event } = out;
      if (res.leveledUp || event || (streak && streak % 7 === 0)) present(() => setMerlinSpeech(speech));
      playSfx('completion', save.soundEnabled);
      const extras = [
        res.specialStrike ? (lang === 'de' ? 'Spezialangriff!' : 'Special Attack!') : '',
        res.mechanicImpact === 'weakness'
          ? lang === 'de'
            ? 'Mechanik-Schwachstelle!'
            : 'Mechanic Weakness!'
          : res.affinityHit
            ? lang === 'de'
              ? 'Boss-Schwäche +35%!'
              : 'Boss Weakness +35%!'
            : '',
        res.routineCombo ? (lang === 'de' ? 'Routine-Combo +10 XP!' : 'Routine Combo +10 XP!') : '',
        res.domainLeveled ? '+1 SP!' : '',
      ]
        .filter(Boolean)
        .join(' · ');
      present(() => showCompletion({
        key: `habit:${habitId}`, perfectDay: out.perfectDay, title: habit?.title ?? '', xp: res.xp, gold: res.gold, event, streak, domainReward: res.domainReward,
        details: [extras, mode === 'minimal' && (lang === 'de' ? 'Minimalziel' : 'Minimum goal')].filter(Boolean).join(' · '),
      }, snapshot));
    }
  };

  const completeTodoWithUndo = (todoId: string, present: Present = immediate) => {
    const snapshot = save;
    const out = mutate((d) => {
      const res = completeTodo(d, todoId);
      return res.ok ? { res, event: awardCompletionEvent(d, `todo:${todoId}`) } : null;
    }, {present});
    if (out) {
      const { res, event } = out;
      playSfx('completion', save.soundEnabled);
      const extras = [
        res.specialStrike ? (lang === 'de' ? 'Spezialangriff!' : 'Special Attack!') : '',
        res.mechanicImpact === 'weakness'
          ? lang === 'de'
            ? 'Mechanik-Schwachstelle!'
            : 'Mechanic Weakness!'
          : res.affinityHit
            ? lang === 'de'
              ? 'Boss-Schwäche +35%!'
              : 'Boss Weakness +35%!'
            : '',
        res.domainLeveled ? '+1 SP!' : '',
      ]
        .filter(Boolean)
        .join(' · ');
      present(() => showCompletion({
        bonus:res.bonus, key: `todo:${todoId}`, title: save.todos.find(({ id }) => id === todoId)?.title ?? '',
        xp: res.xp, gold: res.gold, event, domainReward: res.domainReward, details: [extras].filter(Boolean).join(' · '),
      }, snapshot));
    }
  };

  const toggleSloth = () => {
    setSelectedHabitDate(undefined);
    if (!sloth) return setSlothSheet(true);
    mutate(s=>{if(s.slothDay) s.slothDay.active=!minimal;});
  };

  const navItems: { id: TabId; label: string }[] = [
    { id: 'habits', label: t.navHabits },
    { id: 'todos', label: t.navTodos },
    { id: 'camp', label: 'Camp' },
    { id: 'focus', label: t.navFocus },
    { id: 'realm', label: t.navRealm },
  ];

  const openRealmSection = (section: RealmSection) => {
    if (section !== realmSection) playSfx("navigate", save.soundEnabled);
    if (section === 'Pets' && tab === 'camp') {
      setCampPetsOpen(true);
      return;
    }
    if (section === "Equipment") { setInventoryOpen(true); return; }
    const change = () => {
      setCenterWorldOnHero(false);
      setRealmSection(section);
    };
    if (section === 'Pets' || realmSection === 'Pets' || section === realmSection) change();
    else navigatePage(change, !section);
  };

  const handleTabSwitch = (nextTab: TabId, questKey = "free", section: RealmSection = '', origin?: DOMRect) => {
    if(tab==='realm'&&nextTab!=='realm')lastRealm.current=realmSection==='Pets'?'':realmSection;
    if (nextTab === 'realm' && tab !== 'realm') villageDestination.current = villageOpen ? section : '';
    if (nextTab !== 'realm' && (tab !== 'realm' || nextTab !== 'camp')) setInVillage(false);
    if (tab === nextTab && !section) {
      if (realmSection) openRealmSection('');
      return;
    }
    playSfx('navigate', save.soundEnabled);
    if (nextTab === 'realm' && tab !== 'realm') realmOrigin.current = tab;
    if (gameScrollRef.current) tabScrollPositions.current.set(tab, gameScrollRef.current.scrollTop);
    const change = () => {
      if (nextTab === 'focus') setFocusQuestKey(questKey);
      if ((nextTab === 'habits' || nextTab === 'todos') && !visited[nextTab]) {
        setVisited(prev => ({...prev, [nextTab]:true}));
      }
      setTab(nextTab);
      setCenterWorldOnHero(false);
      setRealmSection(section);
      window.scrollTo({ top: 0, behavior: 'instant' });
    };
    if (nextTab === 'realm' || tab === 'realm') {
      navigatePage(change, tab === 'realm', origin, section === 'Settings' ? 'settings' : nextTab === 'realm' && !section ? 'realm' : 'open');
    }
    else change();
  };

  const toggleVillage = async () => {
    const veil = switchVeil.current;
    if (veil?.dataset.busy) return;
    playSfx(villageOpen ? 'to-camp' : 'to-village', save.soundEnabled);
    if (veil?.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      veil.dataset.busy = 'true';
      const arrows = gameShellRef.current?.querySelector('.v-switch-arrow');
      arrows?.animate([{transform:'rotate(0)'}, {transform:'rotate(180deg)'}],
        {duration:440, easing:'cubic-bezier(.3,0,.2,1)'});
      try {
        await veil.animate([{opacity:0}, {opacity:1}], {duration:165, easing:'ease-in', fill:'forwards'}).finished;
        if (switchVeil.current !== veil) return;
        flushSync(() => setInVillage(!villageOpen));
        await veil.animate([{opacity:1}, {opacity:0}], {duration:290, easing:'ease-out', fill:'forwards'}).finished;
      } finally {
        veil.getAnimations().forEach(animation => animation.cancel());
        delete veil.dataset.busy;
      }
      return;
    }
    if (tab !== 'camp') handleTabSwitch('camp');
    setInVillage(!villageOpen);
  };
  const pageTitle = villageOpen ? (lang==='de'?'Dorf':'Village') : navItems.find((item) => item.id === tab)?.label;

  const setActivePet = (petId: string | null) => mutate(draft => {
    syncCompanions(draft);
    if (petId === null || draft.pets.some(pet => pet.id === petId)) draft.activePetId = petId;
  });

  const openCampDestination = (section: RealmSection, origin?: DOMRect) => {
    if (section === 'Pets' && tab === 'camp') {
      setCampPetsOpen(true);
      return;
    }
    if (section === "Equipment") { setInventoryOpen(true); return; }
    if (section === 'Boss' && tab === 'camp') {
      setInVillage(false);
      setCampBossOpen(true);
      return;
    }
    handleTabSwitch('realm', 'free', section, origin);
  };

  const openStoryCutscene: NonNullable<Parameters<typeof import('./components/RealmViews').BossSection>[0]['onOpenCutscene']> = (arcId, stageId, mode = 'stage') => {
    const seenId = mode === 'victory' ? `victory:${arcId}` : stageId || '';
    if (seenId) mutate((draft) => markCutsceneSeen(draft, seenId));
    setModal({ type: 'story-cutscene', arcId, stageId, mode });
  };

  const ambientTrackId = save.ambientAutoWeather ? atmos.recommendedTrack : save.ambientTrack || 'guild-hall';
  const ambientVolume = save.ambientVolume ?? 0.45;

  const toggleAmbient = (enabled: boolean) => {
    syncAmbientAudio(enabled, ambientTrackId, ambientVolume);
    mutate((draft) => {
      draft.ambientEnabled = enabled;
      if (draft.ambientAutoWeather) draft.ambientTrack = ambientTrackId;
    });
  };

  const selectAmbientTrack = (trackId: typeof ambientTrackId) => {
    syncAmbientAudio(true, trackId, ambientVolume);
    mutate((draft) => {
      draft.ambientTrack = trackId;
      draft.ambientEnabled = true;
      draft.ambientAutoWeather = false;
    });
  };

  const changeAmbientVolume = (volume: number) => {
    const clamped = Math.max(0, Math.min(1, volume));
    setAmbientVolume(clamped);
    mutate((draft) => { draft.ambientVolume = clamped; });
  };

  const logSlip = (h: HeroSave['habits'][number]) => {
    const out = mutate((d) => {
      const slipRes = recordSlip(d, h.id);
      if (!slipRes.ok) return null;
      return {slipRes};
    });
    if (out?.slipRes.ok) {
      reflect({id:h.id,day:today(),lost:out.slipRes.rankXpLost});
      playSfx('slip', save.soundEnabled);
      notify(
        lang === 'de'
          ? `Ausrutscher erfasst · Bisherige Erfolge bleiben erhalten`
          : `Slip logged · Your past successes still count`
      );
    }
  };

  const handleTask = (task: Task, action: TaskAction) => {
    const type = 'kind' in task ? 'habit' : 'todo';
    const de = lang === 'de';
    if (action === 'edit' || action === 'notes' || action === 'stake') {
      setModal('kind' in task ? {type:'habit-edit', habit:task} : {type:'todo-edit', todo:task});
      if (action !== 'edit') requestAnimationFrame(() => {
        const field = document.querySelector<HTMLElement>(action === 'notes' ? '.task-form-description' : '.task-stake-select, .task-stake-note');
        field?.scrollIntoView({block:'center'});
        field?.focus({preventScroll:true});
      });
      return;
    }
    if (action === 'focus') return handleTabSwitch('focus', type + ':' + task.id);
    if (action === 'complete') {
      if ('kind' in task) return task.kind === 'bad' ? logSlip(task) : completeHabitWithUndo(task.id);
      return completeTodoWithUndo(task.id);
    }
    const message = mutate(d => {
      const item = (type === 'habit' ? d.habits : d.todos).find(t => t.id === task.id);
      if (!item) return;
      if (action === 'pin') {
        const result = toggleQuestPin(d,type,item.id);
        if (!result.ok) return de ? 'Maximal drei Aufgaben' : 'Pin up to three tasks';
        if (result.pinned) delete item.snoozedOn;
        return result.pinned ? (de ? 'Im Camp angeheftet' : 'Pinned in Camp') : (de ? 'Gelöst' : 'Unpinned');
      }
      if (action === 'duplicate') {
        const domain = item.domain ?? inferDomain(item.title);
        if ('kind' in item) addHabit(d,item.title,item.kind,item.rhythm,item.everyDays ?? 2,item.weekdays,item.priority ?? 'B',domain,item.timeOfDay,item.minimalGoal);
        else {
          addTodo(d,item.title,item.dueDate,item.priority ?? 'B',domain,item.timeOfDay,item.effort);
          delete d.todos[0].originalDeadline;
          d.todos[0].dueTime=item.dueTime;
          d.todos[0].repeat=item.repeat;
        }
        const copy = 'kind' in item ? d.habits[0] : d.todos[0];
        copy.icon=item.icon;
        copy.description = item.description;
        copy.steps = item.steps?.map(({title}) => ({title}));
      } else if (action === 'archive') {
        if(type==='todo' && projectFor(d,item.id))return de?'Erst Projekt auflösen':'Disband the questline first';
        (d.archivedTasks ??= []).push({...item,pinnedToBoard:false});
        if ('kind' in item) d.habits = d.habits.filter(h => h.id !== item.id);
        else d.todos = d.todos.filter(t => t.id !== item.id);
      } else if (action === 'skip') {
        (item.skippedDates ??= []).push(today());
      } else {
        item.snoozedOn = item.snoozedOn === today() ? undefined : today();
        return item.snoozedOn ? (de ? 'Für heute ans Ende verschoben' : 'Moved to the end for today') : (de ? 'Zurückgeholt' : 'Resumed');
      }
      syncDailyQuestBoard(d);
      if (action === 'archive') return de ? 'Im Realm archiviert' : 'Archived in Realm';
      if (action === 'duplicate') return de ? 'Dupliziert' : 'Duplicated';
      return de ? 'Heute ausgelassen' : 'Skipped today';
    });
    if (message) notify(message);
  };

  const handleQuickAdd = () => {
    if (tab === 'camp' || tab === 'focus') openCampDestination('Settings');
    else if (tab === 'habits') setModal({ type: 'habit-add' });
    else if (tab === 'todos') setModal({ type: 'todo-add' });
    else setModal({ type: 'avatar-edit' });
  };

  const slatePage = tab === 'habits' || tab === 'todos' ||
    (tab === 'realm' && ['', 'Pets', 'Skill Tree', 'Quests', 'Achievements', 'Analytics', 'Adventurer Journal'].includes(realmSection));

  return (
    <div data-tab={tab} data-scene-page={(tab==='camp' || tab==='focus') || undefined} data-no-dock={!showDock || undefined} data-slate-page={slatePage || undefined} ref={gameShellRef} className={`game-shell w-full max-w-full lg:min-h-dvh ${tab === 'camp' ? 'lg:pb-4' : 'lg:pb-14'}`}>

      {/* Desktop Top Navigation — Apple Dark Glass */}
      <header className="desktop-top-bar hidden border-b border-white/[0.07] bg-[#121215]/90 backdrop-blur-xl lg:block">
        <div className="mx-auto flex h-full max-w-4xl items-center justify-between gap-6 px-6">
          <button
            type="button"
            onClick={() => handleTabSwitch('camp')}
            className="shrink-0 whitespace-nowrap text-base font-bold tracking-[0.2em] text-[#f5f5f7]"
          >
            ARCANA
          </button>

          <nav className="flex items-center gap-1 rounded-full border border-white/[0.07] bg-[#18181b] p-1 text-xs font-semibold">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {if(tab!==item.id) handleTabSwitch(item.id)}}
                className={`shrink-0 whitespace-nowrap rounded-full px-4 py-2 transition-colors ${
                  tab === item.id
                    ? 'bg-[#f5f5f7] font-semibold text-[#111113]'
                    : 'text-secondary hover:text-[#f5f5f7]'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button type="button" onClick={toggleVillage}>{villageOpen ? 'Tasks' : 'Village'}</button>
          </nav>

          <div className="flex items-center gap-2">
            <PWAInstallButton lang={lang} variant="compact" />
            <button
              type="button"
              onClick={() => setModal({ type: 'resolve-preview' })}
              className="min-h-[36px] shrink-0 whitespace-nowrap rounded-full border border-white/[0.08] bg-[#18181b] px-4 py-2 text-xs font-semibold text-[#f5f5f7] transition-colors hover:bg-[#242429]"
            >
              {t.resolveDay}
            </button>
          </div>
        </div>
      </header>

      <div className="game-scroll" ref={gameScrollRef}>
      <div
        className={tab === 'realm' ? 'realm-navigation-shell' :
          `arcana-ui ${tab === 'camp' ? 'camp-workspace' : tab === 'focus' ? 'focus-workspace' : ''} mx-auto max-w-4xl space-y-[var(--ui-section-gap)] px-4 sm:px-6 lg:pt-8 pt-[max(1.25rem,env(safe-area-inset-top))]`}
      >
        {(tab === 'camp' || (tab === 'focus' && !lastFocusResult)) && (
          <header className={`page-top-bar task-workspace-header ${tab === 'camp' ? 'camp-overlay-header' : 'focus-overlay-header'}`}>
            {tab === 'focus' && save.focus.active ? (
              <div className="task-header-actions focus-session-back">
                <button type="button" onClick={() => handleTabSwitch('camp')} aria-label={lang === 'de' ? 'Zum Camp' : 'Back to camp'}>
                  <FilledIcon name="arrowRight" className="rotate-180" />
                </button>
              </div>
            ) : <h1>{pageTitle}</h1>}
            {!villageOpen && <div className="task-header-actions">
              {tab === 'focus' && save.focus.active ? (
                <button type="button" onClick={() => openCampDestination('Analytics')} aria-label={lang === 'de' ? 'Statistik' : 'Statistics'}>
                  <FilledIcon name="analytics" />
                </button>
              ) : (
                <button type="button" aria-label={lang === 'de' ? 'Ausrüstung' : 'Equipment'} onClick={() => setInventoryOpen(true)}>
                  <FilledIcon name="chest" />
                </button>
              )}
              <button type="button" aria-label={lang === 'de' ? 'Einstellungen' : 'Settings'} onClick={handleQuickAdd}>
                <FilledIcon name="realm" size={17} />
              </button>
            </div>}
          </header>
        )}

        {/* Active Tab Workspace */}
        <main key={workspaceVersion} className={`min-w-0${tab === 'camp' || tab === 'focus' ? ' relative z-[1]' : ''}`}>
          {villageOpen && <Village startTrip={tripRequested} consume={()=>requestTrip(false)} phase={atmos.timePhase} save={save} update={fn => mutate(fn)} open={openCampDestination} />}
          {tab === 'camp' && !inVillage && (
            <CampView save={save} openTask={setDetails} showTrip={()=>{requestTrip(true);setInVillage(true)}} showTasks={kind=>{setSelectedHabitDate(undefined);handleTabSwitch(kind)}}
              eveningRequested={eveningRequested} onCloseEvening={() => setEveningRequested(false)}
              updatePlan={fn => mutate(fn)}
              blocked={!!modal || !!details || campPetsOpen || campBossOpen || inventoryOpen}
              onOpenRealm={openCampDestination}
              onResume={() => handleTabSwitch('focus')}
              onPrepareTask={key => handleTabSwitch('focus', key)}
              onChangeAtmosphere={(mode) => {
                mutate((draft) => {
                  draft.atmosphereMode = mode;
                });
              }}
              onStrike={() => setModal({ type: 'resolve-preview' })}
              atmosphereAudioCard={<Suspense fallback={<span role="status">…</span>}><AmbientPlayerCard lang={lang} enabled={Boolean(save.ambientEnabled)}
                trackId={ambientTrackId} volume={ambientVolume} onToggle={toggleAmbient}
                onSelectTrack={selectAmbientTrack} onChangeVolume={changeAmbientVolume} /></Suspense>}
            />
          )}

          {tab === 'camp' && campPetsOpen && (
            <Suspense fallback={<span role="status">…</span>}>
              <CompanionSheet save={save} onClose={() => setCampPetsOpen(false)} onSetActivePet={setActivePet} /></Suspense>
          )}
          {tab === 'camp' && campBossOpen && (
            <CompanionMotionSheet label={lang === 'de' ? 'Boss-Begegnung' : 'Boss encounter'}
              className="companion-sheet camp-boss-sheet" onClose={() => setCampBossOpen(false)}>
              {dismiss => (
                <Suspense fallback={<span role="status">…</span>}>
                  <BossSection update={fn => mutate(fn)} fullFigure save={save} onBack={() => dismiss()}
                  onEvening={() => dismiss(() => setEveningRequested(true))}
                  onOpenResolve={() => dismiss(() => setModal({ type: 'resolve-preview' }))}
                  onOpenCutscene={(...args) => dismiss(() => openStoryCutscene(...args))} /></Suspense>
              )}
            </CompanionMotionSheet>
          )}

          {profiling && <ListBoundary phase="listStart" />}
          {(visited.habits || tab === 'habits') && (
            <Workspace active={tab === 'habits'}>{() => (
            <section className="space-y-6 habit-workspace">
              <HabitCalendar save={save} date={habitDate} today={today()} lang={lang} onDate={(date) => setSelectedHabitDate(date === today() ? undefined : date)}
                minimal={minimal} onMinimal={toggleSloth} onAdd={handleQuickAdd} />
              {habitDate !== today() ? (
                <HabitHistory save={save} date={habitDate} today={today()} />
              ) : <>
              {merlinSpeech && (
                <MerlinDialogue title={merlinSpeech.title} text={[merlinSpeech.text, merlinSpeech.tip].filter(Boolean).join(' ')} emphasis={merlinSpeech.emphasis}>
                  <button type="button" className="mt-1 min-h-8 text-xs font-semibold text-[#d9c7e9]"
                    onClick={() => setMerlinSpeech(null)}>{lang === 'de' ? 'Verstanden' : 'Got it'}</button>
                </MerlinDialogue>
              )}

              {slothSheet && <SlowDay save={save} close={()=>setSlothSheet(false)}
                start={steps=>{
                  if (mutate(s=>startSlothDay(s,steps))) setMerlinSpeech({
                    quoteId:'slow-day',kind:'slow-day',title:'Slow Day',tip:'',emphasis:'',
                    text:lang==='de'?'Auch die kleinsten Schritte bringen dich voran. Heute gehen wir den sanften Weg.':'Even the smallest steps carry you forward. Today, we take the gentle path.'
                  });
                }}/>}
              {sloth && habitDate===today() && <div className="flex items-center justify-between gap-3 text-sm">
                <strong>Slow Day</strong>
                <button className="text-[#c5a9e5] py-3" onClick={toggleSloth}>
                  {minimal ? (lang==='de'?'Normale Ansicht':'Regular view') : (lang==='de'?'Zur Slow-Day-Ansicht':'Slow Day view')}
                </button>
              </div>}
              {dueHabits.length > 0 ? (
                <div className="space-y-[var(--ui-section-gap)]">
                  {TIME_SLOT_ORDER.filter(slot => bySlot.has(slot)).map((slot) => {
                    const {slotHabits, slotGood, slotDoneCount, isSlotComplete} = bySlot.get(slot)!;
                    const slotKey = `habit:${slot}`;
                    const isShimmering = Boolean(shimmerSlots[slotKey]);
                    const isCollapsed = slotKey in slotOpenOverrides ? !slotOpenOverrides[slotKey] : Boolean(save.autoCollapseHabits && isSlotComplete && slotGood.length===slotHabits.length);

                    return (
                      <div
                        key={slot}
                        className="relative overflow-hidden rounded-2xl transition-all duration-[220ms]"
                      >
                        {isShimmering && (
                          <div
                            aria-hidden="true"
                            className="animate-section-gold-shimmer pointer-events-none absolute inset-0 z-10"
                          />
                        )}
                        <button type="button" className="habit-divider" aria-expanded={!isCollapsed}
                          onClick={()=>setSlotOpenOverrides(curr=>({...curr,[slotKey]:isCollapsed}))}>
                          <TimeOfDayIcon slot={slot} />
                          <h3>{getTimeOfDayLabel(slot,lang)}</h3>
                          <span aria-hidden="true" />
                          <small>{slotGood.length ? `${slotDoneCount}/${slotGood.length}` : slotHabits.length}</small>
                          <ChevronDown size={14}/>
                        </button>
                        <div inert={isCollapsed}
                          className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out motion-reduce:transition-none ${
                            isCollapsed ? 'grid-rows-[0fr] opacity-0' : 'grid-rows-[1fr] opacity-100'
                          }`}
                        >
                          <div className="overflow-hidden">
                            <div className="grid gap-[var(--ui-card-gap)]">
                              {slotHabits.map(h => <HabitRow key={h.id} h={h} currentDay={currentDay} lang={lang}
                                direct={h.kind === 'good' && (minimal || !h.minimalGoal) && save.journey?.effort !== 3}
                                long={slotHabits.length > 30} goal={minimal ? sloth.steps[h.id] : undefined}
                                favored={favor === 'habit:' + h.id} celebrate={completedTask?.key === 'habit:' + h.id}
                                pinned={save.dailyPriority?.date === currentDay && save.dailyPriority.key === 'habit:' + h.id}
                                setDetails={setDetails} check={checkHabit} toggle={toggleHabitStep} />)}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {dueHabits.length === 0 && (
                    <div className="rounded-2xl border border-dashed border-white/[0.1] bg-[#18181b] p-6 text-center text-xs text-secondary">
                      {t.noHabitsTitle}
                    </div>
                  )}
                </div>
              ) : minimal ? <p>{lang==='de'?'Keine offenen positiven Habits für heute.':'No positive habits left today.'}</p> : (
                <div className="rounded-2xl border border-dashed border-white/[0.1] bg-[#18181b] p-8 text-center">
                  <h3 className="text-lg font-semibold text-[#f5f5f7]">{t.noHabitsTitle}</h3>
                  <p className="mt-1 text-sm text-secondary">{t.noHabitsDesc}</p>
                  <button
                    type="button"
                    onClick={() => setModal({ type: 'habit-add' })}
                    className="mt-4 min-h-[40px] rounded-full bg-[#f5f5f7] px-6 py-2 text-xs font-semibold text-[#111113] hover:bg-white"
                  >
                    {t.createHabitBtn}
                  </button>
                </div>
              )}

              </>}
            </section>
            )}</Workspace>
          )}

          {(visited.todos || tab === 'todos') && (
            <Workspace active={tab === 'todos'}>{() => (
            <section className="space-y-[var(--ui-section-gap)]">
              <TodoWorkspace update={fn=>mutate(fn)} save={save} onAdd={handleQuickAdd}
                onEdit={(todo) => setDetails(todo)} onComplete={completeTodoWithUndo} onToggleStep={(id, index) => mutate(d => {
                  const step = d.todos.find(todo => todo.id === id)?.steps?.[index];
                  if (step) step.checkedOn = step.checkedOn ? undefined : today();
                })}
                settings={<div className="space-y-3">
              {/* Daily To-Do Reset Info & Mode Switcher */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-[#18181b] px-4 py-3">
                <div className="flex items-center gap-3 text-xs text-secondary">
                  <RotateCcw className="h-3.5 w-3.5 shrink-0 text-[#d1d1d6]" />
                  <span>
                    {lang === 'de'
                      ? 'Aufgaben werden beim Tageswechsel zurückgesetzt.'
                      : 'To-Dos reset automatically after each day:'}
                  </span>
                </div>
                <div className="grid w-full grid-cols-3 gap-1 rounded-2xl border border-white/[0.07] bg-[#111114] p-1 sm:inline-grid sm:w-auto">
                  {(
                    [
                      ['clear-done', lang === 'de' ? 'Erledigte entfernen' : 'Clear Done'],
                      ['uncheck-all', lang === 'de' ? 'Täglich zurücksetzen' : 'Uncheck Daily'],
                      ['clear-all', lang === 'de' ? 'Alle leeren' : 'Clear All'],
                    ] as [TodoResetMode, string][]
                  ).map(([mode, label]) => {
                    const active = (save.todoResetMode || 'clear-done') === mode;
                    return (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => {
                          mutate((d) => setTodoResetMode(d, mode));
                          notify(label);
                        }}
                        className={`min-h-[34px] truncate rounded-xl px-2 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors sm:px-3 ${
                          active ? 'bg-[#f5f5f7] text-[#111113]' : 'text-secondary hover:text-[#f5f5f7]'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>




                </div>} />
            </section>
            )}</Workspace>
          )}

          {tab === 'focus' && (
            <FocusDungeonView
              initialQuestKey={focusQuestKey}
              save={save}
              lastResult={lastFocusResult}
              onStartFocus={(durationMin, questRefType, questRefId, questTitle, domain, pomodoroMode) => {
                mutate((d) =>
                  startFocusSession(
                    d,
                    durationMin,
                    questRefType,
                    questRefId,
                    questTitle,
                    domain,
                    Boolean(pomodoroMode)
                  )
                );

              }}
              onCompleteFocus={() => {
                const res = mutate((d) => completeFocusSession(d));
                if (res?.ok) {
                  playSfx('focus-completion', save.soundEnabled);
                  setLastFocusResult({
                    bonus:res.bonus,
                    xp: res.xp,
                    gold: res.gold,
                    domainXp: res.domainXp,
                    roomsCleared: res.roomsCleared,
                    bossDmg: res.bossDmg,
                    questCompleted: res.questCompleted,
                    leveledUp: res.leveledUp,
                  });

                }
              }}
              onCancelFocus={() => {
                mutate((d) => cancelFocusSession(d));
                handleTabSwitch('camp');
                notify(lang === 'de' ? 'Dungeon-Run abgebrochen' : 'Dungeon run abandoned');
              }}
              onTimerAction={(action) => {
                const now = Date.now();
                mutate(draft => {
                  const active = draft.focus.active;
                  if (!active) return;
                  if (action === 'restart') {
                    active.startedAt = now;
                    if (active.pausedAt !== undefined) active.pausedAt = now;
                  } else if (active.pausedAt === undefined) {
                    active.pausedAt = now;
                  } else {
                    active.startedAt += Math.max(0, now - active.pausedAt);
                    delete active.pausedAt;
                  }
                });
              }}
              onDismissResult={() => setLastFocusResult(null)}
              onBreak={until => mutate(d => { d.focus.breakUntil = until; })}
            />
          )}

          {tab === 'realm' && (
            <Suspense fallback={<span role="status">…</span>}>
              <NavigationPages id={realmSection === 'Pets' ? '' : realmSection}>
              <div className={`arcana-ui mx-auto max-w-4xl px-4 sm:px-6 lg:pt-8 ${realmSection && realmSection !== 'Pets'
                ? 'pt-[calc(env(safe-area-inset-top)+1.25rem)]'
                : 'pt-[max(1.25rem,env(safe-area-inset-top))]'}`}>
            <RealmViews
              centerWorldOnHero={centerWorldOnHero}
              save={save}
              section={realmSection}
              ambientSettings={realmSection === 'Settings' ? <AmbientPlayerCard lang={lang} enabled={Boolean(save.ambientEnabled)}
                trackId={ambientTrackId} volume={ambientVolume} onToggle={toggleAmbient}
                onSelectTrack={selectAmbientTrack} onChangeVolume={changeAmbientVolume} /> : undefined}
              onBack={() => {
                if (realmSection && realmSection !== villageDestination.current) openRealmSection('');
                else handleTabSwitch(realmOrigin.current, focusQuestKey);
              }}
              onOpenSection={openRealmSection}
              onOpenAvatarEdit={() => { setToast(null); setModal({ type: 'avatar-edit' }); }}
              onOpenClassSwitch={() => setModal({ type: 'class-switch' })}
              onSelectClassSpec={(specId) => {
                const res = mutate((d) => selectClassSpecialization(d, specId));
                if (res?.ok) {
                  playSfx('level', save.soundEnabled);
                }
                if (res?.msg) notify(res.msg);
              }}
              onCastSkill={(idx) => {
                const res = mutate((d) => useClassSkill(d, idx));
                if (res?.ok) {
                  playSfx('quest', save.soundEnabled);
                  notify(res.msg);
                } else {
                  notify(res?.msg || 'Cannot cast skill');
                }
              }}
              onToggleCostumeMode={(enabled) =>
                mutate((d) => {
                  d.costumeMode = enabled;
                })
              }
              onOpenEquipSelect={(slot) => setModal({ type: 'equip-select', slot })}
              onEquipItem={(id) => {
                if (!equipItem(id)) return;
                notify('Gear equipped onto avatar');
              }}
              onSetActivePet={setActivePet}
              onEvening={() => { setInVillage(false); handleTabSwitch("camp"); setEveningRequested(true); }}
              onOpenResolveDay={() => setModal({ type: 'resolve-preview' })}
              onJoinWeeklyChallenge={(id) => {
                if (mutate((d) => joinWeeklyChallenge(d, id))) {
                  playSfx('quest', save.soundEnabled);
                  const bonus = WEEKLY_CHALLENGE_POOL.find(item => item.id === id)!.joinGold;
                  notify(lang === 'de' ? `Wochen-Challenge angenommen · +${bonus} Gold` : `Weekly challenge joined · +${bonus} Gold`);
                }
              }}
              onClaimWeeklyChallenge={(id) => {
                const res = mutate((d) => claimWeeklyChallenge(d, id));
                if (res?.ok) {
                  playSfx(res.leveledUp ? 'level' : 'quest', save.soundEnabled);
                  notify(
                    lang === 'de'
                      ? `Wochen-Challenge & Siegel erhalten!`
                      : `Weekly Challenge & Badge claimed!`
                  );
                }
              }}
              onJoinDailyChallenge={(id) => {
                if (mutate((d) => joinDailyChallenge(d, id))) {
                  playSfx('quest', save.soundEnabled);
                  const bonus = DAILY_CHALLENGE_POOL.find(item => item.id === id)!.joinGold;
                  notify(lang === 'de' ? `Tages-Challenge angenommen · +${bonus} Gold` : `Daily challenge joined · +${bonus} Gold`);
                }
              }}
              onClaimDailyChallenge={(id) => {
                const res = mutate((d) => claimDailyChallenge(d, id));
                if (res?.ok) {
                  playSfx(res.leveledUp ? 'level' : 'quest', save.soundEnabled);
                  notify(
                    lang === 'de'
                      ? `Tages-Challenge belohnt!`
                      : `Daily Challenge claimed!`
                  );
                }
              }}
              onOpenHabit={setDetails}
              onUnlockSkillNode={(nodeId) => {
                const res = mutate((d) => unlockSkillNode(d, nodeId));
                if (res?.ok) {
                  playSfx('level', save.soundEnabled);
                }
                if (res?.msg) notify(res.msg);
              }}
              onChooseCommission={(mapId, route, todoId) => {
                const started = mutate((draft) => {
                  if (!isMapUnlocked(draft, mapId)) return false;
                  const commissions = writeAdventure(draft).commissions;
                  if (commissions[mapId]?.completedOn) return false;
                  if (route === 0) {
                    if (draft.focus.active) return false;
                    const title = CAMP_QUESTS[mapId].routes[0].title[lang === 'de' ? 0 : 1];
                    startFocusSession(draft, 25, 'free', `camp:${mapId}`, title, 'Mindfulness');
                  } else if (!draft.todos.some((todo) => todo.id === todoId && !todo.done)) {
                    return false;
                  }
                  commissions[mapId] = { route, todoId };
                  return true;
                });
                if (started && route === 0) {
                  handleTabSwitch('focus');
                }
              }}
              onPlaceCamp={(item) => mutate((draft) => {
                const camp = writeAdventure(draft).camps[draft.world.currentRegionId] ??= campProgress(draft);
                if ('banner' in item && (!item.banner || completedChapters(draft).some(({ id }) => id === item.banner))) {
                  camp.banner = item.banner ?? undefined;
                }
                if ('statue' in item && (!item.statue || (item.statue === 'warden' ? camp.activeDays.length >= 7 : camp.focusSessions >= 10))) {
                  camp.statue = item.statue ?? undefined;
                }
              })}
              updateHero={fn => mutate(fn)}
              onSaveMemory={(id, note) => mutate((draft) => {
                if (completedChapters(draft).some((chapter) => chapter.id === id)) {
                  writeAdventure(draft).memories[id] = note.trim().slice(0, 360);
                }
              })}
              onAcknowledgeMap={(mapId) => mutate((draft) => {
                const seen = draft.world.acknowledgedMaps ??= [];
                if (!seen.includes(mapId)) seen.push(mapId);
              })}
              onSaveWorldCamera={(camera) => setSave((current) => {
                if (!current) return current;
                const previous = current.world.atlas?.camera;
                if (previous?.x === camera.x && previous.y === camera.y && previous.scale === camera.scale) return current;
                const next = { ...current, world: { ...current.world, atlas: { ...current.world.atlas, camera } } };
                persistSave(next);
                return next;
              })}
              onDiscoverWorldSite={(id) => mutate((draft) => discoverAtlasPlace(draft, id))}
              onAcceptWorldContract={(id) => {
                if (mutate((draft) => acceptAtlasContract(draft, id))) {
                  notify(lang === 'de' ? 'Auftrag zu deinen Aufgaben hinzugefügt' : 'Quest added to your to-dos');
                }
              }}
              onReportWorldContract={(id) => {
                if (mutate((draft) => reportAtlasContract(draft, id))) notify(lang === 'de' ? 'Auftrag als abgeschlossen gemeldet' : 'Quest reported');
              }}
              onOpenCamp={() => handleTabSwitch('camp')}
              onOpenTasks={() => {
                handleTabSwitch('todos');
              }}
              onTravelRegion={(regionId) => {
                const res = mutate((d) => travelToRegion(d, regionId));
                if (res?.msg) notify(res.msg);
              }}
              onExploreRegion={(regionId, mode) => {
                const res = mutate((d) => exploreRegion(d, regionId, mode));
                if (res?.ok) {
                  playSfx(res.leveledUp ? 'level' : 'quest', save.soundEnabled);
                }
                if (res?.msg) notify(res.msg);
                return res?.encounter;
              }}
              onSellItem={(id) => {
                const gold = mutate((d) => sellMarketItem(d, id));
                if (gold) notify(save.language === 'de' ? `Verkauft · +${gold} Gold` : `Sold · +${gold} Gold`);
              }}
              onBuyItem={(id) => {
                if (mutate((d) => buyItem(d, id))) {
                  playSfx('equip', save.soundEnabled);
                  notify('Gear purchased! Equip it in Equipment.');
                } else {
                  notify('Not enough Gold');
                }
              }}
              onBuyQuestItem={(id, quantity = 1) => {
                const res = mutate((d) => {
                  const result = buyQuestItemWithDetail(d, id);
                  if (!result.ok || quantity === 1) return result;
                  for (let i = 1; i < quantity; i++) {
                    const next = buyQuestItemWithDetail(d, id);
                    if (!next.ok) return next;
                  }
                  return { ok: true, msg: d.language === 'de' ? `${quantity} Artikel im Inventar` : `${quantity} items added to inventory` };
                });
                if (res?.ok) {
                  playSfx('quest', save.soundEnabled);
                  notify(res.msg);
                } else {
                  notify(res?.msg || 'Not enough Gold');
                }
              }}
              onBuyCosmetic={(id) => {
                if (mutate((d) => buyCosmetic(d, id))) {
                  gearImpact();
                  playSfx('equip', save.soundEnabled);
                  notify('Cosmetic purchased & equipped');
                } else {
                  notify('Not enough Gold');
                }
              }}
              onActivateCosmetic={(id) => {
                if (!mutate(d => activateCosmetic(d, id))) return;
                if (!Object.values(save.activeCosmetics).includes(id)) gearImpact();
                playSfx('equip', save.soundEnabled);
                notify('Cosmetic updated');
              }}
              onToggleSound={(enabled) =>
                mutate((d) => {
                  d.soundEnabled = enabled;
                })
              }
              onChangeLanguage={(nextLang) => {
                mutate((d) => {
                  d.language = nextLang;
                });
                notify(nextLang === 'de' ? 'Sprache auf Deutsch umgestellt' : 'Language set to English');
              }}
              onReplayOnboarding={() => { showOpening(); setScreen('onboarding'); }}
              onExportSave={() => {
                exportSaveJson(save);
                notify('Save backup exported');
              }}
              onImportSave={async (file) => {
                try {
                  const parsed = JSON.parse(await file.text()) as Record<string, unknown>;
                  if (!parsed?.name || !Array.isArray(parsed.habits)) {
                    throw new Error('Invalid save');
                  }
                  const restored = parsed.version === 1 ? migrateV1(parsed) : hydrate(parsed);
                  lastRealm.current='';tabScrollPositions.current.clear();
                  clearViews(); resetWorkspaces(v => v + 1); setVisited({habits:false, todos:false});
                  deliver(restored,today());
                  persistSave(restored);
                  setSave(restored);
                  setTab('habits');
                  setRealmSection('');
                  notify(`Restored adventure of ${restored.name}`);
                } catch {
                  notify('Invalid or unsupported save file');
                }
              }}
              onGoStart={() => { showOpening(); setTab('camp'); }}
              onOpenResetConfirm={() => setModal({ type: 'confirm-reset' })}
              onSelectStoryArc={(mapId: WorldMapId) => {
                const res = mutate((d) => {
                  const selection = selectStoryArc(d, mapId);
                  if (selection.ok && selection.shouldShowCutscene) markCutsceneSeen(d, selection.cutsceneId);
                  return selection;
                });
                if (!res) return;
                if (res.ok) {
                  playSfx('quest', save.soundEnabled);
                  notify(res.msg);
                  if (res.shouldShowCutscene) {
                    setModal({
                      type: 'story-cutscene',
                      arcId: mapId,
                      stageId: res.cutsceneId.startsWith('victory:') ? undefined : res.cutsceneId,
                      mode: res.cutsceneId.startsWith('victory:') ? 'victory' : 'stage',
                    });
                  }
                } else {
                  notify(res.msg);
                }
              }}
              onOpenStoryCutscene={openStoryCutscene}
              onChangeAtmosphere={(mode) => {
                mutate((d) => {
                  d.atmosphereMode = mode;
                });
              }}
            />
              </div>
            </NavigationPages></Suspense>
          )}
          {profiling && <ListBoundary phase="listEnd" />}
        </main>
      </div>
      </div>

      {hasPendingSave() && <button className="storage-warning" role="alert" onClick={() => {
        flushSave();
        refreshStorage(n => n + 1);
      }}>{lang === 'de' ? 'Nicht gespeichert. Speicher prüfen und erneut versuchen.' : 'Not saved. Check storage and tap to retry.'}</button>}
      {tab === 'camp' && <div ref={switchVeil} className="v-switch-veil" aria-hidden="true" />}
      {showDock && <nav className="pixel-dock z-30 lg:hidden">
        <div className="dock-panel">
          <NavigationMeters save={save} day={currentDay}/>
          {navItems.map((item) => {
            if (item.id === 'camp') return <VillageSwitch de={lang==='de'} key="camp" villageOpen={villageOpen}
              active={tab === 'camp'} toggle={toggleVillage} camp={() => handleTabSwitch('camp')} />;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onPointerDown={() => {
                  if (item.id === 'realm') void loadRealm().catch(() => {});
                }}
                onClick={() => {if(!active) handleTabSwitch(item.id,'free',item.id==='realm'?lastRealm.current:'')}}
                aria-label={item.label}
                aria-current={active ? 'page' : undefined}
                className={`section-trigger ui-touch flex flex-col items-center justify-center gap-1 rounded-full py-1 ${
                  active ? 'text-secondary' : 'text-secondary hover:text-[#f5f5f7]'
                }`}
              >
                <FilledIcon name={item.id === 'realm' ? 'banner' : item.id} className="ui-dock-icon" />
                <span className="ui-dock-label whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>}

      {inventoryOpen && <Suspense fallback={<span role="status">…</span>}><InventorySheet save={save} close={() => setInventoryOpen(false)}
        chest={() => { setInventoryOpen(false); setModal({ type: 'inventory' }); }}
        toggleCostume={() => mutate(d => { d.costumeMode = !d.costumeMode; })}
        takeOff={slot => { mutate(d => unequipSlot(d, slot, d.costumeMode)); playSfx("equip", save.soundEnabled); }}
        equip={equipItem}
        use={id => mutate(d => useSupply(d, id))?.msg ?? ""} /></Suspense>}

      {details && <Suspense fallback={<span role="status">…</span>}><TaskDetails onChange={change=>{
        const updated=mutate(d=>{
          const items='kind' in details?d.habits:d.todos;
          const item=items.find(entry=>entry.id===details.id);
          if(!item)return;
          change(item);
          if('done' in item && projectFor(d,item.id))delete item.repeat;
          syncDailyQuestBoard(d);
          return item;
        });
        if(updated)setDetails(updated);
      }} onPriority={key=>mutate(d=>{d.dailyPriority=key?{key,date:today()}:undefined})} save={save} task={details} close={() => setDetails(null)}
        act={action => handleTask(details, action)} /></Suspense>}
      {slip&&<SlipNote {...slip} save={save} update={fn=>mutate(fn)} close={()=>reflect(undefined)}/>}
      {rating && <CompanionMotionSheet label={lang==='de'?'Aufwand':'Habit effort'} className="journey-sheet" onClose={()=>rate(undefined)}>
        {dismiss=><><header><h2>{lang==='de'?'Wie schwer war es heute?':'How hard was it today?'}</h2><button data-sheet-close aria-label={lang==='de'?'Schließen':'Close'} onClick={()=>dismiss()}/></header>
        <footer>{(['C','B','A'] as const).map((v,i)=><button key={v} onClick={()=>dismiss(()=>completeHabitWithUndo(rating.id,rating.mode,v))}>{(lang==='de'?['Gering','Mittel','Hoch']:['Small','Medium','Large'])[i]}</button>)}</footer></>}
      </CompanionMotionSheet>}
      {(modal || usedModal) && <Suspense fallback={<span role="status">…</span>}>
      <Modals
        modal={modal}
        save={save}
        onClose={() => setModal(null)}
        onViewProfile={() => { setModal(null); handleTabSwitch('realm', 'free', 'Profile'); }}
        onCreateHabit={(title, kind, rhythm, everyDays, weekdays, priority, domain, timeOfDay, minimalGoal, extras) => {
          const created = mutate(d => {
            const taskExtras: TaskExtras = { icon:extras.icon, description: extras.description, steps: extras.steps };
            const createdDay = today();
            if (extras.stakeChoice && !reserveTaskStake(d, taskExtras, extras.stakeChoice, createdDay)) return false;
            addHabit(d, title, kind, rhythm, everyDays, weekdays, priority, domain, timeOfDay, minimalGoal);
            const habit = d.habits[0];
            if (taskExtras.stake) {
              let day = createdDay;
              while (!isHabitDue(habit, day)) day = shiftDate(day, 1);
              taskExtras.stake.day = day;
            }
            Object.assign(habit, taskExtras);
            return true;
          });
          if (!created) {
            notify(lang === 'de' ? 'Einsatz nicht verfügbar' : 'Stake is no longer available');
            return;
          }
          setModal(null);
          notify(lang === 'de' ? 'Gewohnheit hinzugefügt' : 'Habit added');
        }}
        onUpdateHabit={(id, title, kind, rhythm, everyDays, weekdays, priority, domain, timeOfDay, minimalGoal, extras) => {
          const updated = mutate(d => {
            const existing = d.habits.find(h => h.id === id);
            if (!existing) return false;
            if (extras.stakeChoice) {
              const schedule = {...existing,rhythm,everyDays,weekdays};
              const day = Array.from({length: 65}, (_,i) => shiftDate(today(),i)).find(day => isHabitDue(schedule,day));
              if (!day || existing.stake || !reserveTaskStake(d, existing, extras.stakeChoice, day)) return false;
            }
            updateHabit(d, id, title, kind, rhythm, everyDays, weekdays, priority, domain, timeOfDay, minimalGoal);
            const habit = d.habits.find(h => h.id === id);
            if (habit) Object.assign(habit, { icon:extras.icon, description: extras.description, steps: extras.steps });
            return true;
          });
          if (!updated) return notify(lang === 'de' ? 'Einsatz nicht verfügbar' : 'Stake unavailable');
          setModal(null);
          notify(lang === 'de' ? 'Gewohnheit aktualisiert' : 'Habit updated');
        }}
        onCompleteHabit={(id, mode) => {
          setModal(null);
          completeHabitWithUndo(id, mode);
        }}
        onDeleteHabit={(id) => {
          mutate((d) => {
            const habit = d.habits.find(h => h.id === id);
            if (habit) settleTaskStake(d, habit, true);
            d.habits = d.habits.filter((h) => h.id !== id);
            syncDailyQuestBoard(d);
          });
          setModal(null);
          notify('Habit removed');
        }}
        onCreateTodo={(title, dueDate, priority, domain, timeOfDay, effort, extras) => {
          const created = mutate(d => {
            const taskExtras: TaskExtras = { icon:extras.icon, description: extras.description, steps: extras.steps };
            const stakeDay = dueDate > today() ? dueDate : today();
            if (extras.stakeChoice && !reserveTaskStake(d, taskExtras, extras.stakeChoice, stakeDay)) return false;
            addTodo(d, title, dueDate, priority, domain, timeOfDay, effort);
            Object.assign(d.todos[0], taskExtras, {repeat:extras.repeat, dueTime:extras.dueTime});
            syncDailyQuestBoard(d);
            return true;
          });
          if (!created) {
            notify(lang === 'de' ? 'Einsatz nicht verfügbar' : 'Stake is no longer available');
            return;
          }
          setModal(null);
          notify(lang === 'de' ? 'Aufgabe hinzugefügt' : 'To-Do added');
        }}
        onUpdateTodo={(id, title, dueDate, priority, domain, timeOfDay, effort, extras) => {
          const updated = mutate((d) => {
            const item = d.todos.find((t) => t.id === id);
            if (!item) return false;
            if (extras.stakeChoice && (item.stake || item.done || !reserveTaskStake(d, item, extras.stakeChoice, dueDate > today() ? dueDate : today()))) return false;
            if (item) {
              item.title = title;
              item.dueDate = dueDate;
              item.dueTime = extras.dueTime;
              if(!projectFor(d,item.id))item.repeat = extras.repeat;
              item.effort = effort;
              item.icon=extras.icon;
              item.description = extras.description;
              item.steps = extras.steps;
              item.priority = priority;
              item.domain = domain;
              item.timeOfDay = timeOfDay;
              syncDailyQuestBoard(d);
            }
            return true;
          });
          if (!updated) return notify(lang === 'de' ? 'Einsatz nicht verfügbar' : 'Stake unavailable');
          setModal(null);
          notify(lang === 'de' ? 'Aufgabe aktualisiert' : 'To-Do updated');
        }}
        onDeleteTodo={(id) => {
          if(projectFor(save,id))return notify(lang==='de'?'Erst Projekt auflösen':'Disband the questline first');
          mutate((d) => {
            const todo = d.todos.find(t => t.id === id);
            if (todo) settleTaskStake(d, todo, true);
            d.todos = d.todos.filter((x) => x.id !== id);
            syncDailyQuestBoard(d);
          });
          setModal(null);
          notify(lang === 'de' ? 'Aufgabe gelöscht' : 'To-Do deleted');
        }}
        onSaveAvatar={(avatar, title) => {
          mutate((d) => {
            d.avatar = avatar;
            d.journeyTitle = title;
            addLog(d, 'Updated profile');
          });
          setModal(null);
          notify(lang === 'de' ? 'Profil gespeichert' : 'Profile saved');
        }}
        onEquipItem={(itemId) => {
          if (!equipItem(itemId)) return;
          setModal(null);
          notify('Gear equipped');
        }}
        onUnequipSlot={(slot: EquipSlot) => {
          mutate((d) => unequipSlot(d, slot, d.costumeMode));
          setModal(null);
          notify(`${slot} unequipped`);
        }}
        onGoMarket={() => {
          setModal(null);
          handleTabSwitch('realm', 'free', 'Market');
        }}
        onToggleInventoryItem={(itemId, currentlyEquipped, slot) => {
          if (currentlyEquipped) {
            mutate((d) => unequipSlot(d, slot, d.costumeMode));
            notify(lang === 'de' ? `${slot} abgelegt` : `${slot} unequipped`);
          } else {
            if (!equipItem(itemId)) return;
            notify(lang === 'de' ? 'Ausrüstung angelegt' : 'Gear equipped');
          }
        }}
        onActivateCosmetic={(id) => {
          if (!mutate(d => activateCosmetic(d, id))) return;
          if (!Object.values(save.activeCosmetics).includes(id)) gearImpact();
          playSfx('equip', save.soundEnabled);
          notify(lang === 'de' ? 'Kosmetik aktualisiert' : 'Cosmetic updated');
        }}
        onOpenPets={() => openCampDestination('Pets')}
        onSwitchClass={(cls) => {
          if (save.level < 10 && save.className !== cls) return;
          mutate((d) => switchHeroClass(d, cls));
          setModal(null);
          notify(`Class changed to ${cls}`);
        }}
        onConfirmResolveDay={() => {
          const summary = mutate((d) => {
            const date = today();
            const recap = campRecap(d, date);
            const result = resolveDays(d, date, true);
            if (result && d.dailyHistory[date]?.resolved) (d.campPlanning ??= {}).evening = recap;
            return result;
          }, { suppressRankModal: true });
          if (summary) {
            setCampPetsOpen(false);
            setCampBossOpen(false);
            handleTabSwitch('camp');
            playSfx(summary.bossDefeated ? 'level' : 'hit', save.soundEnabled);
            setModal({ type: 'resolution-summary', summary });
          } else {
            setModal(null);
            notify(lang === 'de' ? 'Der Tag wurde bereits ausgewertet.' : 'Today has already been resolved.');
          }
        }}
        onOpenRankDetail={() => setModal({ type: 'rank-detail' })}
        onOpenCutscene={(arcId, stageId, mode = 'stage') => {
          const seenId = mode === 'victory' ? `victory:${arcId}` : stageId || '';
          if (seenId) {
            mutate((d) => markCutsceneSeen(d, seenId));
          }
          setModal({ type: 'story-cutscene', arcId, stageId, mode });
        }}
        onConfirmResetGame={() => {
          showOpening();
          clearSave();
          clearViews(); resetWorkspaces(v => v + 1); setVisited({habits:false, todos:false});
          setSave(null);
          setModal(null);
          setScreen('onboarding');
          notify('Progress deleted');
        }}
      /></Suspense>}


      {toast && <ToastBanner key={toast.id} message={toast.message} undo={toast.undo} />}
      {!!save.pendingPerfect && !completedTask && !lastFocusResult && !modal && <PerfectDay count={save.pendingPerfect} de={lang==="de"} close={()=>mutate(s=>{delete s.pendingPerfect})}/>}
      {completedTask && undoSnapshot && <CompletionSheet key={completedTask.key} task={{...completedTask,favored:favor===completedTask.key}} lang={lang} undoLabel={t.undo}
        from={undoSnapshot.level} to={save.level} hero={save.className} sound={save.soundEnabled}
        progress={{ before: undoSnapshot.xp, after: save.level > undoSnapshot.level ? xpNeeded(undoSnapshot.level) : save.xp, max: xpNeeded(undoSnapshot.level) }}
        onUndo={handleUndo} onClose={dismissCompletion} />}
    </div>
  );
}

function ToastBanner({ message, undo }: { message: string; undo: boolean }) {
  return (
    <div role="status" aria-live="polite"
      className={`action-feedback-position${undo ? ' undo-feedback-banner' : ''}`}>
      <div className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-[#30d158]/30 bg-[#183322]">
        <span className="grid h-5 w-5 place-items-center rounded-full bg-white text-[#153620]">
          <Check className="h-3 w-3 stroke-[3]" />
        </span>
      </div>
      <div className="min-w-0 flex-1 truncate text-[13px] font-bold text-[#f5f5f7]">
        <FormattedRewardText text={message} iconClassName="h-3.5 w-3.5" />
      </div>
    </div>
  );
}
