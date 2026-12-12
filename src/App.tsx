import { CompletionSheet, type CompletedTask } from './components/CompletionSheet';
import { awardCompletionEvent } from './engine/completionEvents';
import { HabitCalendar } from './components/HabitCalendar';
import { TodoWorkspace } from './components/TodoWorkspace';
import { useInteractionSound } from './components/useInteractionSound';
import { expeditionProgress } from './world/expedition';
import { prepareWorldEntry } from './world/entry';
import { acceptAtlasContract, discoverAtlasPlace, reportAtlasContract } from './world/progress';
import { TaskPriorityBadge, WorkGlyph, WorkspaceChestIcon, WorkspaceMapIcon } from './components/PixelWorkspace';
import { CampView } from './components/CampView';
import { merlinRevealDuration, MerlinDialogue } from './components/MerlinDialogue';
import { addTodo, importCampQuests } from './engine/camp';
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
  CLASS_COLORS,
  STORE_KEY,
  type AvatarConfig,
  type ClassName,
  type EquipSlot,
  type HeroSave,
  type HomeRoomId,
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
  ascendHome,
  buyCosmetic,
  buyHomeFurniture,
  buyHomeMasterwork,
  buyItem,
  buyPetTreats,
  buyQuestItemWithDetail,
  cancelFocusSession,
  claimDailyChallenge,
  claimOnboardingWishPet,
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
  feedPet,
  getCurrentBossDef,
  getIsoWeekKey,
  getMerlinWeeklyInsight,
  getOnboardingTasks,
  hatchEgg,
  hydrate,
  inferDomain,
  isHabitDue,
  shiftDate,
  isSunday,
  joinDailyChallenge,
  joinWeeklyChallenge,
  loadSave,
  markCutsceneSeen,
  migrateV1,
  persistSave,
  recordSlip,
  renameHome,
  renamePet,
  resolveDays,
  selectClassSpecialization,
  selectStoryArc,
  setTodoPriority,
  setTodoResetMode,
  startFocusSession,
  submitWeeklyReview,
  switchHeroClass,
  syncDailyQuestBoard,
  today,
  travelToRegion,
  unequipSlot,
  unlockSkillNode,
  updateHabit,
  upgradeHomeRoom,
  useClassSkill,
  xpNeeded,
  type DayResolutionSummary,
} from './engine/game';
import { useAtmosphere } from './engine/atmosphere';
import { generateMerlinSpeech, type MerlinSpeech } from './engine/merlin';
import { playSfx, setAmbientVolume, stopAmbientSoundscape, syncAmbientAudio } from './engine/sound';
import { getDomainLabel, getT, getTimeOfDayLabel } from './i18n/translations';
import { FocusDungeonView, type FocusClaimResult } from './components/FocusDungeonView';
import { Modals, type ActiveModal } from './components/Modals';
import { OnboardingFlow } from './components/OnboardingFlow';
import { OfflineIndicator, PWAInstallButton } from './components/PwaControls';
import { AmbientPlayerCard, RealmViews } from './components/RealmViews';
import {
  DomainBadgeIcon,
  FormattedRewardText,
  RewardList,
  RewardValue,
} from './components/RewardIcons';

type AppScreen = 'splash' | 'start' | 'onboarding' | 'game';

const TIME_SLOT_ORDER: TimeOfDay[] = ['morning', 'day', 'evening', 'any'];

