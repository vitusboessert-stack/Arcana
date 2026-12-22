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
import { TaskPriorityBadge } from './components/PixelWorkspace';
import { merlinRevealDuration, MerlinDialogue } from './components/MerlinDialogue';
import { addTodo, campRecap } from './engine/camp';
import { TaskChecklist } from './components/TaskFormFields';
import { reserveTaskStake, settleTaskStake } from './engine/taskExtras';
import type { TaskExtras } from './types/arcana';
import { CAMP_QUESTS, campProgress, completedChapters, writeAdventure } from './engine/adventure';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  CalendarCheck2,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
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
  dismissMerlinWeeklyTip,
  ensureValidClassWeapon,
  equipGear,
  evaluateWeeklyBoss,
  exploreRegion,
  exportSaveJson,
  getCurrentBossDef,
  getIsoWeekKey,
  getMerlinWeeklyInsight,
  claimOnboardingReward,
  hydrate,
  inferDomain,
  isHabitDue,
  shiftDate,
  isSunday,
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
  submitWeeklyReview,
  switchHeroClass,
  syncDailyQuestBoard,
  today,
  travelToRegion,
  unequipSlot,
  unlockSkillNode,
  updateHabit,
  useClassSkill,
  ensureDailyRecord,
} from './engine/game';
import { useAtmosphere } from './engine/atmosphere';
import { generateMerlinSpeech, type MerlinSpeech } from './engine/merlin';
import { sceneSounds, playSfx, setAmbientVolume, stopAmbientSoundscape, syncAmbientAudio } from './engine/sound';
import { getDomainLabel, getT, getTimeOfDayLabel } from './i18n/translations';
import { CampView } from './components/CampView';
import { FocusDungeonView, type FocusClaimResult } from './components/FocusDungeonView';
import { Modals, type ActiveModal } from './components/Modals';
import { goals, efforts } from './components/Journey';
import { OnboardingFlow } from './components/OnboardingFlow';
import { PWAInstallButton } from './components/PwaControls';
import { BossSection, AmbientPlayerCard, RealmViews } from './components/RealmViews';
import {
  DomainBadgeIcon,
  FormattedRewardText,
  RewardList,
  RewardValue,
} from './components/RewardIcons';

type AppScreen = 'start' | 'onboarding' | 'game';

const TIME_SLOT_ORDER: TimeOfDay[] = ['morning', 'day', 'evening', 'any'];

