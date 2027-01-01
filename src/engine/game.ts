import {createProject} from './camp';
import {advanceProject,earlyBird,projectFor,type TaskBonus} from './questlines';
import { prepareDayWrite, serializeSave } from './saveDraft';
import {activeNotes, validAccent} from './preferences';
import { awardCompletionEvent } from './completionEvents';
import { nextDue, repeatTodo } from "./todoSchedule";
import { syncAwards, volumes } from './keepsakes';
import { type Action, armorProgress, discover, preparationProgress, recordWork, phase, power } from './encounters';
import {syncLegacy,recordUse,legacy,trainingCount} from './legacy';
import { advanceJourneys } from './journeys';
import { companionQuestCount, syncCompanions } from './companions';
import { hydrateTaskExtras, settleTaskStake } from './taskExtras';
import { hydrateWorldAtlas } from '../world/save';
import { finishCommission, hydrateAdventure, readAdventure, recordCampActivity, writeAdventure, type AdventureChain } from './adventure';
import { AMBIENT_SOUNDSCAPES } from './sound';
import {
  AVATAR_BACKDROPS,
  AVATAR_DEFAULT,
  normalizeAvatarHair,
  LEGACY_BACKDROP_COUNT,
  isAvatarBackdropAvailable,
  BOSSES,
  CITY_BUILDINGS,
  CLASS_BONUS,
  CLASS_SKILLS,
  CLASS_SPECIALIZATIONS,
  CLASSES,
  COSMETICS,
  DAILY_CHALLENGE_POOL,
  EQUIP_SLOTS,
  getActiveSeason,
  ITEMS,
  LIFE_DOMAINS,
  OLD_STORE_KEY,
  PRIORITY_CONFIG,
  QUEST_SHOP,
  RANKS,
  SKILL_TREE_NODES,
  STORY_ARCS,
  STORE_KEY,
  WEEKLY_BOSSES,
  WEEKLY_CHALLENGE_POOL,
  WORLD_MAPS,
  WORLD_REGIONS,
  type RankDef,
  type AvatarConfig,
  type AppLanguage,
  type AtmosphereOverride,
  type BossArtKind,
  type BossMechanicKind,
  type ClassName,
  type ClassSpecId,
  type ClassSpecializationDef,
  type DailyChallengeEntry,
  type DailyChallengesState,
  type DailyQuestBoard,
  type DailyQuestEntry,
  type DailyStatsRecord,
  type DungeonBiomeId,
  type FocusSessionState,
  type GearItem,
  type HabitItem,
  type HabitKind,
  type HabitRhythm,
  type HeroSave,
  type HomeState,
  type LifeDomain,
  type OwnedPet,
  type SkillTreeState,
  type StatBlock,
  type StoryArcDef,
  type StoryArcStageDef,
  type StoryArcState,
  type TaskPriority,
  type TimeOfDay,
  type TodoItem,
  type TodoResetMode,
  type WeeklyBossState,
  type WeeklyChallengeEntry,
  type WeeklyChallengesState,
  type WeeklyReviewState,
  type WorldMapId,
  type WorldRegionDef,
  type WorldState,
} from '../types/arcana';

