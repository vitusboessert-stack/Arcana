import { AdventureChains } from './components/AdventureViews';
import { CAMP_QUESTS, campProgress, completedChapters, writeAdventure } from './engine/adventure';
import { RaidBossCard } from './components/RaidBossCard';
import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Calendar,
  CalendarCheck2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Compass,
  ListChecks,
  Menu,
  Minus,
  Moon,
  Pencil,
  Pin,
  PinOff,
  Plus,
  RotateCcw,
  Sun,
  Sunrise,
  X,
} from 'lucide-react';
import {
  CLASS_COLORS,
  DOMAIN_META,
  PRIORITY_CONFIG,
  STORE_KEY,
  type AvatarConfig,
  type ClassName,
  type EquipSlot,
  type HeroSave,
  type HomeRoomId,
  type RealmSection,
  type TabId,
  type TaskPriority,
  type TimeOfDay,
  type TodoResetMode,
  type WorldMapId,
} from './types/arcana';
import {
  activateCosmetic,
  addHabit,
  addAdventureChain,
  restoreAdventureStep,
  isMapUnlocked,
  addLog,
  ascendHome,
  buyCosmetic,
  buyHomeFurniture,
  buyHomeMasterwork,
  buyItem,
  buyPetTreats,
  buyQuestItemWithDetail,
  calcStats,
  cancelFocusSession,
  claimDailyBoardBonus,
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
  getRankProgress,
  hatchEgg,
  hydrate,
  inferDomain,
  isHabitDue,
  isSunday,
  joinDailyChallenge,
  joinWeeklyChallenge,
  loadSave,
  markCutsceneSeen,
  maxHp,
  maxMp,
  migrateV1,
  persistSave,
  recordSlip,
  renameHome,
  renamePet,
  resolveDays,
  selectClassSpecialization,
  selectStoryArc,
  setHabitPriority,
  setTodoPriority,
  setTodoResetMode,
  startFocusSession,
  submitWeeklyReview,
  switchHeroClass,
  syncDailyQuestBoard,
  today,
  toggleQuestPin,
  travelToRegion,
  uid,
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
import { HeroAvatar, MerlinAvatar, QuestBoardIcon } from './components/PixelSprite';
import { OfflineIndicator, PWAInstallButton } from './components/PwaControls';
import { RankEmblem } from './components/RankBadgeArt';
import { RealmViews } from './components/RealmViews';
import {
  DomainBadgeIcon,
  FormattedRewardText,
  RewardIcon,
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
  const [screen, setScreen] = useState<AppScreen>(() => (save ? 'splash' : 'start'));
  const [firstWelcome, setFirstWelcome] = useState(false);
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

  const [tab, setTab] = useState<TabId>('habits');
  const [realmSection, setRealmSection] = useState<RealmSection>('');
  const [timeFilter, setTimeFilter] = useState<'all' | TimeOfDay>('all');
  const [todoTimeFilter, setTodoTimeFilter] = useState<'all' | TimeOfDay>('all');
  const [modal, setModal] = useState<ActiveModal>(null);
  const [merlinSpeech, setMerlinSpeech] = useState<MerlinSpeech | null>(null);
  const [merlinSpeechKey, setMerlinSpeechKey] = useState(0);
  const [merlinCollapsing, setMerlinCollapsing] = useState(false);
  const merlinManualTimerRef = useRef<number | null>(null);
  const [dailyBoardOpen, setDailyBoardOpen] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('arcana_daily_board_open') === 'true';
    } catch {
      return false;
    }
  });
  const [toast, setToast] = useState<string>('');
  const [completedTask, setCompletedTask] = useState<{ key: string; xp: number; gold: number } | null>(null);
  const [undoSnapshot, setUndoSnapshot] = useState<HeroSave | null>(null);
  const [focusNowMs, setFocusNowMs] = useState(() => Date.now());
  const [lastFocusResult, setLastFocusResult] = useState<FocusClaimResult | null>(null);
  const toastTimer = useRef<number | null>(null);
  const [slotOpenOverrides, setSlotOpenOverrides] = useState<Record<string, boolean>>({});
  const [shimmerSlots, setShimmerSlots] = useState<Record<string, boolean>>({});
  const prevSlotCompleteRef = useRef<Record<string, boolean> | null>(null);
  const slotTimersRef = useRef<Record<string, number>>({});

  const atmos = useAtmosphere(save?.atmosphereMode || 'auto');

  const notify = (msg: string, undoTarget: HeroSave | null = null, task: typeof completedTask = null) => {
    setToast(msg);
    setCompletedTask(task);
    setUndoSnapshot(undoTarget);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(
      () => {
        setToast('');
        setUndoSnapshot(null);
        setCompletedTask(null);
      },
      undoTarget ? 5000 : 2800
    );
  };

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
      Object.values(slotTimersRef.current).forEach((tid) => window.clearTimeout(tid));
      stopAmbientSoundscape();
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem('arcana_daily_board_open', String(dailyBoardOpen));
    } catch {
      // ignore storage errors
    }
  }, [dailyBoardOpen]);

  useEffect(() => {
    if (merlinManualTimerRef.current) {
      window.clearTimeout(merlinManualTimerRef.current);
      merlinManualTimerRef.current = null;
    }
    if (!merlinSpeech) {
      setMerlinCollapsing(false);
      return;
    }
    setMerlinCollapsing(false);
    setMerlinSpeechKey((k) => k + 1);
    const collapseId = window.setTimeout(() => {
      setMerlinCollapsing(true);
    }, 9550);
    const clearId = window.setTimeout(() => {
      setMerlinSpeech(null);
      setMerlinCollapsing(false);
    }, 10000);
    return () => {
      window.clearTimeout(collapseId);
      window.clearTimeout(clearId);
      if (merlinManualTimerRef.current) {
        window.clearTimeout(merlinManualTimerRef.current);
        merlinManualTimerRef.current = null;
      }
    };
  }, [merlinSpeech]);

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
    syncAmbientAudio(
      Boolean(save.ambientEnabled),
      effectiveTrack,
      typeof save.ambientVolume === 'number' ? save.ambientVolume : 0.45
    );
  }, [
    screen,
    save?.ambientEnabled,
    save?.ambientTrack,
    save?.ambientVolume,
    save?.ambientAutoWeather,
    atmos.recommendedTrack,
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
    window.addEventListener('focus', checkRollover);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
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
    if (screen !== 'splash') return;
    if (!hasSave) {
      setScreen('start');
      return;
    }
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    const previousColor = themeColor?.content;
    themeColor?.setAttribute('content', '#141726');
    const timer = window.setTimeout(finishSplash, reduced ? 650 : 2850);
    return () => {
      window.clearTimeout(timer);
      if (previousColor !== undefined) themeColor?.setAttribute('content', previousColor);
    };
  }, [screen, hasSave]);

  const lang = save?.language || 'en';
  const t = getT(lang);

  const handleUndo = () => {
    if (!undoSnapshot) return;
    const restored = cloneSave(undoSnapshot);
    persistSave(restored);
    setSave(restored);
    setUndoSnapshot(null);
    setMerlinSpeech(null);
    notify(t.undone);
  };

  if (screen === 'splash' && save) {
    return (
      <button type="button" onClick={finishSplash} className="welcome-scene" aria-label={lang === 'de' ? 'Spiel öffnen' : 'Open game'}>
        <span className="welcome-mark" aria-hidden="true" />
        <span className="welcome-title">
          <span>{firstWelcome ? (lang === 'de' ? 'Willkommen' : 'Welcome') : (lang === 'de' ? 'Willkommen zurück' : 'Welcome Back')}</span>
          <strong>{save.name}</strong>
        </span>
        <span className="welcome-star" aria-hidden="true"><i /><b /><i /></span>
      </button>
    );
  }

  if (screen === 'start' || screen === 'onboarding' || !save) {
    return (
      <>
        <OfflineIndicator lang={lang} />
        <OnboardingFlow
          mode={screen === 'onboarding' ? 'onboarding' : 'start'}
          hasExistingSave={Boolean(save)}
          existingHeroName={save?.name}
          initialAvatar={save?.avatar}
          initialClass={save?.className}
          onStartNew={() => setScreen('onboarding')}
          onContinueExisting={() => {
            if (save) {
              pendingRolloverRef.current = mutate((draft) => resolveDays(draft)) || pendingRolloverRef.current;
              setFirstWelcome(false);
              setScreen('splash');
            }
          }}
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
            setFirstWelcome(!save);
            setTab('realm');
            setScreen('splash');
            setRealmSection('');
            notify(lang === 'de' ? 'Dein Abenteuer beginnt!' : 'Your adventure begins!');
          }}
        />
        <ToastBanner message={toast} lang={lang} />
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
      return { res, speech };
    });
    if (out) {
      const { res, speech } = out;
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
      notify(
        `${res.leveledUp ? 'Level Up! ' : ''}+${res.xp} XP · +${res.gold} Gold${extras ? ` (${extras})` : ''}${mode === 'minimal' ? (lang === 'de' ? ' · Minimalziel' : ' · Minimum goal') : ''}`,
        snapshot, { key: `habit:${habitId}`, xp: res.xp, gold: res.gold }
      );
    }
  };

  const completeTodoWithUndo = (todoId: string) => {
    const snapshot = cloneSave(save);
    const res = mutate((d) => completeTodo(d, todoId));
    if (res?.ok) {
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
      notify(
        `${res.leveledUp ? 'Level Up! ' : ''}+${res.xp} XP · +${res.gold} Gold${extras ? ` (${extras})` : ''}`,
        snapshot, { key: `todo:${todoId}`, xp: res.xp, gold: res.gold }
      );
    }
  };

  const activePet = save.pets.find((p) => p.id === save.activePetId) || null;
  const heroStats = calcStats(save);
  const rankProg = getRankProgress(save);
  const rankName = lang === 'de' ? rankProg.rank.nameDe : rankProg.rank.nameEn;
  const dueGoodCount = save.habits.filter((h) => isHabitDue(h) && h.kind === 'good').length;
  const doneGoodCount = save.habits.filter(
    (h) => isHabitDue(h) && h.kind === 'good' && h.doneDates.includes(today())
  ).length;
  const dueHabits = save.habits.filter((h) => isHabitDue(h));
  const filteredDueHabits =
    timeFilter === 'all'
      ? dueHabits
      : dueHabits.filter((h) => (h.timeOfDay || 'any') === timeFilter);
  const filteredTodos =
    todoTimeFilter === 'all'
      ? save.todos
      : save.todos.filter((td) => (td.timeOfDay || 'any') === todoTimeFilter);

  const renderSlotIcon = (slot: TimeOfDay) => {
    if (slot === 'morning') return <Sunrise className="h-3.5 w-3.5 text-[#eab949]" strokeWidth={1.8} />;
    if (slot === 'day') return <Sun className="h-3.5 w-3.5 text-[#f59e0b]" strokeWidth={1.8} />;
    if (slot === 'evening') return <Moon className="h-3.5 w-3.5 text-[#a78bfa]" strokeWidth={1.8} />;
    return <Clock className="h-3.5 w-3.5 text-[#8e8e93]" strokeWidth={1.8} />;
  };

  const onboardingTasks = getOnboardingTasks(save);
  const onboardingDoneCount = onboardingTasks.filter((ot) => ot.done).length;
  const onboardingAllDone = onboardingDoneCount === onboardingTasks.length;

  const dailyBoard =
    save.dailyBoard?.date === today()
      ? save.dailyBoard
      : syncDailyQuestBoard(cloneSave(save));
  const boardDoneCount = dailyBoard.quests.filter((q) => q.done).length;
  const boardAllDone = dailyBoard.quests.length > 0 && boardDoneCount === dailyBoard.quests.length;
  const needsSundayReview =
    isSunday() && save.weeklyReview?.lastReviewedWeek !== getIsoWeekKey();

  const cyclePriority = (p?: TaskPriority): TaskPriority =>
    p === 'A' ? 'B' : p === 'B' ? 'C' : 'A';

  const navItems: { id: TabId; label: string; icon: typeof ListChecks }[] = [
    { id: 'habits', label: t.navHabits, icon: ListChecks },
    { id: 'todos', label: t.navTodos, icon: CheckCircle2 },
    { id: 'focus', label: t.navFocus, icon: Compass },
    { id: 'realm', label: t.navRealm, icon: Menu },
  ];

  const openRealmSection = (section: RealmSection) => {
    setRealmSection(section);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleTabSwitch = (nextTab: TabId) => {
    setTab(nextTab);
    setRealmSection('');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const pageTitle =
    tab === 'habits'
      ? t.navHabits
      : tab === 'todos'
        ? t.navTodos
        : tab === 'focus'
          ? t.navFocus
          : t.navRealm;

  const handleQuickAdd = () => {
    if (tab === 'habits') setModal({ type: 'habit-add' });
    else if (tab === 'todos') setModal({ type: 'todo-add' });
    else setModal({ type: 'avatar-edit' });
  };

  return (
    <div className="min-h-dvh w-full max-w-full overflow-x-clip pb-[calc(env(safe-area-inset-bottom)+4.25rem)] lg:pb-14">
      <OfflineIndicator lang={lang} />

      {/* Desktop Top Navigation — Apple Dark Glass */}
      <header className="hidden border-b border-white/[0.07] bg-[#121215]/90 backdrop-blur-xl lg:block">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-6 px-6 py-4">
          <button
            type="button"
            onClick={() => handleTabSwitch('habits')}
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

      {/* Mobile Top Header (safe-area aware for notched/Dynamic Island devices) */}
      {tab !== 'realm' && (
        <header className="sticky top-0 z-20 grid grid-cols-[1fr_auto_1fr] items-center gap-2 border-b border-white/[0.06] bg-[#0d0d0f]/92 px-4 pt-[calc(env(safe-area-inset-top)+0.75rem)] pb-3.5 backdrop-blur-xl lg:hidden">
          <button
            type="button"
            onClick={() => setModal({ type: 'rank-detail' })}
            aria-label={`${lang === 'de' ? 'Rang' : 'Rank'}: ${rankName}`}
            className="inline-flex min-h-[40px] max-w-[140px] items-center gap-1.5 justify-self-start text-left transition-opacity hover:opacity-80"
          >
            <RankEmblem rank={rankProg.rank} size="sm" />
            <span className="truncate text-xs font-semibold text-[#f5f5f7]">{rankName}</span>
          </button>

          <h1 className="text-center text-[15px] font-semibold tracking-[-0.01em] text-[#f5f5f7]">{pageTitle}</h1>

          <button
            type="button"
            onClick={handleQuickAdd}
            aria-label="Quick Add"
            className="grid h-10 w-10 justify-self-end place-items-center rounded-full border border-white/[0.1] bg-[#18181b] text-[#f5f5f7] transition-colors hover:bg-[#242429]"
          >
            <Plus className="h-4 w-4" strokeWidth={2.2} />
          </button>
        </header>
      )}

      <div
        className={`mx-auto max-w-4xl space-y-7 px-4 sm:px-6 lg:pt-8 ${
          tab === 'realm'
            ? 'pt-[calc(env(safe-area-inset-top)+1.25rem)]'
            : 'pt-5'
        }`}
      >
        {/* Top Profile & HP / EXP / MP Header */}
        {tab !== 'realm' && (
          <section className="rounded-2xl border border-white/[0.07] bg-[#18181b] p-4 shadow-sm">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setModal({ type: 'avatar-edit' })}
                title="Customize Hero Appearance"
                className="shrink-0 overflow-hidden rounded-2xl border border-white/[0.1] bg-[#111114]"
              >
                <HeroAvatar
                  avatar={save.avatar}
                  className={save.className}
                  equipped={save.equipped}
                  costume={save.costume}
                  costumeMode={save.costumeMode}
                  activeCosmetics={save.activeCosmetics}
                  activePet={activePet}
                  classNameWrapper="h-28 w-[84px] sm:h-32 sm:w-24"
                />
              </button>

              <div className="min-w-0 flex-1 space-y-2.5">
                <StatGauge
                  icon={<HpCrystalIcon />}
                  label="HP"
                  value={save.hp}
                  max={maxHp(save.level)}
                  valueColor="text-[#ff6961]"
                  barClass="bg-gradient-to-r from-[#ff453a] to-[#ff6961]"
                />
                <StatGauge
                  icon={<ExpStarIcon />}
                  label="EXP"
                  value={save.xp}
                  max={xpNeeded(save.level)}
                  valueColor="text-[#f0c05e]"
                  barClass="bg-gradient-to-r from-[#d49b2a] to-[#f5c249]"
                />
                <StatGauge
                  icon={<MpDiamondIcon />}
                  label="MP"
                  value={save.level < 10 ? 0 : save.mp}
                  max={maxMp(save.level)}
                  subtitle={save.level < 10 ? t.unlocksLv10 : undefined}
                  valueColor="text-[#64d2ff]"
                  barClass="bg-gradient-to-r from-[#0a84ff] to-[#64d2ff]"
                />
              </div>
            </div>

            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-3 text-xs">
              <div className="flex items-center gap-2.5">
                <span className="rounded-full border border-white/[0.08] bg-[#202024] px-2.5 py-0.5 font-semibold tracking-wide text-[#f5f5f7]">
                  LVL {save.level}
                </span>
                <span className="font-semibold text-[#f5f5f7]">{save.name}</span>
                <span className="text-[#8e8e93]">· {save.className}</span>
              </div>

              <div className="flex items-center gap-3">
                <span className="font-mono-num hidden text-[#8e8e93] sm:inline">
                  STR {heroStats.str} · DEF {heroStats.def} · INT {heroStats.int} · AGI {heroStats.agi}
                </span>
                <span className="font-mono-num inline-flex items-center gap-1 rounded-full border border-[#eab949]/25 bg-[#202024] px-3 py-0.5 font-semibold text-[#eab949]">
                  <RewardIcon kind="gold" className="h-3.5 w-3.5" />
                  <span>{save.gold}</span>
                </span>
              </div>
            </div>
          </section>
        )}

        {/* Active Tab Workspace */}
        <main key={tab} className={tab === 'realm' ? 'min-w-0' : 'min-w-0 section-enter'}>
          {tab === 'habits' && (
            <section className="space-y-6">
              <div className="flex flex-col items-center gap-3 py-1 sm:grid sm:grid-cols-[1fr_auto_1fr] sm:items-center sm:gap-4">
                <div className="hidden sm:block">
                  <button
                    type="button"
                    onClick={() => setModal({ type: 'rank-detail' })}
                    aria-label={`${lang === 'de' ? 'Rang' : 'Rank'}: ${rankName}`}
                    className="hidden min-h-[44px] items-center gap-2 text-left transition-opacity hover:opacity-80 lg:inline-flex"
                  >
                    <RankEmblem rank={rankProg.rank} size="sm" />
                    <span className="truncate text-sm font-semibold text-[#f5f5f7]">{rankName}</span>
                  </button>
                </div>
                <div className="text-center">
                  <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[#f5f5f7]">{t.navHabits}</h1>
                  <p className="font-mono-num mt-0.5 text-xs text-[#8e8e93]">
                    {doneGoodCount}/{dueGoodCount} {t.doneToday}
                  </p>
                </div>
                <div className="flex justify-center sm:justify-end">
                  <button
                    type="button"
                    onClick={() => setModal({ type: 'habit-add' })}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#f5f5f7] px-5 py-2 text-xs font-semibold text-[#111113] transition-colors hover:bg-white whitespace-nowrap"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {t.newHabit}
                  </button>
                </div>
              </div>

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

              {/* Collapsible Tactile RPG Notice Board */}
              <div
                className={`relative overflow-hidden rounded-2xl transition-all duration-300 ${
                  dailyBoardOpen
                    ? 'border-2 border-[#6e4c2d] bg-gradient-to-b from-[#2b1e14] via-[#21170f] to-[#19120c] p-4 shadow-[0_14px_30px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,222,173,0.16)] sm:p-5'
                    : 'border border-[#5c462f]/75 bg-gradient-to-b from-[#2f2519] via-[#271e15] to-[#201810] shadow-[0_8px_20px_rgba(0,0,0,0.38),inset_0_1px_0_rgba(255,222,173,0.12)] hover:border-[#7a5d3e]'
                }`}
              >
                {dailyBoardOpen && (
                  <>
                    {/* Brass Corner Rivets */}
                    <span className="pointer-events-none absolute top-2.5 left-2.5 h-2 w-2 rounded-full border border-[#5e4116] bg-gradient-to-br from-[#f6d983] to-[#b5842a]" aria-hidden="true" />
                    <span className="pointer-events-none absolute top-2.5 right-2.5 h-2 w-2 rounded-full border border-[#5e4116] bg-gradient-to-br from-[#f6d983] to-[#b5842a]" aria-hidden="true" />
                    <span className="pointer-events-none absolute bottom-2.5 left-2.5 h-2 w-2 rounded-full border border-[#5e4116] bg-gradient-to-br from-[#f6d983] to-[#b5842a]" aria-hidden="true" />
                    <span className="pointer-events-none absolute bottom-2.5 right-2.5 h-2 w-2 rounded-full border border-[#5e4116] bg-gradient-to-br from-[#f6d983] to-[#b5842a]" aria-hidden="true" />
                  </>
                )}

                <button
                  type="button"
                  aria-expanded={dailyBoardOpen}
                  onClick={() => setDailyBoardOpen((v) => !v)}
                  className={`flex min-h-[58px] w-full items-center justify-between gap-3 text-left transition-all duration-300 ${
                    dailyBoardOpen
                      ? 'rounded-xl border border-[#735032]/75 bg-[#150f0a]/80 px-3.5 py-2.5 hover:bg-[#1b130d]'
                      : 'px-4 py-3.5'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={`grid shrink-0 place-items-center rounded-xl border transition-colors ${
                        dailyBoardOpen
                          ? 'h-9 w-9 border-[#8c643b]/60 bg-[#2c1f14]'
                          : 'h-10 w-10 border-[#8c643b]/45 bg-[#231a12]/90'
                      }`}
                    >
                      <QuestBoardIcon className="h-6 w-6" />
                    </div>
                    <div className="min-w-0">
                      <h2
                        className={`truncate font-semibold tracking-[-0.01em] transition-colors ${
                          dailyBoardOpen
                            ? 'text-xs font-extrabold uppercase tracking-[0.14em] text-[#f5deb3]'
                            : 'text-[15px] text-[#f5f5f7]'
                        }`}
                      >
                        {t.dailyBoardTitle}
                      </h2>
                      <p
                        className={`mt-0.5 text-[11px] leading-snug ${
                          dailyBoardOpen ? 'text-[#baa284]' : 'text-[#9e8e7a]'
                        }`}
                      >
                        {t.dailyBoardSubtitle}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {!dailyBoardOpen && dailyBoard.quests.length > 0 && (
                      <span
                        className={`font-mono-num inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                          boardAllDone && !dailyBoard.bonusClaimed
                            ? 'border-[#eab949]/60 bg-[#eab949]/20 text-[#fde047]'
                            : boardAllDone
                              ? 'border-[#30d158]/40 bg-[#30d158]/15 text-[#4ade80]'
                              : 'border-white/10 bg-black/25 text-[#d6c2a8]'
                        }`}
                      >
                        {boardAllDone && !dailyBoard.bonusClaimed
                          ? 'Bonus!'
                          : `${dailyBoard.quests.filter((q) => q.done).length}/${dailyBoard.quests.length}`}
                      </span>
                    )}
                    <ChevronRight
                      className={`h-4 w-4 text-[#cbb89e] transition-transform duration-300 ${
                        dailyBoardOpen ? 'rotate-90' : 'rotate-0'
                      }`}
                      strokeWidth={1.9}
                    />
                  </div>
                </button>

                <div
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                    dailyBoardOpen ? 'grid-rows-[1fr] opacity-100' : 'pointer-events-none grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    {dailyBoard.quests.length > 0 ? (
                      <div className="mt-4 space-y-3">
                        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                          {dailyBoard.quests.map((q) => {
                            const pCfg = PRIORITY_CONFIG[q.priority];
                            const dMeta = DOMAIN_META[q.domain];
                            const priorityLetterColor =
                              q.priority === 'A'
                                ? '#ea580c'
                                : q.priority === 'B'
                                  ? '#2563eb'
                                  : '#52525b';
                            return (
                              <div
                                key={q.id}
                                className={`relative flex flex-col justify-between rounded-xl border p-3.5 pt-5 transition-all ${
                                  q.done
                                    ? 'border-[#6fa885] bg-gradient-to-b from-[#e1ece2] to-[#d2dfd4] text-[#111113] shadow-[0_4px_12px_rgba(0,0,0,0.3)]'
                                    : 'border-[#cbb792] bg-gradient-to-b from-[#f5edd9] to-[#e8dcc2] text-[#111113] shadow-[0_6px_14px_rgba(0,0,0,0.42)]'
                                }`}
                              >
                                {/* Thumbtack / Brass Pin */}
                                <span
                                  className={`pointer-events-none absolute -top-1.5 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rounded-full border shadow-sm ${
                                    q.done
                                      ? 'border-[#1d5e3a] bg-gradient-to-br from-[#4fd987] to-[#268c50]'
                                      : 'border-[#691c18] bg-gradient-to-br from-[#eb574d] to-[#99231b]'
                                  }`}
                                  aria-hidden="true"
                                />

                                <div>
                                  <div className="flex items-center justify-between gap-2 text-[11px]">
                                    <span className="font-bold uppercase tracking-wide text-[#111113]">
                                      {t.priorityShort}{' '}
                                      <span
                                        className="text-[12px] font-black"
                                        style={{ color: pCfg ? priorityLetterColor : '#111113' }}
                                      >
                                        {q.priority}
                                      </span>
                                      {q.pinned ? ' · 📌' : ''}
                                    </span>
                                    <span
                                      className="font-extrabold"
                                      style={{
                                        color: dMeta.color,
                                        filter: 'brightness(0.72) saturate(1.25)',
                                      }}
                                    >
                                      {getDomainLabel(q.domain, lang)}
                                    </span>
                                  </div>

                                  <p
                                    className={`mt-2 line-clamp-2 text-[14px] leading-snug font-bold text-[#111113] ${
                                      q.done ? 'line-through opacity-75' : ''
                                    }`}
                                  >
                                    {q.title}
                                  </p>
                                </div>

                                <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#7a6448]/20 pt-2.5">
                                  <span className="font-mono-num text-[11px] font-bold text-[#111113]">
                                    <RewardList
                                      iconClassName="h-3.5 w-3.5"
                                      items={[
                                        { kind: 'xp', value: `+${q.xpReward}` },
                                        { kind: 'gold', value: `+${q.goldReward}` },
                                      ]}
                                    />
                                  </span>

                                  <button
                                    type="button"
                                    disabled={q.done}
                                    onClick={() => {
                                      if (q.refType === 'habit') {
                                        completeHabitWithUndo(q.refId);
                                      } else {
                                        completeTodoWithUndo(q.refId);
                                      }
                                    }}
                                    aria-label={`Complete Daily Quest ${q.title}`}
                                    className={`inline-flex min-h-[30px] items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold transition-colors ${
                                      q.done
                                        ? 'bg-[#268c50] text-white'
                                        : 'bg-[#2b1f14] text-[#f5deb3] hover:bg-[#3c2b1c]'
                                    }`}
                                  >
                                    {q.done ? (
                                      <>
                                        <Check className={`h-3 w-3 stroke-[3] ${completedTask?.key === `${q.refType}:${q.refId}` ? 'animate-check-pop' : ''}`} />
                                        {t.dailyBoardSealed}
                                      </>
                                    ) : (
                                      t.dailyBoardComplete
                                    )}
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {boardAllDone && (
                          <button
                            type="button"
                            disabled={dailyBoard.bonusClaimed}
                            onClick={() => {
                              const res = mutate((d) => claimDailyBoardBonus(d));
                              if (res?.ok) {
                                playSfx('level', save.soundEnabled);
                                notify(`${t.dailyBoardClaimed} +${res.xp} XP · +${res.gold} Gold`);
                              }
                            }}
                            className={`min-h-[42px] w-full rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                              dailyBoard.bonusClaimed
                                ? 'border border-[#3b6e4d] bg-[#192b20] text-[#5ce09e]'
                                : 'bg-gradient-to-r from-[#e0ab43] to-[#f4c763] text-[#241606] shadow-md hover:brightness-105'
                            }`}
                          >
                            {dailyBoard.bonusClaimed ? t.dailyBoardClaimed : <FormattedRewardText text={t.dailyBoardClaimBtn} />}
                          </button>
                        )}
                      </div>
                    ) : (
                      <p className="mt-3 rounded-xl border border-dashed border-[#735032]/60 bg-[#150f0a]/50 px-4 py-4 text-center text-xs text-[#cbb89e]">
                        {t.dailyBoardEmpty}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Time-of-Day Filter */}
              {dueHabits.length > 0 && (
                <div className="w-full">
                  <div className="grid w-full grid-cols-5 gap-1 rounded-2xl border border-white/[0.07] bg-[#18181b] p-1 sm:inline-flex sm:w-auto">
                    {(['all', 'morning', 'day', 'evening', 'any'] as const).map((slot) => {
                      const active = timeFilter === slot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setTimeFilter(slot)}
                          className={`min-h-[34px] truncate rounded-xl px-1.5 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors sm:px-3 ${
                            active
                              ? 'bg-[#f5f5f7] text-[#111113]'
                              : 'text-[#8e8e93] hover:text-[#f5f5f7]'
                          }`}
                        >
                          {slot === 'all' ? t.timeAll : getTimeOfDayLabel(slot, lang)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Weekly Focus Goals Card */}
              {save.weeklyReview?.nextWeekGoals?.length > 0 && (
                <div className="rounded-2xl border border-white/[0.07] bg-[#18181b] p-4 sm:p-5">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <h3 className="truncate text-[15px] font-semibold tracking-[-0.01em] text-[#f5f5f7] sm:text-base">
                      {t.weeklyFocusGoals}
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        setTab('realm');
                        setRealmSection('Weekly Review');
                      }}
                      className="min-h-[32px] shrink-0 rounded-full border border-white/[0.08] bg-[#202024] px-3.5 py-1 text-xs font-semibold text-[#f5f5f7] transition-colors hover:bg-[#2a2a30]"
                    >
                      {isSunday() ? (lang === 'de' ? 'Bearbeiten' : 'Edit') : t.view}
                    </button>
                  </div>

                  <div className="space-y-2">
                    {save.weeklyReview.nextWeekGoals.map((g, i) => {
                      const GoalIcon =
                        /kalender|calendar|termin|plan|woche|donnerstag|montag|freitag|schedule/i.test(g)
                          ? Calendar
                          : /lern|mathe|buch|lesen|study|read|learn|üben/i.test(g)
                            ? BookOpen
                            : /journal|schreib|tagebuch|write|notiz/i.test(g)
                              ? Pencil
                              : [Calendar, BookOpen, Pencil][i % 3];
                      return (
                        <div
                          key={`${g}-${i}`}
                          className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-[#111114] px-3.5 py-3"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span className="font-mono-num shrink-0 text-[11px] font-semibold text-[#8e8e93]">
                              {i + 1}.
                            </span>
                            <p className="min-w-0 text-[13px] leading-snug font-medium text-[#f5f5f7]">
                              {g}
                            </p>
                          </div>
                          <GoalIcon className="h-4 w-4 shrink-0 text-[#8e8e93]" strokeWidth={1.75} />
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Monday Login Merlin Weekly Insight Card (once per week until dismissed) */}
              {new Date().getDay() === 1 &&
                save.merlinWeeklyTipDismissedWeek !== getIsoWeekKey() &&
                save.habits.length > 0 &&
                (() => {
                  const insight = getMerlinWeeklyInsight(save, lang);
                  return (
                    <div className="flex items-start gap-3.5 rounded-2xl border border-[#9b7bf0]/35 bg-[#1a1822] p-4 shadow-lg">
                      <div className="grid h-16 w-12 shrink-0 place-items-center rounded-xl border border-white/[0.08] bg-[#111114] p-1">
                        <MerlinAvatar speaking includeBackground={false} classNameWrapper="h-14 w-10" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-xs font-bold tracking-wide text-[#c4b5fd]">
                              {lang === 'de' ? 'Merlins Montags-Tipp' : "Merlin's Monday Insight"}
                              {insight.hasData && insight.weakestDayName
                                ? ` · ${insight.weakestDayName} (${insight.weakestDayRate}%)`
                                : ''}
                            </p>
                            <p className="mt-1 text-sm font-semibold text-[#f5f5f7]">{insight.headline}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => mutate((d) => dismissMerlinWeeklyTip(d))}
                            aria-label={lang === 'de' ? 'Tipp schließen' : 'Dismiss insight'}
                            className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-[#8e8e93] hover:bg-white/[0.08] hover:text-[#f5f5f7]"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[#d4d4d8]">{insight.analysis}</p>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#eab949]">{insight.actionTip}</p>
                      </div>
                    </div>
                  );
                })()}

              {/* Merlin Accountability & Motivation Speech Bubble (Onboarding style, auto-collapses after 10s) */}
              {merlinSpeech && (
                <div
                  key={merlinSpeechKey}
                  className={`grid transition-[grid-template-rows,opacity,transform] duration-[450ms] ease-in-out origin-top ${
                    merlinCollapsing
                      ? 'pointer-events-none grid-rows-[0fr] opacity-0 scale-95 -translate-y-2'
                      : 'grid-rows-[1fr] opacity-100 scale-100 translate-y-0'
                  }`}
                >
                  <div className={merlinCollapsing ? 'overflow-hidden' : 'overflow-visible pt-2'}>
                    <div
                      onClick={() => {
                        if (merlinCollapsing) return;
                        setMerlinCollapsing(true);
                        if (merlinManualTimerRef.current) {
                          window.clearTimeout(merlinManualTimerRef.current);
                        }
                        merlinManualTimerRef.current = window.setTimeout(() => {
                          merlinManualTimerRef.current = null;
                          setMerlinSpeech(null);
                          setMerlinCollapsing(false);
                        }, 380);
                      }}
                      className={`animate-merlin-in relative cursor-pointer rounded-2xl border p-4 shadow-xl ${
                        merlinSpeech.kind === 'bad-habit-slip'
                          ? 'border-[#e8b84b]/40 bg-[#1f1a15]'
                          : 'border-[#3a3548] bg-[#1b1922]'
                      }`}
                    >
                      <div className="mb-2 flex items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-2">
                          <span className="inline-flex shrink-0 items-center gap-1.5 rounded bg-[#c96f0e] px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                            <span className="text-[#fde047]">◆</span>
                            Merlin
                            <span className="text-[#fde047]">◆</span>
                          </span>
                          <span className="truncate text-[11px] font-semibold text-[#b8abdb]">
                            {merlinSpeech.title}
                          </span>
                        </div>
                        <MerlinAvatar
                          speaking={!merlinCollapsing}
                          includeBackground={false}
                          classNameWrapper="-mt-7 h-12 w-10 shrink-0"
                        />
                      </div>
                      <p className="text-sm leading-relaxed text-[#ece9f5]">{merlinSpeech.text}</p>
                      {merlinSpeech.tip && (
                        <p className="mt-1.5 text-xs text-[#b8abdb]">{merlinSpeech.tip}</p>
                      )}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none mt-3 h-1 overflow-hidden rounded-full bg-white/10"
                      >
                        <div
                          className={`animate-merlin-timer h-full w-full ${
                            merlinSpeech.kind === 'bad-habit-slip' ? 'bg-[#e8b84b]/60' : 'bg-[#9b7bf0]/65'
                          }`}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Minimal Habit Cards Grouped by Time of Day */}
              {dueHabits.length > 0 ? (
                <div className="space-y-5">
                  {TIME_SLOT_ORDER.filter((slot) => {
                    if (timeFilter !== 'all') return slot === timeFilter;
                    return filteredDueHabits.some((h) => (h.timeOfDay || 'any') === slot);
                  }).map((slot) => {
                    const slotHabits = filteredDueHabits.filter((h) => (h.timeOfDay || 'any') === slot);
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
                              className="flex w-full items-center justify-between gap-2 text-left"
                            >
                              <div className="flex min-w-0 items-center gap-2">
                                {renderSlotIcon(slot)}
                                <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#f5f5f7]">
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
                                <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#f5f5f7]">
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
                            <div className="space-y-2">
                              {slotHabits.map((h) => {
                                const isGood = h.kind === 'good';
                                const done = h.doneDates.includes(today());
                                const slipped = h.slips.includes(today());
                                const priority = h.priority || 'B';
                                const pCfg = PRIORITY_CONFIG[priority];
                                const domain = h.domain || inferDomain(h.title);

                                return (
                                  <div
                                    key={h.id}
                                    onClick={() => setModal({ type: 'habit-edit', habit: h })}
                                    className="flex min-h-[62px] cursor-pointer items-center gap-1.5 rounded-2xl border border-white/[0.07] bg-[#18181b] pr-3.5 pl-1.5 transition-colors hover:border-white/[0.14] hover:bg-[#1d1d22]"
                                  >
                                    <button
                                      type="button"
                                      disabled={isGood ? done : slipped}
                                      onClick={(e) => {
                                        e.stopPropagation();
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
                                      className="grid min-h-[44px] min-w-[44px] shrink-0 place-items-center"
                                    >
                                      {isGood ? (
                                        <span
                                          className={`grid h-6 w-6 place-items-center rounded-full border transition-all ${
                                            done
                                              ? 'border-white bg-white text-[#111114] shadow-[0_0_12px_rgba(255,255,255,0.22)]'
                                              : 'border-white/[0.16] bg-white/[0.08] text-transparent hover:border-white/35 hover:bg-white/[0.14]'
                                          }`}
                                        >
                                          {done && <Check className={`h-3.5 w-3.5 stroke-[3] ${completedTask?.key === `habit:${h.id}` ? 'animate-check-pop' : ''}`} />}
                                        </span>
                                      ) : (
                                        <span
                                          className={`grid h-6 w-6 place-items-center rounded-full border transition-all ${
                                            slipped
                                              ? 'border-[#eab949]/60 bg-[#eab949]/20 text-[#eab949]'
                                              : 'border-white/[0.14] bg-white/[0.06] text-[#8e8e93] hover:border-[#eab949]/50 hover:text-[#eab949]'
                                          }`}
                                        >
                                          <Minus className="h-3 w-3 stroke-[2.5]" />
                                        </span>
                                      )}
                                    </button>

                                    <div className="min-w-0 flex-1 py-2.5">
                                      <p
                                        className={`truncate text-[15px] leading-snug ${
                                          done
                                            ? 'font-medium text-[#8e8e93]'
                                            : 'font-semibold text-[#f5f5f7]'
                                        }`}
                                      >
                                        {h.title}
                                      </p>
                                      {h.minimalDates?.includes(today()) && (
                                        <p className="mt-1 text-[11px] text-[#cba9e8]">{lang === 'de' ? 'Minimalziel erreicht' : 'Minimum goal reached'}</p>
                                      )}

                                      <div className="mt-1.5 flex items-center gap-1.5">
                                        <DomainBadgeIcon domain={domain} label={getDomainLabel(domain, lang)} />
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            const nextP = cyclePriority(priority);
                                            mutate((d) => setHabitPriority(d, h.id, nextP));
                                            notify(`${t.priorityShort}: ${nextP}`);
                                          }}
                                          title="Cycle Priority A / B / C"
                                          style={{ color: pCfg.color, backgroundColor: pCfg.bg }}
                                          className="inline-flex h-5 shrink-0 items-center rounded-md px-1.5 text-[10px] font-extrabold transition-opacity hover:opacity-85"
                                        >
                                          {priority}
                                        </button>
                                        {isGood && (
                                          <button
                                            type="button"
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              const res = mutate((d) => toggleQuestPin(d, 'habit', h.id));
                                              if (res?.limitReached) {
                                                notify(
                                                  lang === 'de'
                                                    ? 'Maximal 3 Quests können angepinnt werden'
                                                    : 'Max 3 quests can be pinned to the board'
                                                );
                                              } else if (res?.ok) {
                                                notify(
                                                  res.pinned
                                                    ? t.pinnedOnBoard
                                                    : lang === 'de'
                                                      ? 'Vom Tagesbrett gelöst'
                                                      : 'Unpinned from Board'
                                                );
                                              }
                                            }}
                                            title={h.pinnedToBoard ? t.pinnedOnBoard : t.pinToBoard}
                                            aria-label={h.pinnedToBoard ? t.pinnedOnBoard : t.pinToBoard}
                                            className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border transition-colors ${
                                              h.pinnedToBoard
                                                ? 'border-[#eab949]/50 bg-[#2a2113] text-[#eab949]'
                                                : 'border-white/[0.07] bg-[#202024] text-[#636369] hover:text-[#f5f5f7]'
                                            }`}
                                          >
                                            {h.pinnedToBoard ? (
                                              <Pin className="h-3 w-3" />
                                            ) : (
                                              <PinOff className="h-3 w-3" />
                                            )}
                                          </button>
                                        )}
                                      </div>
                                    </div>

                                    <ChevronRight
                                      className="h-4 w-4 shrink-0 text-[#636369]"
                                      strokeWidth={1.8}
                                      aria-hidden="true"
                                    />
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {filteredDueHabits.length === 0 && (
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

              <RaidBossCard
                save={save}
                onOpenRaid={() => {
                  handleTabSwitch('realm');
                  setRealmSection('Boss');
                }}
                onStrike={() => setModal({ type: 'resolve-preview' })}
              />
            </section>
          )}

          {tab === 'todos' && (
            <section className="space-y-6">
              <div className="flex flex-col items-center gap-3 py-1 sm:grid sm:grid-cols-[1fr_auto_1fr] sm:items-center sm:gap-4">
                <div className="hidden sm:block">
                  <button
                    type="button"
                    onClick={() => setModal({ type: 'rank-detail' })}
                    aria-label={`${lang === 'de' ? 'Rang' : 'Rank'}: ${rankName}`}
                    className="hidden min-h-[44px] items-center gap-2 text-left transition-opacity hover:opacity-80 lg:inline-flex"
                  >
                    <RankEmblem rank={rankProg.rank} size="sm" />
                    <span className="truncate text-sm font-semibold text-[#f5f5f7]">{rankName}</span>
                  </button>
                </div>
                <h1 className="text-center text-2xl font-semibold tracking-[-0.02em] text-[#f5f5f7]">{t.navTodos}</h1>
                <div className="flex justify-center sm:justify-end">
                  <button
                    type="button"
                    onClick={() => setModal({ type: 'todo-add' })}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#f5f5f7] px-5 py-2 text-xs font-semibold text-[#111113] hover:bg-white whitespace-nowrap"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {t.newTodo}
                  </button>
                </div>
              </div>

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

              <AdventureChains save={save}
                onRestore={(id) => mutate((draft) => restoreAdventureStep(draft, id))} />

              {/* Time-of-Day Filter for To-Dos */}
              {save.todos.length > 0 && (
                <div className="w-full">
                  <div className="grid w-full grid-cols-5 gap-1 rounded-2xl border border-white/[0.07] bg-[#18181b] p-1 sm:inline-flex sm:w-auto">
                    {(['all', 'morning', 'day', 'evening', 'any'] as const).map((slot) => {
                      const active = todoTimeFilter === slot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setTodoTimeFilter(slot)}
                          className={`min-h-[34px] truncate rounded-xl px-1.5 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors sm:px-3 ${
                            active
                              ? 'bg-[#f5f5f7] text-[#111113]'
                              : 'text-[#8e8e93] hover:text-[#f5f5f7]'
                          }`}
                        >
                          {slot === 'all' ? t.timeAll : getTimeOfDayLabel(slot, lang)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Minimal To-Dos Grouped by Time of Day */}
              {save.todos.length > 0 ? (
                <div className="space-y-5">
                  {TIME_SLOT_ORDER.filter((slot) => {
                    if (todoTimeFilter !== 'all') return slot === todoTimeFilter;
                    return filteredTodos.some((td) => (td.timeOfDay || 'any') === slot);
                  }).map((slot) => {
                    const slotTodos = filteredTodos.filter((td) => (td.timeOfDay || 'any') === slot);
                    const slotDone = slotTodos.filter((td) => td.done).length;
                    const isSlotComplete = slotTodos.length > 0 && slotDone === slotTodos.length;
                    const slotKey = `todo:${slot}`;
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
                              className="flex w-full items-center justify-between gap-2 text-left"
                            >
                              <div className="flex min-w-0 items-center gap-2">
                                {renderSlotIcon(slot)}
                                <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#f5f5f7]">
                                  {getTimeOfDayLabel(slot, lang)}
                                </h3>
                                <span className="inline-flex items-center gap-1 rounded-full border border-[#30d158]/35 bg-[#30d158]/15 px-2 py-0.5 text-[10px] font-semibold text-[#30d158]">
                                  <Check className="h-2.5 w-2.5 stroke-[2.8]" />
                                  {lang === 'de' ? 'Fertig für heute' : 'Done for today'}
                                </span>
                              </div>
                              <span className="flex shrink-0 items-center gap-1.5 font-mono-num text-[11px] font-semibold text-[#30d158]">
                                <span>{`${slotDone}/${slotTodos.length}`}</span>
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
                                <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#f5f5f7]">
                                  {getTimeOfDayLabel(slot, lang)}
                                </h3>
                              </div>
                              <span className="font-mono-num text-[11px] font-semibold text-[#636369]">
                                {slotTodos.length > 0 ? `${slotDone}/${slotTodos.length}` : '0'}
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
                            <div className="space-y-2">
                              {slotTodos.map((todo) => {
                                const priority = todo.priority || 'B';
                                const pCfg = PRIORITY_CONFIG[priority];
                                const domain = todo.domain || inferDomain(todo.title);

                                return (
                                  <div
                                    key={todo.id}
                                    onClick={() => setModal({ type: 'todo-edit', todo })}
                                    className="flex min-h-[62px] cursor-pointer items-center gap-1.5 rounded-2xl border border-white/[0.07] bg-[#18181b] pr-3.5 pl-1.5 transition-colors hover:border-white/[0.14] hover:bg-[#1d1d22]"
                                  >
                                    <button
                                      type="button"
                                      disabled={todo.done}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        completeTodoWithUndo(todo.id);
                                      }}
                                      aria-label={todo.done ? `${todo.title} completed` : `Complete ${todo.title}`}
                                      className="grid min-h-[44px] min-w-[44px] shrink-0 place-items-center"
                                    >
                                      <span
                                        className={`grid h-6 w-6 place-items-center rounded-full border transition-all ${
                                          todo.done
                                            ? 'border-white bg-white text-[#111114] shadow-[0_0_12px_rgba(255,255,255,0.22)]'
                                            : 'border-white/[0.16] bg-white/[0.08] text-transparent hover:border-white/35 hover:bg-white/[0.14]'
                                        }`}
                                      >
                                        {todo.done && <Check className={`h-3.5 w-3.5 stroke-[3] ${completedTask?.key === `todo:${todo.id}` ? 'animate-check-pop' : ''}`} />}
                                      </span>
                                    </button>

                                    <div className="min-w-0 flex-1 py-2.5">
                                      <p
                                        className={`truncate text-[15px] leading-snug ${
                                          todo.done
                                            ? 'font-medium text-[#8e8e93]'
                                            : 'font-semibold text-[#f5f5f7]'
                                        }`}
                                      >
                                        {todo.title}
                                      </p>

                                      <div className="mt-1.5 flex items-center gap-1.5">
                                        <DomainBadgeIcon domain={domain} label={getDomainLabel(domain, lang)} />
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            const nextP = cyclePriority(priority);
                                            mutate((d) => setTodoPriority(d, todo.id, nextP));
                                            notify(`${t.priorityShort}: ${nextP}`);
                                          }}
                                          title="Cycle Priority A / B / C"
                                          style={{ color: pCfg.color, backgroundColor: pCfg.bg }}
                                          className="inline-flex h-5 shrink-0 items-center rounded-md px-1.5 text-[10px] font-extrabold transition-opacity hover:opacity-85"
                                        >
                                          {priority}
                                        </button>
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            const res = mutate((d) => toggleQuestPin(d, 'todo', todo.id));
                                            if (res?.limitReached) {
                                              notify(
                                                lang === 'de'
                                                  ? 'Maximal 3 Quests können angepinnt werden'
                                                  : 'Max 3 quests can be pinned to the board'
                                              );
                                            } else if (res?.ok) {
                                              notify(
                                                res.pinned
                                                  ? t.pinnedOnBoard
                                                  : lang === 'de'
                                                    ? 'Vom Tagesbrett gelöst'
                                                    : 'Unpinned from Board'
                                              );
                                            }
                                          }}
                                          title={todo.pinnedToBoard ? t.pinnedOnBoard : t.pinToBoard}
                                          aria-label={todo.pinnedToBoard ? t.pinnedOnBoard : t.pinToBoard}
                                          className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border transition-colors ${
                                            todo.pinnedToBoard
                                              ? 'border-[#eab949]/50 bg-[#2a2113] text-[#eab949]'
                                              : 'border-white/[0.07] bg-[#202024] text-[#636369] hover:text-[#f5f5f7]'
                                          }`}
                                        >
                                          {todo.pinnedToBoard ? (
                                            <Pin className="h-3 w-3" />
                                          ) : (
                                            <PinOff className="h-3 w-3" />
                                          )}
                                        </button>
                                      </div>
                                    </div>

                                    <ChevronRight
                                      className="h-4 w-4 shrink-0 text-[#636369]"
                                      strokeWidth={1.8}
                                      aria-hidden="true"
                                    />
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {filteredTodos.length === 0 && (
                    <div className="rounded-2xl border border-dashed border-white/[0.1] bg-[#18181b] p-6 text-center text-xs text-[#8e8e93]">
                      {t.emptyTodos}
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-white/[0.1] bg-[#18181b] p-7 text-center text-sm text-[#8e8e93]">
                  {t.emptyTodos}
                </div>
              )}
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
              ambientTrackId={
                save.ambientAutoWeather
                  ? atmos.recommendedTrack
                  : save.ambientTrack || 'guild-hall'
              }
              onToggleAmbient={(enabled) => {
                const track = save.ambientAutoWeather
                  ? atmos.recommendedTrack
                  : save.ambientTrack || 'guild-hall';
                const vol = typeof save.ambientVolume === 'number' ? save.ambientVolume : 0.45;
                syncAmbientAudio(enabled, track, vol);
                mutate((d) => {
                  d.ambientEnabled = enabled;
                  if (d.ambientAutoWeather) d.ambientTrack = track;
                });
              }}
              onSelectAmbientTrack={(trackId) => {
                const vol = typeof save.ambientVolume === 'number' ? save.ambientVolume : 0.45;
                syncAmbientAudio(true, trackId, vol);
                mutate((d) => {
                  d.ambientTrack = trackId;
                  d.ambientEnabled = true;
                  d.ambientAutoWeather = false;
                });
              }}
            />
          )}

          {tab === 'realm' && (
            <RealmViews
              save={save}
              section={realmSection}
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
              onToggleAmbient={(enabled) => {
                const track = save.ambientAutoWeather
                  ? atmos.recommendedTrack
                  : save.ambientTrack || 'guild-hall';
                const vol = typeof save.ambientVolume === 'number' ? save.ambientVolume : 0.45;
                syncAmbientAudio(enabled, track, vol);
                mutate((d) => {
                  d.ambientEnabled = enabled;
                  if (d.ambientAutoWeather) d.ambientTrack = track;
                });
              }}
              onSelectAmbientTrack={(trackId) => {
                const vol = typeof save.ambientVolume === 'number' ? save.ambientVolume : 0.45;
                syncAmbientAudio(true, trackId, vol);
                mutate((d) => {
                  d.ambientTrack = trackId;
                  d.ambientEnabled = true;
                  d.ambientAutoWeather = false;
                });
              }}
              onChangeAmbientVolume={(volume) => {
                const clamped = Math.max(0, Math.min(1, volume));
                setAmbientVolume(clamped);
                mutate((d) => {
                  d.ambientVolume = clamped;
                });
              }}
              onToggleAmbientAutoWeather={(enabled) => {
                const nextTrack = enabled
                  ? atmos.recommendedTrack
                  : save.ambientTrack || 'guild-hall';
                const vol = typeof save.ambientVolume === 'number' ? save.ambientVolume : 0.45;
                if (save.ambientEnabled || enabled) {
                  syncAmbientAudio(true, nextTrack, vol);
                }
                mutate((d) => {
                  d.ambientAutoWeather = enabled;
                  if (enabled) {
                    d.ambientTrack = nextTrack;
                    d.ambientEnabled = true;
                  }
                });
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

      {/* Mobile navigation covers content until it is scrolled above the dock. */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-white/[0.1] bg-[#151419] px-3 pt-1.5 pb-[calc(env(safe-area-inset-bottom)+0.375rem)] shadow-[0_-8px_24px_#0d0d0f66] lg:hidden">
        <div className="mx-auto grid max-w-md grid-cols-4 items-center gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleTabSwitch(item.id)}
                aria-label={item.label}
                aria-current={active ? 'page' : undefined}
                className={`section-trigger flex min-h-[44px] flex-col items-center justify-center gap-1 rounded-full py-1 transition-colors ${
                  active ? 'bg-[#27272c] text-[#f5f5f7]' : 'text-[#8e8e93] hover:text-[#f5f5f7]'
                }`}
              >
                <Icon className="h-[18px] w-[18px]" strokeWidth={1.6} />
                <span className="text-[10px] font-semibold leading-none whitespace-nowrap">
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
        onCreateHabit={(title, kind, rhythm, everyDays, weekdays, priority, domain, timeOfDay, minimalGoal) => {
          mutate((d) => addHabit(d, title, kind, rhythm, everyDays, weekdays, priority, domain, timeOfDay, minimalGoal));
          setModal(null);
          notify(lang === 'de' ? 'Gewohnheit hinzugefügt' : 'Habit added');
        }}
        onUpdateHabit={(id, title, kind, rhythm, everyDays, weekdays, priority, domain, timeOfDay, minimalGoal) => {
          mutate((d) => updateHabit(d, id, title, kind, rhythm, everyDays, weekdays, priority, domain, timeOfDay, minimalGoal));
          setModal(null);
          notify(lang === 'de' ? 'Gewohnheit aktualisiert' : 'Habit updated');
        }}
        onCompleteHabit={(id, mode) => {
          setModal(null);
          completeHabitWithUndo(id, mode);
        }}
        onDeleteHabit={(id) => {
          mutate((d) => {
            d.habits = d.habits.filter((h) => h.id !== id);
            syncDailyQuestBoard(d);
          });
          setModal(null);
          notify('Habit removed');
        }}
        onCreateChain={(title, steps) => {
          mutate((draft) => addAdventureChain(draft, title, steps));
          setTodoTimeFilter('all');
          setModal(null);
          notify(lang === 'de' ? 'Abenteuerkette gestartet' : 'Adventure chain started');
        }}
        onCreateTodo={(title, dueDate, priority, domain, timeOfDay) => {
          mutate((d) => {
            d.todos.unshift({ id: uid(), title, dueDate, priority, domain, timeOfDay, done: false });
            syncDailyQuestBoard(d);
          });
          setModal(null);
          notify(lang === 'de' ? 'Aufgabe hinzugefügt' : 'To-Do added');
        }}
        onUpdateTodo={(id, title, dueDate, priority, domain, timeOfDay) => {
          mutate((d) => {
            const item = d.todos.find((t) => t.id === id);
            if (item) {
              item.title = title;
              item.dueDate = dueDate;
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

      <ToastBanner
        message={toast}
        lang={lang}
        onUndo={undoSnapshot ? handleUndo : undefined}
        undoLabel={t.undo}
        xpProgress={completedTask && undoSnapshot ? {
          ...completedTask,
          before: save.level === undoSnapshot.level ? undoSnapshot.xp : 0,
          after: save.xp,
          max: xpNeeded(save.level),
        } : undefined}
      />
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

function HpCrystalIcon() {
  return (
    <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="arcana-hp" x1="4" y1="4" x2="20" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ff8b7b" />
          <stop offset="55%" stopColor="#eb4d63" />
          <stop offset="100%" stopColor="#a8263f" />
        </linearGradient>
      </defs>
      <path
        d="M12 20.6L4.2 12.8C2.4 10.9 2.4 7.7 4.4 5.8C6.3 4 9.3 4.1 11.1 6L12 7L12.9 6C14.7 4.1 17.7 4 19.6 5.8C21.6 7.7 21.6 10.9 19.8 12.8L12 20.6Z"
        fill="url(#arcana-hp)"
      />
      <path d="M12 7L12 18.8L5.3 12C4.2 10.8 4.2 8.8 5.4 7.6C6.6 6.4 8.5 6.4 9.8 7.6L12 7Z" fill="white" fillOpacity="0.18" />
    </svg>
  );
}

function ExpStarIcon() {
  return (
    <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="arcana-exp" x1="4" y1="3" x2="20" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffe587" />
          <stop offset="55%" stopColor="#f0b23a" />
          <stop offset="100%" stopColor="#b87314" />
        </linearGradient>
      </defs>
      <path
        d="M12 2.5L14.8 9.2L21.5 12L14.8 14.8L12 21.5L9.2 14.8L2.5 12L9.2 9.2L12 2.5Z"
        fill="url(#arcana-exp)"
      />
      <path d="M12 2.5L12 12L2.5 12L9.2 9.2L12 2.5Z" fill="white" fillOpacity="0.22" />
    </svg>
  );
}

function MpDiamondIcon() {
  return (
    <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="arcana-mp" x1="5" y1="3" x2="19" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#8ce0ff" />
          <stop offset="55%" stopColor="#4c8be0" />
          <stop offset="100%" stopColor="#264b8c" />
        </linearGradient>
      </defs>
      <path d="M12 2.4L19.2 12L12 21.6L4.8 12L12 2.4Z" fill="url(#arcana-mp)" />
      <path d="M12 2.4L12 21.6L4.8 12L12 2.4Z" fill="white" fillOpacity="0.2" />
    </svg>
  );
}

function StatGauge({
  icon,
  label,
  value,
  max,
  barClass,
  valueColor,
  subtitle,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  max: number;
  barClass: string;
  valueColor: string;
  subtitle?: string;
}) {
  const pct = Math.max(0, Math.min(100, (100 * value) / Math.max(1, max)));
  return (
    <div className="flex items-center gap-2.5">
      <div className="grid h-5 w-5 shrink-0 place-items-center">{icon}</div>
      <div className="min-w-0 flex-1">
        <div className="h-2 w-full overflow-hidden rounded-full bg-[#111114]">
          <div
            className={`h-full rounded-full transition-[width] duration-300 motion-reduce:transition-none ${barClass}`}
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="mt-1 flex items-center justify-between text-[11px] leading-none">
          <span className={`font-semibold ${valueColor}`}>{label}</span>
          <span className={`font-mono-num font-semibold ${subtitle ? 'text-[#636369]' : valueColor}`}>
            {subtitle ? subtitle : `${value} / ${max}`}
          </span>
        </div>
      </div>
    </div>
  );
}

function ToastBanner({
  message,
  lang = 'en',
  onUndo,
  undoLabel = 'Undo',
  xpProgress,
}: {
  message: string;
  lang?: 'en' | 'de';
  onUndo?: () => void;
  undoLabel?: string;
  xpProgress?: { key: string; before: number; after: number; max: number; xp: number; gold: number };
}) {
  if (!message) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-[calc(env(safe-area-inset-top)+0.75rem)] z-[70] flex justify-center px-3"
    >
      <div className={`flex w-full max-w-md items-center gap-3 rounded-2xl border px-3.5 py-2.5 shadow-2xl backdrop-blur-xl ${xpProgress ? 'border-white/15 bg-[#151517]/95' : 'border-white/10 bg-[#18181b]/95'}`}>
        <div className={`grid shrink-0 place-items-center rounded-xl bg-[#183322] ${xpProgress ? 'h-11 w-11 sm:h-12 sm:w-12' : 'h-9 w-9 border border-[#30d158]/30'}`}>
          <span className={`grid place-items-center rounded-full bg-white text-[#153620] ${xpProgress ? 'h-6 w-6' : 'h-5 w-5'}`}>
            <Check className="h-3 w-3 stroke-[3]" />
          </span>
        </div>
        {xpProgress && <span aria-hidden="true" className="h-9 w-px shrink-0 bg-white/10" />}
        <div className="min-w-0 flex-1">
          <div className={xpProgress ? 'sr-only' : 'truncate text-[13px] font-bold text-[#f5f5f7]'}>
            <FormattedRewardText text={message} iconClassName="h-3.5 w-3.5" />
          </div>
          {xpProgress && (
            <div aria-hidden="true" className="font-mono-num flex items-center gap-1.5 whitespace-nowrap text-sm font-bold text-[#f5f5f7] sm:text-base">
              <RewardValue kind="xp" value={`+${xpProgress.xp}`} />
              <span className="text-white/70">·</span>
              <RewardValue kind="gold" value={`+${xpProgress.gold}`} />
            </div>
          )}
          {xpProgress && (
            <div className="mt-1.5 flex items-center gap-2 text-[10px] font-semibold text-[#f0c05e]">
              <span aria-hidden="true">XP</span>
              <div role="meter" aria-label="XP" aria-valuemin={0} aria-valuemax={xpProgress.max}
                aria-valuenow={Math.min(xpProgress.after, xpProgress.max)}
                className="h-1 min-w-0 flex-1 overflow-hidden rounded-full bg-[#3e332a]">
                <div key={xpProgress.key} className="completion-xp-fill h-full rounded-full bg-[#ffd065]"
                  style={{
                    '--progress-from': `${Math.min(100, 100 * xpProgress.before / xpProgress.max)}%`,
                    width: `${Math.min(100, 100 * xpProgress.after / xpProgress.max)}%`,
                  } as React.CSSProperties} />
              </div>
            </div>
          )}
          {onUndo && (
            <p className="text-[11px] font-medium text-[#8e8e93]">
              {lang === 'de' ? 'Aufgabe erledigt' : 'Task Completed'}
            </p>
          )}
        </div>
        {onUndo && (
          <button
            type="button"
            onClick={onUndo}
            aria-label={undoLabel}
            className={`pointer-events-auto inline-flex shrink-0 items-center justify-center gap-1 rounded-full bg-[#242429] text-[#f5f5f7] transition-colors hover:bg-[#303036] ${xpProgress ? 'h-11 w-12 sm:w-14' : 'min-h-8 border border-white/10 px-3 py-1 text-[11px] font-semibold'}`}
          >
            <RotateCcw aria-hidden="true" className={xpProgress ? "h-5 w-5" : "h-3 w-3"} />
            {!xpProgress && undoLabel}
          </button>
        )}
      </div>
    </div>
  );
}