export default function App() {
  const [save, setSave] = useState<HeroSave | null>(() => {
    const loaded = loadSave();
    if (loaded) {
      resolveDays(loaded);
      persistSave(loaded);
    }
    return loaded;
  });
  const [, refreshStorage] = useState(0);
  useEffect(() => {
    function retry() {
      if (!hasPendingSave()) return;
      flushSave();
      if (!hasPendingSave()) refreshStorage(n => n + 1);
    }
    window.addEventListener('pagehide', retry);
    document.addEventListener('visibilitychange', retry);
    return () => {
      window.removeEventListener('pagehide', retry);
      document.removeEventListener('visibilitychange', retry);
    };
  }, []);
  const gameShellRef = useRef<HTMLDivElement>(null);
  const gameScrollRef = useRef<HTMLDivElement>(null);
  const [screen, setScreen] = useState<AppScreen>(() => (save ? 'game' : 'onboarding'));
  const [tab, setTab] = useState<TabId>('camp');
  const tabScrollPositions = useRef(new Map<TabId, number>());
  const [realmSection, setRealmSection] = useState<RealmSection>('');
  const [inventoryOpen, setInventoryOpen] = useState(false);
  const [campBossOpen, setCampBossOpen] = useState(false);
  const [centerWorldOnHero, setCenterWorldOnHero] = useState(false);
  const [selectedHabitDate, setSelectedHabitDate] = useState<string>();
  const habitDate = selectedHabitDate ?? today();
  const [modal, setModal] = useState<ActiveModal>(null);
  const [merlinSpeech, setMerlinSpeech] = useState<MerlinSpeech | null>(null);
  const [toast, setToast] = useState<{ message: string; undo: boolean; id: number } | null>(null);
  const toastId = useRef(0);
  const [completedTask, setCompletedTask] = useState<CompletedTask | null>(null);
  const [undoSnapshot, setUndoSnapshot] = useState<HeroSave | null>(null);
  const [focusQuestKey, setFocusQuestKey] = useState("free");
  const [lastFocusResult, setLastFocusResult] = useState<FocusClaimResult | null>(null);
  const toastTimer = useRef<number | null>(null);
  const [slotOpenOverrides, setSlotOpenOverrides] = useState<Record<string, boolean>>({});
  const [shimmerSlots, setShimmerSlots] = useState<Record<string, boolean>>({});
  const prevSlotCompleteRef = useRef<Record<string, boolean> | null>(null);
  const slotTimersRef = useRef<Record<string, number>>({});

  const atmos = useAtmosphere(save?.atmosphereMode || 'auto');
  const nature = tab === 'camp' ? 'camp' : tab === 'realm' && realmSection === 'The Grove' ? 'grove' : null;
  useEffect(() => {
    if (screen === 'game' && nature && save?.soundEnabled)
      return sceneSounds(nature, save.ambientVolume ?? .45, atmos.timePhase);
  }, [screen, nature, save?.soundEnabled, save?.ambientVolume, atmos.timePhase]);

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
    const timer = window.setInterval(check,15000);
    return ()=>clearInterval(timer);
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
    if (gameScrollRef.current) gameScrollRef.current.scrollTop = tabScrollPositions.current.get(tab) ?? 0;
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
    const duration = Math.max(10000, merlinRevealDuration(merlinSpeech.text) + 4500);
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
        const draft = cloneSave(prev);
        resolveDays(draft);
        persistSave(draft);
        return draft;
      });
    };
    const onVisibility = () => {
      if (document.visibilityState === 'visible') checkRollover();
    };
    const timer = window.setInterval(checkRollover, 15000);
    window.addEventListener('focus', checkRollover);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', checkRollover);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [screen]);

  const mutate = <T,>(
    fn: (draft: HeroSave) => T,
    opts?: { suppressRankModal?: boolean }
  ): T | undefined => {
    if (!save) return undefined;
    dismissCompletion();
    const draft = cloneSave(save);
    const result = fn(draft);
    claimOnboardingReward(draft);
    if (draft.gold > save.gold) playSfx("gold", draft.soundEnabled);
    persistSave(draft);
    setSave(draft);
    return result;
  };

  useEffect(() => {
    const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!themeColor) return;
    const mobile = window.matchMedia('(max-width: 1023px)');
    const previousColor = themeColor.content;
    const updateColor = () => {
      if (screen === 'start') themeColor.content = '#000000';
      else if (screen === 'game' && mobile.matches) themeColor.content = getComputedStyle(document.documentElement).getPropertyValue('--app-bottom-surface').trim();
      else themeColor.content = previousColor;
    };
    updateColor();
    mobile.addEventListener('change', updateColor);
    return () => {
      mobile.removeEventListener('change', updateColor);
      themeColor.content = previousColor;
    };
  }, [screen, tab, realmSection, modal?.type]);

  useLayoutEffect(() => {
    const shell = gameShellRef.current;
    const standalone = (navigator as Navigator & { standalone?: boolean }).standalone
      || window.matchMedia('(display-mode: standalone)').matches;
    if (!shell || !standalone || !/iPhone/.test(navigator.userAgent)) return;

    shell.setAttribute('data-iphone-standalone', '');
    const viewport = window.visualViewport;
    const syncHeight = () => {
      if (viewport && viewport.scale !== 1) return;
      const height = Math.min(window.innerHeight, viewport?.height ?? window.innerHeight);
      if (height <= 0) return;
      // Some installed iPhones reserve a strip below the visible WebKit area.
      const gap = Math.max(0, window.screen.height - height);
      shell.style.setProperty('--visible-app-height', `${height}px`);
      shell.style.setProperty('--bottom-gap', `${gap}px`);
    };
    syncHeight();
    viewport?.addEventListener('resize', syncHeight);
    window.addEventListener('resize', syncHeight);
    window.addEventListener('pageshow', syncHeight);
    return () => {
      viewport?.removeEventListener('resize', syncHeight);
      window.removeEventListener('resize', syncHeight);
      window.removeEventListener('pageshow', syncHeight);
      shell.style.removeProperty('--visible-app-height');
      shell.style.removeProperty('--bottom-gap');
      shell.removeAttribute('data-iphone-standalone');
    };
  }, [screen]);

  const lang = save?.language || 'en';
  const t = getT(lang);

  const handleUndo = () => {
    if (!undoSnapshot) return;
    const restored = cloneSave(undoSnapshot);
    persistSave(restored);
    setSave(restored);
    setUndoSnapshot(null);
    setMerlinSpeech(null);
    setModal((current) => current?.type === 'rank-up' ? null : current);
    notify(t.undone, true);
  };

  if (screen === 'start') {
    const enter = () => {
      if (save) {
        mutate((draft) => resolveDays(draft));
        setTab('camp');
        setScreen('game');
      } else {
        setScreen('onboarding');
      }
    };
    return (
      <button type="button" onClick={enter} className="welcome-scene"
        aria-label={save
          ? (lang === 'de' ? 'Arcana öffnen' : 'Open Arcana')
          : (lang === 'de' ? 'Abenteuer beginnen' : 'Begin Your Journey')}>
        <span className="welcome-mark" aria-hidden="true" />
        <span className="absolute bottom-16 text-sm font-semibold text-white">{save ? (lang === 'de' ? 'Arcana öffnen' : 'Open Arcana') : (lang === 'de' ? 'Abenteuer beginnen' : 'Begin Your Journey')}</span>
      </button>
    );
  }

  if (screen === 'onboarding' || !save) {
    return (
      <>
        <OnboardingFlow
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
        />
        {toast && <ToastBanner key={toast.id} message={toast.message} undo={toast.undo} />}
      </>
    );
  }

  const completeHabitWithUndo = (habitId: string, mode?: 'full' | 'minimal', effort?: 'A'|'B'|'C') => {
    const habit = save.habits.find(({ id }) => id === habitId);
    if (!mode && habit?.minimalGoal) {
      setModal({ type: 'habit-complete', habit });
      return;
    }
    if (save.journey?.effort===3 && !effort) {
      rate({id:habitId, mode});
      return;
    }
    const snapshot = cloneSave(save);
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
    });
    if (out) {
      const { res, speech, streak, event } = out;
      if (res.leveledUp || event || (streak && streak % 7 === 0)) setMerlinSpeech(speech);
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
      showCompletion({
        key: `habit:${habitId}`, perfectDay: out.perfectDay, title: habit?.title ?? '', xp: res.xp, gold: res.gold, event, streak, domainReward: res.domainReward,
        details: [extras, mode === 'minimal' && (lang === 'de' ? 'Minimalziel' : 'Minimum goal')].filter(Boolean).join(' · '),
      }, snapshot);
    }
  };

  const completeTodoWithUndo = (todoId: string) => {
    const snapshot = cloneSave(save);
    const out = mutate((d) => {
      const res = completeTodo(d, todoId);
      return res.ok ? { res, event: awardCompletionEvent(d, `todo:${todoId}`) } : null;
    });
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
      showCompletion({
        key: `todo:${todoId}`, title: save.todos.find(({ id }) => id === todoId)?.title ?? '',
        xp: res.xp, gold: res.gold, event, domainReward: res.domainReward, details: [extras].filter(Boolean).join(' · '),
      }, snapshot);
    }
  };

  const dueHabits = save.habits.filter((h) => isHabitDue(h));
  const viewedHabits = save.habits.filter(habit => isHabitDue(habit,habitDate));

  const renderSlotIcon = (slot: TimeOfDay) => {
    if (slot === 'morning') return <FilledIcon name="sun" className="h-3.5 w-3.5 text-[#eab949]" />;
    if (slot === 'day') return <FilledIcon name="sun" className="h-3.5 w-3.5 text-[#ffd679]" />;
    if (slot === 'evening') return <FilledIcon name="moon" className="h-3.5 w-3.5 text-[#b993ff]" />;
    return <Clock className="h-3 w-3 text-[#8e8e93]" strokeWidth={1.8} />;
  };


  const needsSundayReview =
    isSunday() && save.weeklyReview?.lastReviewedWeek !== getIsoWeekKey();

  const navItems: { id: TabId; label: string }[] = [
    { id: 'habits', label: t.navHabits },
    { id: 'todos', label: t.navTodos },
    { id: 'camp', label: 'Camp' },
    { id: 'focus', label: t.navFocus },
    { id: 'realm', label: t.navRealm },
  ];

  const openRealmSection = (section: RealmSection) => {
    if (section === "Equipment") { setInventoryOpen(true); return; }
    setCenterWorldOnHero(false);
    setRealmSection(section);
  };

  const handleTabSwitch = (nextTab: TabId, questKey = "free") => {
    if (nextTab === "focus") setFocusQuestKey(questKey);
    if (tab !== nextTab) {
      if (gameScrollRef.current) tabScrollPositions.current.set(tab, gameScrollRef.current.scrollTop);
      setTab(nextTab);
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
    setRealmSection('');
  };

  const pageTitle = navItems.find((item) => item.id === tab)?.label;

  const openCampDestination = (section: RealmSection) => {
    if (section === "Equipment") { setInventoryOpen(true); return; }
    if (section === 'Boss' && tab === 'camp') {
      setCampBossOpen(true);
      return;
    }
    handleTabSwitch('realm');
    openRealmSection(section);
  };

  const openStoryCutscene: NonNullable<Parameters<typeof BossSection>[0]['onOpenCutscene']> = (arcId, stageId, mode = 'stage') => {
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

  const handleQuickAdd = () => {
    if (tab === 'camp' || tab === 'focus') openCampDestination('Settings');
    else if (tab === 'habits') setModal({ type: 'habit-add' });
    else if (tab === 'todos') setModal({ type: 'todo-add' });
    else setModal({ type: 'avatar-edit' });
  };

  return (
    <div ref={gameShellRef} className={`game-shell w-full max-w-full lg:min-h-dvh ${tab === 'camp' ? 'lg:pb-4' : 'lg:pb-14'}`}>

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
                onClick={() => handleTabSwitch(item.id)}
                className={`shrink-0 whitespace-nowrap rounded-full px-4 py-1.5 transition-colors ${
                  tab === item.id
                    ? 'bg-[#f5f5f7] font-semibold text-[#111113]'
                    : 'text-[#aaaab1] hover:text-[#f5f5f7]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <PWAInstallButton lang={lang} variant="compact" />
            <button
              type="button"
              onClick={() => setModal({ type: 'resolve-preview' })}
              className="min-h-[36px] shrink-0 whitespace-nowrap rounded-full border border-white/[0.08] bg-[#18181b] px-4 py-1.5 text-xs font-semibold text-[#f5f5f7] transition-colors hover:bg-[#242429]"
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
            <div className="task-header-actions">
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
            </div>
          </header>
        )}

        {/* Active Tab Workspace */}
        <main key={tab} className={`min-w-0 section-enter${tab === 'camp' || tab === 'focus' ? ' relative z-[1]' : ''}`}>
          {tab === 'camp' && (
            <CampView save={save}
              updatePlan={fn => mutate(fn)}
              blocked={!!modal || campBossOpen}
              onMerlinReviewDismissed={(date) => mutate((draft) => {
                (draft.campPlanning ??= {}).merlinReviewDismissedDate = date;
              })}
              onOpenRealm={openCampDestination}
              onResume={() => handleTabSwitch('focus')}
              onPrepareTask={key => handleTabSwitch('focus', key)}
              onOpenInventory={() => setInventoryOpen(true)}
              onChangeAtmosphere={(mode) => {
                mutate((draft) => {
                  draft.atmosphereMode = mode;
                });
              }}
              onStrike={() => setModal({ type: 'resolve-preview' })}
              atmosphereAudioCard={<AmbientPlayerCard lang={lang} enabled={Boolean(save.ambientEnabled)}
                trackId={ambientTrackId} volume={ambientVolume} onToggle={toggleAmbient}
                onSelectTrack={selectAmbientTrack} onChangeVolume={changeAmbientVolume} />}
            />
          )}

          {tab === 'camp' && campBossOpen && (
            <CompanionMotionSheet label={lang === 'de' ? 'Boss-Begegnung' : 'Boss encounter'}
              className="companion-sheet camp-boss-sheet" onClose={() => setCampBossOpen(false)}>
              {dismiss => (
                <BossSection fullFigure save={save} onBack={() => dismiss()}
                  onOpenResolve={() => dismiss(() => setModal({ type: 'resolve-preview' }))}
                  onOpenCutscene={(...args) => dismiss(() => openStoryCutscene(...args))} />
              )}
            </CompanionMotionSheet>
          )}

          {tab === 'habits' && (
            <section className="space-y-5 habit-workspace">
              <HabitCalendar date={habitDate} today={today()} lang={lang} onDate={(date) => setSelectedHabitDate(date === today() ? undefined : date)}
                onRank={() => openCampDestination('Achievements')} onAdd={handleQuickAdd} />
              {habitDate !== today() ? (
                <div className="habit-history-list">
                  {viewedHabits.length ? viewedHabits.map(habit => {
                    const status = habit.doneDates.includes(habitDate) ? (lang==='de'?'Erledigt':'Completed')
                      : habit.slips.includes(habitDate) ? (lang==='de'?'Rückfall erfasst':'Slip recorded')
                      : habitDate>today() ? (lang==='de'?'Geplant':'Scheduled') : (lang==='de'?'Kein Eintrag':'No entry');
                    return <div key={habit.id}><strong>{habit.title}</strong><span>{status}</span></div>;
                  }) : <p>{lang==='de'?'Für diesen Tag sind keine Habits geplant.':'No habits scheduled for this date.'}</p>}
                </div>
              ) : <>
              {/* Sunday Weekly Review Prompt */}
              {needsSundayReview && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.1] bg-[#18181b] p-4">
                  <div className="flex items-center gap-3">
                    <CalendarCheck2 className="h-5 w-5 shrink-0 text-[#f5f5f7]" />
                    <div>
                      <p className="text-sm font-semibold text-[#f5f5f7]">{t.sundayReviewReady}</p>
                      <p className="text-xs text-[#8e8e93]">{t.sundayReviewDesc}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setTab('realm');
                      setRealmSection('Weekly Review');
                    }}
                    className="min-h-[36px] rounded-full bg-[#f5f5f7] px-4 py-1.5 text-xs font-semibold text-[#111113] hover:bg-white"
                  >
                    {t.openReview}
                  </button>
                </div>
              )}

              {/* Monday Login Merlin Weekly Insight Card (once per week until dismissed) */}
              {new Date().getDay() === 1 &&
                save.merlinWeeklyTipDismissedWeek !== getIsoWeekKey() &&
                save.habits.length > 0 &&
                (() => {
                  const insight = getMerlinWeeklyInsight(save, lang);
                  return (
                    <MerlinDialogue
                      translucent
                      title={lang === 'de' ? 'Merlins Montags-Tipp' : "Merlin's Monday Insight"}
                      text={`${insight.headline} ${insight.analysis} ${insight.actionTip}`}
                      emphasis={insight.weakestDayName || insight.headline}>
                      <button type="button" onClick={() => mutate((draft) => dismissMerlinWeeklyTip(draft))}
                        className="mt-1 min-h-8 text-xs font-semibold text-[#d9c7e9]">
                        {lang === 'de' ? 'Tipp schließen' : 'Dismiss insight'}
                      </button>
                    </MerlinDialogue>
                  );
                })()}

              {merlinSpeech && (
                <MerlinDialogue title={merlinSpeech.title} text={merlinSpeech.text} emphasis={merlinSpeech.emphasis}>
                  {merlinSpeech.tip && <p className="mt-1.5 text-xs text-[#b8abdb]">{merlinSpeech.tip}</p>}
                  <button type="button" className="mt-1 min-h-8 text-xs font-semibold text-[#d9c7e9]"
                    onClick={() => setMerlinSpeech(null)}>{lang === 'de' ? 'Verstanden' : 'Got it'}</button>
                </MerlinDialogue>
              )}

              {/* Minimal Habit Cards Grouped by Time of Day */}
              {dueHabits.length > 0 ? (
                <div className="space-y-[var(--ui-section-gap)]">
                  {TIME_SLOT_ORDER.filter(slot => dueHabits.some(h => (h.timeOfDay || 'any') === slot)).map((slot) => {
                    const slotHabits = dueHabits.filter((h) => (h.timeOfDay || 'any') === slot);
                    const slotGood = slotHabits.filter((h) => h.kind === 'good');
                    const slotDoneCount = slotGood.filter((h) => h.doneDates.includes(today())).length;
                    const isSlotComplete = slotGood.length > 0 && slotDoneCount === slotGood.length;
                    const slotKey = `habit:${slot}`;
                    const isShimmering = Boolean(shimmerSlots[slotKey]);
                    const isCollapsed = slotKey in slotOpenOverrides ? !slotOpenOverrides[slotKey] : false;

                    return (
                      <div
                        key={slot}
                        className="relative overflow-hidden rounded-2xl transition-all duration-500"
                      >
                        {isShimmering && (
                          <div
                            aria-hidden="true"
                            className="animate-section-gold-shimmer pointer-events-none absolute inset-0 z-10"
                          />
                        )}
                        <div className={`flex items-center justify-between px-1 ${isCollapsed ? 'py-0.5' : 'mb-2'}`}>
                          {isSlotComplete ? (
                            <button
                              type="button"
                              aria-expanded={!isCollapsed}
                              onClick={() =>
                                setSlotOpenOverrides((curr) => ({
                                  ...curr,
                                  [slotKey]: isCollapsed,
                                }))
                              }
                              className="ui-touch flex w-full items-center justify-between gap-2 text-left"
                            >
                              <div className="flex min-w-0 items-center gap-2">
                                {renderSlotIcon(slot)}
                                <h3 className="ui-section-label text-[#f5f5f7]">
                                  {getTimeOfDayLabel(slot, lang)}
                                </h3>
                                <span className="inline-flex items-center gap-1 rounded-full border border-[#30d158]/35 bg-[#30d158]/15 px-2 py-0.5 text-[10px] font-semibold text-[#30d158]">
                                  <Check className="h-2.5 w-2.5 stroke-[2.8]" />
                                  {lang === 'de' ? 'Fertig für heute' : 'Done for today'}
                                </span>
                              </div>
                              <span className="flex shrink-0 items-center gap-1.5 font-mono-num text-[11px] font-semibold text-[#30d158]">
                                <span>{`${slotDoneCount}/${slotGood.length}`}</span>
                                <ChevronDown
                                  className={`h-3.5 w-3.5 transition-transform duration-300 ${
                                    isCollapsed ? '-rotate-90' : 'rotate-0'
                                  }`}
                                />
                              </span>
                            </button>
                          ) : (
                            <>
                              <div className="flex items-center gap-2">
                                {renderSlotIcon(slot)}
                                <h3 className="ui-section-label text-[#f5f5f7]">
                                  {getTimeOfDayLabel(slot, lang)}
                                </h3>
                              </div>
                              <span className="font-mono-num text-[11px] font-semibold text-[#636369]">
                                {slotGood.length > 0 ? `${slotDoneCount}/${slotGood.length}` : slotHabits.length}
                              </span>
                            </>
                          )}
                        </div>

                        <div
                          className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                            isCollapsed ? 'grid-rows-[0fr] opacity-0' : 'grid-rows-[1fr] opacity-100'
                          }`}
                        >
                          <div className="overflow-hidden">
                            <div className="grid gap-[var(--ui-card-gap)]">
                              {slotHabits.map((h) => {
                                const isGood = h.kind === 'good';
                                const done = h.doneDates.includes(today());
                                const slipped = h.slips.includes(today());
                                const priority = h.priority || 'B';
                                const domain = h.domain || inferDomain(h.title);

                                return (
                                  <div key={h.id}>
                                  <div
                                    className="habit-task-card bg-[#19191c] transition-colors hover:bg-[#1d1d22]"
                                  >
                                    <button type="button" className="habit-task-edit ui-touch" onClick={() => setModal({ type: 'habit-edit', habit: h })}>
                                      <HabitArt title={h.title} domain={domain} />
                                      <span className="min-w-0 flex-1">
                                        <span className={`compact-task-title block truncate ${done ? 'text-[#8e8e93]' : 'text-[#f5f5f7]'}`}>{h.title}</span>
                                        <span className="task-row-meta">
                                          <DomainBadgeIcon domain={domain} label={getDomainLabel(domain, lang)} />
                                          <span aria-hidden="true">·</span>
                                          <TaskPriorityBadge priority={priority} label={t.priorityShort} />
                                          {h.minimalDates?.includes(today()) && (
                                            <span className="truncate text-[#cba9e8]">{lang === 'de' ? 'Minimalziel erreicht' : 'Minimum goal reached'}</span>
                                          )}
                                        </span>
                                      </span>
                                    </button>
                                    <button
                                      type="button"
                                      disabled={isGood ? done : slipped}
                                      onClick={() => {
                                        if (isGood) {
                                          completeHabitWithUndo(h.id);
                                        } else {
                                          const out = mutate((d) => {
                                            const slipRes = recordSlip(d, h.id);
                                            if (!slipRes.ok) return null;
                                            const speech = generateMerlinSpeech(d, 'bad-habit-slip', {
                                              title: h.title,
                                              bossHpAfter: d.bossHp,
                                              bossName: getCurrentBossDef(d).name,
                                            });
                                            return { slipRes, speech };
                                          });
                                          if (out?.slipRes.ok) {
                                            setMerlinSpeech(out.speech);
                                            playSfx('slip', save.soundEnabled);
                                            notify(
                                              lang === 'de'
                                                ? `Ausrutscher · −${out.slipRes.rankXpLost} Rang-XP · Boss gestärkt`
                                                : `Slip logged · −${out.slipRes.rankXpLost} Rank XP · Boss strengthened`
                                            );
                                          }
                                        }
                                      }}
                                      aria-label={
                                        isGood
                                          ? `Complete ${h.title}`
                                          : `Log slip on ${h.title}`
                                      }
                                      className="ui-touch grid shrink-0 place-items-center"
                                    >
                                      {isGood ? (
                                        <span
                                          className={`habit-task-check grid place-items-center rounded-md border transition-all ${
                                            done
                                              ? 'border-white bg-white text-[#111114] shadow-[0_0_12px_rgba(255,255,255,0.22)]'
                                              : 'border-white/[0.16] bg-white/[0.08] text-transparent hover:border-white/35 hover:bg-white/[0.14]'
                                          }`}
                                        >
                                          {done && <Check className={`h-3.5 w-3.5 stroke-[3] ${completedTask?.key === `habit:${h.id}` ? 'animate-check-pop' : ''}`} />}
                                        </span>
                                      ) : (
                                        <span
                                          className={`habit-task-check grid place-items-center rounded-md border transition-all ${
                                            slipped
                                              ? 'border-[#eab949]/60 bg-[#eab949]/20 text-[#eab949]'
                                              : 'border-white/[0.14] bg-white/[0.06] text-[#8e8e93] hover:border-[#eab949]/50 hover:text-[#eab949]'
                                          }`}
                                        >
                                          <Minus className="h-3 w-3 stroke-[2.5]" />
                                        </span>
                                      )}
                                    </button>
                                  </div>
                                  {h.steps && h.steps.length > 0 && <TaskChecklist steps={h.steps} day={today()} de={lang === 'de'}
                                    onToggle={index => mutate(d => {
                                      const step = d.habits.find(item => item.id === h.id)?.steps?.[index];
                                      if (step) step.checkedOn = step.checkedOn === today() ? undefined : today();
                                    })} />}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {dueHabits.length === 0 && (
                    <div className="rounded-2xl border border-dashed border-white/[0.1] bg-[#18181b] p-6 text-center text-xs text-[#8e8e93]">
                      {t.noHabitsTitle}
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-white/[0.1] bg-[#18181b] p-8 text-center">
                  <h3 className="text-lg font-semibold text-[#f5f5f7]">{t.noHabitsTitle}</h3>
                  <p className="mt-1 text-sm text-[#8e8e93]">{t.noHabitsDesc}</p>
                  <button
                    type="button"
                    onClick={() => setModal({ type: 'habit-add' })}
                    className="mt-4 min-h-[40px] rounded-full bg-[#f5f5f7] px-5 py-2 text-xs font-semibold text-[#111113] hover:bg-white"
                  >
                    {t.createHabitBtn}
                  </button>
                </div>
              )}

              </>}
            </section>
          )}

          {tab === 'todos' && (
            <section className="space-y-[var(--ui-section-gap)]">
              <TodoWorkspace save={save} onAdd={handleQuickAdd}
                onEdit={(todo) => setModal({type:'todo-edit',todo})} onComplete={completeTodoWithUndo} onToggleStep={(id, index) => mutate(d => {
                  const step = d.todos.find(todo => todo.id === id)?.steps?.[index];
                  if (step) step.checkedOn = step.checkedOn ? undefined : today();
                })}
                settings={<div className="space-y-3">
              {/* Daily To-Do Reset Info & Mode Switcher */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-[#18181b] px-4 py-3">
                <div className="flex items-center gap-2.5 text-xs text-[#8e8e93]">
                  <RotateCcw className="h-3.5 w-3.5 shrink-0 text-[#d1d1d6]" />
                  <span>
                    {lang === 'de'
                      ? 'To-Dos werden täglich beim Tageswechsel zurückgesetzt:'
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
                          active ? 'bg-[#f5f5f7] text-[#111113]' : 'text-[#aaaab1] hover:text-[#f5f5f7]'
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
            />
          )}

          {tab === 'realm' && (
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
              onBack={() => openRealmSection('')}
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
                mutate((d) => equipGear(d, id, d.costumeMode));
                playSfx('equip', save.soundEnabled);
                notify('Gear equipped onto avatar');
              }}
              onSetActivePet={(petId) => mutate((draft) => {
                syncCompanions(draft);
                if (petId === null || draft.pets.some((pet) => pet.id === petId)) draft.activePetId = petId;
              })}
              onOpenResolveDay={() => setModal({ type: 'resolve-preview' })}
              onJoinWeeklyChallenge={(id) => {
                if (mutate((d) => joinWeeklyChallenge(d, id))) {
                  playSfx('quest', save.soundEnabled);
                  notify(lang === 'de' ? 'Wochen-Challenge angenommen · +25 Gold' : 'Weekly challenge joined · +25 Gold');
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
                  notify(lang === 'de' ? 'Tages-Challenge angenommen · +15 Gold' : 'Daily challenge joined · +15 Gold');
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
              onJournalNote={(date, note) => mutate(draft => {
                ensureDailyRecord(draft, date).note = note;
              })}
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
                  notify(lang === 'de' ? 'Auftrag zu deinen To-Dos hinzugefügt' : 'Quest added to your to-dos');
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
              onEvaluateWeeklyBoss={() => {
                const res = mutate((d) => evaluateWeeklyBoss(d));
                if (res?.ok) {
                  playSfx('level', save.soundEnabled);
                  notify(
                    `Weekly Boss ${res.victory ? 'Defeated' : 'Evaluated'}! +${res.xp} XP · +${res.gold} Gold`
                  );
                } else {
                  notify('Weekly Boss evaluates on Sunday or upon defeat');
                }
              }}
              onSaveWeeklyReview={(goals) => {
                const res = mutate((d) => submitWeeklyReview(d, goals));
                if (res?.ok) {
                  playSfx(res.leveledUp ? 'level' : 'quest', save.soundEnabled);
                  notify(
                    res.xp > 0
                      ? `Weekly Review saved! +${res.xp} XP · +${res.gold} Gold`
                      : 'Weekly goals updated!'
                  );
                } else {
                  notify(t.sundayOnlyGoalsNotice);
                }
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
                  playSfx('equip', save.soundEnabled);
                  notify('Cosmetic purchased & equipped');
                } else {
                  notify('Not enough Gold');
                }
              }}
              onActivateCosmetic={(id) => {
                mutate((d) => activateCosmetic(d, id));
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
              onReplayOnboarding={() => setScreen('onboarding')}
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
                  persistSave(restored);
                  setSave(restored);
                  setTab('habits');
                  setRealmSection('');
                  notify(`Restored adventure of ${restored.name}`);
                } catch {
                  notify('Invalid or unsupported save file');
                }
              }}
              onGoStart={() => setScreen('start')}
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
            </NavigationPages>
          )}
        </main>
      </div>
      </div>

      {hasPendingSave() && <button className="storage-warning" role="alert" onClick={() => {
        flushSave();
        refreshStorage(n => n + 1);
      }}>{lang === 'de' ? 'Nicht gespeichert. Speicher prüfen und erneut versuchen.' : 'Not saved. Check storage and tap to retry.'}</button>}
      <nav className="pixel-dock z-30 px-3 pt-1.5 shadow-[0_-8px_24px_#0d0d0f66] lg:hidden">
        <div className="mx-auto grid max-w-md grid-cols-5 items-center gap-1">
          {navItems.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleTabSwitch(item.id)}
                aria-label={item.label}
                aria-current={active ? 'page' : undefined}
                className={`section-trigger ui-touch flex flex-col items-center justify-center gap-1 rounded-full py-1 ${
                  active ? 'text-[var(--arcana-lavender)]' : 'text-[#aaaab1] hover:text-[#f5f5f7]'
                }`}
              >
                <FilledIcon name={item.id} className="ui-dock-icon" />
                <span className="ui-dock-label whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {inventoryOpen && <InventorySheet save={save} close={() => setInventoryOpen(false)}
        chest={() => { setInventoryOpen(false); setModal({ type: 'inventory' }); }}
        toggleCostume={() => mutate(d => { d.costumeMode = !d.costumeMode; })}
        takeOff={slot => { mutate(d => unequipSlot(d, slot, d.costumeMode)); playSfx("equip", save.soundEnabled); }}
        equip={id => { if (mutate(d => equipGear(d, id, d.costumeMode))) playSfx("equip", save.soundEnabled); }}
        use={id => mutate(d => useSupply(d, id))?.msg ?? ""} />}

      {rating && <CompanionMotionSheet label="Habit effort" className="journey-sheet" onClose={()=>rate(undefined)}>
        {dismiss=><><h2>How hard was it today?</h2>
        <footer>{(['C','B','A'] as const).map((v,i)=><button key={v} onClick={()=>dismiss(()=>completeHabitWithUndo(rating.id,rating.mode,v))}>{['Small','Medium','Large'][i]}</button>)}</footer></>}
      </CompanionMotionSheet>}
      <Modals
        modal={modal}
        save={save}
        onClose={() => setModal(null)}
        onViewProfile={() => { setModal(null); setTab('realm'); openRealmSection('Profile'); }}
        onCreateHabit={(title, kind, rhythm, everyDays, weekdays, priority, domain, timeOfDay, minimalGoal, extras) => {
          const created = mutate(d => {
            const taskExtras: TaskExtras = { description: extras.description, steps: extras.steps };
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
          mutate(d => {
            updateHabit(d, id, title, kind, rhythm, everyDays, weekdays, priority, domain, timeOfDay, minimalGoal);
            const habit = d.habits.find(h => h.id === id);
            if (habit) Object.assign(habit, { description: extras.description, steps: extras.steps });
          });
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
            const taskExtras: TaskExtras = { description: extras.description, steps: extras.steps };
            const stakeDay = dueDate > today() ? dueDate : today();
            if (extras.stakeChoice && !reserveTaskStake(d, taskExtras, extras.stakeChoice, stakeDay)) return false;
            addTodo(d, title, dueDate, priority, domain, timeOfDay, effort);
            Object.assign(d.todos[0], taskExtras);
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
          mutate((d) => {
            const item = d.todos.find((t) => t.id === id);
            if (item) {
              item.title = title;
              item.dueDate = dueDate;
              item.effort = effort;
              item.description = extras.description;
              item.steps = extras.steps;
              item.priority = priority;
              item.domain = domain;
              item.timeOfDay = timeOfDay;
              syncDailyQuestBoard(d);
            }
          });
          setModal(null);
          notify(lang === 'de' ? 'Aufgabe aktualisiert' : 'To-Do updated');
        }}
        onDeleteTodo={(id) => {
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
          mutate((d) => equipGear(d, itemId, d.costumeMode));
          playSfx('equip', save.soundEnabled);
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
          setTab('realm');
          setRealmSection('Market');
        }}
        onToggleInventoryItem={(itemId, currentlyEquipped, slot) => {
          if (currentlyEquipped) {
            mutate((d) => unequipSlot(d, slot, d.costumeMode));
            notify(lang === 'de' ? `${slot} abgelegt` : `${slot} unequipped`);
          } else {
            mutate((d) => equipGear(d, itemId, d.costumeMode));
            playSfx('equip', save.soundEnabled);
            notify(lang === 'de' ? 'Ausrüstung angelegt' : 'Gear equipped');
          }
        }}
        onActivateCosmetic={(id) => {
          mutate((d) => activateCosmetic(d, id));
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
          clearSave();
          setSave(null);
          setModal(null);
          setScreen('onboarding');
          notify('Progress deleted');
        }}
      />


      {toast && <ToastBanner key={toast.id} message={toast.message} undo={toast.undo} />}
      {completedTask && undoSnapshot && <CompletionSheet task={completedTask} lang={lang} undoLabel={t.undo}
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