export function today(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function shiftDate(s: string, n: number): string {
  const d = new Date(`${s}T12:00:00`);
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function dayBetween(s: string, e: string): number {
  return Math.round((new Date(`${e}T12:00:00`).getTime() - new Date(`${s}T12:00:00`).getTime()) / 86400000);
}

export function getIsoWeekKey(dateStr = today()): string {
  const d = new Date(`${dateStr}T12:00:00`);
  const dayNum = d.getDay() || 7;
  d.setDate(d.getDate() + 4 - dayNum);
  const yearStart = new Date(d.getFullYear(), 0, 1);
  const weekNo = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${d.getFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function isSunday(dateStr = today()): boolean {
  return new Date(`${dateStr}T12:00:00`).getDay() === 0;
}

export function uid(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `id_${Date.now()}_${Math.random().toString(36).slice(2)}`;
}

export const maxHp = (level: number) => 50 + 2 * Math.floor(level / 5);
export const maxMp = (level: number) => 20 + 2 * Math.floor(level / 5);
export const xpNeeded = (level: number) => 50 + level * 25 + Math.max(0, level - 10) * 12;

export function getTotalXpForLevel(level: number, currentXp = 0): number {
  // Legacy saves derive Rank XP from the original level curve.
  let total = Math.max(0, currentXp);
  for (let l = 1; l < level; l++) {
    total += 50 + l * 25;
  }
  return total;
}

export function getHeroRankXp(s: HeroSave): number {
  if (typeof s.rankXp === 'number' && Number.isFinite(s.rankXp)) {
    return Math.max(0, Math.round(s.rankXp));
  }
  return getTotalXpForLevel(s.level, s.xp);
}

export function getRankIndexForXp(xp: number): number {
  let idx = 0;
  for (let i = 0; i < RANKS.length; i++) {
    if (xp >= RANKS[i].minXp) idx = i;
    else break;
  }
  return idx;
}

export function getRankProgress(s: HeroSave): {
  index: number;
  rank: RankDef;
  nextRank: RankDef | null;
  currentXp: number;
  tierStartXp: number;
  tierTargetXp: number;
  xpInTier: number;
  xpToGo: number;
  pct: number;
  isMax: boolean;
} {
  const currentXp = getHeroRankXp(s);
  const index = getRankIndexForXp(currentXp);
  const rank = RANKS[index] || RANKS[0];
  const nextRank = index < RANKS.length - 1 ? RANKS[index + 1] : null;
  if (!nextRank) {
    return {
      index,
      rank,
      nextRank: null,
      currentXp,
      tierStartXp: rank.minXp,
      tierTargetXp: rank.minXp,
      xpInTier: currentXp - rank.minXp,
      xpToGo: 0,
      pct: 100,
      isMax: true,
    };
  }
  const tierStartXp = rank.minXp;
  const tierTargetXp = nextRank.minXp;
  const span = Math.max(1, tierTargetXp - tierStartXp);
  const xpInTier = Math.max(0, currentXp - tierStartXp);
  const xpToGo = Math.max(0, tierTargetXp - currentXp);
  const pct = Math.max(0, Math.min(100, (100 * xpInTier) / span));
  return {
    index,
    rank,
    nextRank,
    currentXp,
    tierStartXp,
    tierTargetXp,
    xpInTier,
    xpToGo,
    pct,
    isMax: false,
  };
}

export function getRankSlipPenalty(s: HeroSave): number {
  const idx = getRankIndexForXp(getHeroRankXp(s));
  return Math.round(25 + idx * 18);
}

export function getRankBonuses(s: HeroSave): {
  stats: StatBlock;
  xpMult: number;
  goldBonus: number;
  bossDmgMult: number;
  focusXpMult: number;
  rolloverBlock: number;
  cleanHealHp: number;
} {
  const currentIdx = getRankIndexForXp(getHeroRankXp(s));
  const highestIdx = Math.max(currentIdx, s.highestRankIndex ?? currentIdx);
  const stats: StatBlock = { str: 0, def: 0, int: 0, agi: 0 };
  for (let i = 0; i <= highestIdx && i < RANKS.length; i++) {
    const r = RANKS[i].promotionReward.stats;
    if (r.str) stats.str += r.str;
    if (r.def) stats.def += r.def;
    if (r.int) stats.int += r.int;
    if (r.agi) stats.agi += r.agi;
  }
  const activeRank = RANKS[currentIdx] || RANKS[0];
  return {
    stats,
    xpMult: activeRank.perks.xpMult,
    goldBonus: activeRank.perks.goldBonus,
    bossDmgMult: activeRank.perks.bossDmgMult,
    focusXpMult: activeRank.perks.focusXpMult,
    rolloverBlock: activeRank.perks.rolloverBlock,
    cleanHealHp: activeRank.perks.cleanHealHp,
  };
}

const STARTER_WEAPON_BY_CLASS: Record<ClassName, string> = {
  Knight: 'training-sword',
  Mage: 'apprentice-wand',
  Healer: 'acolyte-scepter',
  Rogue: 'rusty-dirk',
  Bowman: 'oak-shortbow',
};

export function getStarterWeaponId(cls: ClassName): string {
  return STARTER_WEAPON_BY_CLASS[cls] || 'training-sword';
}

export function isGearAllowedForClass(item: GearItem, cls: ClassName): boolean {
  return !item.allowedClasses || item.allowedClasses.includes(cls);
}

export function getClassUsableWeapons(cls: ClassName): GearItem[] {
  return ITEMS.filter((item) => item.slot === 'Weapon' && isGearAllowedForClass(item, cls));
}

export function defaultStoryArcState(): StoryArcState {
  return {
    activeArcId: 'map-1',
    stageByArc: Object.fromEntries(WORLD_MAPS.map(({ id }) => [id, 0])) as StoryArcState['stageByArc'],
    completedArcs: [],
    seenCutscenes: [],
  };
}

export function getStoryArcDef(arcId: WorldMapId): StoryArcDef {
  return STORY_ARCS.find((a) => a.id === arcId) || STORY_ARCS[0];
}

export function getActiveStoryArc(s: HeroSave): {
  arc: StoryArcDef;
  stageIndex: number;
  stage: StoryArcStageDef | null;
  completed: boolean;
} {
  const sa = s.storyArc;
  const arcId = sa?.activeArcId ?? 'map-1';
  const arc = getStoryArcDef(arcId);
  const rawIdx = sa?.stageByArc?.[arc.id] ?? 0;
  const stageIndex = Math.max(0, Math.min(arc.stages.length, rawIdx));
  const completed = Boolean(sa?.completedArcs?.includes(arc.id)) || stageIndex >= arc.stages.length;
  const stage = !completed && stageIndex < arc.stages.length ? arc.stages[stageIndex] : null;
  return { arc, stageIndex, stage, completed };
}

export function selectStoryArc(
  s: HeroSave,
  mapId: WorldMapId
): { ok: boolean; shouldShowCutscene: boolean; cutsceneId: string; msg: string } {
  if (!isMapUnlocked(s, mapId)) {
    const mapDef = WORLD_MAPS.find((m) => m.id === mapId);
    return {
      ok: false,
      shouldShowCutscene: false,
      cutsceneId: '',
      msg: mapDef
        ? `Unlock ${mapDef.name} first (Lv. ${mapDef.unlockReqLevel})`
        : 'Map campaign locked',
    };
  }
  if (!s.storyArc) {
    s.storyArc = defaultStoryArcState();
  }
  const prevArcId = s.storyArc.activeArcId;
  if (prevArcId !== mapId) {
    const { encounter, bossHp, bossBonusMaxHp, bossHealedTotal, bossEnrageCount, damageQueued } = s;
    (s.pausedBattles ??= {})[battleKey(s)] = { encounter, bossHp, bossBonusMaxHp, bossHealedTotal, bossEnrageCount, damageQueued };
    s.storyArc.activeArcId = mapId;
    resumeBattle(s);
  }
  const active = getActiveStoryArc(s);
  const cutsceneId = active.stage ? active.stage.id : `victory:${active.arc.id}`;
  const seen = s.storyArc.seenCutscenes || [];
  return {
    ok: true,
    shouldShowCutscene: !seen.includes(cutsceneId),
    cutsceneId,
    msg: `Campaign Chapter ${active.arc.chapterNumeral} active`,
  };
}

export function markCutsceneSeen(s: HeroSave, cutsceneId: string): void {
  if (!cutsceneId) return;
  if (!s.storyArc) s.storyArc = defaultStoryArcState();
  if (!Array.isArray(s.storyArc.seenCutscenes)) s.storyArc.seenCutscenes = [];
  if (!s.storyArc.seenCutscenes.includes(cutsceneId)) {
    s.storyArc.seenCutscenes.push(cutsceneId);
  }
}

export function getBossMechanicInfo(
  mechanic: BossMechanicKind,
  domain: LifeDomain | undefined,
  lang: AppLanguage = 'en'
): { title: string; shortHint: string; detail: string; emphasis: string; accent: string } {
  const de = lang === 'de';
  if (mechanic === 'focus-ward') {
    return {
      title: de ? 'Fokus-Bann' : 'Focus Ward',
      shortHint: de ? '2,2× Fokus-Schaden' : '2.2× Focus DMG',
      detail: de
        ? 'Fokus-Sitzungen (Timer) durchbrechen die Barriere mit 2,2× Schaden. Normale Quests verursachen 75% Schaden.'
        : 'Deep Focus Sessions shatter this barrier for 2.2× DMG. Standard quests deal 75% DMG.',
      emphasis: de ? `Fokus-Sitzungen (Timer)` : `Deep Focus Sessions`,
      accent: '#60a5fa',
    };
  }
  if (mechanic === 'priority-a-armor') {
    return {
      title: de ? 'Vorhut-Panzer' : 'Vanguard Armor',
      shortHint: de ? '2× Priorität-A Schaden' : '2× Priority-A DMG',
      detail: de
        ? 'Nur Priorität-A-Quests sprengen die Rüstung mit 2× Schaden. Niedrigere Prioritäten treffen zu 75%.'
        : 'Priority-A habits & to-dos pierce this heavy armor for 2× DMG. Lower priorities deal 75%.',
      emphasis: de ? `Priorität-A-Quests` : `Priority-A habits & to-dos`,
      accent: '#fb923c',
    };
  }
  if (mechanic === 'domain-resonance') {
    const domLabel = domain || 'Strength';
    const domDe =
      domLabel === 'Knowledge'
        ? 'Wissen'
        : domLabel === 'Strength'
          ? 'Stärke'
          : domLabel === 'Discipline'
            ? 'Disziplin'
            : 'Achtsamkeit';
    return {
      title: de ? `${domDe}-Resonanz` : `${domLabel} Resonance`,
      shortHint: de ? `2× ${domDe}-Schaden` : `2× ${domLabel} DMG`,
      detail: de
        ? `Quests aus dem Bereich ${domDe} treffen die Schwachstelle mit 2× Schaden!`
        : `Quests in the ${domLabel} domain resonate with this boss’s core for 2× DMG!`,
      emphasis: de ? `Quests aus dem Bereich ${domDe}` : `Quests in the ${domLabel} domain`,
      accent: '#f87171',
    };
  }
  if (mechanic === 'clean-oath') {
    return {
      title: de ? 'Läuterungsschwur' : 'Purification Oath',
      shortHint: de ? '+14 DMG / saubere Gewohnheit' : '+14 DMG / Resisted Slip',
      detail: de
        ? 'Jede schlechte Gewohnheit, der du heute widerstehst, entfesselt am Tagesende +14 Bonus-Boss-Schaden.'
        : 'Every bad habit you resist unleashes +14 bonus purification DMG upon End Day.',
      emphasis: de ? `+14 Bonus-Boss-Schaden` : `+14 bonus purification DMG`,
      accent: '#38bdf8',
    };
  }
  if (mechanic === 'routine-sync') {
    return {
      title: de ? 'Chrono-Kombo' : 'Routine Chrono-Sync',
      shortHint: de ? '2,2× durch Routine-Kombos' : '2.2× Routine Combo DMG',
      detail: de
        ? 'Schließe Morgen-, Tages- oder Abend-Routinen komplett ab, um 2,2× Kombo-Schaden zu landen!'
        : 'Complete Morning, Day, or Evening habit routines to land 2.2× temporal surge damage!',
      emphasis: de ? `Morgen-, Tages- oder Abend-Routinen` : `Morning, Day, or Evening habit routines`,
      accent: '#c084fc',
    };
  }
  return {
    title: de ? 'Rüstung' : 'Armor',
    shortHint: de ? 'Rüstung durchbrechen' : 'Break the armor',
    detail: de
      ? 'Jede Phase verstärkt die Rüstung. Erfülle das Ziel des Bosses, um sie zu brechen und mehr Schaden zu verursachen.'
      : 'Armor hardens with each phase. Complete the boss objective to break it and deal extra damage.',
    emphasis: de ? 'mehr Schaden' : 'extra damage',
    accent: '#9c9cb0',
  };
}

export function getBossForWins(indexOrWins: number) {
  return BOSSES[Math.abs(indexOrWins) % BOSSES.length];
}

export function getBossMaxHp(wins: number, indexOverride?: number, bonusMaxHp = 0): number {
  const boss = getBossForWins(indexOverride ?? wins);
  return boss.hp + Math.floor(wins / 3) * 35 + Math.max(0, bonusMaxHp);
}

export interface ActiveBossProfile {
  name: string;
  subtitle: string;
  subtitleDe?: string;
  hp: number;
  color: string;
  art: BossArtKind;
  mechanic: BossMechanicKind;
  mechanicDomain?: LifeDomain;
  regionId?: string;
  arcId?: WorldMapId;
  arcChapter?: string;
  stageIndex?: number;
  totalStages?: number;
}

export function getCurrentBossDef(s: HeroSave): ActiveBossProfile {
  const activeArc = getActiveStoryArc(s);
  if (activeArc.stage) {
    return {
      name: activeArc.stage.bossName,
      subtitle: activeArc.stage.bossSubtitleEn,
      subtitleDe: activeArc.stage.bossSubtitleDe,
      hp: activeArc.stage.hp,
      color: activeArc.stage.color,
      art: activeArc.stage.art,
      mechanic: activeArc.stage.mechanic,
      mechanicDomain: activeArc.stage.mechanicDomain,
      regionId: activeArc.stage.regionId,
      arcId: activeArc.arc.id,
      arcChapter: activeArc.arc.chapterNumeral,
      stageIndex: activeArc.stageIndex,
      totalStages: activeArc.arc.stages.length,
    };
  }
  const endless = getBossForWins(s.bossRotationIndex ?? s.bossWins ?? 0);
  return {
    name: endless.name,
    subtitle: endless.subtitle,
    hp: endless.hp,
    color: endless.color,
    art: endless.art,
    mechanic: 'none',
  };
}

export function getCurrentBossMaxHp(s: HeroSave): number {
  const activeArc = getActiveStoryArc(s);
  if (activeArc.stage) {
    return activeArc.stage.hp + Math.max(0, s.bossBonusMaxHp || 0);
  }
  return getBossMaxHp(s.bossWins || 0, s.bossRotationIndex ?? s.bossWins ?? 0, s.bossBonusMaxHp || 0);
}

export function applyBossMechanicMultiplier(
  s: HeroSave,
  baseDmg: number,
  ctx: {
    source: 'habit' | 'todo' | 'focus' | 'skill';
    priority?: TaskPriority;
    domain?: LifeDomain;
    isRoutineCombo?: boolean;
  }
): { dmg: number; impact: 'weakness' | 'resisted' | 'normal' } {
  const boss = getCurrentBossDef(s);
  const mech = boss.mechanic;
  if (mech === 'none' || mech === 'clean-oath') {
    return { dmg: baseDmg, impact: 'normal' };
  }
  if (mech === 'focus-ward') {
    if (ctx.source === 'focus') {
      return { dmg: Math.max(4, Math.round(baseDmg * 2.2)), impact: 'weakness' };
    }
    if (ctx.source === 'skill' || ctx.priority === 'A') {
      return { dmg: baseDmg, impact: 'normal' };
    }
    return { dmg: Math.max(2, Math.round(baseDmg * 0.75)), impact: 'resisted' };
  }
  if (mech === 'priority-a-armor') {
    if (ctx.priority === 'A') {
      return { dmg: Math.max(4, Math.round(baseDmg * 2.0)), impact: 'weakness' };
    }
    if (ctx.source === 'focus' || ctx.source === 'skill') {
      return { dmg: baseDmg, impact: 'normal' };
    }
    return { dmg: Math.max(2, Math.round(baseDmg * 0.75)), impact: 'resisted' };
  }
  if (mech === 'domain-resonance') {
    if (ctx.domain && boss.mechanicDomain && ctx.domain === boss.mechanicDomain) {
      return { dmg: Math.max(4, Math.round(baseDmg * 2.0)), impact: 'weakness' };
    }
    if (ctx.source === 'focus' || ctx.source === 'skill') {
      return { dmg: baseDmg, impact: 'normal' };
    }
    return { dmg: Math.max(2, Math.round(baseDmg * 0.8)), impact: 'resisted' };
  }
  if (mech === 'routine-sync') {
    if (ctx.isRoutineCombo) {
      return { dmg: Math.max(4, Math.round(baseDmg * 2.2)), impact: 'weakness' };
    }
    return { dmg: baseDmg, impact: 'normal' };
  }
  return { dmg: baseDmg, impact: 'normal' };
}



export function inferDomain(title: string): LifeDomain {
  const t = title.toLowerCase();
  if (/(read|study|learn|book|code|write|course|vocab|math|essay|research)/.test(t)) return 'Knowledge';
  if (/(gym|run|workout|train|pushup|squat|walk|swim|bike|lift|sport|stretch)/.test(t)) return 'Strength';
  if (/(meditat|journal|sleep|breath|yoga|mindful|gratitude|calm|relax|walk)/.test(t)) return 'Mindfulness';
  return 'Discipline';
}

export function getPriorityConfig(priority?: TaskPriority) {
  return PRIORITY_CONFIG[priority || 'B'] || PRIORITY_CONFIG.B;
}

function defaultWorldState(): WorldState {
  return {
    currentRegionId: 'whispering-woods',
    exploredRegions: ['whispering-woods'],
    claimedChests: [],
    lastEncounterByRegion: {},
    regionMastery: {},
    merchantDiscountPct: 0,
  };
}

function defaultSkillTreeState(): SkillTreeState {
  return {
    domainXp: { Knowledge: 0, Strength: 0, Discipline: 0, Mindfulness: 0 },
    domainLevel: { Knowledge: 1, Strength: 1, Discipline: 1, Mindfulness: 1 },
    skillPoints: 1,
    waitingXp: 0,
    unlockedNodes: [],
  };
}

function createWeeklyBossForWeek(weekKey: string, bossIndex = 0): WeeklyBossState {
  const template = WEEKLY_BOSSES[bossIndex % WEEKLY_BOSSES.length];
  return {
    weekKey,
    bossIndex,
    maxHp: template.baseHp,
    hp: template.baseHp,
    damageDealt: 0,
    specialStrikes: 0,
    habitsHit: 0,
    evaluated: false,
    affinityDomain: LIFE_DOMAINS[bossIndex % LIFE_DOMAINS.length],
  };
}

function defaultHomeState(): HomeState {
  return {
    houseName: 'Oakhearth Cottage',
    rooms: { living: 1, library: 0, training: 0, garden: 0, trophy: 0, basement: 0 },
    furniture: [],
    trophies: [],
    masterworks: [],
    ascensionLevel: 0,
  };
}

function defaultFocusState(): FocusSessionState {
  return {
    active: null,
    totalMinutes: 0,
    sessionsCompleted: 0,
    history: [],
  };
}

function defaultWeeklyReviewState(): WeeklyReviewState {
  return {
    lastReviewedWeek: '',
    nextWeekGoals: [],
    pastReviews: [],
  };
}

function pickDailyChallengesForDate(d: string): DailyChallengesState {
  let hash = 2166136261;
  for (let i = 0; i < d.length; i++) {
    hash ^= d.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const pool = [...DAILY_CHALLENGE_POOL];
  // Deterministic Fisher-Yates shuffle
  for (let i = pool.length - 1; i > 0; i--) {
    hash = Math.imul(hash ^ (hash >>> 15), 2246822507) >>> 0;
    const j = hash % (i + 1);
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const picked: DailyChallengeEntry[] = [];
  const usedKinds = new Set<string>();
  for (const def of pool) {
    if (picked.length >= 3) break;
    if (usedKinds.has(def.kind)) continue;
    usedKinds.add(def.kind);
    picked.push({
      id: def.id,
      progress: 0,
      joined: false,
      done: false,
      claimed: false,
    });
  }
  return { date: d, entries: picked };
}

function pickWeeklyChallengesForWeek(wk: string): WeeklyChallengesState {
  let hash = 2166136261;
  for (let i = 0; i < wk.length; i++) {
    hash ^= wk.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const pool = [...WEEKLY_CHALLENGE_POOL];
  for (let i = pool.length - 1; i > 0; i--) {
    hash = Math.imul(hash ^ (hash >>> 15), 2246822507) >>> 0;
    const j = hash % (i + 1);
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const picked: WeeklyChallengeEntry[] = [];
  const usedKinds = new Set<string>();
  for (const def of pool) {
    if (picked.length >= 3) break;
    if (usedKinds.has(def.kind)) continue;
    usedKinds.add(def.kind);
    picked.push({
      id: def.id,
      progress: 0,
      joined: false,
      done: false,
      claimed: false,
    });
  }
  return { weekKey: wk, entries: picked };
}

export function defaultSave(
  name = 'Adventurer',
  cls: ClassName = 'Knight',
  avatar: Partial<AvatarConfig> = {}
): HeroSave {
  const starterWeapon = getStarterWeaponId(cls);
  const weekKey = getIsoWeekKey();
  return {
    version: 2,
    name: name.trim() || 'Adventurer',
    className: cls,
    avatar: { ...AVATAR_DEFAULT, ...avatar },
    level: 1,
    xp: 0,
    gold: 35,
    hp: 50,
    mp: 20,
    lastDay: today(),
    habits: [],
    todos: [],
    rewards: [
      { id: 'yt', title: 'YouTube session', minutes: 15, cost: 25 },
      { id: 'social', title: 'Social break', minutes: 30, cost: 45 },
    ],
    rewardMinutes: 0,
    slips: [],
    damageQueued: 0,
    protection: 0,
    bossWins: 0,
    preparationTracking: true,
    bossHp: STORY_ARCS[0].stages[0].hp,
    combatLog: [],
    pets: [],
    activePetId: null,
    owned: [starterWeapon],
    gearPurchasedCount: 0,
    equipped: {},
    costumeMode: false,
    costume: {},
    relicsMigrated: true,
    classProgress: Object.fromEntries(CLASSES.map((c) => [c, 1])) as Record<ClassName, number>,
    guild: { name: '', xp: 0, buildings: { hall: 1, forge: 0, library: 0, garden: 0 }, members: [] },
    challenges: {},
    habitChecks: 0,
    todoChecks: 0,
    cleanDays: 0,
    history: [],
    blockedSites: ['adult content'],
    restrictedMode: true,
    selectedRestrictions: ['adult content'],
    ownedCosmetics: [],
    activeCosmetics: {},
    friends: [],
    soundEnabled: true,
    faintCount: 0,
    welcomeShown: false,
    onboardingRewardClaimed: false,
    dailyBoard: { date: today(), quests: [], bonusClaimed: false },
    world: defaultWorldState(),
    skillTree: defaultSkillTreeState(),
    weeklyBoss: createWeeklyBossForWeek(weekKey),
    home: defaultHomeState(),
    focus: defaultFocusState(),
    dailyHistory: {},
    weeklyReview: defaultWeeklyReviewState(),
    language: 'en',
    routineCombosDate: today(),
    routineCombosDone: [],
    merlinSeenQuotes: [],
    bossRotationIndex: 0,
    bossBonusMaxHp: 0,
    bossEnrageCount: 0,
    bossHealedTotal: 0,
    dailyChallenges: pickDailyChallengesForDate(today()),
    dailyChallengesCompletedCount: 0,
    weeklyChallenges: pickWeeklyChallengesForWeek(weekKey),
    weeklyChallengesCompletedCount: 0,
    todoResetMode: 'clear-done',
    rankXp: 0,
    highestRankIndex: 0,
    storyArc: defaultStoryArcState(),
    ambientEnabled: false,
    ambientTrack: 'guild-hall',
    ambientVolume: 0.45,
    ambientAutoWeather: false,
    atmosphereMode: 'auto',
    classSpecs: {},
    merlinWeeklyTipDismissedWeek: '',
    sleepingMerlinEnabled: true,
  };
}

export function addLog(s: HeroSave, msg: string): void {
  s.history = [{ id: uid(), at: new Date().toISOString(), text: msg }, ...(s.history || [])].slice(0, 80);
}

// The retired items have one-to-one replacements at the same cost and stats.
// Relics retain their level-based IDs, including the former pendant rewards.
const retiredGear = new Map([
  ['silkhood', 'astral-hat'],
  ['feather-wings', 'seraph-cape'],
  ['shadow-wings', 'raven-cape'],
]);
const currentGear = (id: string) => retiredGear.get(id) ?? id;

function migrateSlots(saved: HeroSave['equipped'] = {}) {
  const slots = Object.fromEntries(Object.entries(saved).filter(([key]) =>
    EQUIP_SLOTS.some(slot => slot === key))) as HeroSave['equipped'];
  for (const key of EQUIP_SLOTS) {
    const id = slots[key];
    if (id) slots[key] = currentGear(id);
  }
  if (slots.Accessory && ITEMS.some(item => item.id === slots.Accessory && item.slot === 'Necklace')) {
    slots.Necklace ??= slots.Accessory;
    delete slots.Accessory;
  }
  return slots;
}

export function hydrate(raw: Partial<HeroSave> & Record<string, unknown>): HeroSave {
  const base = defaultSave(
    typeof raw.name === 'string' ? raw.name : 'Adventurer',
    (CLASSES.includes(raw.className as ClassName) ? raw.className : 'Knight') as ClassName,
    (raw.avatar as Partial<AvatarConfig>) || {}
  );
  const rawGuildBuildings = (raw.guild as GuildStateFallback | undefined)?.buildings;
  const migratedHomeRooms = {
    ...base.home.rooms,
    ...(raw.home?.rooms || {}),
  };
  if (!raw.home && rawGuildBuildings) {
    migratedHomeRooms.living = Math.max(1, rawGuildBuildings.hall || 1);
    migratedHomeRooms.library = Math.max(0, rawGuildBuildings.library || 0);
    migratedHomeRooms.training = Math.max(0, rawGuildBuildings.forge || 0);
    migratedHomeRooms.garden = Math.max(0, rawGuildBuildings.garden || 0);
  }

  const savedBackdrops = Array.isArray(raw.ownedBackdrops) ? raw.ownedBackdrops : [];
  const ownedBackdrops = AVATAR_BACKDROPS.filter(({ id, cost }) => cost > 0 && savedBackdrops.includes(id)).map(({ id }) => id);
  const backdrop = raw.avatar?.bg ?? AVATAR_DEFAULT.bg;
  // Discard retired resource counters when loading older saves.
  const { eggs: _eggs, petFood: _food, petsFedCount: _feeds, ...savedFields } = raw;
  const merged: HeroSave = {
    ...base,
    ...savedFields,
    accent:validAccent(raw.accent)?raw.accent:'Arcane Lavender',
    boardNotes:activeNotes(raw.boardNotes),
    archivedTasks: Array.isArray(raw.archivedTasks) ? raw.archivedTasks : [],
    adventure: hydrateAdventure(raw.adventure),
    version: 2,
    avatar: {
      ...base.avatar,
      ...(raw.avatar || {}),
      hair: normalizeAvatarHair(raw.avatar?.hair ?? AVATAR_DEFAULT.hair),
      bg: isAvatarBackdropAvailable(backdrop, ownedBackdrops) ? backdrop : AVATAR_DEFAULT.bg,
    },
    ownedBackdrops,
    routines:Array.isArray(raw.routines)?raw.routines.filter(r=>typeof r?.name==='string'&&typeof r.id==='string'&&Array.isArray(r.ids)):[],
    letters:Array.isArray(raw.letters)?raw.letters.filter(l=>typeof l?.day==='string'&&Array.isArray(l.lines)&&l.lines.every(x=>typeof x==='string')):[],
    habits: Array.isArray(raw.habits)
      ? raw.habits.map((h: Partial<HabitItem> & { completedDates?: string[] }) => ({
          ...hydrateTaskExtras(h),
          slipNotes:h.slipNotes&&typeof h.slipNotes==='object'
            ? Object.fromEntries(Object.entries(h.slipNotes).filter(([day,n])=>
              h.slips?.includes(day)&&typeof n?.note==='string'&&Number.isInteger(n.cause)&&n.cause>=-1&&n.cause<5))
            : undefined,
          id: h.id || uid(),
          title: h.title || 'Habit',
          kind: h.kind === 'bad' ? 'bad' : 'good',
          rhythm: h.rhythm || 'daily',
          everyDays: h.everyDays || 2,
          weekdays: Array.isArray(h.weekdays) ? h.weekdays : [],
          priority: h.priority === 'A' || h.priority === 'C' ? h.priority : 'B',
          domain: LIFE_DOMAINS.includes(h.domain as LifeDomain)
            ? (h.domain as LifeDomain)
            : inferDomain(h.title || 'Habit'),
          timeOfDay:
            h.timeOfDay === 'morning' || h.timeOfDay === 'day' || h.timeOfDay === 'evening'
              ? h.timeOfDay
              : 'any',
          pinnedToBoard: Boolean(h.pinnedToBoard),
          createdDate: h.createdDate || today(),
          doneDates: Array.isArray(h.doneDates) ? h.doneDates : h.completedDates || [],
          minimalGoal: typeof h.minimalGoal === 'string' ? h.minimalGoal.trim().slice(0, 70) : undefined,
          minimalDates: Array.isArray(h.minimalDates) ? h.minimalDates.filter((date) => typeof date === 'string') : [],
          slips: Array.isArray(h.slips) ? h.slips : [],
          streak: h.streak || 0,
          consecutiveMisses: typeof h.consecutiveMisses === 'number' ? h.consecutiveMisses : 0,
        }))
      : [],
    todos: Array.isArray(raw.todos)
      ? raw.todos.map((t: Partial<TodoItem>) => ({
          ...hydrateTaskExtras(t),
          id: t.id || uid(),
          title: t.title || 'Task',
          dueDate: t.dueDate || '', originalDeadline:t.originalDeadline,
          dueTime: t.dueTime, repeat: t.repeat, streak:t.streak,
          effort: t.effort === 'light' || t.effort === 'medium' || t.effort === 'heavy' ? t.effort : 'varies',
          priority: t.priority === 'A' || t.priority === 'C' ? t.priority : 'B',
          domain: LIFE_DOMAINS.includes(t.domain as LifeDomain)
            ? (t.domain as LifeDomain)
            : inferDomain(t.title || 'Task'),
          timeOfDay:
            t.timeOfDay === 'morning' || t.timeOfDay === 'day' || t.timeOfDay === 'evening'
              ? t.timeOfDay
              : 'any',
          pinnedToBoard: Boolean(t.pinnedToBoard),
          done: Boolean(t.done),
          chainId: typeof t.chainId === 'string' ? t.chainId : undefined,
        }))
      : [],
    supplies: Object.fromEntries(QUEST_SHOP.map(({ id }) => {
      const count = raw.supplies?.[id] ?? 0;
      return [id, Number.isSafeInteger(count) && count > 0 ? count : 0];
    })),
    owned: Array.isArray(raw.owned) ? [...new Set(raw.owned.map(currentGear))] : base.owned,
    equipped: migrateSlots(raw.equipped || base.equipped),
    costume: migrateSlots(raw.costume || {}),
    pets: Array.isArray(raw.pets) ? raw.pets : [],
    activePetId: typeof raw.activePetId === 'string' ? raw.activePetId : null,
    history: Array.isArray(raw.history) ? raw.history : [],
    combatLog: Array.isArray(raw.combatLog) ? raw.combatLog : [],
    guild: {
      ...base.guild,
      ...(raw.guild || {}),
      buildings: { ...base.guild.buildings, ...(raw.guild?.buildings || {}) },
    },
    challenges: raw.challenges || {},
    ownedCosmetics: Array.isArray(raw.ownedCosmetics) ? raw.ownedCosmetics : [],
    activeCosmetics: raw.activeCosmetics || {},
    friends: Array.isArray(raw.friends) ? raw.friends : [],
    soundEnabled: raw.soundEnabled ?? true,
    autoCollapseHabits: raw.autoCollapseHabits === true,
    masterVolume: Number.isFinite(raw.masterVolume) ? Math.max(0, Math.min(1, raw.masterVolume!)) : 1,
    effectsVolume: Number.isFinite(raw.effectsVolume) ? Math.max(0, Math.min(1, raw.effectsVolume!)) : .75,
    faintCount: raw.faintCount ?? 0,
    gearPurchasedCount:
      typeof raw.gearPurchasedCount === 'number'
        ? raw.gearPurchasedCount
        : Array.isArray(raw.owned) && raw.owned.length > 1
          ? raw.owned.length - 1
          : 0,
    onboardingRewardClaimed: Boolean(raw.onboardingRewardClaimed),
    dailyBoard: raw.dailyBoard?.date
      ? {
          date: raw.dailyBoard.date,
          quests: Array.isArray(raw.dailyBoard.quests) ? raw.dailyBoard.quests : [],
          bonusClaimed: Boolean(raw.dailyBoard.bonusClaimed),
        }
      : base.dailyBoard,
    world: {
      ...base.world,
      ...(raw.world || {}),
      atlas: hydrateWorldAtlas(raw.world?.atlas),
      exploredRegions: Array.isArray(raw.world?.exploredRegions)
        ? raw.world.exploredRegions
        : base.world.exploredRegions,
      claimedChests: Array.isArray(raw.world?.claimedChests)
        ? raw.world.claimedChests
        : base.world.claimedChests,
      acknowledgedMaps: Array.isArray(raw.world?.acknowledgedMaps)
        ? WORLD_MAPS.filter(({ id }) => raw.world?.acknowledgedMaps?.includes(id)).map(({ id }) => id)
        : [],
      lastEncounterByRegion:
        raw.world?.lastEncounterByRegion && typeof raw.world.lastEncounterByRegion === 'object'
          ? raw.world.lastEncounterByRegion
          : {},
      regionMastery:
        raw.world?.regionMastery && typeof raw.world.regionMastery === 'object'
          ? raw.world.regionMastery
          : {},
      merchantDiscountPct:
        typeof raw.world?.merchantDiscountPct === 'number' ? raw.world.merchantDiscountPct : 0,
    },
    skillTree: {
      waitingXp: Number.isSafeInteger(raw.skillTree?.waitingXp) ? Math.max(0, raw.skillTree!.waitingXp) : 0,
      domainXp: { ...base.skillTree.domainXp, ...(raw.skillTree?.domainXp || {}) },
      domainLevel: { ...base.skillTree.domainLevel, ...(raw.skillTree?.domainLevel || {}) },
      skillPoints:
        typeof raw.skillTree?.skillPoints === 'number'
          ? raw.skillTree.skillPoints
          : base.skillTree.skillPoints,
      unlockedNodes: Array.isArray(raw.skillTree?.unlockedNodes)
        ? raw.skillTree.unlockedNodes
        : [],
    },
    weeklyBoss: raw.weeklyBoss?.weekKey
      ? {
          ...createWeeklyBossForWeek(raw.weeklyBoss.weekKey, raw.weeklyBoss.bossIndex || 0),
          ...raw.weeklyBoss,
        }
      : createWeeklyBossForWeek(getIsoWeekKey()),
    home: {
      houseName: (raw.home?.houseName === 'Oakage Estate' ? 'Oakhearth Cottage' : raw.home?.houseName) || (raw.guild?.name ? `${raw.guild.name} Manor` : base.home.houseName),
      rooms: migratedHomeRooms,
      finishes: raw.home?.finishes,
      milestones:raw.home?.milestones, volumes:raw.home?.volumes,
      ownedFinishes: raw.home?.ownedFinishes ?? Object.entries(raw.home?.finishes ?? {}).map(([key,n])=>key+":"+n),
      estate: raw.home?.estate,
      furniture: Array.isArray(raw.home?.furniture) ? raw.home.furniture : [],
      trophies: Array.isArray(raw.home?.trophies) ? raw.home.trophies : [],
      masterworks: Array.isArray(raw.home?.masterworks) ? raw.home.masterworks : [],
      ascensionLevel: typeof raw.home?.ascensionLevel === 'number' ? raw.home.ascensionLevel : 0,
    },
    focus: {
      active: raw.focus?.active || null,
      breakUntil: !raw.focus?.active && typeof raw.focus?.breakUntil === "number" && Number.isFinite(raw.focus.breakUntil) && raw.focus.breakUntil > Date.now()
        ? raw.focus.breakUntil : undefined,
      totalMinutes: typeof raw.focus?.totalMinutes === 'number' ? raw.focus.totalMinutes : 0,
      sessionsCompleted: typeof raw.focus?.sessionsCompleted === 'number' ? raw.focus.sessionsCompleted : 0,
      history: Array.isArray(raw.focus?.history) ? raw.focus.history : [],
    },
    dailyHistory: raw.dailyHistory && typeof raw.dailyHistory === 'object' ? raw.dailyHistory : {},
    weeklyReview: {
      plans: raw.weeklyReview?.plans ?? {},
      damage: raw.weeklyReview?.damage ?? {},
      lastReviewedWeek: raw.weeklyReview?.lastReviewedWeek || '',
      nextWeekGoals: Array.isArray(raw.weeklyReview?.nextWeekGoals)
        ? raw.weeklyReview.nextWeekGoals
        : [],
      pastReviews: Array.isArray(raw.weeklyReview?.pastReviews)
        ? raw.weeklyReview.pastReviews
        : [],
    },
    language: (raw.language === 'de' ? 'de' : 'en') as AppLanguage,
    routineCombosDate: raw.routineCombosDate || today(),
    routineCombosDone: Array.isArray(raw.routineCombosDone) ? raw.routineCombosDone : [],
    merlinSeenQuotes: Array.isArray(raw.merlinSeenQuotes) ? raw.merlinSeenQuotes : [],
    bossRotationIndex: typeof raw.bossRotationIndex === 'number' ? raw.bossRotationIndex : Number(raw.bossWins) || 0,
    bossBonusMaxHp: typeof raw.bossBonusMaxHp === 'number' ? raw.bossBonusMaxHp : 0,
    bossEnrageCount: typeof raw.bossEnrageCount === 'number' ? raw.bossEnrageCount : 0,
    bossHealedTotal: typeof raw.bossHealedTotal === 'number' ? raw.bossHealedTotal : 0,
    dailyChallenges: raw.dailyChallenges?.date ? raw.dailyChallenges : pickDailyChallengesForDate(today()),
    dailyChallengesCompletedCount: typeof raw.dailyChallengesCompletedCount === 'number' ? raw.dailyChallengesCompletedCount : 0,
    weeklyChallenges: raw.weeklyChallenges?.weekKey ? raw.weeklyChallenges : pickWeeklyChallengesForWeek(getIsoWeekKey()),
    weeklyChallengesCompletedCount: typeof raw.weeklyChallengesCompletedCount === 'number' ? raw.weeklyChallengesCompletedCount : 0,
    todoResetMode:
      raw.todoResetMode === 'uncheck-all' || raw.todoResetMode === 'clear-all'
        ? raw.todoResetMode
        : 'clear-done',
    rankXp:
      typeof raw.rankXp === 'number' && Number.isFinite(raw.rankXp)
        ? Math.max(0, Math.round(raw.rankXp))
        : getTotalXpForLevel(Number(raw.level) || 1, Number(raw.xp) || 0),
    highestRankIndex: 0,
    storyArc: {
      activeArcId: WORLD_MAPS.find(({ id }) => id === raw.storyArc?.activeArcId)?.id ?? 'map-1',
      stageByArc: Object.fromEntries(WORLD_MAPS.map(({ id }) => {
        const stage = raw.storyArc?.stageByArc?.[id];
        return [id, typeof stage === 'number' && Number.isFinite(stage) ? Math.max(0, Math.floor(stage)) : 0];
      })) as StoryArcState['stageByArc'],
      completedArcs: Array.isArray(raw.storyArc?.completedArcs) ? raw.storyArc.completedArcs : [],
      seenCutscenes: Array.isArray(raw.storyArc?.seenCutscenes) ? raw.storyArc.seenCutscenes : [],
    },
    ambientEnabled: Boolean(raw.ambientEnabled),
    ambientTrack: AMBIENT_SOUNDSCAPES.find((track) => track.id === raw.ambientTrack)?.id ?? 'guild-hall',
    ambientVolume:
      typeof raw.ambientVolume === 'number' && Number.isFinite(raw.ambientVolume)
        ? Math.max(0, Math.min(1, raw.ambientVolume))
        : 0.45,
    ambientAutoWeather: Boolean(raw.ambientAutoWeather),
    atmosphereMode: (
      ['auto', 'dawn', 'day', 'dusk', 'night', 'rain', 'storm', 'snow'] as const
    ).includes(raw.atmosphereMode as AtmosphereOverride)
      ? (raw.atmosphereMode as AtmosphereOverride)
      : 'auto',
    classSpecs: raw.classSpecs && typeof raw.classSpecs === 'object' ? { ...raw.classSpecs } : {},
    merlinWeeklyTipDismissedWeek:
      typeof raw.merlinWeeklyTipDismissedWeek === 'string' ? raw.merlinWeeklyTipDismissedWeek : '',
    sleepingMerlinEnabled: raw.sleepingMerlinEnabled !== false,
  };

  const initialRankIdx = getRankIndexForXp(merged.rankXp || 0);
  merged.highestRankIndex =
    typeof raw.highestRankIndex === 'number'
      ? Math.max(raw.highestRankIndex, initialRankIdx)
      : initialRankIdx;

  const capHp = getCurrentBossMaxHp(merged);
  if (!Number.isFinite(merged.bossHp) || merged.bossHp <= 0 || merged.bossHp > capHp) {
    merged.bossHp = Math.min(capHp, Math.max(1, merged.bossHp || capHp));
  }

  if (!merged.encounter && (merged.bossHp < capHp || merged.damageQueued > 0 || merged.bossBonusMaxHp)) {
    const e = discover(merged, today());
    e.started = e.discovered;
    e.partial = true;
  }
  // Recover today's pre-discovery work on old saves only when there is no
  // other encounter that could already own those completions.
  if (!merged.encounter?.started && (!merged.encounter || merged.encounter.discovered === today()) &&
      !merged.bossWins && !merged.bossHistory?.length &&
      !merged.pausedBattles && !raw.preparationTracking) {
    const date = today();
    const sessions = merged.focus.history.filter(item => item.date === date);
    const habits = merged.habits.filter(h => h.kind === 'good' && h.doneDates.includes(date)).length;
    const tasks = merged.todos.filter(t => t.done && t.completedOn === date).length;
    if (sessions.length || habits || tasks) {
      const work = discover(merged, date);
      work.sessions = Math.max(work.sessions, sessions.length);
      work.minutes = Math.max(work.minutes, sessions.reduce((sum, item) => sum + item.minutes, 0));
      work.habits = Math.max(work.habits, habits);
      work.tasks = Math.max(work.tasks, tasks);
      if (preparationProgress(work).ready) { work.started = date; work.revealPending = true; }
    }
  }
  merged.preparationTracking = true;
  legacy(merged).training = trainingCount(merged);
  // Upgrade legacy claims without replacing a currently equipped shop item.
  if (!raw.relicsMigrated) for (const [level, cls] of Object.entries(merged.levelRewards ?? {})) {
    const id = `relic-${cls}-${level}`;
    if (ITEMS.some(item => item.id === id) && !merged.owned.includes(id)) merged.owned.push(id);
  }
  merged.relicsMigrated = true;
  // Legacy IDs only. Removing ownership makes the catalog refund one-time.
  const refunds = new Map([['greentabard', 42], ['royaltabard', 85]]);
  merged.owned = merged.owned.filter(id => {
    const refund = refunds.get(id);
    if (!refund) return true;
    merged.gold += refund;
    return false;
  });
  for (const slots of [merged.equipped, merged.costume]) {
    if (slots.Eyewear && !merged.owned.includes(slots.Eyewear)) delete slots.Eyewear;
  }
  ensureValidClassWeapon(merged);
  syncDailyQuestBoard(merged);
  syncDailyChallenges(merged);
  syncWeeklyChallenges(merged);
  ensureWeeklyBoss(merged);
  if (merged.world.atlas) delete merged.world.atlas.expedition;
  merged.companionQuestChecks = Object.fromEntries(LIFE_DOMAINS.map((domain) => [domain, companionQuestCount(merged)]));
  syncCompanions(merged);
  syncAwards(merged,'');
  syncLegacy(merged, 'Previously earned');
  // Older contracts stored a global counter that also included weekly victories.
  const bounty = merged.village?.bounty;
  if (bounty && bounty.defeated === undefined) {
    bounty.defeated = bounty.wins !== undefined && merged.bossWins > bounty.wins &&
      merged.bossHistory?.[0]?.name === bounty.name && getCurrentBossDef(merged).name !== bounty.name;
    delete bounty.wins;
  }
  return merged;
}

interface GuildStateFallback {
  buildings?: Record<string, number>;
}

export function migrateV1(o: Record<string, unknown>): HeroSave {
  const s = defaultSave(
    typeof o.name === 'string' ? o.name : 'Adventurer',
    (CLASSES.includes(o.className as ClassName) ? o.className : 'Knight') as ClassName,
    (o.avatar as Partial<AvatarConfig>) || {}
  );
  s.level = Number(o.level) || 1;
  s.xp = Number(o.xp) || 0;
  s.gold = o.gold !== undefined ? Number(o.gold) : 35;
  s.hp = o.hp !== undefined ? Number(o.hp) : 50;
  s.mp = o.mp !== undefined ? Number(o.mp) : 20;
  s.bossWins = Number(o.bossWins) || 0;
  s.bossHp = Number(o.bossHp) || getBossMaxHp(s.bossWins);

  s.rewardMinutes = Number(o.earnedUnlockMinutes) || 0;
  s.lastDay = typeof o.lastProcessedDate === 'string' ? o.lastProcessedDate : today();
  s.damageQueued = Number(o.dailyDamage) || 0;
  return hydrate({ ...s, habits: o.habits as HabitItem[], todos: o.todos as HeroSave['todos'] });
}

const BACKUP_KEY = STORE_KEY + '-backup';
let pendingSave: string | null = null;

export function loadSave(): HeroSave | null {
  for (const key of [STORE_KEY, BACKUP_KEY, OLD_STORE_KEY]) {
    try {
      const serialized = localStorage.getItem(key);
      if (!serialized) continue;
      const raw = JSON.parse(serialized);
      if (key === OLD_STORE_KEY) return migrateV1(raw);
      if (!Array.isArray(raw?.habits) || !Array.isArray(raw?.todos)) continue;
      return hydrate(raw);
    } catch (error) {
      console.warn('Unable to read save', key, error);
    }
  }
  return null;
}

export function clearSave() {
  for (const key of [BACKUP_KEY, OLD_STORE_KEY, STORE_KEY]) localStorage.removeItem(key);
  pendingSave = null;
}

export function hasPendingSave() {
  return pendingSave !== null;
}

export function flushSave() {
  if (pendingSave === null) return;
  try {
    try {
      localStorage.setItem(STORE_KEY, pendingSave);
    } catch (error) {
      // Under quota pressure prioritize the current game over its redundant copy.
      if (!(error instanceof DOMException) || error.name !== 'QuotaExceededError') throw error;
      localStorage.removeItem(BACKUP_KEY);
      localStorage.setItem(STORE_KEY, pendingSave);
    }
    const committed = pendingSave;
    pendingSave = null;
    try {
      localStorage.setItem(BACKUP_KEY, committed);
    } catch {
      // A second copy is optional on low-storage devices.
    }
  } catch (error) {
    console.warn('Save pending', error);
  }
}

// Persist misses too. Editing the list or reloading must never reroll a day.
export function drawMerlinFavor(s:HeroSave, date=today(), random=Math.random) {
  if (s.merlinFavor?.date === date) return;
  const eligible = [
    ...s.habits.filter(h=>h.kind==='good' && isHabitDue(h,date) && !h.doneDates.includes(date)).map(h=>'habit:'+h.id),
    ...s.todos.filter(t=>!t.done && !t.skippedDates?.includes(date) && (!t.dueDate || t.dueDate<=date)).map(t=>'todo:'+t.id)
  ];
  if (!eligible.length) return;
  const key = random()<1/3 ? eligible[Math.floor(random()*eligible.length)] : null;
  s.merlinFavor={date,key};
  if(key) syncDailyQuestBoard(s);
}

export function favoredTask(s:HeroSave,date=today()) {
  return s.merlinFavor?.date===date ? s.merlinFavor.key : null;
}

function taskReward(s:HeroSave,key:string|undefined,reward:{xp:number;gold:number}) {
  if (!key || favoredTask(s)!==key) return reward;
  return {xp:Math.round(reward.xp*1.5),gold:Math.round(reward.gold*1.5)};
}

export function persistSave(s: HeroSave): void {
  drawMerlinFavor(s);
  syncLegacy(s,today());
  syncCompanions(s);
  syncAwards(s,today());
  s.home.volumes=volumes(s);
  pendingSave = serializeSave(s);
  flushSave();
}

export function cloneSave(s: HeroSave): HeroSave {
  return JSON.parse(JSON.stringify(s)) as HeroSave;
}

// ============================================================
// DAILY STATS RECORDING
// ============================================================
// Older saves only kept timestamps in the short activity feed.
export function journalEntries(s: HeroSave, date: string): import('../types/arcana').JournalEntry[] {
  const saved = s.dailyHistory[date]?.entries;
  if (saved) return saved;
  const rows: import('../types/arcana').JournalEntry[] = [];
  for (const { at, text } of [...s.history].reverse()) {
    if (today(new Date(at)) !== date) continue;
    const task = text.match(/^(.+) \([A-Z]\) (?:completed|finished) · \+/);
    const focus = text.match(/^Dungeon Focus (\d+)m \(\d+ rooms · (.*)\) · \+/);
    if (task) rows.push({ title: task[1], at });
    else if (focus) rows.push({ title: focus[2], minutes: Number(focus[1]), at });
  }
  const missing = (s.dailyHistory[date]?.completedTasks ?? Infinity) - rows.filter(r => !r.minutes).length;
  for (const h of s.habits.filter(h => h.doneDates.includes(date) && !rows.some(r => r.title === h.title && !r.minutes)).slice(0, Math.max(0, missing))) {
    rows.push({ title: h.title });
  }
  const sessions = s.focus.history.filter(f => f.date === date).reverse();
  for (const f of sessions.slice(0, Math.max(0, sessions.length - rows.filter(r => r.minutes).length))) {
    rows.push({ title: f.questTitle, minutes: f.minutes });
  }
  return rows;
}

function recordEntry(s: HeroSave, date: string, title: string, minutes?: number) {
  const day = ensureDailyRecord(s, date);
  (day.entries ??= journalEntries(s, date)).push({ title, at: new Date().toISOString(), minutes });
}

export function ensureDailyRecord(s: HeroSave, date = today()): DailyStatsRecord {
  if (!s.dailyHistory) s.dailyHistory = {};
  prepareDayWrite(s, date);
  if (!s.dailyHistory[date]) {
    s.dailyHistory[date] = {
      date,
      completedTasks: 0,
      focusMinutes: 0,
      xpEarned: 0,
      hpLost: 0,
      cleanDay: false,
    };
  }
  return s.dailyHistory[date];
}

// ============================================================
// ACTIVE COMPANION
// ============================================================
export function getActivePet(s: HeroSave): OwnedPet | null {
  return s.pets.find((p) => p.id === s.activePetId) || null;
}


export const DOMAIN_XP_PER_LEVEL = 40;

export function getSkillTreeBonuses(s: HeroSave) {
  const nodes = new Set(s.skillTree?.unlockedNodes || []);
  return {
    stats: {
      str: nodes.has('str-2') ? 2 : 0,
      def: nodes.has('disc-2') ? 2 : 0,
      int: nodes.has('know-2') ? 2 : 0,
      agi: nodes.has('mind-2') ? 1 : 0,
    },
    focusXpMult: 1 + (nodes.has('know-1') ? 0.15 : 0),
    questXpMult: 1 + (nodes.has('know-1') ? 0.15 : 0),
    bonusQuestXp: nodes.has('mind-2') ? 2 : 0,
    bonusMpOnHabit: nodes.has('know-2') ? 1 : 0,
    priorityABXp: nodes.has('know-3') ? 4 : 0,
    bonusBossDmg: (nodes.has('str-1') ? 3 : 0) + (nodes.has('str-3') ? 8 : 0),
    specialAttackMult: nodes.has('str-2') ? 1.3 : 1.0,
    bonusGoldPerQuest: nodes.has('disc-1') ? 2 : 0,
    rolloverBlock: nodes.has('disc-2') ? 2 : 0,
    boardAndBossGoldMult: nodes.has('disc-3') ? 1.25 : 1.0,
    cleanHealHp: nodes.has('mind-1') ? 2 : 0,
    slipPenalty: nodes.has('mind-3') ? 3 : 5,
  };
}

export function grantDomainXp(s: HeroSave, domain: LifeDomain, amount: number): boolean {
  if (!s.skillTree) s.skillTree = defaultSkillTreeState();
  s.skillTree.domainXp[domain] = (s.skillTree.domainXp[domain] || 0) + amount;
  let leveledUp = false;
  while (s.skillTree.domainXp[domain] >= DOMAIN_XP_PER_LEVEL) {
    s.skillTree.domainXp[domain] -= DOMAIN_XP_PER_LEVEL;
    s.skillTree.domainLevel[domain] = (s.skillTree.domainLevel[domain] || 1) + 1;
    s.skillTree.skillPoints = (s.skillTree.skillPoints || 0) + 1;
    leveledUp = true;
    addLog(s, `${domain} Mastery reached Lv. ${s.skillTree.domainLevel[domain]} (+1 Skill Point)`);
  }
  return leveledUp;
}

export function allocateSkillXp(s: HeroSave, domain: LifeDomain) {
  const tree = s.skillTree;
  const amount = Math.min(tree.waitingXp, DOMAIN_XP_PER_LEVEL - tree.domainXp[domain]);
  if (!(amount > 0)) return;
  tree.waitingXp -= amount;
  grantDomainXp(s, domain, amount);
}

export function unlockSkillNode(s: HeroSave, nodeId: string): { ok: boolean; msg: string } {
  const node = SKILL_TREE_NODES.find((n) => n.id === nodeId);
  if (!node) return { ok: false, msg: 'Skill not found' };
  if (s.skillTree.unlockedNodes.includes(nodeId)) return { ok: false, msg: 'Already unlocked' };
  if (node.requires && !s.skillTree.unlockedNodes.includes(node.requires)) {
    return { ok: false, msg: 'Unlock previous tier first' };
  }
  if (s.skillTree.skillPoints < node.cost) {
    return { ok: false, msg: `Need ${node.cost} Skill Point${node.cost > 1 ? 's' : ''}` };
  }
  s.skillTree.skillPoints -= node.cost;
  s.skillTree.unlockedNodes.push(nodeId);
  addLog(s, `Unlocked Skill: ${node.name}`);
  return { ok: true, msg: `Unlocked ${node.name}!` };
}

// ============================================================
export function getDiscountedCost(s: HeroSave, baseCost: number): number {
  const pct = s.world?.merchantDiscountPct || 0;
  if (pct <= 0) return baseCost;
  return Math.max(1, Math.round(baseCost * (1 - pct / 100)));
}

function consumeShopDiscount(s: HeroSave): number {
  const pct = s.world?.merchantDiscountPct || 0;
  if (pct > 0 && s.world) {
    s.world.merchantDiscountPct = 0;
  }
  return pct;
}

export function unlockTrophy(s: HeroSave, trophyId: string): void {
  if (!s.home.trophies.includes(trophyId)) {
    s.home.trophies.push(trophyId);
  }
}

// ============================================================
// HERO STATS & REWARD CALCULATION
// ============================================================
export function getActiveClassSpec(s: HeroSave): ClassSpecializationDef | null {
  if (s.level < 15) return null;
  const specId = s.classSpecs?.[s.className];
  if (!specId) return null;
  const pair = CLASS_SPECIALIZATIONS[s.className];
  return pair.find((sp) => sp.id === specId) || null;
}

export function getClassSpecBonuses(s: HeroSave) {
  const spec = getActiveClassSpec(s);
  return {
    spec,
    stats: {
      str: spec?.stats.str || 0,
      def: spec?.stats.def || 0,
      int: spec?.stats.int || 0,
      agi: spec?.stats.agi || 0,
    },
    questXpMult: spec?.questXpMult || 1,
    focusXpMult: spec?.focusXpMult || 1,
    focusGoldMult: spec?.focusGoldMult || 1,
    focusDmgMult: spec?.focusDmgMult || 1,
    bossDmgMult: spec?.bossDmgMult || 1,
    skillDmgMult: spec?.skillDmgMult || 1,
    bonusGoldPerQuest: spec?.bonusGoldPerQuest || 0,
    rolloverBlock: spec?.rolloverBlock || 0,
    cleanHealHp: spec?.cleanHealHp || 0,
    cleanHealMp: spec?.cleanHealMp || 0,
  };
}

export function selectClassSpecialization(
  s: HeroSave,
  specId: ClassSpecId
): { ok: boolean; msg: string; spec?: ClassSpecializationDef } {
  const de = s.language === 'de';
  if (s.level < 15) {
    return {
      ok: false,
      msg: de ? 'Spezialisierung wird ab Level 15 freigeschaltet' : 'Specialization unlocks at Level 15',
    };
  }
  const pair = CLASS_SPECIALIZATIONS[s.className];
  const found = pair.find((sp) => sp.id === specId);
  if (!found) {
    return {
      ok: false,
      msg: de ? 'Ungültiger Pfad für diese Klasse' : 'Invalid path for current class',
    };
  }
  if (!s.classSpecs) s.classSpecs = {};
  s.classSpecs[s.className] = found.id;
  addLog(s, `Adopted ${s.className} Specialization: ${found.nameEn}`);
  return {
    ok: true,
    spec: found,
    msg: de ? `${found.nameDe} aktiviert!` : `${found.nameEn} activated!`,
  };
}

export function calcStats(s: HeroSave): StatBlock {
  const v: StatBlock = { str: 2, def: 2, int: 2, agi: 2 };
  const bonus = CLASS_BONUS[s.className];
  v.str += bonus.str;
  v.def += bonus.def;
  v.int += bonus.int;
  v.agi += bonus.agi;

  EQUIP_SLOTS.forEach((slot) => {
    const item = ITEMS.find((x) => x.id === s.equipped[slot]);
    if (item) {
      if (item.stats.str) v.str += item.stats.str;
      if (item.stats.def) v.def += item.stats.def;
      if (item.stats.int) v.int += item.stats.int;
      if (item.stats.agi) v.agi += item.stats.agi;
    }
  });

  const skillStats = getSkillTreeBonuses(s).stats;
  const rankStats = getRankBonuses(s).stats;
  const specStats = getClassSpecBonuses(s).stats;

  v.str += skillStats.str + rankStats.str + specStats.str;
  v.def += skillStats.def + rankStats.def + specStats.def;
  v.int += skillStats.int + rankStats.int + specStats.int;
  v.agi += skillStats.agi + rankStats.agi + specStats.agi;

  return v;
}

function applyHeroXpLevelUps(s: HeroSave): boolean {
  let leveledUp = false;
  while (s.xp >= xpNeeded(s.level)) {
    s.xp -= xpNeeded(s.level);
    s.level++;
    leveledUp = true;
    s.hp = Math.min(maxHp(s.level), s.hp + 5);
    s.mp = Math.min(maxMp(s.level), s.mp + 5);
    s.classProgress[s.className] = Math.max(s.classProgress[s.className] || 1, s.level);
    addLog(s, `Level ${s.level} achieved!`);
  }
  return leveledUp;
}

export function earnRewards(s: HeroSave, xp = 0, gold = 0, msg = ''): boolean {
  s.xp += xp;
  s.gold += gold;
  if (gold > 0) {
    const record = ensureDailyRecord(s);
    record.goldEarned = (record.goldEarned ?? 0) + gold;
  }
  if (xp > 0) {
    ensureDailyRecord(s).xpEarned += xp;
  }
  if (msg) addLog(s, msg);
  return applyHeroXpLevelUps(s);
}

export function syncDailyChallenges(s: HeroSave, d = today()): DailyChallengesState {
  if (!s.dailyChallenges || s.dailyChallenges.date !== d || !Array.isArray(s.dailyChallenges.entries) || s.dailyChallenges.entries.length === 0) {
    s.dailyChallenges = pickDailyChallengesForDate(d);
  }
  return s.dailyChallenges;
}

export function syncWeeklyChallenges(s: HeroSave, wk = getIsoWeekKey()): WeeklyChallengesState {
  if (!s.weeklyChallenges || s.weeklyChallenges.weekKey !== wk || !Array.isArray(s.weeklyChallenges.entries) || s.weeklyChallenges.entries.length === 0) {
    s.weeklyChallenges = pickWeeklyChallengesForWeek(wk);
  }
  return s.weeklyChallenges;
}

export function addChallengeProgress(s: HeroSave, kind: (typeof WEEKLY_CHALLENGE_POOL)[number]['kind'], amount = 1) {
  const dc = syncDailyChallenges(s);
  for (const entry of dc.entries) {
    if (!entry.joined || entry.done || entry.claimed) continue;
    const def = DAILY_CHALLENGE_POOL.find((x) => x.id === entry.id);
    if (!def || def.kind !== kind) continue;
    entry.progress = Math.min(def.target, entry.progress + amount);
    if (entry.progress >= def.target) {
      entry.done = true;
      addLog(s, `Daily Challenge "${def.name}" complete! Claim your reward.`);
    }
  }
  const wc = syncWeeklyChallenges(s);
  for (const entry of wc.entries) {
    if (!entry.joined || entry.done || entry.claimed) continue;
    const def = WEEKLY_CHALLENGE_POOL.find((x) => x.id === entry.id);
    if (!def || def.kind !== kind) continue;
    entry.progress = Math.min(def.target, entry.progress + amount);
    if (entry.progress >= def.target) {
      entry.done = true;
      addLog(s, `Weekly Challenge "${def.name}" complete! Claim your badge & reward.`);
    }
  }
}

export function isHabitDue(h: HabitItem, d = today()): boolean {
  if (h.skippedDates?.includes(d) || d < h.createdDate) return false;
  if (h.rhythm === 'daily') return true;
  if (h.rhythm === 'monthly') return Number(d.slice(8)) === Number(h.createdDate.slice(8));
  if (h.rhythm === 'weekdays') return (h.weekdays || []).includes(new Date(`${d}T12:00:00`).getDay());
  return dayBetween(h.createdDate, d) % Math.max(2, h.everyDays || 2) === 0;
}

export function getHabitRewardPreview(s: HeroSave, priority: TaskPriority = 'B', domain?: LifeDomain, key?:string): { xp: number; gold: number } {
  const st = calcStats(s);
  const skillB = getSkillTreeBonuses(s);
  const rankB = getRankBonuses(s);
  const specB = getClassSpecBonuses(s);
  const pCfg = getPriorityConfig(priority);

  const baseXp =
    12 +
    skillB.bonusQuestXp +
    (priority === 'A' || priority === 'B' ? skillB.priorityABXp : 0);
  const baseGold =
    5 +
    Math.floor(st.agi / 5) +
    skillB.bonusGoldPerQuest +
    rankB.goldBonus +
    specB.bonusGoldPerQuest;

  return taskReward(s,key,{
    xp: Math.max(4, Math.round(baseXp * pCfg.xpMult * skillB.questXpMult * rankB.xpMult * specB.questXpMult)),
    gold: Math.max(2, Math.round(baseGold * pCfg.goldMult)),
  });
}

export function getTodoRewardPreview(s: HeroSave, priority: TaskPriority = 'B', domain?: LifeDomain, effort?: HeroSave['todos'][number]['effort'], key?:string): { xp: number; gold: number } {
  const st = calcStats(s);
  const skillB = getSkillTreeBonuses(s);
  const rankB = getRankBonuses(s);
  const specB = getClassSpecBonuses(s);
  const pCfg = getPriorityConfig(priority);

  const effortFactor = effort === 'heavy' ? 1.3 : effort === 'medium' ? 1.15 : 1;
  const baseXp =
    18 +
    skillB.bonusQuestXp +
    (priority === 'A' || priority === 'B' ? skillB.priorityABXp : 0);
  const baseGold =
    8 +
    Math.floor(st.agi / 5) +
    skillB.bonusGoldPerQuest +
    rankB.goldBonus +
    specB.bonusGoldPerQuest;

  return taskReward(s,key,{
    xp: Math.max(6, Math.round(baseXp * effortFactor * pCfg.xpMult * skillB.questXpMult * rankB.xpMult * specB.questXpMult)),
    gold: Math.max(3, Math.round(baseGold * effortFactor * pCfg.goldMult)),
  });
}

// ============================================================
// DAILY QUEST BOARD (TOP 3 PERSONALIZED QUESTS)
// ============================================================
export function syncDailyQuestBoard(s: HeroSave): DailyQuestBoard {
  const d = today();
  if (!s.dailyBoard || s.dailyBoard.date !== d) {
    s.dailyBoard = { date: d, quests: [], bonusClaimed: false };
  }

  const priorityRank: Record<TaskPriority, number> = { A: 3, B: 2, C: 1 };

  const candidates: {
    refType: 'habit' | 'todo';
    refId: string;
    title: string;
    priority: TaskPriority;
    domain: LifeDomain;
    done: boolean;
    pinned: boolean;
  }[] = [];

  for (const h of s.habits) {
    if (h.kind === 'good' && isHabitDue(h, d)) {
      candidates.push({
        refType: 'habit',
        refId: h.id,
        title: h.title,
        priority: h.priority || 'B',
        domain: h.domain || inferDomain(h.title),
        done: h.doneDates.includes(d),
        pinned: Boolean(h.pinnedToBoard),
      });
    }
  }

  for (const t of s.todos) {
    if (t.skippedDates?.includes(d) || (t.repeat && t.dueDate>d)) continue;
    if (!t.done || s.dailyBoard.quests.some((q) => q.refType === 'todo' && q.refId === t.id)) {
      candidates.push({
        refType: 'todo',
        refId: t.id,
        title: t.title,
        priority: t.priority || 'B',
        domain: t.domain || inferDomain(t.title),
        done: t.done,
        pinned: Boolean(t.pinnedToBoard),
      });
    }
  }

  // Pinned quests always take top priority slots, then fill up to 3 sorted by Priority A > B > C
  const sorted = [...candidates].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    const pDiff = priorityRank[b.priority] - priorityRank[a.priority];
    if (pDiff !== 0) return pDiff;
    if (a.refType !== b.refType) return a.refType === 'habit' ? -1 : 1;
    return 0;
  });

  const topThree = sorted.slice(0, 3).map((c): DailyQuestEntry => {
    const reward =
      c.refType === 'habit'
        ? getHabitRewardPreview(s, c.priority, c.domain, 'habit:'+c.refId)
        : getTodoRewardPreview(s, c.priority, c.domain, s.todos.find(t=>t.id===c.refId)?.effort, 'todo:'+c.refId);
    return {
      id: `${c.refType}:${c.refId}`,
      refType: c.refType,
      refId: c.refId,
      title: c.title,
      priority: c.priority,
      domain: c.domain,
      xpReward: reward.xp,
      goldReward: reward.gold,
      done: c.done,
      pinned: c.pinned,
    };
  });

  s.dailyBoard.quests = topThree;
  return s.dailyBoard;
}

export function toggleQuestPin(
  s: HeroSave,
  refType: 'habit' | 'todo',
  refId: string
): { ok: boolean; pinned: boolean; limitReached?: boolean } {
  const pinnedCount =
    s.habits.filter((h) => h.kind === 'good' && h.pinnedToBoard).length +
    s.todos.filter((t) => !t.done && t.pinnedToBoard).length;

  if (refType === 'habit') {
    const h = s.habits.find((x) => x.id === refId);
    if (!h) return { ok: false, pinned: false };
    if (!h.pinnedToBoard && pinnedCount >= 3) {
      return { ok: false, pinned: false, limitReached: true };
    }
    h.pinnedToBoard = !h.pinnedToBoard;
    syncDailyQuestBoard(s);
    return { ok: true, pinned: h.pinnedToBoard };
  }

  const t = s.todos.find((x) => x.id === refId);
  if (!t) return { ok: false, pinned: false };
  if (!t.pinnedToBoard && pinnedCount >= 3) {
    return { ok: false, pinned: false, limitReached: true };
  }
  t.pinnedToBoard = !t.pinnedToBoard;
  syncDailyQuestBoard(s);
  return { ok: true, pinned: t.pinnedToBoard };
}

export function claimDailyBoardBonus(s: HeroSave): { ok: boolean; leveledUp: boolean; xp: number; gold: number } {
  syncDailyQuestBoard(s);
  if (s.dailyBoard.bonusClaimed || s.dailyBoard.quests.length === 0) {
    return { ok: false, leveledUp: false, xp: 0, gold: 0 };
  }
  if (!s.dailyBoard.quests.every((q) => q.done)) {
    return { ok: false, leveledUp: false, xp: 0, gold: 0 };
  }
  const skillB = getSkillTreeBonuses(s);
  const xpGain = 30;
  const goldGain = Math.round(20 * skillB.boardAndBossGoldMult);
  s.dailyBoard.bonusClaimed = true;
  unlockTrophy(s, 'board-master');
  const leveledUp = earnRewards(s, xpGain, goldGain, `Daily Quest Board Complete · +${xpGain} XP +${goldGain} Gold`);
  return { ok: true, leveledUp, xp: xpGain, gold: goldGain };
}

// ============================================================
// WEEKLY BOSS BATTLES
// ============================================================
export function ensureWeeklyBoss(s: HeroSave): WeeklyBossState {
  const currentWeek = getIsoWeekKey();
  if (!s.weeklyBoss || !s.weeklyBoss.weekKey) {
    s.weeklyBoss = createWeeklyBossForWeek(currentWeek, 0);
  }
  if (s.weeklyBoss.weekKey !== currentWeek) {
    // Auto-evaluate previous week if not evaluated yet
    if (!s.weeklyBoss.evaluated && s.weeklyBoss.damageDealt > 0) {
      evaluateWeeklyBoss(s, true);
    }
    const nextIdx = (s.weeklyBoss.bossIndex || 0) + 1;
    s.weeklyBoss = createWeeklyBossForWeek(currentWeek, nextIdx);
  }
  return s.weeklyBoss;
}

function strikeWeeklyBoss(s: HeroSave, dmg: number, isSpecial: boolean, sourceTitle: string): boolean {
  ensureWeeklyBoss(s);
  const wb = s.weeklyBoss;
  wb.damageDealt += dmg;
  (s.weeklyReview.damage ??= {})[wb.weekKey] = wb.damageDealt;
  wb.habitsHit += 1;
  if (isSpecial) wb.specialStrikes += 1;
  const before = wb.hp;
  wb.hp = Math.max(0, wb.hp - dmg);
  const bossDef = WEEKLY_BOSSES[wb.bossIndex % WEEKLY_BOSSES.length];

  if (before > 0 && wb.hp === 0) {
    s.combatLog.unshift({
      id: uid(),
      day: today(),
      text: `Weekly Boss ${bossDef.name} staggered! Claim Sunday chest in Realm → Weekly Boss.`,
      type: 'victory',
    });
    unlockTrophy(s, 'first-weekly-boss');
    return true;
  }
  if (isSpecial) {
    s.combatLog.unshift({
      id: uid(),
      day: today(),
      text: `SPECIAL ATTACK (${sourceTitle}): ${dmg} DMG to ${bossDef.name}!`,
      type: 'hit',
    });
    s.combatLog = s.combatLog.slice(0, 50);
  }
  return false;
}

export function evaluateWeeklyBoss(
  s: HeroSave,
  silentAuto = false
): { ok: boolean; xp: number; gold: number; victory: boolean } {
  const wb = s.weeklyBoss;
  if (!wb || wb.evaluated) {
    return { ok: false, xp: 0, gold: 0, victory: false };
  }
  const victory = wb.hp === 0;
  const pct = wb.maxHp > 0 ? wb.damageDealt / wb.maxHp : 0;
  if (!victory && !isSunday() && !silentAuto && pct < 1) {
    return { ok: false, xp: 0, gold: 0, victory: false };
  }

  const skillB = getSkillTreeBonuses(s);
  const baseXp = victory ? 110 : Math.max(20, Math.round(pct * 75));
  const baseGold = victory ? 90 : Math.max(15, Math.round(pct * 60));
  const goldGain = Math.round(baseGold * skillB.boardAndBossGoldMult);

  wb.evaluated = true;
  if (victory) {
    s.bossWins += 1;
    recordUse(s,'bosses',today());
    unlockTrophy(s, 'first-weekly-boss');
  }
  earnRewards(
    s,
    baseXp,
    goldGain,
    `Weekly Boss ${victory ? 'Defeated' : 'Evaluated'} · +${baseXp} XP +${goldGain} Gold`
  );
  return { ok: true, xp: baseXp, gold: goldGain, victory };
}

export function getWeeklyBossAffinity(s: HeroSave): LifeDomain {
  const wb = ensureWeeklyBoss(s);
  if (!wb.affinityDomain) {
    wb.affinityDomain = LIFE_DOMAINS[(wb.bossIndex || 0) % LIFE_DOMAINS.length];
  }
  return wb.affinityDomain;
}

export function getRoutineProgress(
  s: HeroSave,
  slot: 'morning' | 'day' | 'evening',
  d = today()
): { total: number; done: number; comboClaimed: boolean } {
  const matching = s.habits.filter(
    (h) => h.kind === 'good' && isHabitDue(h, d) && (h.timeOfDay || 'any') === slot
  );
  const doneCount = matching.filter((h) => h.doneDates.includes(d)).length;
  const comboClaimed =
    s.routineCombosDate === d && Boolean(s.routineCombosDone?.includes(slot));
  return { total: matching.length, done: doneCount, comboClaimed };
}

// ============================================================
// HABITS & TODOS COMPLETION
// ============================================================
export function completeHabit(
  s: HeroSave,
  id: string,
  mode: 'full' | 'minimal' = 'full',
  effort?: TaskPriority
): {
  ok: boolean;
  leveledUp: boolean;
  xp: number;
  gold: number;
  specialStrike: boolean;
  domainLeveled: boolean;
  domainReward?: { domain: LifeDomain; xp: number };
  affinityHit: boolean;
  routineCombo: 'morning' | 'day' | 'evening' | null;
  mechanicImpact: 'weakness' | 'resisted' | 'normal';
} {
  const h = s.habits.find((x) => x.id === id);
  const d = today();
  if (!h || h.kind !== 'good' || (mode === 'minimal' && !h.minimalGoal && !(s.slothDay?.date === d && s.slothDay.steps[id])) || h.doneDates.includes(d) || !isHabitDue(h, d)) {
    return {
      ok: false,
      leveledUp: false,
      xp: 0,
      gold: 0,
      specialStrike: false,
      domainLeveled: false,
      affinityHit: false,
      routineCombo: null,
      mechanicImpact: 'normal',
    };
  }
  const st = calcStats(s);
  const skillB = getSkillTreeBonuses(s);
  const rankB = getRankBonuses(s);
  const specB = getClassSpecBonuses(s);
  const priority = h.priority || 'B';
  const pCfg = getPriorityConfig(priority);
  const domain = h.domain || inferDomain(h.title);
  const affinity = getWeeklyBossAffinity(s);
  const affinityHit = domain === affinity;

  const { xp: baseXpGain, gold: goldGain } = getHabitRewardPreview(s, effort ?? priority, domain, 'habit:'+id);
  const isSpecial = priority === 'A';
  const rawDmg =
    Math.max(2, 6 + Math.floor(st.str / 2)) +
    skillB.bonusBossDmg;
  let dmgGain = Math.round(
    rawDmg * pCfg.dmgMult * (isSpecial ? skillB.specialAttackMult : 1) * (affinityHit ? 1.35 : 1) * rankB.bossDmgMult * specB.bossDmgMult
  );

  if (h.kind === 'good' && domain === 'Strength') {
    legacy(s).training = trainingCount(s) + 1;
  }
  (s.companionQuestChecks ??= {})[domain] = companionQuestCount(s) + 1;
  advanceJourneys(s, 'habit:' + id);
  recordEntry(s, d, h.title);
  s.skillTree.waitingXp++;
  h.doneDates.push(d);
  if (h.stake?.day === d && h.kind === 'good') settleTaskStake(s, h, true);
  if (mode === 'minimal') (h.minimalDates ??= []).push(d);
  recordCampActivity(s, d);
  h.streak++;
  h.consecutiveMisses = 0;

  // Check Routine Combo completion
  let xpGain = baseXpGain;
  let routineCombo: 'morning' | 'day' | 'evening' | null = null;
  const slot = h.timeOfDay || 'any';
  if (slot === 'morning' || slot === 'day' || slot === 'evening') {
    if (s.routineCombosDate !== d) {
      s.routineCombosDate = d;
      s.routineCombosDone = [];
    }
    const rp = getRoutineProgress(s, slot, d);
    if (rp.total >= 2 && rp.done === rp.total && !rp.comboClaimed) {
      routineCombo = slot;
      s.routineCombosDone = [...(s.routineCombosDone || []), slot];
      xpGain += 10;
      dmgGain += Math.max(2, Math.round(dmgGain * 0.15));
      addLog(s, `${slot} Routine Combo! +10 XP & +15% Boss DMG`);
    }
  }

  const mechRes = applyBossMechanicMultiplier(s, dmgGain, {
    source: 'habit',
    priority,
    domain,
    isRoutineCombo: Boolean(routineCombo),
  });
  dmgGain = favoredTask(s)==='habit:'+id ? Math.round(mechRes.dmg*1.5) : mechRes.dmg;

  queueRaid(s, dmgGain, { source: 'habit', priority, domain, combo: !!routineCombo }, d);
  s.mp = Math.min(maxMp(s.level), s.mp + 1 + Math.floor(st.int / 8) + skillB.bonusMpOnHabit);
  s.habitChecks++;
  recordUse(s,'tasks',d);
  ensureDailyRecord(s, d).completedTasks += 1;

  strikeWeeklyBoss(s, dmgGain, isSpecial || mechRes.impact === 'weakness', h.title);

  let leveledUp = earnRewards(
    s,
    xpGain,
    goldGain,
    `${h.title} (${priority}) completed · +${xpGain} XP +${goldGain} Gold`
  );
  const perfect = !s.perfectDays?.includes(d) && s.habits.every(item =>
    item.kind!=='good' || !isHabitDue(item,d) || item.doneDates.includes(d));
  if(perfect){
    s.pendingPerfect=(s.perfectDays??=[]).push(d);
    leveledUp=earnRewards(s,50,25,'Perfect Day · +50 XP · +25 Gold')||leveledUp;
    if(s.pendingPerfect%7===0){
      const bag=s.supplies??={};
      bag['mystery-chest']=(bag['mystery-chest']??0)+1;
    }
  }
  if (s.habitChecks + s.todoChecks >= 25) unlockTrophy(s, 'focus-adept');
  syncDailyQuestBoard(s);

  return {
    ok: true,
    leveledUp,
    xp: xpGain,
    gold: goldGain,
    specialStrike: isSpecial,
    domainLeveled: false,
    affinityHit,
    routineCombo,
    mechanicImpact: mechRes.impact,
  };
}

function battleKey(s: HeroSave) {
  const boss = getCurrentBossDef(s);
  return boss.arcId ? boss.arcId + ':' + boss.stageIndex : 'endless';
}

function resumeBattle(s: HeroSave) {
  const key = battleKey(s);
  s.bossBonusMaxHp = s.bossEnrageCount = s.bossHealedTotal = s.damageQueued = 0;
  delete s.encounter;
  s.bossHp = getCurrentBossMaxHp(s);
  if (s.pausedBattles?.[key]) {
    Object.assign(s, s.pausedBattles[key]);
    delete s.pausedBattles[key];
  }
}

export function discoverBoss(s: HeroSave) {
  discover(s, today());
}

function raidDamageAmount(s: HeroSave, damage: number, day: string) {
  if (!s.encounter?.started) return 0;
  const name = getCurrentBossDef(s).name;
  const progress = armorProgress(s.encounter, name, shiftDate(day, -1));
  return Math.round(damage * power(name, progress, phase(s.bossHp, getCurrentBossMaxHp(s))) / 100);
}

// Camp encounters persist independently of the weekly challenge.
function queueRaid(s: HeroSave, damage: number, action?: Action, day = today()) {
  // Only real completions start preparation. Skills, scrolls and map rewards cannot.
  const e = action ? discover(s, day) : s.encounter;
  if (!e) return 0;
  const active = !!e.started;
  const name = getCurrentBossDef(s).name;
  if (action) {
    recordWork(e, name, day, shiftDate(day, -1), action);
    addChallengeProgress(s, 'bossDmg', damage);
    if (action.source === 'focus') {
      addChallengeProgress(s, 'session');
      addChallengeProgress(s, 'focus', action.minutes ?? 0);
    } else {
      addChallengeProgress(s, action.source);
      if (action.priority === 'A') addChallengeProgress(s, 'priorityA');
    }
  }
  if (!active) return 0;
  const amount = raidDamageAmount(s, damage, day);
  s.damageQueued += amount;
  return amount;
}

export function applyBossPunishment(
  s: HeroSave,
  amount: number,
  reason: string,
  day = today()
): { healedAmount: number; fortifiedAmount: number; bossName: string } {
  const boss = getCurrentBossDef(s);
  if (!s.encounter?.started) return { healedAmount: 0, fortifiedAmount: 0, bossName: boss.name };
  const maxBefore = getCurrentBossMaxHp(s);
  let healedAmount = 0;
  let fortifiedAmount = 0;

  if (s.bossHp < maxBefore) {
    healedAmount = Math.min(amount, maxBefore - s.bossHp);
    s.bossHp += healedAmount;
    s.bossHealedTotal = (s.bossHealedTotal || 0) + healedAmount;
    const overflow = amount - healedAmount;
    if (overflow > 0) {
      fortifiedAmount = overflow;
      s.bossBonusMaxHp = (s.bossBonusMaxHp || 0) + overflow;
      s.bossHp += overflow;
      s.bossEnrageCount = (s.bossEnrageCount || 0) + 1;
    }
  } else {
    fortifiedAmount = amount;
    s.bossBonusMaxHp = (s.bossBonusMaxHp || 0) + amount;
    s.bossHp += amount;
    s.bossEnrageCount = (s.bossEnrageCount || 0) + 1;
  }

  const msg =
    healedAmount > 0 && fortifiedAmount > 0
      ? `${boss.name} healed +${healedAmount} HP & fortified +${fortifiedAmount} Max HP (${reason})`
      : healedAmount > 0
        ? `${boss.name} regenerated +${healedAmount} HP (${reason})`
        : `${boss.name} grew stronger: +${fortifiedAmount} Max HP (${reason})`;

  s.combatLog.unshift({
    id: uid(),
    day,
    text: msg,
    type: 'heal',
  });
  s.combatLog = s.combatLog.slice(0, 50);

  return { healedAmount, fortifiedAmount, bossName: boss.name };
}

export function recordSlip(s: HeroSave, id: string): { ok: boolean; rankXpLost: number } {
  const h = s.habits.find((x) => x.id === id);
  const d = today();
  if (!h || h.kind !== 'bad' || h.slips.includes(d)) return { ok: false, rankXpLost: 0 };
  const penalty = Math.min(s.hp, 2 * getSkillTreeBonuses(s).slipPenalty);
  const rankPenalty = Math.round(getRankSlipPenalty(s) * 1.6);
  const currentRankXp = getHeroRankXp(s);
  const rankXpLost = Math.min(currentRankXp, rankPenalty);
  h.slips.push(d);
  h.streak = 0;
  s.hp = Math.max(0, s.hp - penalty);
  s.rankXp = Math.max(0, currentRankXp - rankPenalty);
  ensureDailyRecord(s, d).hpLost += penalty;
  const pun = applyBossPunishment(s, 30, h.title, d);
  addLog(
    s,
    `A slip on ${h.title} (−${penalty} HP${rankXpLost > 0 ? ` · −${rankXpLost} Rank XP` : ''}). ${pun.bossName} ${pun.healedAmount > 0 ? `+${pun.healedAmount} HP` : `+${pun.fortifiedAmount} Max HP`}.`
  );
  return { ok: true, rankXpLost };
}

export function addHabit(
  s: HeroSave,
  title: string,
  kind: HabitKind,
  rhythm: HabitRhythm,
  everyDays: number,
  weekdays: number[],
  priority: TaskPriority = 'B',
  domain?: LifeDomain,
  timeOfDay: TimeOfDay = 'any',
  minimalGoal?: string
) {
  s.habits.unshift({
    id: uid(),
    title: title.trim(),
    kind,
    rhythm,
    everyDays,
    weekdays,
    priority,
    domain: domain || inferDomain(title),
    timeOfDay,
    pinnedToBoard: false,
    createdDate: today(),
    doneDates: [],
    minimalGoal: kind === 'good' ? minimalGoal?.trim().slice(0, 70) : undefined,
    slips: [],
    streak: 0,
    consecutiveMisses: 0,
  });
  syncDailyQuestBoard(s);
}

export function updateHabit(
  s: HeroSave,
  id: string,
  title: string,
  kind: HabitKind,
  rhythm: HabitRhythm,
  everyDays: number,
  weekdays: number[],
  priority: TaskPriority = 'B',
  domain?: LifeDomain,
  timeOfDay?: TimeOfDay,
  minimalGoal?: string
) {
  const h = s.habits.find((x) => x.id === id);
  if (!h) return;
  h.title = title.trim() || h.title;
  h.kind = kind;
  if (minimalGoal !== undefined || kind === 'bad') h.minimalGoal = kind === 'good' ? minimalGoal?.trim().slice(0, 70) : undefined;
  h.rhythm = rhythm;
  h.everyDays = everyDays;
  h.weekdays = weekdays;
  h.priority = priority;
  h.domain = domain || h.domain || inferDomain(h.title);
  if (timeOfDay) h.timeOfDay = timeOfDay;
  syncDailyQuestBoard(s);
}

export function setHabitPriority(s: HeroSave, id: string, priority: TaskPriority): void {
  const h = s.habits.find((x) => x.id === id);
  if (h) {
    h.priority = priority;
    syncDailyQuestBoard(s);
  }
}

export function setTodoPriority(s: HeroSave, id: string, priority: TaskPriority): void {
  const t = s.todos.find((x) => x.id === id);
  if (t) {
    t.priority = priority;
    syncDailyQuestBoard(s);
  }
}

export function reorderOrMoveHabit(
  s: HeroSave,
  sourceId: string,
  targetId: string | null,
  targetSlot: TimeOfDay
): { ok: boolean } {
  const fromIdx = s.habits.findIndex((h) => h.id === sourceId);
  if (fromIdx < 0) return { ok: false };

  const prevSlot: TimeOfDay = s.habits[fromIdx].timeOfDay || 'any';
  const resolvedTargetId = targetId && targetId !== sourceId ? targetId : null;
  const targetIdxOriginal = resolvedTargetId
    ? s.habits.findIndex((h) => h.id === resolvedTargetId)
    : -1;

  if (targetIdxOriginal < 0 && prevSlot === targetSlot) {
    return { ok: false };
  }

  const [item] = s.habits.splice(fromIdx, 1);
  item.timeOfDay = targetSlot;

  if (targetIdxOriginal >= 0 && resolvedTargetId) {
    const curTargetIdx = s.habits.findIndex((h) => h.id === resolvedTargetId);
    if (curTargetIdx >= 0) {
      const insertAt = fromIdx < targetIdxOriginal ? curTargetIdx + 1 : curTargetIdx;
      s.habits.splice(insertAt, 0, item);
      syncDailyQuestBoard(s);
      return { ok: true };
    }
  }

  s.habits.push(item);
  syncDailyQuestBoard(s);
  return { ok: true };
}

export function reorderOrMoveTodo(
  s: HeroSave,
  sourceId: string,
  targetId: string | null,
  targetSlot: TimeOfDay
): { ok: boolean } {
  const fromIdx = s.todos.findIndex((t) => t.id === sourceId);
  if (fromIdx < 0) return { ok: false };

  const prevSlot: TimeOfDay = s.todos[fromIdx].timeOfDay || 'any';
  const resolvedTargetId = targetId && targetId !== sourceId ? targetId : null;
  const targetIdxOriginal = resolvedTargetId
    ? s.todos.findIndex((t) => t.id === resolvedTargetId)
    : -1;

  if (targetIdxOriginal < 0 && prevSlot === targetSlot) {
    return { ok: false };
  }

  const [item] = s.todos.splice(fromIdx, 1);
  item.timeOfDay = targetSlot;

  if (targetIdxOriginal >= 0 && resolvedTargetId) {
    const curTargetIdx = s.todos.findIndex((t) => t.id === resolvedTargetId);
    if (curTargetIdx >= 0) {
      const insertAt = fromIdx < targetIdxOriginal ? curTargetIdx + 1 : curTargetIdx;
      s.todos.splice(insertAt, 0, item);
      syncDailyQuestBoard(s);
      return { ok: true };
    }
  }

  s.todos.push(item);
  syncDailyQuestBoard(s);
  return { ok: true };
}

function queueChainStep(save: HeroSave, chain: AdventureChain) {
  const title = chain.steps[chain.next];
  if (!title) return;
  const id = uid();
  chain.todoId = id;
  save.todos.unshift({ id, title, dueDate: '', priority: 'B', domain: inferDomain(title), timeOfDay: 'any', done: false, chainId: chain.id });
}

export function addAdventureChain(save: HeroSave, title: string, steps: string[]) {
  const cleanTitle = title.trim().slice(0, 70);
  const cleanSteps = steps.map((step) => step.trim().slice(0, 70)).filter(Boolean).slice(0, 12);
  if (!cleanTitle || cleanSteps.length < 2) return;
  const chain: AdventureChain = { id: uid(), title: cleanTitle, steps: cleanSteps, next: 0 };
  writeAdventure(save).chains.push(chain);
  queueChainStep(save, chain);
  syncDailyQuestBoard(save);
}

export function restoreAdventureStep(save: HeroSave, id: string) {
  const chain = readAdventure(save).chains.find((item) => item.id === id);
  if (!chain || save.todos.some((todo) => todo.id === chain.todoId)) return;
  queueChainStep(save, chain);
  syncDailyQuestBoard(save);
}

export function completeTodo(
  s: HeroSave,
  id: string
): {
  bonus?:TaskBonus;
  ok: boolean;
  leveledUp: boolean;
  xp: number;
  gold: number;
  specialStrike: boolean;
  domainLeveled: boolean;
  domainReward?: { domain: LifeDomain; xp: number };
  affinityHit: boolean;
  mechanicImpact: 'weakness' | 'resisted' | 'normal';
} {
  const t = s.todos.find((x) => x.id === id);
  if (!t || t.done || (t.repeat && t.dueDate>today())) {
    return {
      ok: false,
      leveledUp: false,
      xp: 0,
      gold: 0,
      specialStrike: false,
      domainLeveled: false,
      affinityHit: false,
      mechanicImpact: 'normal',
    };
  }
  const st = calcStats(s);
  const skillB = getSkillTreeBonuses(s);
  const rankB = getRankBonuses(s);
  const specB = getClassSpecBonuses(s);
  const priority = t.priority || 'B';
  const pCfg = getPriorityConfig(priority);
  const domain = t.domain || inferDomain(t.title);
  const affinity = getWeeklyBossAffinity(s);
  const affinityHit = domain === affinity;

  const { xp: baseXp, gold: baseGold } = getTodoRewardPreview(s, priority, domain, t.effort, 'todo:'+id);
  const date=today();
  const early=earlyBird(t,date);
  const bird=early && {...early,xp:Math.round(baseXp*early.percent/100)};
  delete t.originalDeadline;
  const project=advanceProject(s,t,date);
  const xpGain=baseXp+(bird?.xp??0)+(project?.xp??0);
  const goldGain=baseGold+(project?.gold??0);
  const skillUp=project?.skill ? grantDomainXp(s,project.domain,project.skill) : false;
  const isSpecial = priority === 'A';
  const rawDmg =
    Math.max(4, 10 + Math.floor(st.str / 2)) +
    skillB.bonusBossDmg;
  const scaledDmg = Math.round(
    rawDmg * pCfg.dmgMult * (isSpecial ? skillB.specialAttackMult : 1) * (affinityHit ? 1.35 : 1) * rankB.bossDmgMult * specB.bossDmgMult
  );
  const mechRes = applyBossMechanicMultiplier(s, scaledDmg, {
    source: 'todo',
    priority,
    domain,
  });
  const dmgGain = favoredTask(s)==='todo:'+id ? Math.round(mechRes.dmg*1.5) : mechRes.dmg;

  (s.companionQuestChecks ??= {})[domain] = companionQuestCount(s) + 1;
  if(t.repeat) t.streak=(t.dueDate && t.dueDate<date?0:t.streak??0)+1;
  t.done = true;
  t.completedOn = today();
  settleTaskStake(s, t, true);
  const dailyRecord = ensureDailyRecord(s, date);
  if (t.repeat && !t.chainId) s.todos.push(repeatTodo(t,uid(),date));
  advanceJourneys(s, 'todo:' + id);
  recordEntry(s, date, t.title);
  if(project?.marks.includes(100)){
    const finished=s.questlines?.find(q=>q.id===project.id);
    if(finished){
      settleTaskStake(s,finished,date<=finished.deadline);
      const {name,description,icon,domain,priority,repeat,deadline,steps}=finished;
      if(repeat)createProject(s,{name,description,icon,domain,priority,repeat,
        deadline:nextDue(deadline,repeat,date)},[],steps.map(step=>step.title));
    }
    unlockTrophy(s,'questline:'+project.id);
    recordEntry(s,date,'🏆 '+(s.language==='de'?'Projekt abgeschlossen':'Questline complete')+' · '+project.name);
  }
  s.skillTree.waitingXp++;
  dailyRecord.todosCompleted = dailyRecord.todosCompleted === undefined
    ? s.todos.filter((task) => task.done && task.completedOn === date).length
    : dailyRecord.todosCompleted + 1;
  recordCampActivity(s, date);
  for (const contract of Object.values(s.world.atlas?.contracts ?? {})) {
    if (contract.todoId === id && !contract.completedOn) contract.completedOn = date;
  }
  const chain = readAdventure(s).chains.find((item) => item.todoId === id);
  if (chain && chain.next < chain.steps.length) {
    chain.next++;
    chain.todoId = undefined;
  }
  s.todoChecks++;
  recordUse(s,'tasks',date);
  queueRaid(s, dmgGain, { source: 'todo', priority, domain }, date);
  ensureDailyRecord(s).completedTasks += 1;

  strikeWeeklyBoss(s, dmgGain, isSpecial || mechRes.impact === 'weakness', t.title);

  const leveledUp = earnRewards(
    s,
    xpGain,
    goldGain,
    `${t.title} (${priority}) finished · +${xpGain} XP +${goldGain} Gold`
  );
  if (s.habitChecks + s.todoChecks >= 25) unlockTrophy(s, 'focus-adept');
  syncDailyQuestBoard(s);

  return {
    ok: true,
    leveledUp,
    xp: xpGain,
    gold: goldGain,
    specialStrike: isSpecial,
    bonus:bird||project?{bird,project}:undefined,
    domainLeveled: skillUp,
    affinityHit,
    mechanicImpact: mechRes.impact,
  };
}

// ============================================================
// EXPLORABLE RPG WORLD + BIOME ENCOUNTERS
// ============================================================
export function getHeroMaxStreak(s: HeroSave): number {
  return Math.max(0, s.cleanDays || 0, ...s.habits.map((h) => h.streak || 0));
}

export function getHeroStatSum(s: HeroSave): number {
  const st = calcStats(s);
  return st.str + st.def + st.int + st.agi;
}

export function getMaxDomainLevel(s: HeroSave): number {
  const levels = Object.values(s.skillTree?.domainLevel || { Knowledge: 1 });
  return Math.max(1, ...levels);
}

export function getRegionMastery(s: HeroSave, regionId: string): number {
  return s.world?.regionMastery?.[regionId] || 0;
}

export function isMapUnlocked(s: HeroSave, mapId: WorldMapId): boolean {
  const mapDef = WORLD_MAPS.find((m) => m.id === mapId);
  if (!mapDef) return true;
  if (mapDef.id === 'map-1') return true;
  const prevCleared =
    Boolean(mapDef.unlockPrevRegionId) &&
    (s.world.exploredRegions.includes(mapDef.unlockPrevRegionId!) ||
      s.world.claimedChests.includes(mapDef.unlockPrevRegionId!));
  return s.level >= mapDef.unlockReqLevel || prevCleared;
}

export function getHeroExplorationPower(s: HeroSave): number {
  const st = calcStats(s);
  return st.str + st.def + Math.floor(st.agi / 2) + Math.floor(st.int / 3);
}

export function getRegionTrialThreshold(region: WorldRegionDef): number {
  return 8 + region.reqLevel * 3;
}

export function isRegionUnlocked(s: HeroSave, region: WorldRegionDef): boolean {
  const totalChecks = s.habitChecks + s.todoChecks;
  const streakOk = !region.reqStreak || getHeroMaxStreak(s) >= region.reqStreak;
  const statOk = !region.reqStatSum || getHeroStatSum(s) >= region.reqStatSum;
  const domainOk = !region.reqDomainLv || getMaxDomainLevel(s) >= region.reqDomainLv;
  return (
    s.level >= region.reqLevel &&
    totalChecks >= region.reqChecks &&
    (s.focus?.totalMinutes || 0) >= region.reqFocusMin &&
    s.bossWins >= region.reqBossWins &&
    streakOk &&
    statOk &&
    domainOk
  );
}

export function travelToRegion(s: HeroSave, regionId: string): { ok: boolean; msg: string } {
  const region = WORLD_REGIONS.find((r) => r.id === regionId);
  if (!region) return { ok: false, msg: 'Region not found' };
  if (!isRegionUnlocked(s, region)) return { ok: false, msg: 'Region locked' };
  s.world.currentRegionId = regionId;
  if (!s.world.exploredRegions.includes(regionId)) {
    s.world.exploredRegions.push(regionId);
  }
  if (s.world.exploredRegions.length >= 3) {
    unlockTrophy(s, 'world-explorer');
  }
  return { ok: true, msg: `Traveled to ${region.name}` };
}

export interface RegionEncounterResult {
  regionId: string;
  kind: 'merchant' | 'shrine' | 'cache' | 'critter' | 'ambush' | 'trial-win' | 'trial-loss';
  titleEn: string;
  titleDe: string;
  descEn: string;
  descDe: string;
  rewardSummary: string;
  hpLost?: number;
}

export function canScoutRegionToday(s: HeroSave, regionId: string, d = today()): boolean {
  return (s.world.lastEncounterByRegion?.[regionId] || '') !== d;
}

export function exploreRegion(
  s: HeroSave,
  regionId: string,
  mode: 'scout' | 'trial' = 'scout'
): { ok: boolean; msg: string; leveledUp: boolean; encounter?: RegionEncounterResult } {
  const region = WORLD_REGIONS.find((r) => r.id === regionId);
  if (!region) return { ok: false, msg: 'Region not found', leveledUp: false };
  if (!isRegionUnlocked(s, region)) {
    return { ok: false, msg: 'Meet requirements to unlock this region', leveledUp: false };
  }
  s.world.currentRegionId = regionId;
  if (!s.world.exploredRegions.includes(regionId)) {
    s.world.exploredRegions.push(regionId);
  }
  if (s.world.exploredRegions.length >= 3) {
    unlockTrophy(s, 'world-explorer');
  }
  if (!s.world.regionMastery) s.world.regionMastery = {};

  // First-time regional discovery chest
  if (!s.world.claimedChests.includes(regionId)) {
    s.world.claimedChests.push(regionId);
    if (!s.world.lastEncounterByRegion) s.world.lastEncounterByRegion = {};
    s.world.lastEncounterByRegion[regionId] = today();
    s.world.regionMastery[regionId] = (s.world.regionMastery[regionId] || 0) + 1;
    const leveledUp = earnRewards(
      s,
      region.rewardXp,
      region.rewardGold,
      `Explored ${region.name}! +${region.rewardXp} XP +${region.rewardGold} Gold`
    );
    return {
      ok: true,
      msg: `Explored ${region.name}: +${region.rewardXp} XP · +${region.rewardGold} Gold`,
      leveledUp,
      encounter: {
        regionId,
        kind: 'cache',
        titleEn: `${region.name} Discovery Chest`,
        titleDe: `Entdeckertruhe: ${region.name}`,
        descEn: `You conquered the entrance of ${region.name} and uncovered its ancient vault.`,
        descDe: `Du hast den Eingang von ${region.name} gemeistert und die uralte Truhe geborgen.`,
        rewardSummary: `+${region.rewardXp} XP · +${region.rewardGold} Gold`,
      },
    };
  }

  // Daily solo expedition in unlocked regions
  const d = today();
  if (!canScoutRegionToday(s, regionId, d)) {
    return { ok: true, msg: `Camped at ${region.name}`, leveledUp: false };
  }
  if (!s.world.lastEncounterByRegion) s.world.lastEncounterByRegion = {};
  s.world.lastEncounterByRegion[regionId] = d;
  s.world.regionMastery[regionId] = (s.world.regionMastery[regionId] || 0) + 1;
  const masteryCount = s.world.regionMastery[regionId];
  const st = calcStats(s);
  const dangerScale = Math.max(1, Math.round(region.reqLevel / 2));

  if (mode === 'trial') {
    const heroPower = getHeroExplorationPower(s);
    const trialCheck = getRegionTrialThreshold(region);
    const underdogWin = heroPower >= trialCheck - 4 && Math.random() < 0.45;
    const victory = heroPower >= trialCheck || underdogWin;

    if (victory) {
      const graze = heroPower < trialCheck ? 2 : 0;
      if (graze > 0) {
        s.hp = Math.max(1, s.hp - graze);
      }
      const bossDmg = 14 + region.reqLevel * 2;
      const xpReward = (18 + region.reqLevel * 3) * 2;
      const goldReward = (14 + region.reqLevel * 3) * 2;
      queueRaid(s, bossDmg);
      strikeWeeklyBoss(s, bossDmg, true, `Guardian Trial: ${region.name}`);
      s.world.regionMastery[regionId] += 1;
      const leveledUp = earnRewards(
        s,
        xpReward,
        goldReward,
        `Defeated ${region.guardianName} in ${region.name}: +${xpReward} XP +${goldReward}G +${bossDmg} Boss DMG`
      );
      addChallengeProgress(s, 'bossDmg', bossDmg);
      return {
        ok: true,
        msg: `Defeated ${region.guardianName}! +${xpReward} XP · +${goldReward}G`,
        leveledUp,
        encounter: {
          regionId,
          kind: 'trial-win',
          titleEn: `Victory over ${region.guardianName}!`,
          titleDe: `Sieg über ${region.guardianNameDe}!`,
          descEn: `Your hero power (${heroPower} vs ${trialCheck}) shattered the regional champion for 2x loot and bonus Boss damage.`,
          descDe: `Deine Kampfkraft (${heroPower} vs ${trialCheck}) bezwang den Wächter — 2x Beute & Bonus-Bossschaden!`,
          rewardSummary: `+${xpReward} XP · +${goldReward} Gold · +${bossDmg} Boss DMG${graze > 0 ? ` · −${graze} HP` : ''}`,
          hpLost: graze,
        },
      };
    }

    const dmgLost = Math.min(Math.max(1, s.hp - 1), 6 + Math.min(10, Math.floor(region.reqLevel / 2)));
    s.hp = Math.max(1, s.hp - dmgLost);
    ensureDailyRecord(s, d).hpLost += dmgLost;
    const consolationXp = 10 + region.reqLevel;
    const leveledUp = earnRewards(
      s,
      consolationXp,
      0,
      `Challenged ${region.guardianName} in ${region.name}: −${dmgLost} HP (+${consolationXp} XP)`
    );
    return {
      ok: true,
      msg: `${region.guardianName} overpowered you (−${dmgLost} HP)`,
      leveledUp,
      encounter: {
        regionId,
        kind: 'trial-loss',
        titleEn: `Repelled by ${region.guardianName}`,
        titleDe: `Zurückgeschlagen: ${region.guardianNameDe}`,
        descEn: `${region.guardianName} struck back fiercely (${heroPower} Power vs ${trialCheck} required). Upgrade gear or cast buffs before retrying!`,
        descDe: `${region.guardianNameDe} war stärker (${heroPower} Kraft vs ${trialCheck} nötig). Verbessere Ausrüstung oder Stats!`,
        rewardSummary: `−${dmgLost} HP · +${consolationXp} Battle XP`,
        hpLost: dmgLost,
      },
    };
  }

  const roll = Math.random();
  let leveledUp = false;
  let encounter: RegionEncounterResult;

  if (roll < 0.24) {
    // Solo Biome Ambush / Hazard Trial tested against Hero Combat Stats
    const statCheckNeeded = 6 + region.reqLevel * 2;
    const heroPower = st.str + st.def + Math.floor(st.agi / 2);
    const wonCleanly = heroPower >= statCheckNeeded;
    const hpGraze = wonCleanly ? 0 : Math.min(Math.max(1, s.hp - 1), Math.max(1, 3 + dangerScale - Math.floor(st.def / 4)));
    if (hpGraze > 0) {
      s.hp = Math.max(1, s.hp - hpGraze);
    }
    const bossDmg = 8 + region.reqLevel * 2 + (wonCleanly ? 6 : 0);
    queueRaid(s, bossDmg);
    const xpReward = 18 + region.reqLevel * 3;
    const goldReward = 14 + region.reqLevel * 3;
    leveledUp = earnRewards(
      s,
      xpReward,
      goldReward,
      `Solo Trial in ${region.name}: +${xpReward} XP +${goldReward}G +${bossDmg} Boss DMG${hpGraze > 0 ? ` (−${hpGraze} HP)` : ''}`
    );
    encounter = {
      regionId,
      kind: 'ambush',
      titleEn: wonCleanly ? 'Shadow Vanguard Defeated!' : 'Fierce Solo Skirmish',
      titleDe: wonCleanly ? 'Schatten-Vorhut besiegt!' : 'Harter Solo-Scharmützel',
      descEn: wonCleanly
        ? `Your battle stats (${heroPower} Power vs ${statCheckNeeded}) overwhelmed the ${region.name} vanguard!`
        : `A fierce biome scout tested your armor (Power ${heroPower} vs ${statCheckNeeded}) before retreating.`,
      descDe: wonCleanly
        ? `Deine Kampfwerte (${heroPower} Stärke vs ${statCheckNeeded}) haben die Vorhut von ${region.name} bezwungen!`
        : `Ein starker Späher hat dich gestreift (Kraft ${heroPower} vs ${statCheckNeeded}), bevor du ihn vertrieben hast.`,
      rewardSummary: `+${xpReward} XP · +${goldReward} Gold · +${bossDmg} Boss DMG${hpGraze > 0 ? ` · −${hpGraze} HP` : ' · Flawless!'}`,
    };
  } else if (roll < 0.46) {
    s.world.merchantDiscountPct = 20;
    const goldG = 12 + dangerScale * 2;
    leveledUp = earnRewards(s, 10, goldG, `Wandering Merchant in ${region.name}: +${goldG} Gold & 20% Shop Discount`);
    encounter = {
      regionId,
      kind: 'merchant',
      titleEn: 'Wandering Caravan Merchant',
      titleDe: 'Fahrender Karawanen-Händler',
      descEn: 'A lone trader shares road supplies and grants 20% off your next purchase in Merlin’s Market!',
      descDe: 'Ein Händler teilt Proviant und gewährt dir 20% Rabatt auf deinen nächsten Kauf in Merlins Markt!',
      rewardSummary: `+${goldG} Gold · +10 XP · 20% Market Discount`,
    };
  } else if (roll < 0.7) {
    const domainAffinity: Record<WorldRegionDef['biome'], LifeDomain> = {
      Forest: 'Mindfulness',
      Village: 'Discipline',
      Dungeon: 'Strength',
      Castle: 'Discipline',
      Sanctuary: 'Knowledge',
      Citadel: 'Strength',
    };
    const dom = domainAffinity[region.biome];
    grantDomainXp(s, dom, 12 + dangerScale * 2);
    s.mp = Math.min(maxMp(s.level), s.mp + 6);
    leveledUp = earnRewards(s, 22 + dangerScale * 2, 8, `Ancient Shrine in ${region.name}: +${22 + dangerScale * 2} XP +${12 + dangerScale * 2} ${dom} XP`);
    encounter = {
      regionId,
      kind: 'shrine',
      titleEn: 'Runed Waystone Shrine',
      titleDe: 'Runenstein-Schrein',
      descEn: `Glowing runes sharpen your ${dom} mastery and restore mana.`,
      descDe: `Leuchtende Runen stärken deine ${dom}-Meisterschaft und stellen Mana wieder her.`,
      rewardSummary: `+${22 + dangerScale * 2} XP · +${12 + dangerScale * 2} ${dom} XP · +6 MP`,
    };
  } else if (roll < 0.86) {
    leveledUp = earnRewards(s, 12, 10, `Critter Nest in ${region.name}: +12 XP · +10 Gold`);
    encounter = {
      regionId,
      kind: 'critter',
      titleEn: 'Hidden Companion Burrow',
      titleDe: 'Verstecktes Gefährten-Nest',
      descEn: 'You found an old coin pouch tucked beneath mossy roots.',
      descDe: 'Zwischen bemoosten Wurzeln hast du einen alten Münzbeutel gefunden.',
      rewardSummary: `+12 XP · +10 Gold`,
    };
  } else {
    const bonusGold = 18 + region.reqLevel * 3 + (masteryCount >= 3 ? 8 : 0);
    leveledUp = earnRewards(s, 16, bonusGold, `Relic Cache in ${region.name}: +${bonusGold} Gold`);
    encounter = {
      regionId,
      kind: 'cache',
      titleEn: 'Relic Scout Vault',
      titleDe: 'Verborgenes Späher-Versteck',
      descEn: 'Behind weathered stones lies a sealed pouch of realm coinage.',
      descDe: 'Hinter verwitterten Steinen liegt ein versiegelter Beutel voller Goldmünzen.',
      rewardSummary: `+${bonusGold} Gold · +16 XP`,
    };
  }

  return {
    ok: true,
    msg: `${encounter.titleEn}: ${encounter.rewardSummary}`,
    leveledUp,
    encounter,
  };
}

// ============================================================
// FOCUS MODE / MINI-DUNGEON RUN (ZERO REWARD ON START OR CANCEL)
// ============================================================
export function startFocusSession(
  s: HeroSave,
  durationMin: number,
  questRefType: 'habit' | 'todo' | 'free',
  questRefId: string,
  questTitle: string,
  domain: LifeDomain,
  pomodoroMode = false
): void {
  if (s.focus.active || !Number.isFinite(durationMin)) return;
  const safeDuration = pomodoroMode
    ? Math.max(30, Math.min(120, Math.round(durationMin / 30) * 30))
    : Math.max(5, Math.min(120, Math.round(durationMin / 5) * 5));
  delete s.focus.breakUntil;
  s.focus.active = {
    durationMin: safeDuration,
    startedAt: Date.now(),
    questRefType,
    questRefId,
    questTitle: questTitle || 'Dungeon Delve',
    domain,
    pomodoroMode,
    campRegionId: s.world.currentRegionId,
  };
}

export function cancelFocusSession(s: HeroSave): void {
  s.focus.active = null;
}

export function completeFocusSession(s: HeroSave): {
  bonus?:TaskBonus;
  ok: boolean;
  xp: number;
  gold: number;
  domainXp: number;
  leveledUp: boolean;
  questCompleted: boolean;
  roomsCleared: number;
  bossDmg: number;
  mechanicImpact: 'weakness' | 'resisted' | 'normal';
} {
  const active = s.focus.active;
  if (!active) {
    return {
      ok: false,
      xp: 0,
      gold: 0,
      domainXp: 0,
      leveledUp: false,
      questCompleted: false,
      roomsCleared: 0,
      bossDmg: 0,
      mechanicImpact: 'normal',
    };
  }
  const elapsedMs = (active.pausedAt ?? Date.now()) - active.startedAt;
  const requiredMs = active.durationMin * 60 * 1000;
  if (elapsedMs < requiredMs - 1500) {
    return {
      ok: false,
      xp: 0,
      gold: 0,
      domainXp: 0,
      leveledUp: false,
      questCompleted: false,
      roomsCleared: 0,
      bossDmg: 0,
      mechanicImpact: 'normal',
    };
  }

  const skillB = getSkillTreeBonuses(s);
  const rankB = getRankBonuses(s);
  const specB = getClassSpecBonuses(s);
  const isPomodoro = Boolean(active.pomodoroMode);
  const roomsCleared = isPomodoro
    ? Math.max(1, Math.round((active.durationMin / 30) * 5))
    : Math.max(1, Math.floor(active.durationMin / 5));

  const baseXp =
    active.durationMin >= 120
      ? 130
      : active.durationMin >= 90
        ? 90
        : active.durationMin >= 50
          ? 45
          : active.durationMin >= 25
            ? 20
            : Math.round(active.durationMin * 0.8);
  const baseGold =
    active.durationMin >= 120
      ? 54
      : active.durationMin >= 90
        ? 36
        : active.durationMin >= 50
          ? 18
          : active.durationMin >= 25
            ? 8
            : Math.max(4, Math.round(active.durationMin * 0.35));
  const chestXp = roomsCleared * 3;
  const chestGold =
    roomsCleared * 2 +
    (active.durationMin >= 120
      ? 16
      : active.durationMin >= 50
        ? 10
        : active.durationMin >= 25
          ? 4
          : 1);

  const domainXp = Math.max(8, Math.round(active.durationMin * 0.65));
  const rawFocusDmg =
    Math.round(Math.max(5, Math.round(active.durationMin * 0.36)) * specB.focusDmgMult * specB.bossDmgMult);
  const focusMech = applyBossMechanicMultiplier(s, rawFocusDmg, {
    source: 'focus',
    domain: active.domain,
  });
  const bossDmg = focusMech.dmg;

  const xpGain =
    Math.round(baseXp * skillB.focusXpMult * rankB.focusXpMult * specB.focusXpMult) +
    chestXp;
  const totalGold = Math.round((baseGold + chestGold) * specB.focusGoldMult);
  const d = today();

  s.focus.active = null;
  s.focus.totalMinutes += active.durationMin;
  recordUse(s,'minutes',today(),active.durationMin);
  s.focus.sessionsCompleted += 1;
  recordCampActivity(s, d, true, active.campRegionId);
  if (active.questRefType === 'free') finishCommission(s, d, active.questRefId, 0);
  recordEntry(s, d, active.questTitle, active.durationMin);
  s.focus.history.unshift({
    id: uid(),
    date: d,
    minutes: active.durationMin,
    domain: active.domain,
    questTitle: active.questTitle,
    xp: xpGain,
  });
  s.focus.history = s.focus.history.slice(0, 60);


  ensureDailyRecord(s, d).focusMinutes += active.durationMin;
  const raidDamage = queueRaid(s, bossDmg, { source: 'focus', minutes: active.durationMin, domain: active.domain }, d);
  strikeWeeklyBoss(
    s,
    bossDmg,
    active.durationMin >= 50 || focusMech.impact === 'weakness',
    `Focus Dungeon ${active.durationMin}m (${roomsCleared} Rooms)`
  );
  grantDomainXp(s, active.domain, domainXp);

  if (s.focus.totalMinutes >= 120) {
    unlockTrophy(s, 'focus-adept');
  }

  let bonus:TaskBonus|undefined;
  let questCompleted = false;
  if (active.questRefType === 'habit' && active.questRefId) {
    const res = completeHabit(s, active.questRefId);
    questCompleted = res.ok;
  } else if (active.questRefType === 'todo' && active.questRefId) {
    const res = completeTodo(s, active.questRefId);
    bonus=res.bonus;
    questCompleted = res.ok;
  }



  const linkedKey=active.questRefType+':'+active.questRefId;
  if (questCompleted && favoredTask(s)===linkedKey) awardCompletionEvent(s,linkedKey);
  const leveledUp = earnRewards(
    s,
    xpGain,
    totalGold,
    `Dungeon Focus ${active.durationMin}m (${roomsCleared} rooms · ${active.questTitle}) · +${xpGain} XP +${totalGold}G · +${raidDamage} DMG`
  );
  return {
    ok: true,
    xp: xpGain,
    gold: totalGold,
    domainXp,
    leveledUp,
    questCompleted, bonus,
    roomsCleared,
    bossDmg: raidDamage,
    mechanicImpact: focusMech.impact,
  };
}

// ============================================================
// ANALYTICS & WEEKLY REVIEW
// ============================================================
export interface AnalyticsReport {
  rangeDays: number;
  dailyCompletions: { date: string; count: number }[];
  previousActiveDays: number;
  totalCompleted: number;
  successRate: number;
  goodDone: number;
  goodDue: number;
  badSlips: number;
  badDue: number;
  focusHours: number;
  focusMinutes: number;
  xpEarned: number;
  hpLost: number;
  heatmap: { date: string; count: number; level: 0 | 1 | 2 | 3 | 4 }[];
  strongestHabits: { id: string; title: string; streak: number; completions: number; rate: number }[];
  weakestHabits: { id: string; title: string; kind: HabitKind; slips: number; completions: number; rate: number }[];
}

export function computeAnalytics(s: HeroSave, period: 'week' | 'month', end = today(), days = period === 'week' ? 7 : 30): AnalyticsReport {

  // Build map combining dailyHistory + real habit doneDates & focus.history
  const countsByDate: Record<string, number> = {};
  const focusByDate: Record<string, number> = {};
  for (const [dt, rec] of Object.entries(s.dailyHistory || {})) {
    countsByDate[dt] = Math.max(countsByDate[dt] || 0, rec.completedTasks || 0);
    focusByDate[dt] = Math.max(focusByDate[dt] || 0, rec.focusMinutes || 0);
  }
  // Reconstruct older records from habit check-offs when daily totals are unavailable.
  for (let i = 0; i < Math.max(35, days * 2); i++) {
    const dt = shiftDate(end, -i);
    if (!s.dailyHistory?.[dt]) {
      const doneOnDay = s.habits.filter((h) => h.kind === 'good' && h.doneDates.includes(dt)).length;
      if (doneOnDay > 0) countsByDate[dt] = doneOnDay;
    }
  }
  for (const f of s.focus?.history || []) {
    if (!s.dailyHistory?.[f.date]) {
      focusByDate[f.date] = (focusByDate[f.date] || 0) + f.minutes;
    }
  }

  let totalCompleted = 0;
  let focusMinutes = 0;
  let xpEarned = 0;
  let hpLost = 0;

  let goodDue = 0;
  let goodDone = 0;
  let badDue = 0;
  let badClean = 0;
  let badSlips = 0;
  let offDaySlips = 0;

  for (let i = 0; i < days; i++) {
    const dt = shiftDate(end, -i);
    const rec = s.dailyHistory?.[dt];
    totalCompleted += countsByDate[dt] || 0;
    focusMinutes += focusByDate[dt] || 0;
    if (rec) {
      xpEarned += rec.xpEarned || 0;
      hpLost += rec.hpLost || 0;
    }

    for (const h of s.habits) {
      if (h.kind === 'good') {
        if (isHabitDue(h, dt)) {
          goodDue += 1;
          if (h.doneDates.includes(dt)) {
            goodDone += 1;
          }
        }
      } else {
        const daySlips = h.slips.filter((sd) => sd === dt).length;
        badSlips += daySlips;
        if (isHabitDue(h, dt)) {
          badDue += 1;
          if (daySlips === 0) {
            badClean += 1;
          } else if (daySlips > 1) {
            offDaySlips += daySlips - 1;
          }
        } else if (daySlips > 0) {
          offDaySlips += daySlips;
        }
      }
    }
  }

  // Weighted habit success rate: good habits done/missed (1.0x) + bad habit clean days vs slips (1.25x)
  const GOOD_WEIGHT = 1.0;
  const BAD_WEIGHT = 1.25;
  const maxHabitPoints = goodDue * GOOD_WEIGHT + badDue * BAD_WEIGHT;
  const earnedHabitPoints =
    goodDone * GOOD_WEIGHT + badClean * BAD_WEIGHT - offDaySlips * BAD_WEIGHT;
  const successRate =
    maxHabitPoints > 0
      ? Math.max(0, Math.min(100, Math.round((earnedHabitPoints / maxHabitPoints) * 100)))
      : 0;

  // Heatmap always shows 28 or 35 days neatly (5 weeks = 35 days)
  const heatmapDays = 35;
  const heatmap: AnalyticsReport['heatmap'] = [];
  for (let i = heatmapDays - 1; i >= 0; i--) {
    const dt = shiftDate(end, -i);
    const count = (countsByDate[dt] || 0) + ((focusByDate[dt] || 0) > 0 ? 1 : 0);
    const level: 0 | 1 | 2 | 3 | 4 =
      count === 0 ? 0 : count === 1 ? 1 : count <= 3 ? 2 : count <= 5 ? 3 : 4;
    heatmap.push({ date: dt, count, level });
  }

  const habitStats = s.habits.map((h) => {
    let due = 0;
    let hits = 0;
    let slips = 0;
    for (let i = 0; i < days; i++) {
      const dt = shiftDate(end, -i);
      if (isHabitDue(h, dt)) {
        due += 1;
        if (h.kind === 'good') {
          if (h.doneDates.includes(dt)) hits += 1;
          else slips += 1;
        } else {
          if (!h.slips.includes(dt)) hits += 1;
          else slips += 1;
        }
      }
    }
    const rate = due > 0 ? Math.round((hits / due) * 100) : h.kind === 'good' ? 0 : 100;
    return { id: h.id, title: h.title, kind: h.kind, streak: h.streak, completions: hits, slips, rate, due };
  });

  const strongestHabits = [...habitStats]
    .sort((a, b) => b.rate - a.rate || b.streak - a.streak)
    .slice(0, 3);
  const weakestHabits = habitStats
    .filter((h) => h.due > 0 && (h.slips > 0 || h.rate < 100))
    .sort((a, b) => a.rate - b.rate || b.slips - a.slips)
    .slice(0, 4);

  const dailyCompletions = Array.from({ length: days }, (_, index) => {
    const date = shiftDate(end, index - days + 1);
    return { date, count: countsByDate[date] || 0 };
  });
  const previousActiveDays = Array.from({ length: days }, (_, index) => shiftDate(end, -days - index))
    .filter((date) => countsByDate[date] > 0).length;

  return {
    rangeDays: days,
    dailyCompletions,
    previousActiveDays,
    totalCompleted,
    successRate,
    goodDone,
    goodDue,
    badSlips,
    badDue,
    focusHours: Number((focusMinutes / 60).toFixed(1)),
    focusMinutes,
    xpEarned,
    hpLost,
    heatmap,
    strongestHabits,
    weakestHabits,
  };
}

export function getWeeklyReviewSummary(s: HeroSave, offset = 0) {
  const now = today();
  const weekday = new Date(now + 'T12:00:00').getDay() || 7;
  const monday = shiftDate(now, 1 - weekday + offset * 7);
  const sunday = shiftDate(monday, 6);
  const end = offset === 0 ? now : sunday;
  const days = offset === 0 ? weekday : 7;
  const analytics = computeAnalytics(s, 'week', end, days);
  const weekKey = getIsoWeekKey(monday);
  const previous = s.weeklyReview.pastReviews.find(r => r.weekKey === weekKey);
  const reviewDays = Array.from({ length: days }, (_, index) => shiftDate(monday, index));
  const minimalDone = s.habits.reduce((total, habit) => total + (habit.kind === 'good'
    ? reviewDays.filter((day) => isHabitDue(habit, day) && habit.doneDates.includes(day) && habit.minimalDates?.includes(day)).length
    : 0), 0);
  const wb = s.weeklyBoss;
  return {
    weekKey, monday, sunday, end, days,
    alreadyReviewed: s.weeklyReview?.lastReviewedWeek === weekKey,
    questsDone: previous && offset ? previous.questsDone : analytics.totalCompleted,
    focusMinutes: analytics.focusMinutes,
    hpLost: previous && offset ? previous.hpLost : analytics.hpLost,
    successRate: offset ? previous?.successRate ?? analytics.successRate : analytics.successRate,
    goodDone: analytics.goodDone,
    minimalDone,
    fullHabitsDone: analytics.goodDone - minimalDone,
    goodDue: analytics.goodDue,
    badSlips: analytics.badSlips,
    badDue: analytics.badDue,
    bossDmg: wb.weekKey === weekKey ? wb.damageDealt : s.weeklyReview.damage?.[weekKey] ?? previous?.bossDmg ?? 0,
    bossDefeated: wb.hp === 0,
    bossNeedsEvaluation: !offset && wb.weekKey === weekKey && !wb.evaluated && wb.damageDealt > 0 && (isSunday() || wb.hp === 0),
    currentGoals: previous?.goals ?? (weekKey === s.weeklyReview.lastReviewedWeek ? s.weeklyReview.nextWeekGoals : []),
  };
}

export interface MerlinWeeklyInsight {
  hasData: boolean;
  weakestDayIndex: number | null;
  weakestDayName: string;
  weakestDayRate: number;
  overallRate: number;
  targetHabitTitle: string | null;
  targetHabitSlot: TimeOfDay | null;
  headline: string;
  analysis: string;
  actionTip: string;
}

const WEEKDAY_NAMES_DE = [
  'Sonntag',
  'Montag',
  'Dienstag',
  'Mittwoch',
  'Donnerstag',
  'Freitag',
  'Samstag',
];
const WEEKDAY_NAMES_EN = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export function getMerlinWeeklyInsight(s: HeroSave, lang: AppLanguage = 'en', review?: { end: string; days: number }): MerlinWeeklyInsight {
  const de = lang === 'de';
  const end = review?.end ?? today();
  const dayDue = [0, 0, 0, 0, 0, 0, 0];
  const dayHits = [0, 0, 0, 0, 0, 0, 0];
  const habitMissesByDow: Record<string, number>[] = [{}, {}, {}, {}, {}, {}, {}];

  let totalDue = 0;
  let totalHits = 0;

  for (let i = review ? 0 : 1; i < (review?.days ?? 29); i++) {
    const dt = shiftDate(end, -i);
    const dow = new Date(`${dt}T12:00:00`).getDay();
    for (const h of s.habits) {
      if (!isHabitDue(h, dt)) continue;
      dayDue[dow] += 1;
      totalDue += 1;
      if (h.kind === 'good') {
        if (h.doneDates.includes(dt)) {
          dayHits[dow] += 1;
          totalHits += 1;
        } else {
          habitMissesByDow[dow][h.id] = (habitMissesByDow[dow][h.id] || 0) + 1;
        }
      } else {
        if (!h.slips.includes(dt)) {
          dayHits[dow] += 1;
          totalHits += 1;
        } else {
          habitMissesByDow[dow][h.id] = (habitMissesByDow[dow][h.id] || 0) + 1;
        }
      }
    }
  }

  if (s.habits.length === 0 || totalDue < 3) {
    return {
      hasData: false,
      weakestDayIndex: null,
      weakestDayName: '',
      weakestDayRate: 0,
      overallRate: totalDue > 0 ? Math.round((totalHits / totalDue) * 100) : 0,
      targetHabitTitle: null,
      targetHabitSlot: null,
      headline: de ? 'Merlins Wochen-Analyse startet bald' : "Merlin's Weekly Analysis",
      analysis: de
        ? 'Sobald ein paar Tage in deiner Heatmap gesammelt sind, erkenne ich automatisch deinen schwächsten Wochentag.'
        : 'Once a few days are logged in your heatmap, I will automatically pinpoint your weakest weekday.',
      actionTip: de
        ? 'Erledige heute 1–2 Gewohnheiten und schau nächste Woche wieder rein!'
        : 'Complete 1–2 habits today to start feeding your weekly pattern.',
    };
  }

  const minDueThreshold = !review && totalDue >= 12 ? 2 : 1;
  let weakestDow = -1;
  let weakestRate = 101;
  let maxMissesOnWeakest = -1;

  for (let dow = 0; dow < 7; dow++) {
    if (dayDue[dow] < minDueThreshold) continue;
    const rate = Math.round((dayHits[dow] / dayDue[dow]) * 100);
    const misses = dayDue[dow] - dayHits[dow];
    if (rate < weakestRate || (rate === weakestRate && misses > maxMissesOnWeakest)) {
      weakestRate = rate;
      weakestDow = dow;
      maxMissesOnWeakest = misses;
    }
  }

  if (weakestDow === -1) {
    weakestDow = 1;
    weakestRate = 100;
  }

  const overallRate = Math.round((totalHits / Math.max(1, totalDue)) * 100);
  const dayName = de ? WEEKDAY_NAMES_DE[weakestDow] : WEEKDAY_NAMES_EN[weakestDow];

  // Find the habit that stumbled most often on that weakest weekday
  const dowMissEntries = Object.entries(habitMissesByDow[weakestDow]).sort((a, b) => b[1] - a[1]);
  let targetHabit = dowMissEntries.length > 0 ? s.habits.find((h) => h.id === dowMissEntries[0][0]) || null : null;
  const missesCount = dowMissEntries.length > 0 ? dowMissEntries[0][1] : 0;

  if (!targetHabit) {
    targetHabit =
      [...s.habits].sort((a, b) => (a.priority === 'A' ? -1 : b.priority === 'A' ? 1 : 0))[0] || null;
  }

  if (weakestRate >= 85) {
    return {
      hasData: true,
      weakestDayIndex: weakestDow,
      weakestDayName: dayName,
      weakestDayRate: weakestRate,
      overallRate,
      targetHabitTitle: targetHabit?.title || null,
      targetHabitSlot: targetHabit?.timeOfDay || null,
      headline: de
        ? `Starke Konstanz · ${overallRate}% über 4 Wochen`
        : `Rock-solid consistency · ${overallRate}% over 4 weeks`,
      analysis: de
        ? `Selbst dein schwächster Wochentag (${dayName}) hält starke ${weakestRate}% Erfolgsquote.`
        : `Even your toughest weekday (${dayName}) holds a strong ${weakestRate}% completion rate.`,
      actionTip: de
        ? targetHabit
          ? `Perfekter Zeitpunkt, um „${targetHabit.title}“ am ${dayName} mit einem kurzen Fokus-Dungeon zu verknüpfen.`
          : `Halte diesen Rhythmus bei — deine Serie ist auf bestem Weg!`
        : targetHabit
          ? `Great moment to pair "${targetHabit.title}" on ${dayName} with a short Focus Dungeon run.`
          : `Keep this rhythm rolling — your streak defense is rock solid!`,
    };
  }

  let actionTip: string;
  if (targetHabit) {
    const slot = targetHabit.timeOfDay || 'any';
    if (targetHabit.kind === 'bad') {
      actionTip = de
        ? `Tipp: Lege am ${dayName} schon vorab eine leichte Ersatz-Gewohnheit fest, bevor der Trigger für „${targetHabit.title}“ zuschlägt.`
        : `Tip: On ${dayName}, prepare a quick replacement routine before "${targetHabit.title}" triggers.`;
    } else if (slot === 'evening' || slot === 'any') {
      actionTip = de
        ? `Tipp: Schieb „${targetHabit.title}“ am ${dayName} auf den Morgen oder starte dafür direkt einen 15m-Fokus-Run.`
        : `Tip: Shift "${targetHabit.title}" to the morning on ${dayName} or clear it in a quick 15m Focus run.`;
    } else {
      actionTip = de
        ? `Tipp: Pinned dir „${targetHabit.title}“ am ${dayName} auf das Tagesbrett und halbiere notfalls die Einstiegshürde.`
        : `Tip: Pin "${targetHabit.title}" to your Daily Board on ${dayName} and shrink the starting step if needed.`;
    }
  } else {
    actionTip = de
      ? `Tipp: Schieb deine schwerste Gewohnheit am ${dayName} direkt in die ersten 30 Minuten nach dem Aufstehen.`
      : `Tip: Move your hardest habit on ${dayName} into the first 30 minutes of your day.`;
  }

  return {
    hasData: true,
    weakestDayIndex: weakestDow,
    weakestDayName: dayName,
    weakestDayRate: weakestRate,
    overallRate,
    targetHabitTitle: targetHabit?.title || null,
    targetHabitSlot: targetHabit?.timeOfDay || null,
    headline: de
      ? `Schwachpunkt erkannt: ${dayName} (${weakestRate}%)`
      : `Weakest weekday spotted: ${dayName} (${weakestRate}%)`,
    analysis: de
      ? targetHabit && missesCount > 0
        ? `Am ${dayName} bricht deine Serie am häufigsten ein — „${targetHabit.title}“ wurde dort in den letzten 4 Wochen ${missesCount}× verpasst.`
        : `Am ${dayName} sinkt deine Erfolgsquote in den letzten 4 Wochen auf ${weakestRate}% (Durchschnitt: ${overallRate}%).`
      : targetHabit && missesCount > 0
        ? `${dayName} is where your streak slips most often — "${targetHabit.title}" was missed ${missesCount}× there over the past 4 weeks.`
        : `${dayName} dips to ${weakestRate}% consistency over the past 4 weeks (vs ${overallRate}% overall).`,
    actionTip,
  };
}

export function dismissMerlinWeeklyTip(s: HeroSave): void {
  s.merlinWeeklyTipDismissedWeek = getIsoWeekKey();
}

export function submitWeeklyReview(s: HeroSave, goals: string[]): { ok: boolean; xp: number; gold: number; leveledUp: boolean } {
  if (!isSunday()) {
    return { ok: false, xp: 0, gold: 0, leveledUp: false };
  }
  const cleanGoals = goals.map((g) => g.trim()).filter(Boolean).slice(0, 3);
  const summary = getWeeklyReviewSummary(s);
  const firstTime = s.weeklyReview.lastReviewedWeek !== summary.weekKey;
  s.weeklyReview.lastReviewedWeek = summary.weekKey;
  s.weeklyReview.nextWeekGoals = cleanGoals;
  s.weeklyReview.pastReviews = [
    {
      weekKey: summary.weekKey,
      successRate: summary.successRate,
      questsDone: summary.questsDone,
      focusMinutes: summary.focusMinutes,
      hpLost: summary.hpLost,
      bossDmg: summary.bossDmg,
      goals: cleanGoals,
    },
    ...(s.weeklyReview.pastReviews || []).filter((r) => r.weekKey !== summary.weekKey),
  ].slice(0, 12);

  if (firstTime) {
    const leveledUp = earnRewards(s, 35, 25, `Weekly Review Complete · +35 XP +25 Gold`);
    return { ok: true, xp: 35, gold: 25, leveledUp };
  }
  return { ok: true, xp: 0, gold: 0, leveledUp: false };
}

// ============================================================
// CHALLENGES, PETS, SHOP, SKILLS & DAY ROLLOVER
// ============================================================
export function joinDailyChallenge(s: HeroSave, id: string): boolean {
  const dc = syncDailyChallenges(s);
  const entry = dc.entries.find((e) => e.id === id);
  const def = DAILY_CHALLENGE_POOL.find((d) => d.id === id);
  if (!entry || !def || entry.joined) return false;
  entry.joined = true;
  earnRewards(s, 0, def.joinGold, `Accepted Daily Challenge: ${def.name} · +${def.joinGold} Gold`);
  return true;
}

export function claimDailyChallenge(
  s: HeroSave,
  id: string
): { ok: boolean; leveledUp: boolean } {
  const dc = syncDailyChallenges(s);
  const entry = dc.entries.find((e) => e.id === id);
  const def = DAILY_CHALLENGE_POOL.find((d) => d.id === id);
  if (!entry || !def || !entry.done || entry.claimed) {
    return { ok: false, leveledUp: false };
  }
  entry.claimed = true;
  s.dailyChallengesCompletedCount = (s.dailyChallengesCompletedCount || 0) + 1;
  const leveledUp = earnRewards(
    s,
    def.completionXP,
    def.completionGold,
    `Daily Challenge Complete: ${def.name} · +${def.completionXP} XP +${def.completionGold}G`
  );
  return { ok: true, leveledUp };
}

export function joinWeeklyChallenge(s: HeroSave, id: string): boolean {
  const wc = syncWeeklyChallenges(s);
  const entry = wc.entries.find((e) => e.id === id);
  const def = WEEKLY_CHALLENGE_POOL.find((d) => d.id === id);
  if (!entry || !def || entry.joined) return false;
  entry.joined = true;
  earnRewards(s, 0, def.joinGold, `Joined Weekly Challenge: ${def.name} · +${def.joinGold} Gold`);
  return true;
}

export function claimWeeklyChallenge(
  s: HeroSave,
  id: string
): { ok: boolean; leveledUp: boolean } {
  const wc = syncWeeklyChallenges(s);
  const entry = wc.entries.find((e) => e.id === id);
  const def = WEEKLY_CHALLENGE_POOL.find((d) => d.id === id);
  if (!entry || !def || !entry.done || entry.claimed) {
    return { ok: false, leveledUp: false };
  }
  entry.claimed = true;
  s.weeklyChallengesCompletedCount = (s.weeklyChallengesCompletedCount || 0) + 1;
  const leveledUp = earnRewards(
    s,
    def.completionXP,
    def.completionGold,
    `Weekly Challenge Complete: ${def.name} · +${def.completionXP} XP +${def.completionGold}G`
  );
  return { ok: true, leveledUp };
}

export function getOnboardingTasks(s: HeroSave): { id: string; title: string; hint: string; done: boolean }[] {
  return [
    {
      id: 'create-task',
      title: 'Create your first task',
      hint: 'Add a Habit or To-Do',
      done: s.habits.length > 0 || s.todos.length > 0,
    },
    {
      id: 'complete-task',
      title: 'Complete your first task',
      hint: 'Check off a Habit or To-Do',
      done: s.habitChecks + s.todoChecks > 0,
    },
    {
      id: 'buy-gear',
      title: 'Purchase a piece of equipment',
      hint: 'Buy any gear in Realm → Market',
      done: s.gearPurchasedCount > 0 || s.owned.length > 1,
    },
  ];
}


export function claimOnboardingReward(save: HeroSave) {
  if (save.onboardingRewardClaimed || !getOnboardingTasks(save).every(({ done }) => done)) return false;
  save.onboardingRewardClaimed = true;
  earnRewards(save, 100, 75, 'Onboarding Complete · +100 XP · +75 Gold');
  return true;
}

export function saleGold(cost: number) {
  return Math.floor(cost / 2);
}

export function sellMarketItem(s: HeroSave, id: string): number {
  const gear = ITEMS.find(item => item.id === id);
  const cosmetic = COSMETICS.find(item => item.id === id);
  const backdrop = AVATAR_BACKDROPS.find(item => item.id === id);
  const item = gear ?? cosmetic ?? backdrop;
  const inventory = gear ? s.owned : cosmetic ? s.ownedCosmetics : s.ownedBackdrops;
  if (!item || !inventory?.includes(id) || item.cost <= 0) return 0;

  if (gear) {
    if (s.equipped[gear.slot] === id) {
      delete s.equipped[gear.slot];
    }
    if (s.costume[gear.slot] === id) delete s.costume[gear.slot];
  }
  if (cosmetic && s.activeCosmetics[cosmetic.type] === id) delete s.activeCosmetics[cosmetic.type];
  if (backdrop && AVATAR_BACKDROPS[s.avatar.bg - LEGACY_BACKDROP_COUNT]?.id === id) {
    s.avatar.bg = LEGACY_BACKDROP_COUNT;
  }
  inventory.splice(inventory.indexOf(id), 1);
  const gold = saleGold(item.cost);
  s.gold += gold;
  addLog(s, `Sold ${item.name} (+${gold} Gold)`);
  return gold;
}

export function getMerlinMarketQuote(s: HeroSave, lang: AppLanguage = 'en'): string {
  const heroMaxHp = maxHp(s.level);
  const currentBoss = getCurrentBossDef(s);
  const isDe = lang === 'de';

  if (s.hp <= Math.floor(heroMaxHp * 0.4)) {
    return isDe
      ? 'Du siehst angeschlagen aus, Reisender. **Ein Heiltrank** rettet heute deinen Streak.'
      : "You're looking battered, traveler. **A Healing Elixir** might save your streak tonight.";
  }
  if ((s.world?.merchantDiscountPct || 0) > 0) {
    return isDe
      ? 'Ah, ein Karawanen-Gutschein! Dein nächster Kauf ist heute **20 % günstiger**.'
      : 'Ah, a Caravan Voucher! Your next purchase in my market is **20% off**.';
  }
  if (s.bossHp <= 45) {
    return isDe
      ? `${currentBoss.name} wankt bereits! Ein **Kopfgeldbrief oder Angriffs-Spruch** könnte den Sieg bringen.`
      : `${currentBoss.name} is staggering! A **Bounty Writ or Attack Scroll** could finish it tonight.`;
  }
  if (s.gold >= 100) {
    return isDe
      ? 'Ein schwerer Goldbeutel! Lust auf eine **Geheimtruhe**?'
      : 'A heavy purse! Feeling lucky with a **Mystery Chest**?';
  }
  if (s.level >= 8) {
    return isDe
      ? `Meister ${s.name} — in deine Hände gehören nur noch die **feinsten Relikte**.`
      : `Master ${s.name} — only the **finest relics** in my stall are worthy of you now.`;
  }
  return isDe
    ? `Willkommen an meinem Stand, ${s.name}. Was möchtest du **kaufen oder verkaufen**?`
    : `Welcome to my stall, ${s.name}. What would you like to **buy or sell**?`;
}

export function ensureValidClassWeapon(s: HeroSave): void {
  const starterId = getStarterWeaponId(s.className);
  if (!s.owned.includes(starterId)) {
    s.owned.unshift(starterId);
  }
  const eqWeapon = s.equipped.Weapon ? ITEMS.find((x) => x.id === s.equipped.Weapon) : undefined;
  if (s.equipped.Weapon && (!eqWeapon || eqWeapon.slot !== 'Weapon' || !isGearAllowedForClass(eqWeapon, s.className))) {
    delete s.equipped.Weapon;
  }
  const cosWeapon = s.costume.Weapon ? ITEMS.find((x) => x.id === s.costume.Weapon) : undefined;
  if (cosWeapon && !isGearAllowedForClass(cosWeapon, s.className)) {
    delete s.costume.Weapon;
  }
}

export function switchHeroClass(s: HeroSave, cls: ClassName): void {
  s.classProgress[s.className] = Math.max(s.classProgress[s.className] || 1, s.level);
  s.className = cls;
  ensureValidClassWeapon(s);
  addLog(s, `Switched class to ${cls}`);
}

export function setTodoResetMode(s: HeroSave, mode: TodoResetMode): void {
  s.todoResetMode = mode;
}

export function buyItem(s: HeroSave, id: string): boolean {
  const i = ITEMS.find((x) => x.id === id);
  if (!i || i.cost <= 0 || s.owned.includes(id)) return false;
  if (i.seasonal && i.seasonal !== getActiveSeason()) return false;
  if (!isGearAllowedForClass(i, s.className)) return false;
  const finalCost = getDiscountedCost(s, i.cost);
  if (s.gold < finalCost) return false;
  s.gold -= finalCost;
  consumeShopDiscount(s);
  s.owned.push(id);
  s.gearPurchasedCount++;
  addLog(s, `Purchased ${i.name}`);
  return true;
}

export function equipGear(s: HeroSave, id: string, cosmetic = false): boolean {
  const item = ITEMS.find((x) => x.id === id);
  if (!item || !s.owned.includes(id)) return false;
  if (!isGearAllowedForClass(item, s.className)) return false;
  if (cosmetic) {
    s.costume[item.slot] = id;
  } else {
    s.equipped[item.slot] = id;
  }
  if (item.slot === 'Eyewear') {
    if (s.avatar.hiddenEyewear === id) delete s.avatar.hiddenEyewear;
    if (cosmetic === Boolean(s.costumeMode)) s.avatar.glasses = 0;
  }
  addLog(s, `${item.name} equipped ${cosmetic ? 'as vanity' : 'for battle'}`);
  return true;
}

export function unequipSlot(s: HeroSave, slot: keyof HeroSave['equipped'], cosmetic = false): void {
  if (slot === 'Eyewear') {
    const current = (cosmetic ? s.costume : s.equipped).Eyewear;
    if (current === s.avatar.hiddenEyewear) delete s.avatar.hiddenEyewear;
    else if (cosmetic === Boolean(s.costumeMode)) s.avatar.glasses = 0;
  }
  if (cosmetic) {
    delete s.costume[slot];
  } else {
    delete s.equipped[slot];
  }
}

export function buyCityBuilding(s: HeroSave, id: string): boolean {
  const b = CITY_BUILDINGS.find((x) => x.id === id);
  if (!b || !s.guild.name) return false;
  const level = s.guild.buildings[id] || 0;
  const cost = b.base + level * 25;
  if (s.guild.xp < cost) return false;
  s.guild.xp -= cost;
  s.guild.buildings[id] = level + 1;
  addLog(s, `${b.name} upgraded to Level ${level + 1}`);
  return true;
}

// Daily attacks and instant skills share the same damage and victory handling.
function strikeCampBoss(s: HeroSave, dmg: number, day: string, source: string, cleanOathDmg = 0) {
  let leveledUp = false;
  let bossDefeated: string | null = null;
  let milestoneChestLoot: string | null = null;
  let storyCutsceneId: string | null = null;
  let storyCutsceneArcId: WorldMapId | null = null;
  let storyTrophyUnlocked: string | null = null;
  const damageDealt = Math.min(dmg, s.bossHp);
  s.bossHp -= damageDealt;
  s.combatLog.unshift({
    id: uid(),
    day,
    text: `${source} struck for ${damageDealt} damage${cleanOathDmg > 0 ? ` (+${cleanOathDmg} Purification Oath)` : ''}`,
    type: 'hit',
  });
  if (s.bossHp === 0) {
    const vanquished = getCurrentBossDef(s);
    const activeArc = getActiveStoryArc(s);
    bossDefeated = vanquished.name;
    const bounty = s.village?.bounty;
    if (bounty && bounty.name === vanquished.name) bounty.defeated = true;
    const work = s.encounter;
    if (work?.started) {
      (s.bossHistory ??= []).unshift({
        name: vanquished.name, date: day, days: Math.max(1, 1 + dayBetween(work.started, day)),
        minutes: work.minutes, sessions: work.sessions, habits: work.habits,
        tasks: work.tasks, partial: work.partial,
      });
    }
    s.bossWins++;
    const daily = ensureDailyRecord(s,day);
    daily.campaignWins = (daily.campaignWins ?? 0) + 1;
    recordUse(s,'bosses',day);
    s.bossBonusMaxHp = 0;
    s.bossEnrageCount = 0;
    s.bossHealedTotal = 0;
    unlockTrophy(s, 'boss-slayer');
    if (s.guild.name) s.guild.xp += 45;
    if (earnRewards(s, 65, 55, `${vanquished.name} defeated!`)) {
      leveledUp = true;
    }
    addChallengeProgress(s, 'boss');

    // Advance Map-Linked Story Arc if defeating a Campaign Stage Boss
    if (activeArc.stage) {
      if (!s.storyArc) s.storyArc = defaultStoryArcState();
      const nextStageIdx = activeArc.stageIndex + 1;
      s.storyArc.stageByArc[activeArc.arc.id] = nextStageIdx;

      if (nextStageIdx >= activeArc.arc.stages.length) {
        if (!s.storyArc.completedArcs.includes(activeArc.arc.id)) {
          s.storyArc.completedArcs.push(activeArc.arc.id);
          if (
            earnRewards(
              s,
              activeArc.arc.rewardXp,
              activeArc.arc.rewardGold,
              `Chapter ${activeArc.arc.chapterNumeral} Complete: ${activeArc.arc.titleEn}!`
            )
          ) {
            leveledUp = true;
          }
          unlockTrophy(s, activeArc.arc.rewardTrophyId);
          storyTrophyUnlocked = activeArc.arc.rewardTrophyId;
        }
        storyCutsceneId = `victory:${activeArc.arc.id}`;
        storyCutsceneArcId = activeArc.arc.id;

        const mapIndex = WORLD_MAPS.findIndex(({ id }) => id === activeArc.arc.id);
        const nextMapId = WORLD_MAPS[mapIndex + 1]?.id;
        if (nextMapId && isMapUnlocked(s, nextMapId) && !s.storyArc.completedArcs.includes(nextMapId)) {
          s.storyArc.activeArcId = nextMapId;
        }
      } else {
        storyCutsceneId = activeArc.arc.stages[nextStageIdx].id;
        storyCutsceneArcId = activeArc.arc.id;
      }
    } else {
      s.bossRotationIndex = (s.bossRotationIndex ?? (s.bossWins - 1)) + 1;
    }

    // Boss Milestone Chest every 3rd victory
    if (s.bossWins % 3 === 0) {
      const unownedGear = ITEMS.filter(
        (g) => !g.seasonal && g.cost > 0 && !s.owned.includes(g.id) && isGearAllowedForClass(g, s.className)
      );
      if (unownedGear.length > 0) {
        const picked = unownedGear[Math.floor(Math.random() * unownedGear.length)];
        s.owned.push(picked.id);
        s.gearPurchasedCount++;
        milestoneChestLoot = `${picked.name} (${picked.rarity})`;
        addLog(s, `Boss Milestone Chest (#${s.bossWins}): Unlocked ${picked.name}!`);
      } else {
        s.gold += 50;
        milestoneChestLoot = '+50 Gold';
        addLog(s, `Boss Milestone Chest (#${s.bossWins}): +50 Gold!`);
      }
      s.combatLog.unshift({
        id: uid(),
        day,
        text: `Boss Milestone Chest (#${s.bossWins}): ${milestoneChestLoot}`,
        type: 'victory',
      });
    }

    const nextBoss = getCurrentBossDef(s);
    resumeBattle(s);
    s.combatLog.unshift({
      id: uid(),
      day,
      text: `${vanquished.name} vanquished! ${nextBoss.name} approaches.`,
      type: 'victory',
    });
  }

  s.combatLog = s.combatLog.slice(0, 50);
  return { damageDealt, leveledUp, bossDefeated, milestoneChestLoot, storyCutsceneId, storyCutsceneArcId, storyTrophyUnlocked };
}

export function useClassSkill(s: HeroSave, index: number): { ok: boolean; msg: string } {
  if (s.level < 10) return { ok: false, msg: 'Unlocks at Level 10' };
  const skill = CLASS_SKILLS[s.className][index];
  if (!skill || s.mp < skill[1]) return { ok: false, msg: 'Not enough MP' };
  const cls = s.className;
  const attack = cls === 'Bowman' || (cls === 'Knight' ? index === 1 : (cls === 'Mage' || cls === 'Rogue') && index === 0);
  if (attack && !s.encounter?.started) {
    return { ok: false, msg: s.language === 'de' ? 'Schließe zuerst die Boss-Vorbereitung ab.' : 'Complete boss preparation first.' };
  }
  s.mp -= skill[1];
  const st = calcStats(s);
  const specB = getClassSpecBonuses(s);
  let skillDmg = 0;
  if (cls === 'Knight') {
    if (index === 0) s.protection += 8;
    else skillDmg = 20 + Math.floor(st.str / 3);
  } else if (cls === 'Mage') {
    if (index === 0) skillDmg = 32 + Math.floor(st.int / 2);
    else s.mp = Math.min(maxMp(s.level), s.mp + 8);
  } else if (cls === 'Healer') {
    if (index === 0) s.hp = Math.min(maxHp(s.level), s.hp + 14 + Math.floor(st.int / 2));
    else s.protection += 10;
  } else if (cls === 'Rogue') {
    if (index === 0) skillDmg = 25 + Math.floor(st.agi / 3);
    else s.gold += 10;
  } else if (cls === 'Bowman') {
    skillDmg = index === 0 ? 24 + Math.floor(st.agi / 3) : 14;
    if (index === 1) earnRewards(s, 2, 0);
  }
  if (skillDmg > 0) {
    const boosted = Math.round(skillDmg * specB.skillDmgMult);
    const day = today();
    const damage = applyBossMechanicMultiplier(s, boosted, { source: 'skill' }).dmg;
    const hit = strikeCampBoss(s, raidDamageAmount(s, damage, day), day, skill[0]);
    const msg = hit.bossDefeated
      ? `${hit.bossDefeated} ${s.language === 'de' ? 'besiegt' : 'defeated'}!`
      : `${skill[0]} · −${hit.damageDealt} Boss HP`;
    addLog(s, msg);
    return { ok: true, msg };
  }
  addLog(s, `${skill[0]} activated`);
  return { ok: true, msg: `${skill[0]} cast!` };
}

export interface DayResolutionSummary {
  daysProcessed: number;
  damageDealt: number;
  damageTaken: number;
  healed: number;
  cleanBonusGold: number;
  cleanXpEarned: number;
  bossDefeated: string | null;
  bossNameBefore: string;
  bossWinsBefore: number;
  bossRotationBefore: number;
  bossArtBefore: BossArtKind;
  bossHpBefore: number;
  bossHpAfter: number;
  bossMaxHpBefore: number;
  bossHealedAmount: number;
  bossFortifiedAmount: number;
  todosResetCount: number;
  firstMissForgivenCount: number;
  doubleMissedCount: number;
  rankXpLost: number;
  rankUpToIndex: number | null;
  milestoneChestLoot: string | null;
  storyCutsceneId: string | null;
  storyCutsceneArcId: WorldMapId | null;
  storyTrophyUnlocked: string | null;
  leveledUp: boolean;
  fainted: boolean;
}

export function resolveDays(s: HeroSave, targetDay = today(), forceSingleDay = false): DayResolutionSummary | null {
  const rawElapsed = dayBetween(s.lastDay, targetDay);
  const elapsed = forceSingleDay ? Math.max(1, rawElapsed) : rawElapsed;
  if (elapsed <= 0 || (forceSingleDay && rawElapsed <= 0 && s.dailyHistory?.[targetDay]?.resolved)) return null;

  const bossWinsBefore = s.bossWins;
  const bossRotationBefore = s.bossRotationIndex ?? bossWinsBefore;
  const bossDefBefore = getCurrentBossDef(s);
  const bossNameBefore = bossDefBefore.name;
  const bossArtBefore = bossDefBefore.art;
  const bossHpBefore = s.bossHp;
  const bossMaxHpBefore = getCurrentBossMaxHp(s);
  const highestRankBefore = s.highestRankIndex ?? getRankIndexForXp(getHeroRankXp(s));

  const clamped = Math.min(elapsed, 366);
  const skillB = getSkillTreeBonuses(s);
  const rankB = getRankBonuses(s);
  const specB = getClassSpecBonuses(s);
  let totalDealt = 0;
  let totalTaken = 0;
  let totalHealed = 0;
  let cleanBonusGold = 0;
  let cleanXpEarned = 0;
  let bossDefeated: string | null = null;
  let bossHealedAmount = 0;
  let bossFortifiedAmount = 0;
  let milestoneChestLoot: string | null = null;
  let storyCutsceneId: string | null = null;
  let storyCutsceneArcId: WorldMapId | null = null;
  let storyTrophyUnlocked: string | null = null;
  let firstMissForgivenCount = 0;
  let totalDoubleMissedCount = 0;
  let totalRankXpLost = 0;
  let leveledUp = false;
  let daysApplied = 0;

  for (let n = 0; n < clamped; n++) {
    const day = forceSingleDay && rawElapsed <= 0 ? targetDay : shiftDate(s.lastDay, n);
    const record = ensureDailyRecord(s, day);
    if (record.resolved) continue;
    record.resolved = true;
    record.habitPlan = s.habits.filter(h => isHabitDue(h, day)).map(({id, kind}) => ({id, kind}));
    daysApplied += 1;

    const doneGood = s.habits.filter((h) => h.kind === 'good' && isHabitDue(h, day) && h.doneDates.includes(day));
    for (const h of doneGood) {
      h.consecutiveMisses = 0;
    }

    const missed = s.habits.filter((h) => h.kind === 'good' && isHabitDue(h, day) && !h.doneDates.includes(day));
    const clean = s.habits.filter((h) => h.kind === 'bad' && isHabitDue(h, day) && !h.slips.includes(day));
    const activeBossForDay = getCurrentBossDef(s);
    const cleanOathDmg = activeBossForDay.mechanic === 'clean-oath' && clean.length > 0 ? clean.length * 14 : 0;
    const dmg = s.encounter?.started && (s.encounter.partial || day >= s.encounter.started)
      ? (daysApplied === 1 ? s.damageQueued : 0) + cleanOathDmg : 0;
    if (daysApplied === 1) s.damageQueued = 0;

    let dayDoubleMissed = 0;
    for (const h of missed) {
      h.streak = 0;
      h.consecutiveMisses = (h.consecutiveMisses || 0) + 1;
      if (h.consecutiveMisses >= 2) {
        dayDoubleMissed += 1;
      } else {
        firstMissForgivenCount += 1;
      }
    }
    totalDoubleMissedCount += dayDoubleMissed;

    const totalProtection =
      s.protection + skillB.rolloverBlock + rankB.rolloverBlock + specB.rolloverBlock;
    // Never Miss Twice: 1st miss = 0 HP / 0 boss punish; 2nd+ consecutive miss = exact slipPenalty (5 HP or 3 HP) + +18 boss heal/fortify + Rank XP pullback
    const defend =
      dayDoubleMissed > 0
        ? Math.max(0, dayDoubleMissed * skillB.slipPenalty - totalProtection)
        : 0;
    s.hp = Math.max(0, s.hp - defend);
    totalTaken += defend;
    if (defend > 0) {
      ensureDailyRecord(s, day).hpLost += defend;
    }
    if (dayDoubleMissed > 0) {
      const rankDrop = dayDoubleMissed * getRankSlipPenalty(s);
      const curRankXp = getHeroRankXp(s);
      const actualDrop = Math.min(curRankXp, rankDrop);
      s.rankXp = Math.max(0, curRankXp - rankDrop);
      totalRankXpLost += actualDrop;
    }
    s.protection = 0;

    if (clean.length > 0) {
      const bonusXp = clean.length * 12;
      const bonusG = clean.length * 3;
      cleanXpEarned += bonusXp;
      cleanBonusGold += bonusG;
      if (earnRewards(s, bonusXp, bonusG, `${clean.length} bad habit(s) resisted · +${bonusXp} XP +${bonusG} Gold`)) {
        leveledUp = true;
      }
      s.cleanDays++;
    }

    // Skill Tree Mindfulness, Rank Perks, Class Spec & active pet passive regen on clean days
    const totalCleanHeal =
      skillB.cleanHealHp + rankB.cleanHealHp + specB.cleanHealHp;
    const totalCleanMpHeal = specB.cleanHealMp;
    if (missed.length === 0) {
      ensureDailyRecord(s, day).cleanDay = true;
      if (totalCleanHeal > 0) {
        const beforeHp = s.hp;
        s.hp = Math.min(maxHp(s.level), s.hp + totalCleanHeal);
        totalHealed += s.hp - beforeHp;
      }
      if (totalCleanMpHeal > 0) {
        s.mp = Math.min(maxMp(s.level), s.mp + totalCleanMpHeal);
      }
    }

    for (const h of clean) h.streak++;

    if (dmg > 0) {
      const hit = strikeCampBoss(s, dmg, day, s.name, cleanOathDmg);
      totalDealt += hit.damageDealt;
      leveledUp ||= hit.leveledUp;
      bossDefeated ??= hit.bossDefeated;
      milestoneChestLoot ??= hit.milestoneChestLoot;
      storyCutsceneId ??= hit.storyCutsceneId;
      storyCutsceneArcId ??= hit.storyCutsceneArcId;
      storyTrophyUnlocked ??= hit.storyTrophyUnlocked;
    }

    if (dayDoubleMissed > 0) {
      s.combatLog.unshift({
        id: uid(),
        day,
        text: `Missed ${dayDoubleMissed} habit(s) 2+ days in a row: ${defend} HP lost`,
        type: 'hurt',
      });
      const pun = applyBossPunishment(s, dayDoubleMissed * 18, `${dayDoubleMissed} habit(s) missed twice`, day);
      bossHealedAmount += pun.healedAmount;
      bossFortifiedAmount += pun.fortifiedAmount;
    }
    s.combatLog = s.combatLog.slice(0, 50);
    syncLegacy(s,day);
  }

  for (const habit of s.habits) {
    const day = habit.stake?.day;
    if (day && day < targetDay) {
      const completed = habit.kind === 'good' ? habit.doneDates.includes(day) : !habit.slips.includes(day);
      settleTaskStake(s, habit, completed);
      if (!completed) addLog(s, `${habit.title} · Stake lost`);
    }
  }
  for(const project of s.questlines??[]){
    if(project.stake && project.stake.day<targetDay){
      settleTaskStake(s,project,false);
      addLog(s,project.name+' · Stake lost');
    }
  }
  for (const todo of s.todos) {
    if (todo.stake && todo.stake.day < targetDay) {
      settleTaskStake(s, todo, todo.done);
      if (!todo.done) addLog(s, `${todo.title} · Stake lost`);
    }
  }

  // Daily To-Do Reset
  let todosResetCount = 0;
  const resetMode = s.todoResetMode || 'clear-done';
  if (resetMode === 'clear-all') {
    const activeSteps = new Set(readAdventure(s).chains.map(({ todoId }) => todoId));
    const beforeCount = s.todos.length;
    s.todos = s.todos.filter((todo) => (activeSteps.has(todo.id) || projectFor(s,todo.id) || todo.stake || todo.repeat) && !todo.done);
    todosResetCount = beforeCount - s.todos.length;
  } else if (resetMode === 'uncheck-all') {
    const beforeCount = s.todos.length;
    s.todos = s.todos.filter((todo) => (!todo.chainId && !todo.repeat && !s.questlines?.some(p=>p.steps.some(step=>step.id===todo.id))) || !todo.done);
    todosResetCount = beforeCount - s.todos.length;
    for (const t of s.todos) {
      if (t.done) {
        t.done = false;
        t.steps?.forEach(step => { delete step.checkedOn; });
        todosResetCount++;
      }
    }
  } else {
    const beforeCount = s.todos.length;
    s.todos = s.todos.filter((t) => !t.done);
    todosResetCount = beforeCount - s.todos.length;
  }
  if (todosResetCount > 0) {
    addLog(s, `Daily To-Do reset: ${todosResetCount} task(s) refreshed for the new day.`);
  }

  const bossHpAfter = bossDefeated ? 0 : s.bossHp;

  s.lastDay = targetDay;
  syncDailyQuestBoard(s);
  syncDailyChallenges(s, targetDay);
  syncWeeklyChallenges(s, getIsoWeekKey(targetDay));
  ensureWeeklyBoss(s);
  if (!daysApplied) return null;

  let fainted = false;
  if (s.hp <= 0) {
    fainted = true;
    s.faintCount++;
    const goldPenalty = Math.min(s.gold, 15);
    s.gold -= goldPenalty;
    s.hp = maxHp(s.level);
    s.combatLog.unshift({
      id: uid(),
      day: targetDay,
      text: `${s.name} collapsed and was revived at camp (-${goldPenalty} Gold)`,
      type: 'hurt',
    });
  }

  const highestRankAfter = s.highestRankIndex ?? highestRankBefore;
  const rankUpToIndex = highestRankAfter > highestRankBefore ? highestRankAfter : null;

  return {
    daysProcessed: clamped,
    damageDealt: totalDealt,
    damageTaken: totalTaken,
    healed: totalHealed,
    cleanBonusGold,
    cleanXpEarned,
    bossDefeated,
    bossNameBefore,
    bossWinsBefore,
    bossRotationBefore,
    bossArtBefore,
    bossHpBefore,
    bossHpAfter,
    bossMaxHpBefore,
    bossHealedAmount,
    bossFortifiedAmount,
    todosResetCount,
    firstMissForgivenCount,
    doubleMissedCount: totalDoubleMissedCount,
    rankXpLost: totalRankXpLost,
    rankUpToIndex,
    milestoneChestLoot,
    storyCutsceneId,
    storyCutsceneArcId,
    storyTrophyUnlocked,
    leveledUp,
    fainted,
  };
}

export function buyCosmetic(s: HeroSave, id: string): boolean {
  const item = COSMETICS.find((x) => x.id === id);
  if (!item || s.ownedCosmetics.includes(id)) return false;
  if ('seasonal' in item && item.seasonal && item.seasonal !== getActiveSeason()) return false;
  const cost = getDiscountedCost(s, item.cost);
  if (s.gold < cost) return false;
  s.gold -= cost;
  consumeShopDiscount(s);
  s.ownedCosmetics.push(id);
  s.activeCosmetics[item.type] = id;
  addLog(s, `Purchased and equipped ${item.name}`);
  return true;
}

export function activateCosmetic(s: HeroSave, id: string): boolean {
  const item = COSMETICS.find((x) => x.id === id);
  if (!item || !s.ownedCosmetics.includes(id)) return false;
  if (s.activeCosmetics[item.type] === id) {
    delete s.activeCosmetics[item.type];
  } else {
    s.activeCosmetics[item.type] = id;
  }
  return true;
}

export function buyQuestItemWithDetail(s: HeroSave, id: string): { ok: boolean; msg: string } {
  const backdropIndex = AVATAR_BACKDROPS.findIndex((entry) => entry.id === id);
  const backdrop = AVATAR_BACKDROPS[backdropIndex];
  if (backdrop) {
    const index = LEGACY_BACKDROP_COUNT + backdropIndex;
    const de = s.language === 'de';
    const name = de ? backdrop.nameDe : backdrop.name;
    if (isAvatarBackdropAvailable(index, s.ownedBackdrops)) {
      s.avatar.bg = index;
      return { ok: true, msg: de ? `Hintergrund gewählt: ${name}` : `Backdrop equipped: ${name}` };
    }
    const cost = getDiscountedCost(s, backdrop.cost);
    if (s.gold < cost) return { ok: false, msg: de ? 'Nicht genug Gold' : 'Not enough Gold' };
    s.gold -= cost;
    consumeShopDiscount(s);
    (s.ownedBackdrops ??= []).push(id);
    s.avatar.bg = index;
    return { ok: true, msg: de ? `Hintergrund freigeschaltet: ${name}` : `Backdrop unlocked: ${name}` };
  }
  const item = QUEST_SHOP.find((x) => x.id === id);
  if (!item) return { ok: false, msg: 'Item not found' };
  const cost = getDiscountedCost(s, item.cost);
  if (s.gold < cost) return { ok: false, msg: 'Not enough Gold' };
  s.gold -= cost;
  consumeShopDiscount(s);
  const supplies = s.supplies ??= {};
  supplies[id] = (supplies[id] ?? 0) + 1;
  return { ok: true, msg: s.language === 'de' ? item.name + ' im Inventar' : item.name + ' added to inventory' };
}

export function useSupply(s: HeroSave, id: string) {
  const item = QUEST_SHOP.find(x => x.id === id);
  if (!item || !s.supplies || !(s.supplies[id] > 0)) return { ok: false, msg: 'Unavailable' };
  if ((id === 'healing-elixir' && s.hp >= maxHp(s.level)) || (id === 'mana-tonic' && s.mp >= maxMp(s.level)))
    return { ok: false, msg: s.language === 'de' ? 'Bereits voll' : 'Already full' };
  s.supplies[id]--;
  if (id === 'mystery-chest') {
    const pool = ITEMS.filter(
      (g) => !g.seasonal && g.cost > 0 && !s.owned.includes(g.id) && isGearAllowedForClass(g, s.className)
    );
    if (pool.length > 0) {
      const picked = pool[Math.floor(Math.random() * pool.length)];
      s.owned.push(picked.id);
      s.gearPurchasedCount++;
      addLog(s, `Opened ${item.name}: Unlocked ${picked.name}!`);
      return { ok: true, msg: `Mystery Chest unlocked ${picked.name} (${picked.rarity})!` };
    }
    earnRewards(s, 35, 0, `Opened ${item.name}: +35 XP`);
    return { ok: true, msg: 'Mystery Chest granted +35 XP!' };
  }

  if (id === 'bounty-writ') {
    queueRaid(s, 10);
    earnRewards(s, 6, 0, `Used ${item.name} (+10 DMG, +6 XP)`);
    return { ok: true, msg: "Merlin's Bounty Writ: +10 Boss DMG · +6 XP!" };
  }

  if (id === 'scroll-damage') queueRaid(s, 15);
  if (id === 'healing-elixir') s.hp = Math.min(maxHp(s.level), s.hp + 12);
  if (id === 'mana-tonic') s.mp = Math.min(maxMp(s.level), s.mp + 8);
  addLog(s, `Used ${item.name}`);
  return { ok: true, msg: `Applied ${item.name}!` };
}

export function buyQuestItem(s: HeroSave, id: string): boolean {
  return buyQuestItemWithDetail(s, id).ok;
}

export function exportSaveJson(s: HeroSave): void {
  const a = document.createElement('a');
  const url = URL.createObjectURL(new Blob([JSON.stringify(s, null, 2)], { type: 'application/json' }));
  a.href = url;
  a.download = `arcana-${s.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'hero'}-backup.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export interface DungeonBiomeTheme {
  id: DungeonBiomeId;
  name: string;
  regionName: string;
  accent: string;
  stageBorder: string;
  stageBg: string;
  ceilingFill: string;
  ceilingTrim: string;
  brickFill: string;
  floorBase: string;
  floorTrim: string;
  floorTile: string;
  pillarBase: string;
  pillarHighlight: string;
  torchPole: string;
  torchOuter: string;
  torchInner: string;
  spotlightFill: string;
}

export function getDungeonBiomeForRegion(
  regionId: string | undefined,
  lang: AppLanguage = 'en'
): DungeonBiomeTheme {
  const de = lang === 'de';
  const region = WORLD_REGIONS.find((r) => r.id === regionId) || WORLD_REGIONS[0];

  let biomeId: DungeonBiomeId = 'moss-temple';
  if (
    region.mapId === 'map-2' &&
    region.id !== 'wyrmbone-atoll'
  ) {
    biomeId = 'frost-caverns';
  } else if (
    region.id === 'obsidian-citadel' ||
    region.id === 'wyrmbone-atoll' ||
    region.id === 'starforge-crucible' ||
    region.id === 'eclipse-throne' ||
    region.mapId === 'map-4'
  ) {
    biomeId = 'ember-vault';
  } else if (
    region.id === 'astral-observatory' ||
    region.id === 'shattered-gate' ||
    region.id === 'chrono-labyrinth' ||
    region.id === 'void-observatory' ||
    region.id === 'eternity-apex' ||
    region.mapId === 'map-5'
  ) {
    biomeId = 'starlight-ruins';
  }

  if (biomeId === 'frost-caverns') {
    return {
      id: biomeId,
      name: de ? 'Frosthöhlen' : 'Frost Caverns',
      regionName: region.name,
      accent: '#38bdf8',
      stageBorder: '#1f3b54',
      stageBg: '#091522',
      ceilingFill: '#11253a',
      ceilingTrim: '#234b70',
      brickFill: '#0e2033',
      floorBase: '#13273d',
      floorTrim: '#3b82b8',
      floorTile: '#1b3857',
      pillarBase: '#1b3552',
      pillarHighlight: '#386896',
      torchPole: '#475569',
      torchOuter: '#38bdf8',
      torchInner: '#e0f2fe',
      spotlightFill: '#38bdf8',
    };
  }

  if (biomeId === 'ember-vault') {
    return {
      id: biomeId,
      name: de ? 'Glutgewölbe' : 'Ember Vault',
      regionName: region.name,
      accent: '#fb923c',
      stageBorder: '#472318',
      stageBg: '#170a08',
      ceilingFill: '#29120e',
      ceilingTrim: '#52241a',
      brickFill: '#210e0b',
      floorBase: '#24120f',
      floorTrim: '#7c2d12',
      floorTile: '#381a14',
      pillarBase: '#331712',
      pillarHighlight: '#5c2a1f',
      torchPole: '#57281a',
      torchOuter: '#f97316',
      torchInner: '#fef08a',
      spotlightFill: '#f97316',
    };
  }

  if (biomeId === 'starlight-ruins') {
    return {
      id: biomeId,
      name: de ? 'Sternenruine' : 'Starlight Ruins',
      regionName: region.name,
      accent: '#c084fc',
      stageBorder: '#352754',
      stageBg: '#0b0817',
      ceilingFill: '#181130',
      ceilingTrim: '#3b2c6b',
      brickFill: '#130e26',
      floorBase: '#1b1533',
      floorTrim: '#5b3fa6',
      floorTile: '#261e47',
      pillarBase: '#251c45',
      pillarHighlight: '#4f3d8a',
      torchPole: '#4c3e75',
      torchOuter: '#a855f7',
      torchInner: '#f5d0fe',
      spotlightFill: '#a855f7',
    };
  }

  return {
    id: 'moss-temple',
    name: de ? 'Moostempel' : 'Moss Temple',
    regionName: region.name,
    accent: '#4ade80',
    stageBorder: '#243a2b',
    stageBg: '#0b140e',
    ceilingFill: '#16261b',
    ceilingTrim: '#2b4a34',
    brickFill: '#111f16',
    floorBase: '#1b2b20',
    floorTrim: '#3b6146',
    floorTile: '#24382a',
    pillarBase: '#223628',
    pillarHighlight: '#3a5c44',
    torchPole: '#5c432c',
    torchOuter: '#fb923c',
    torchInner: '#fef08a',
    spotlightFill: '#4ade80',
  };
}