export default function App() {
  const pendingRolloverRef = useRef<DayResolutionSummary | null>(null);
  const [save, setSave] = useState<HeroSave | null>(() => {
    const loaded = loadSave();
    if (loaded) {
      const summary = resolveDays(loaded);
      if (summary) {
        pendingRolloverRef.current = summary;
      }
      persistSave(loaded);
    }
    return loaded;
  });
  const gameShellRef = useRef<HTMLDivElement>(null);
  const gameScrollRef = useRef<HTMLDivElement>(null);
  const [screen, setScreen] = useState<AppScreen>(() => (save ? 'splash' : 'start'));
  const previousLevel = useRef(save?.level);
  const [levelUp, setLevelUp] = useState<{ level: number; color: string } | null>(null);
  const heroLevel = save?.level;
  const heroClass = save?.className;

  useEffect(() => {
    const before = previousLevel.current;
    previousLevel.current = heroLevel;
    if (screen !== 'game' || heroLevel === undefined || (before !== undefined && heroLevel < before)) {
      setLevelUp(null);
    } else if (before !== undefined && heroLevel > before && heroClass) {
      setLevelUp({ level: heroLevel, color: CLASS_COLORS[heroClass] });
    }
  }, [screen, heroLevel, heroClass]);

  useEffect(() => {
    if (!levelUp) return;
    const timer = window.setTimeout(() => setLevelUp(null), 2000);
    return () => window.clearTimeout(timer);
  }, [levelUp]);

  const [tab, setTab] = useState<TabId>('camp');
  const journeyRequest = useRef<symbol | undefined>(undefined);
  useEffect(() => {
    if (screen === 'game' && tab === 'camp') void prepareWorldEntry().catch(() => {});
    return () => { journeyRequest.current = undefined; };
  },[screen,tab]);
  const [realmSection, setRealmSection] = useState<RealmSection>('');
  const [centerWorldOnHero, setCenterWorldOnHero] = useState(false);
  const [selectedHabitDate, setSelectedHabitDate] = useState<string>();
  const habitDate = selectedHabitDate ?? today();
  const [modal, setModal] = useState<ActiveModal>(null);
  const [merlinSpeech, setMerlinSpeech] = useState<MerlinSpeech | null>(null);
  const [toast, setToast] = useState<string>('');
  const [completedTask, setCompletedTask] = useState<CompletedTask | null>(null);
  const [undoSnapshot, setUndoSnapshot] = useState<HeroSave | null>(null);
  const [focusNowMs, setFocusNowMs] = useState(() => Date.now());
  const [lastFocusResult, setLastFocusResult] = useState<FocusClaimResult | null>(null);
  const toastTimer = useRef<number | null>(null);
  const [slotOpenOverrides, setSlotOpenOverrides] = useState<Record<string, boolean>>({});
  const [shimmerSlots, setShimmerSlots] = useState<Record<string, boolean>>({});
  const prevSlotCompleteRef = useRef<Record<string, boolean> | null>(null);
  const slotTimersRef = useRef<Record<string, number>>({});

  const atmos = useAtmosphere(save?.atmosphereMode || 'auto');

  const notify = (msg: string) => {
    setToast(msg);
    setCompletedTask(null);
    setUndoSnapshot(null);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(''), 2800);
  };

  const showCompletion = (task: CompletedTask, snapshot: HeroSave) => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    setToast('');
    setUndoSnapshot(snapshot);
    setCompletedTask(task);
  };

  const dismissCompletion = () => {
    setCompletedTask(null);
    setUndoSnapshot(null);
  };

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

  useInteractionSound(screen === 'game' && Boolean(save?.soundEnabled));

  const onWorldMap = tab === 'realm' && realmSection === 'World Map';
  useEffect(() => {
    if (!save || screen !== 'game') {
      stopAmbientSoundscape();
      return;
    }
    const effectiveTrack = onWorldMap ? 'forest-path' : save.ambientAutoWeather
      ? atmos.recommendedTrack
      : save.ambientTrack || 'guild-hall';
    const volume = typeof save.ambientVolume === 'number' ? save.ambientVolume : 0.45;
    syncAmbientAudio(
      Boolean(save.ambientEnabled),
      effectiveTrack,
      onWorldMap ? volume * .68 : volume
    );
  }, [
    screen,
    save?.ambientEnabled,
    save?.ambientTrack,
    save?.ambientVolume,
    save?.ambientAutoWeather,
    atmos.recommendedTrack,
    onWorldMap,
  ]);

  useEffect(() => {
    if (screen !== 'game' || !save?.focus?.active) return;
    setFocusNowMs(Date.now());
    const id = window.setInterval(() => setFocusNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [screen, Boolean(save?.focus?.active)]);

  // Auto-rollover check when app regains focus or midnight passes while open
  useEffect(() => {
    if (screen !== 'game') return;
    const checkRollover = () => {
      setSave((prev) => {
        if (!prev || prev.lastDay === today()) return prev;
        const draft = cloneSave(prev);
        const summary = resolveDays(draft);
        persistSave(draft);
        if (summary) {
          setModal({ type: 'resolution-summary', summary });
        }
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
    const prevHighestRank = save.highestRankIndex ?? 0;
    const draft = cloneSave(save);
    const result = fn(draft);
    persistSave(draft);
    setSave(draft);
    if (!opts?.suppressRankModal && (draft.highestRankIndex ?? 0) > prevHighestRank) {
      const reachedIdx = draft.highestRankIndex ?? 0;
      playSfx('level', draft.soundEnabled);
      setModal({ type: 'rank-up', rankIndex: reachedIdx });
    }
    return result;
  };

  const finishSplash = () => {
    setScreen('game');
    if (pendingRolloverRef.current) {
      setModal({ type: 'resolution-summary', summary: pendingRolloverRef.current });
      pendingRolloverRef.current = null;
    }
  };

  const hasSave = Boolean(save);
  useEffect(() => {
    const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!themeColor) return;
    const mobile = window.matchMedia('(max-width: 1023px)');
    const previousColor = themeColor.content;
    const updateColor = () => {
      if (screen === 'start' || screen === 'splash') themeColor.content = '#000000';
      else if (screen === 'game' && mobile.matches) themeColor.content = '#101015';
      else themeColor.content = previousColor;
    };
    updateColor();
    mobile.addEventListener('change', updateColor);
    return () => {
      mobile.removeEventListener('change', updateColor);
      themeColor.content = previousColor;
    };
  }, [screen]);

  useEffect(() => {
    if (screen !== 'splash') return;
    if (!hasSave) {
      setScreen('start');
      return;
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = window.setTimeout(finishSplash, reduced ? 250 : 900);
    return () => window.clearTimeout(timer);
  }, [screen, hasSave]);

  useLayoutEffect(() => {
    const shell = gameShellRef.current;
    const standalone = (navigator as Navigator & { standalone?: boolean }).standalone
      || window.matchMedia('(display-mode: standalone)').matches;
    if (!shell || !standalone || !/iPhone/.test(navigator.userAgent)) return;

    const viewport = window.visualViewport;
    const fitAppViewport = () => {
      if (viewport && viewport.scale !== 1) return;
      const height = viewport?.height ?? window.innerHeight;
      if (height <= 0) return;

      const shortSide = Math.min(window.screen.width, window.screen.height);
      const longSide = Math.max(window.screen.width, window.screen.height);
      const portrait = Math.abs(window.innerWidth - shortSide) <= Math.abs(window.innerWidth - longSide);
      const displayHeight = portrait ? longSide : shortSide;
      const reservedOutsideApp = Math.max(0, displayHeight - height);

      shell.style.setProperty('--iphone-app-height', `${height}px`);
      // Count only the part of the home-indicator inset inside the app.
      shell.style.setProperty('--iphone-bottom-reserved', `${reservedOutsideApp}px`);
    };

    shell.setAttribute('data-iphone-standalone', '');
    fitAppViewport();
    viewport?.addEventListener('resize', fitAppViewport);
    window.addEventListener('resize', fitAppViewport);
    window.addEventListener('pageshow', fitAppViewport);
    return () => {
      viewport?.removeEventListener('resize', fitAppViewport);
      window.removeEventListener('resize', fitAppViewport);
      window.removeEventListener('pageshow', fitAppViewport);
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
    setLevelUp(null);
    notify(t.undone);
  };

  if (screen === 'splash' || screen === 'start') {
    const isSplash = screen === 'splash';
    const enter = () => {
      if (isSplash && save) {
        finishSplash();
      } else if (save) {
        pendingRolloverRef.current = mutate((draft) => resolveDays(draft)) || pendingRolloverRef.current;
        setTab('camp');
        setScreen('splash');
      } else {
        setScreen('onboarding');
      }
    };
    return (
      <button type="button" onClick={enter} className="welcome-scene" data-splash={isSplash}
        aria-label={isSplash || save
          ? (lang === 'de' ? 'Arcana öffnen' : 'Open Arcana')
          : (lang === 'de' ? 'Abenteuer beginnen' : 'Begin Your Journey')}>
        <span className="welcome-mark" aria-hidden="true" />
      </button>
    );
  }

  if (screen === 'onboarding' || !save) {
    return (
      <>
        <OfflineIndicator lang={lang} />
        <OnboardingFlow
          existingHeroName={save?.name}
          initialAvatar={save?.avatar}
          initialClass={save?.className}
          onBackToStart={() => setScreen('start')}
          onComplete={(heroName: string, avatar: AvatarConfig, className: ClassName) => {
            if (save) {
              mutate((d) => {
                d.name = heroName;
                d.avatar = avatar;
                d.className = className;
                ensureValidClassWeapon(d);
                addLog(d, 'Updated hero via Merlin onboarding');
              });
            } else {
              const fresh = defaultSave(heroName, className, avatar);
              persistSave(fresh);
              setSave(fresh);
            }
            setTab('camp');
            setScreen('splash');
            setRealmSection('');
            notify(lang === 'de' ? 'Dein Abenteuer beginnt!' : 'Your adventure begins!');
          }}
        />
        <ToastBanner message={toast} />
      </>
    );
  }

  const completeHabitWithUndo = (habitId: string, mode?: 'full' | 'minimal') => {
    const habit = save.habits.find(({ id }) => id === habitId);
    if (!mode && habit?.minimalGoal) {
      setModal({ type: 'habit-complete', habit });
      return;
    }
    const snapshot = cloneSave(save);
    const out = mutate((d) => {
      const res = completeHabit(d, habitId, mode);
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
      return { res, speech, streak: h?.streak, event: awardCompletionEvent(d, `habit:${habitId}`) };
    });
    if (out) {
      const { res, speech, streak, event } = out;
      setMerlinSpeech(speech);
      playSfx(res.leveledUp ? 'level' : 'quest', save.soundEnabled);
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
        key: `habit:${habitId}`, title: habit?.title ?? '', xp: res.xp, gold: res.gold, event, streak, domainReward: res.domainReward,
        details: [res.leveledUp && 'Level Up!', extras, mode === 'minimal' && (lang === 'de' ? 'Minimalziel' : 'Minimum goal')].filter(Boolean).join(' · '),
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
      playSfx(res.leveledUp ? 'level' : 'quest', save.soundEnabled);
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
        xp: res.xp, gold: res.gold, event, domainReward: res.domainReward, details: [res.leveledUp && 'Level Up!', extras].filter(Boolean).join(' · '),
      }, snapshot);
    }
  };

  const dueHabits = save.habits.filter((h) => isHabitDue(h));
  const viewedHabits = save.habits.filter(habit => isHabitDue(habit,habitDate));

  const renderSlotIcon = (slot: TimeOfDay) => {
    if (slot === 'morning') return <WorkGlyph kind="sun" className="h-3.5 w-3.5 text-[#eab949]" />;
    if (slot === 'day') return <WorkGlyph kind="sun" className="h-3.5 w-3.5 text-[#ffd679]" />;
    if (slot === 'evening') return <WorkGlyph kind="moon" className="h-3.5 w-3.5 text-[#b993ff]" />;
    return <Clock className="h-3 w-3 text-[#8e8e93]" strokeWidth={1.8} />;
  };

  const onboardingTasks = getOnboardingTasks(save);
  const onboardingDoneCount = onboardingTasks.filter((ot) => ot.done).length;
  const onboardingAllDone = onboardingDoneCount === onboardingTasks.length;

  const needsSundayReview =
    isSunday() && save.weeklyReview?.lastReviewedWeek !== getIsoWeekKey();

  const navItems: { id: TabId; label: string }[] = [
    { id: 'habits', label: t.navHabits },
    { id: 'todos', label: t.navTodos },
    { id: 'camp', label: 'Camp' },
    { id: 'focus', label: t.navFocus },
    { id: 'realm', label: t.navRealm },
  ];

  const resetGameScroll = () => {
    const scroller = gameScrollRef.current;
    if (scroller) scroller.scrollTop = 0;
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const openRealmSection = (section: RealmSection) => {
    setCenterWorldOnHero(false);
    setRealmSection(section);
    resetGameScroll();
  };

  const openJourneyMap = () => {
    if (journeyRequest.current) return;
    const request = Symbol();
    journeyRequest.current = request;
    void prepareWorldEntry().then(() => {
      if (journeyRequest.current !== request) return;
      openCampDestination('World Map');
      setCenterWorldOnHero(true);
    }).catch(() => {
      if (journeyRequest.current !== request) return;
      journeyRequest.current = undefined;
      notify(lang === 'de' ? 'Weltkarte konnte nicht geladen werden.' : 'The world map could not load.');
    });
  };

  const handleTabSwitch = (nextTab: TabId) => {
    journeyRequest.current = undefined;
    setTab(nextTab);
    setRealmSection('');
    resetGameScroll();
  };

  const pageTitle = navItems.find((item) => item.id === tab)?.label;

  const openCampDestination = (section: RealmSection) => {
    handleTabSwitch('realm');
    openRealmSection(section);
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
      <OfflineIndicator lang={lang} />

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
                    : 'text-[#8e8e93] hover:text-[#f5f5f7]'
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
        className={`arcana-ui mx-auto max-w-4xl space-y-[var(--ui-section-gap)] px-4 sm:px-6 lg:pt-8 ${
          tab === 'realm' && realmSection
            ? 'pt-[calc(env(safe-area-inset-top)+1.25rem)]'
            : 'pt-[max(1.25rem,env(safe-area-inset-top))]'
        }`}
      >
        {(tab === 'camp' || tab === 'focus') && (
          <header className={`page-top-bar task-workspace-header ${tab === 'camp' ? 'camp-overlay-header' : ''}`}>
            <h1>{pageTitle}</h1>
            <div className="task-header-actions">
              <button type="button" aria-label={lang === 'de' ? 'Weltkarte' : 'World Map'} onClick={openJourneyMap}>
                <WorkspaceMapIcon />
              </button>
              <button type="button" aria-label={lang === 'de' ? 'Inventar' : 'Inventory'} onClick={() => setModal({ type: 'inventory' })}>
                <WorkspaceChestIcon />
              </button>
              <button type="button" aria-label={lang === 'de' ? 'Einstellungen' : 'Settings'} onClick={handleQuickAdd}>
                <Settings size={17} />
              </button>
            </div>
          </header>
        )}

        {/* Active Tab Workspace */}
        <main key={tab} className={tab === 'realm' ? 'min-w-0' : tab === 'camp' ? 'relative z-[1] min-w-0' : 'min-w-0 section-enter'}>
          {tab === 'camp' && (
            <CampView save={save}
              onSeen={(date) => mutate((draft) => {
                (draft.campPlanning ??= {}).briefingDate = date;
              })}
              onDraft={(date, text) => mutate((draft) => {
                (draft.campPlanning ??= {}).dump = { date, text };
              })}
              onImport={(date, quests, inviteMerlin) => mutate((draft) => {
                const count = importCampQuests(draft, quests);
                const camp = (draft.campPlanning ??= {});
                camp.briefingDate = date;
                if (count > 0) {
                  delete camp.dump;
                  if (inviteMerlin) camp.merlinVisitDate = date;
                }
                return count;
              }) ?? 0}
              onMerlinVisit={(date) => mutate((draft) => {
                (draft.campPlanning ??= {}).merlinVisitDate = date;
              })}
              onMerlinReviewDismissed={(date) => mutate((draft) => {
                (draft.campPlanning ??= {}).merlinReviewDismissedDate = date;
              })}
              onReflection={(date, reflection) => mutate((draft) => {
                const camp = (draft.campPlanning ??= {});
                (camp.reflections ??= {})[date] = reflection;
              })}
              onOpenRealm={openCampDestination}
              onContinueJourney={openJourneyMap}
              onBeginExpedition={(trip) => {
                const started = mutate((draft) => {
                  const atlas = (draft.world.atlas ??= {});
                  if (atlas.expedition && expeditionProgress(atlas.expedition,Date.now()).phase !== 'complete') return false;
                  atlas.expedition = trip;
                  return true;
                });
                if (started) openJourneyMap();
              }}
              onOpenInventory={() => setModal({ type: 'inventory' })}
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

          {tab === 'habits' && (
            <section className="space-y-5 habit-workspace">
              <HabitCalendar date={habitDate} today={today()} lang={lang} onDate={(date) => setSelectedHabitDate(date === today() ? undefined : date)}
                onRank={() => setModal({type:'rank-detail'})} onAdd={handleQuickAdd} />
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
                                <h3 className="ui-section-label uppercase text-[#f5f5f7]">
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
                                <h3 className="ui-section-label uppercase text-[#f5f5f7]">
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
                                    className="habit-task-card border border-white/[0.07] bg-[#18181b] transition-colors hover:border-white/[0.14] hover:bg-[#1d1d22]"
                                  >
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
                                          className={`habit-task-check grid place-items-center rounded-full border transition-all ${
                                            done
                                              ? 'border-white bg-white text-[#111114] shadow-[0_0_12px_rgba(255,255,255,0.22)]'
                                              : 'border-white/[0.16] bg-white/[0.08] text-transparent hover:border-white/35 hover:bg-white/[0.14]'
                                          }`}
                                        >
                                          {done && <Check className={`h-3.5 w-3.5 stroke-[3] ${completedTask?.key === `habit:${h.id}` ? 'animate-check-pop' : ''}`} />}
                                        </span>
                                      ) : (
                                        <span
                                          className={`habit-task-check grid place-items-center rounded-full border transition-all ${
                                            slipped
                                              ? 'border-[#eab949]/60 bg-[#eab949]/20 text-[#eab949]'
                                              : 'border-white/[0.14] bg-white/[0.06] text-[#8e8e93] hover:border-[#eab949]/50 hover:text-[#eab949]'
                                          }`}
                                        >
                                          <Minus className="h-3 w-3 stroke-[2.5]" />
                                        </span>
                                      )}
                                    </button>

                                    <button type="button" className="habit-task-edit ui-touch" onClick={() => setModal({ type: 'habit-edit', habit: h })}>
                                      <span className={`compact-task-title block truncate ${done ? 'text-[#8e8e93]' : 'text-[#f5f5f7]'}`}>{h.title}</span>
                                      <span className="task-row-meta">
                                        <DomainBadgeIcon domain={domain} label={getDomainLabel(domain, lang)} />
                                        <TaskPriorityBadge priority={priority} label={t.priorityShort} />
                                        {h.minimalDates?.includes(today()) && (
                                          <span className="truncate text-[#cba9e8]">{lang === 'de' ? 'Minimalziel erreicht' : 'Minimum goal reached'}</span>
                                        )}
                                      </span>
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
                          active ? 'bg-[#f5f5f7] text-[#111113]' : 'text-[#8e8e93] hover:text-[#f5f5f7]'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Onboarding Tasks */}
              {!save.onboardingRewardClaimed && (
                <div className="rounded-2xl border border-white/[0.08] bg-[#18181b] p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8e8e93]">Onboarding Quests</p>
                      <h2 className="flex flex-wrap items-center gap-1.5 text-base font-semibold text-[#f5f5f7]">
                        <span>Complete 5 tasks for a Wish Pet</span>
                        <RewardValue kind="xp" value="+100" iconClassName="h-4 w-4" />
                      </h2>
                    </div>
                    <span className="font-mono-num rounded-full border border-white/[0.08] bg-[#202024] px-3 py-1 text-xs font-semibold text-[#e8b84b]">
                      {onboardingDoneCount} / {onboardingTasks.length}
                    </span>
                  </div>

                  <div className="mt-3.5 space-y-2">
                    {onboardingTasks.map((ot) => (
                      <div
                        key={ot.id}
                        className="flex items-center gap-3 overflow-hidden rounded-xl border border-white/[0.06] bg-[#111114] pr-3"
                      >
                        <div
                          className={`grid h-12 w-12 shrink-0 place-items-center ${
                            ot.done ? 'bg-[#30d158] text-[#092110]' : 'bg-[#202024] text-[#8e8e93]'
                          }`}
                        >
                          <span
                            className={`grid h-6 w-6 place-items-center rounded-md border ${
                              ot.done ? 'border-black/20 bg-black/10 text-[#092110]' : 'border-white/20'
                            }`}
                          >
                            {ot.done && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                          </span>
                        </div>
                        <div className="min-w-0 flex-1 py-2">
                          <p
                            className={`text-sm ${
                              ot.done ? 'font-semibold text-[#f5f5f7]' : 'font-normal text-[#e5e5ea]'
                            }`}
                          >
                            {ot.title}
                          </p>
                          <p className="text-[11px] text-[#8e8e93]">{ot.hint}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {onboardingAllDone && (
                    <button
                      type="button"
                      onClick={() => setModal({ type: 'wish-pet' })}
                      className="mt-4 min-h-[42px] w-full rounded-full bg-[#f5f5f7] px-5 py-2 text-sm font-semibold text-[#111113] hover:bg-white"
                    >
                      <span className="inline-flex items-center justify-center gap-1.5">
                        <span>Claim Your Wish Pet</span>
                        <span className="opacity-85">
                          (
                          <RewardList
                            iconClassName="h-3.5 w-3.5"
                            items={[
                              { kind: 'xp', value: '+100' },
                              { kind: 'gold', value: '+75' },
                            ]}
                          />
                          )
                        </span>
                      </span>
                    </button>
                  )}
                </div>
              )}

                </div>} />
            </section>
          )}

          {tab === 'focus' && (
            <FocusDungeonView
              save={save}
              nowMs={focusNowMs}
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
                setFocusNowMs(Date.now());
                playSfx('equip', save.soundEnabled);
                notify(
                  lang === 'de'
                    ? `${pomodoroMode ? 'Pomodoro-' : ''}Dungeon-Run gestartet (${durationMin} Min)`
                    : `Entered ${pomodoroMode ? 'Pomodoro ' : ''}Dungeon (${durationMin} min)`
                );
              }}
              onCompleteFocus={() => {
                const res = mutate((d) => completeFocusSession(d));
                if (res?.ok) {
                  playSfx(res.leveledUp ? 'level' : 'hatch', save.soundEnabled);
                  setLastFocusResult({
                    xp: res.xp,
                    gold: res.gold,
                    domainXp: res.domainXp,
                    roomsCleared: res.roomsCleared,
                    bossDmg: res.bossDmg,
                    bonusTreats: res.bonusTreats,
                    questCompleted: res.questCompleted,
                    leveledUp: res.leveledUp,
                    petBonusGold: res.petBonusGold,
                    petBonusDmg: res.petBonusDmg,
                    petHealHp: res.petHealHp,
                    petName: res.petName,
                  });
                  notify(
                    lang === 'de'
                      ? `Schatztruhe geöffnet! +${res.xp} XP · +${res.gold} Gold · +${res.bossDmg} DMG`
                      : `Chest opened! +${res.xp} XP · +${res.gold} Gold · +${res.bossDmg} DMG`
                  );
                }
              }}
              onCancelFocus={() => {
                mutate((d) => cancelFocusSession(d));
                notify(lang === 'de' ? 'Dungeon-Run abgebrochen' : 'Dungeon run abandoned');
              }}
              onDismissResult={() => setLastFocusResult(null)}
              ambientEnabled={Boolean(save.ambientEnabled)}
              ambientTrackId={ambientTrackId}
              onToggleAmbient={toggleAmbient}
              onSelectAmbientTrack={selectAmbientTrack}
            />
          )}

          {tab === 'realm' && (
            <RealmViews
              centerWorldOnHero={centerWorldOnHero}
              save={save}
              section={realmSection}
              ambientSettings={realmSection === 'Settings' ? <AmbientPlayerCard lang={lang} enabled={Boolean(save.ambientEnabled)}
                trackId={ambientTrackId} volume={ambientVolume} onToggle={toggleAmbient}
                onSelectTrack={selectAmbientTrack} onChangeVolume={changeAmbientVolume} /> : undefined}
              onBack={() => openRealmSection('')}
              onOpenSection={openRealmSection}
              onOpenAvatarEdit={() => setModal({ type: 'avatar-edit' })}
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
              onHatchEgg={() => {
                const pet = mutate((d) => hatchEgg(d));
                if (pet) {
                  playSfx('hatch', save.soundEnabled);
                  notify(
                    (pet.level || 1) >= 2
                      ? `Hatched ${pet.name} (${pet.rarity} · Lv. 2 Bond)!`
                      : `Hatched ${pet.name} (${pet.rarity})!`
                  );
                }
                return pet;
              }}
              onFeedPet={(petId) => {
                const res = mutate((d) => feedPet(d, petId));
                if (res?.ok) {
                  playSfx(res.leveledUp || res.petLeveledUp ? 'level' : 'quest', save.soundEnabled);
                  notify(
                    res.petLeveledUp
                      ? `${res.petName} leveled up! +6 XP`
                      : `Fed ${res.petName}! +6 XP · +2 Gold`
                  );
                } else {
                  notify('No pet treats left! Buy more above.');
                }
              }}
              onBuyPetTreats={() => {
                if (mutate((d) => buyPetTreats(d))) {
                  playSfx('equip', save.soundEnabled);
                  notify(lang === 'de' ? '+3 Leckerli gekauft!' : 'Bought +3 Treats!');
                } else {
                  notify(lang === 'de' ? 'Nicht genug Gold (15 Gold nötig)' : 'Not enough Gold (15 Gold needed)');
                }
              }}
              onSetActivePet={(petId) => {
                mutate((d) => {
                  d.activePetId = petId;
                });
                notify(petId ? 'Companion summoned!' : 'Companion rested');
              }}
              onRenamePet={(petId, nickname) => {
                if (mutate((d) => renamePet(d, petId, nickname))) {
                  notify(lang === 'de' ? 'Gefährte umbenannt' : 'Companion renamed');
                }
              }}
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
                      ? `Wochen-Challenge & Siegel erhalten!${res.bonusTreats > 0 ? ` +${res.bonusTreats} Leckerli` : ''}`
                      : `Weekly Challenge & Badge claimed!${res.bonusTreats > 0 ? ` +${res.bonusTreats} Treats` : ''}`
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
                      ? `Tages-Challenge belohnt!${res.bonusTreats > 0 ? ` +${res.bonusTreats} Leckerli` : ''}`
                      : `Daily Challenge claimed!${res.bonusTreats > 0 ? ` +${res.bonusTreats} Treats` : ''}`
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
                  setFocusNowMs(Date.now());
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
              onUpgradeHomeRoom={(roomId: HomeRoomId) => {
                const res = mutate((d) => upgradeHomeRoom(d, roomId));
                if (res?.ok) playSfx('level', save.soundEnabled);
                if (res?.msg) notify(res.msg);
              }}
              onBuyHomeFurniture={(id) => {
                const res = mutate((d) => buyHomeFurniture(d, id));
                if (res?.ok) playSfx('equip', save.soundEnabled);
                if (res?.msg) notify(res.msg);
              }}
              onBuyHomeMasterwork={(id) => {
                const res = mutate((d) => buyHomeMasterwork(d, id));
                if (res?.ok) playSfx('level', save.soundEnabled);
                if (res?.msg) notify(res.msg);
              }}
              onAscendHome={() => {
                const res = mutate((d) => ascendHome(d));
                if (res?.ok) playSfx('level', save.soundEnabled);
                if (res?.msg) notify(res.msg);
              }}
              onRenameHome={(name) => {
                mutate((d) => renameHome(d, name));
                notify('Home renamed');
              }}
              onEvaluateWeeklyBoss={() => {
                const res = mutate((d) => evaluateWeeklyBoss(d));
                if (res?.ok) {
                  playSfx('level', save.soundEnabled);
                  notify(
                    `Weekly Boss ${res.victory ? 'Defeated' : 'Evaluated'}! +${res.xp} XP · +${res.gold} Gold${
                      res.egg ? ' · +1 Egg!' : ''
                    }`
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
              onBuyItem={(id) => {
                if (mutate((d) => buyItem(d, id))) {
                  playSfx('equip', save.soundEnabled);
                  notify('Gear purchased! Equip it in Equipment.');
                } else {
                  notify('Not enough Gold');
                }
              }}
              onBuyQuestItem={(id) => {
                const res = mutate((d) => buyQuestItemWithDetail(d, id));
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
                  previousLevel.current = restored.level;
                  setLevelUp(null);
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
              onOpenStoryCutscene={(arcId, stageId, mode = 'stage') => {
                const seenId = mode === 'victory' ? `victory:${arcId}` : stageId || '';
                if (seenId) {
                  mutate((d) => markCutsceneSeen(d, seenId));
                }
                setModal({ type: 'story-cutscene', arcId, stageId, mode });
              }}
              onChangeAtmosphere={(mode) => {
                mutate((d) => {
                  d.atmosphereMode = mode;
                });
              }}
            />
          )}
        </main>
      </div>
      </div>

      <nav className="pixel-dock z-30 border-t border-white/[0.1] bg-[#151419] px-3 pt-1.5 shadow-[0_-8px_24px_#0d0d0f66] lg:hidden">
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
                  active ? 'bg-[#27272c] text-[#f5f5f7]' : 'text-[#8e8e93] hover:text-[#f5f5f7]'
                }`}
              >
                <WorkGlyph kind={item.id} className="ui-dock-icon" />
                <span className="ui-dock-label whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      <Modals
        modal={modal}
        save={save}
        onClose={() => setModal(null)}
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
        onSaveAvatar={(avatar) => {
          mutate((d) => {
            d.avatar = avatar;
            addLog(d, 'Customized hero appearance');
          });
          setModal(null);
          notify('Appearance saved');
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
        onClaimWishPet={(petIndex) => {
          const res = mutate((d) => claimOnboardingWishPet(d, petIndex));
          if (res?.ok && res.pet) {
            playSfx('level', save.soundEnabled);
            setModal(null);
            notify(`Wish granted! ${res.pet.name} joined you (+100 XP · +75 Gold)`);
          }
        }}
        onConfirmResolveDay={() => {
          const summary = mutate((d) => resolveDays(d, today(), true), { suppressRankModal: true });
          if (summary) {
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
          localStorage.removeItem(STORE_KEY);
          setSave(null);
          setModal(null);
          setScreen('start');
          notify('Progress deleted');
        }}
      />

      {levelUp && <LevelUpBurst key={levelUp.level} {...levelUp} lang={lang} />}

      <ToastBanner message={toast} />
      {completedTask && undoSnapshot && <CompletionSheet task={completedTask} lang={lang} undoLabel={t.undo}
        progress={{ before: save.level === undoSnapshot.level ? undoSnapshot.xp : 0, after: save.xp, max: xpNeeded(save.level) }}
        onUndo={handleUndo} onClose={dismissCompletion} />}
    </div>
  );
}

const LEVEL_UP_SPARKS = [
  [-106, -17, 4], [-88, 17, 3], [-73, -30, 5], [-62, 33, 3],
  [-31, -38, 3], [26, -38, 3], [58, 31, 4], [72, -28, 4],
  [89, 15, 3], [108, -12, 4],
] as const;

function LevelUpBurst({ level, color, lang }: { level: number; color: string; lang: 'en' | 'de' }) {
  return (
    <div role="status" className="level-up-burst" style={{ '--level-color': color } as React.CSSProperties}>
      <div className="level-up-badge">
        <span className="level-up-emblem" aria-hidden="true">✦</span>
        {lang === 'de' ? 'Stufe' : 'Level'} {level}
      </div>
      {LEVEL_UP_SPARKS.map(([x, y, size], index) => (
        <span
          key={x}
          aria-hidden="true"
          className="level-up-spark"
          style={{
            '--spark-x': `${x}px`,
            '--spark-y': `${y}px`,
            '--spark-delay': `${index % 3 * 40}ms`,
            width: size,
            height: size,
          } as React.CSSProperties}
        />
      ))}
    </div>
  );
}

function ToastBanner({ message }: { message: string }) {
  if (!message) return null;
  return (
    <div role="status" aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-[calc(env(safe-area-inset-top)+0.75rem)] z-[70] flex justify-center px-3">
      <div className="flex w-full max-w-md items-center gap-3 rounded-2xl border border-white/10 bg-[#18181b]/95 px-3.5 py-2.5 shadow-2xl backdrop-blur-xl">
        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-[#30d158]/30 bg-[#183322]">
          <span className="grid h-5 w-5 place-items-center rounded-full bg-white text-[#153620]">
            <Check className="h-3 w-3 stroke-[3]" />
          </span>
        </div>
        <div className="min-w-0 flex-1 truncate text-[13px] font-bold text-[#f5f5f7]">
          <FormattedRewardText text={message} iconClassName="h-3.5 w-3.5" />
        </div>
      </div>
    </div>
  );
}
