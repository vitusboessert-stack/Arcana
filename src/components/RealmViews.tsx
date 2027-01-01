import {EquipmentDelta} from './EquipmentDelta';
import {useView} from './viewMemory';
import { visibleClock } from '../engine/visibleClock';
import { AccentPicker } from './AccentPicker';
import { AppIconPicker } from './AppIconPicker';
import { HeaderSlot } from './HeaderSlot';
import { useDraggableDialog } from './sheetDrag';
import { hasPendingSave, syncDailyQuestBoard } from '../engine/game';
import { LegacyPage } from './Legacy';
import { Progression } from './Progression';
import { MarketSheet, type MarketRow } from './MarketSheet';
import merlin from '../assets/journeys/merlin-0.webp';
import { Check as BadgeCheck } from 'lucide-react';
import { AchievementArt, MarketGearArt } from './AchievementArt';
import { CompanionMotionSheet } from './CompanionMotionSheet';
import { PaintedMarketWall } from './PaintedLocations';
import { paintLandscape } from '../sprites/paintedArt';
import { CharacterView } from './CharacterView';
import { FilledIcon, type FilledIconName } from './FilledIcon';
import { companionCards } from '../engine/companions';
import { getLoadedWorldAtlas, loadWorldAtlas } from '../world/entry';
import { lazy, Suspense, type ComponentProps } from 'react';
import { MerlinDialogue, merlinRevealDuration } from './MerlinDialogue';
import type { CampStatue } from '../engine/adventure';
import { TravelAlbum } from './AdventureViews';
import './skills.css';
import { Emblem, Mana, SpellArt, SkillStatIcon, type SkillStatGlyph } from './SkillStatIcon';
import { RaidBossCard } from './RaidBossCard';
import { soundscapeCoverUrl } from './sceneArt';
import { NEW_SOUNDSCAPES } from '../engine/soundscapeTracks';
import { useEffect, useId, useRef, useState, type ChangeEvent, type PointerEvent, type TouchEvent } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Check,
  Crown,
  Flame,
  Network,
  Globe,
  Home,
  Lock,
  Map as MapIcon,
  Gem,
  Shirt, Footprints, Hand, CircleDot,
  Shield,
  Sword,
  VenetianMask,
  Wind,
  Pause,
  Play,
  Settings,
  ShieldAlert,
  SkipBack,
  SkipForward,
  Smartphone,
  Sparkles,
  Tag,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  AVATAR_BACKDROPS,
  CLASS_SKILLS,
  CLASS_SPECIALIZATIONS,
  COSMETICS,
  DAILY_CHALLENGE_POOL,
  getActiveSeason,
  HOME_TROPHIES,
  ITEMS,
  LEGACY_BACKDROP_COUNT,
  QUEST_SHOP,
  WEEKLY_CHALLENGE_POOL,
  WORLD_REGIONS,
  type AchievementTier,
  type AmbientSoundscapeId,
  type AppLanguage,
  type AtmosphereOverride,
  type ClassSpecId,
  type ClassSpecializationDef,
  type EquipSlot,
  type HeroSave,
  type RealmSection,
  type WorldMapId,
} from '../types/arcana';
import {
  calcStats,
  getActiveClassSpec,
  getActivePet,
  getActiveStoryArc,
  getBossMechanicInfo,
  getCurrentBossDef,
  saleGold,
  getDiscountedCost,
  getMerlinMarketQuote,
  getOnboardingTasks,
  getRankProgress,
  isGearAllowedForClass,
  maxHp,
  maxMp,
  syncDailyChallenges,
  syncWeeklyChallenges,
  xpNeeded,
  type RegionEncounterResult,
} from '../engine/game';
import { AMBIENT_SOUNDSCAPES, unlockAudio } from '../engine/sound';
import { getRealmSectionTitle, getT } from '../i18n/translations';
import {
  ChallengeBadgeIcon,
  GearIcon,
  HeroAvatar,
  PetSprite,
} from './PixelSprite';
import { RankEmblem } from './RankBadgeArt';
import { AnalyticsPeriodSwitch, AnalyticsSection, SkillTreeSection } from './GrowthAnalyticsViews';
import type { WorldCameraState } from '../types/arcana';
import { PWAInstallButton } from './PwaControls';
import { RewardList, RewardValue } from './RewardIcons';

const WorldAtlas = lazy(loadWorldAtlas);

const AdventurerJournal=lazy(()=>import('./AdventurerJournal').then(m=>({default:m.AdventurerJournal})));

import { Journeys } from './Journeys';
import { honors } from '../engine/journeys';
interface RealmViewsProps {
  updateHero: (fn:(save:HeroSave)=>void)=>void;
  save: HeroSave;
  section: RealmSection;
  onBack: () => void;
  onOpenSection: (sec: RealmSection) => void;
  onOpenAvatarEdit: () => void;
  onOpenClassSwitch: () => void;
  onSelectClassSpec: (specId: ClassSpecId) => void;
  onCastSkill: (idx: number) => void;
  onToggleCostumeMode: (enabled: boolean) => void;
  onOpenEquipSelect: (slot: EquipSlot) => void;
  onEquipItem: (id: string) => void;
  onSetActivePet: (petId: string | null) => void;
  onOpenResolveDay: () => void;
  onEvening: () => void;
  onJoinWeeklyChallenge: (id: string) => void;
  onClaimWeeklyChallenge: (id: string) => void;
  onJoinDailyChallenge: (id: string) => void;
  onClaimDailyChallenge: (id: string) => void;
  onOpenHabit: (habit: HeroSave["habits"][number] | HeroSave["todos"][number]) => void;
  onUnlockSkillNode: (nodeId: string) => void;
  onTravelRegion: (regionId: string) => void;
  centerWorldOnHero?: boolean;
  onSaveWorldCamera: (camera: WorldCameraState) => void;
  onDiscoverWorldSite: (id: string) => void;
  onAcceptWorldContract: (id: string) => void;
  onReportWorldContract: (id: string) => void;
  onOpenCamp: () => void;
  onOpenTasks: () => void;
  onAcknowledgeMap: (mapId: WorldMapId) => void;
  onChooseCommission: (mapId: WorldMapId, route: 0 | 1, todoId?: string) => void;
  onPlaceCamp: (item: { banner: WorldMapId | null } | { statue: CampStatue | null }) => void;
  onSaveMemory: (id: WorldMapId, note: string) => void;
  onExploreRegion: (regionId: string, mode?: 'scout' | 'trial') => RegionEncounterResult | undefined;
  onSellItem: (id: string) => void;
  onBuyItem: (id: string) => void;
  onBuyQuestItem: (id: string, quantity?: number) => void;
  onBuyCosmetic: (id: string) => void;
  onActivateCosmetic: (id: string) => void;
  onToggleSound: (enabled: boolean) => void;
  ambientSettings?: React.ReactNode;
  onChangeLanguage: (lang: AppLanguage) => void;
  onReplayOnboarding: () => void;
  onExportSave: () => void;
  onImportSave: (file: File) => void;
  onGoStart: () => void;
  onOpenResetConfirm: () => void;
  onSelectStoryArc?: (mapId: WorldMapId) => void;
  onOpenStoryCutscene?: (arcId: WorldMapId, stageId?: string, mode?: 'stage' | 'victory') => void;
  onChangeAtmosphere?: (mode: AtmosphereOverride) => void;
}

export function RealmViews(props: RealmViewsProps) {
  const highlighted = useRef<Element | null>(null);
  function highlightRow(row: Element | null) {
    if (highlighted.current === row) return;
    highlighted.current?.removeAttribute('data-touch-hover');
    row?.setAttribute('data-touch-hover', '');
    highlighted.current = row;
  }
  function trackRow(event: TouchEvent<HTMLDivElement>) {
    // Touch events keep their initial target even when the finger crosses rows.
    const finger = event.touches.length === 1 && event.touches[0];
    const row = finger && document.elementFromPoint(finger.clientX, finger.clientY)
      ?.closest('.realm-group .section-trigger:enabled');
    highlightRow(row && event.currentTarget.contains(row) ? row : null);
  }

  const [analyticsPeriod, setAnalyticsPeriod] = useView<'week' | 'month'>('RealmViewsanalyticsPeriod','week');
  const { save, section, onBack } = props;
  const lang = save.language || 'en';
  const t = getT(lang);
  if(section==='The Forge'||section==='Hall of Honour') return <LegacyPage section={section} save={save} back={onBack} update={props.updateHero}/>;
  if (section === 'Skill Tree') return <SkillTreeSection openTask={props.onOpenHabit} save={save} back={onBack} update={props.updateHero} onUnlockNode={props.onUnlockSkillNode} />;
  if (section === 'Stats') return <Progression save={save} back={onBack} update={props.updateHero}><StatsSection save={save}/></Progression>;
  if (section === 'Quests') return <Journeys save={save} update={props.updateHero} back={onBack} />;
  if (section === 'Adventurer Journal') {
    return <Suspense fallback={<div role="status">…</div>}><AdventurerJournal save={save} back={onBack} update={props.updateHero} /></Suspense>;
  }
  if (section === 'Skills') {
    return <SkillsSection save={save} onBack={onBack} onCast={props.onCastSkill}
      onSwitch={props.onOpenClassSwitch} onSelectSpec={props.onSelectClassSpec} />;
  }
  if (section === 'Profile') {
    return <CharacterView save={save} onBack={onBack} onOpen={props.onOpenSection} onEdit={props.onOpenAvatarEdit} />;
  }

  if (!section || section === 'Pets') {

    const growthGroup: { name: RealmSection; icon: FilledIconName; badge?: string }[] = [
      { name: 'Stats', icon: 'stats' },
      { name: 'Skill Tree', icon: 'branches' },
      { name: 'Quests', icon: 'quest' },
      { name: 'Achievements', icon: 'trophy' },
    ];

    const insightsGroup: { name: RealmSection; icon: FilledIconName; badge?: string }[] = [
      { name: 'Analytics', icon: 'analytics' },
      { name: 'Adventurer Journal', icon: 'journal' },
    ];

    const gearGroup: { name: RealmSection | 'Avatar Customization'; icon: FilledIconName; badge?: string }[] = [
      { name: 'Equipment', icon: 'chest' },
      { name: 'Avatar Customization', icon: 'brush' },
      { name: 'Pets', icon: 'paw' },
    ];

    const handleRowClick = (name: RealmSection | 'Avatar Customization') => {
      if (name === 'Avatar Customization') {
        props.onOpenAvatarEdit();
      } else {
        props.onOpenSection(name);
      }
    };

    const renderGroup = (
      title: string, rows: { name: RealmSection | 'Avatar Customization'; icon: FilledIconName; badge?: string }[]
    ) => (
      <section className="realm-group">
      <h2>{title}</h2>
      <div className="settings-row-group ui-card-radius bg-[#19191c]">
        {rows.map((row) => {
          const displayTitle =
            row.name === 'Avatar Customization'
              ? lang === 'de'
                ? 'Avatar anpassen'
                : 'Avatar Customization'
              : row.name === 'Equipment' ? (lang === 'de' ? 'Ausrüstung' : 'Equipment') : getRealmSectionTitle(row.name, lang);
          return (
            <button
              key={row.name}
              type="button"

              onClick={event => {
                if (row.name === 'Pets') event.currentTarget.focus({ preventScroll: true });
                handleRowClick(row.name);
              }}
              className="section-trigger flex min-h-[var(--ui-habit-height)] w-full items-center gap-3 px-[var(--ui-card-padding)] py-2 text-left transition-colors first:rounded-t-2xl last:rounded-b-2xl"
            >
              <span className="settings-section-icon">
                <FilledIcon name={row.icon} size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="compact-task-title tracking-[-0.01em] text-[#f5f5f7]">
                  {displayTitle}
                </p>
              </div>
              {row.badge && (
                <span className="font-mono-num shrink-0 rounded-full border border-white/[0.08] bg-[#27272c] px-3 py-1 text-[11px] font-semibold text-[#f5f5f7]">
                  {row.badge}
                </span>
              )}
              <span className="text-sm text-[#636369]" aria-hidden="true">
                ›
              </span>
            </button>
          );
        })}
      </div>
      </section>
    );

    return (
      <div key="realm-home" className="space-y-[var(--ui-section-gap)]"
        onTouchStart={trackRow} onTouchMove={trackRow}
        onTouchEnd={()=>highlightRow(null)} onTouchCancel={()=>highlightRow(null)}>
        <HeaderSlot><header className="page-top-bar task-workspace-header realm-profile-header">
          <button type="button" className="realm-back ui-touch ui-icon-control" onClick={onBack}
            aria-label={lang === 'de' ? 'Zurück' : 'Go back'}>
            <FilledIcon name="back" size={22} />
          </button>
          <div className="task-header-actions">
            <button type="button" onClick={() => props.onOpenSection('Settings')} aria-label={t.settings}>
              <FilledIcon name="realm" size={17} />
            </button>
          </div>
        </header></HeaderSlot>
        <section className="realm-profile-overview" aria-label={lang === 'de' ? 'Profilübersicht' : 'Profile overview'}>
          <HeroAvatar
            avatar={save.avatar}
            className={save.className}
            finishes={save.legacy?.finishes} equipped={save.equipped}
            costume={save.costume}
            costumeMode={save.costumeMode}
            activeCosmetics={save.activeCosmetics}
            activePet={null}
            plainPortrait
            headAndShoulders
            useProfileLandscape
            hideWeapon
            classNameWrapper="realm-profile-avatar"
          />
          <div className="realm-profile-identity">
            <h2>{save.name}</h2>
            <p>{save.journeyTitle && honors[save.journeyTitle] + " · "}Level {save.level}</p>
          </div>
          <div className="realm-profile-actions">
            <button type="button" onClick={() => props.onOpenSection('Profile')}>
              <FilledIcon name="eye" size={14} />
              {lang === 'de' ? 'Profil ansehen' : 'View Profile'}
            </button>
            <button type="button" onClick={props.onOpenAvatarEdit}>
              <FilledIcon name="edit" size={14} />
              {lang === 'de' ? 'Profil bearbeiten' : 'Edit Profile'}
            </button>
          </div>
        </section>

        {renderGroup(lang === 'de' ? 'Deine Reise' : 'Your Journey', growthGroup)}
        {renderGroup(lang === 'de' ? 'Reflexion' : 'Reflection', insightsGroup)}
        {!!save.archivedTasks?.length && <details className="task-archive">
          <summary>{lang === 'de' ? 'Archiv' : 'Archive'} ({save.archivedTasks.length})</summary>
          {save.archivedTasks.map(task => <button key={task.id} onClick={() => props.updateHero(d => {
            const item = d.archivedTasks?.find(t => t.id === task.id);
            if (!item) return;
            d.archivedTasks = d.archivedTasks?.filter(t => t.id !== item.id);
            if ('kind' in item) d.habits.unshift(item);
            else d.todos.unshift(item);
            syncDailyQuestBoard(d);
          })}>{task.title}<span>{lang === 'de' ? 'Wiederherstellen' : 'Restore'}</span></button>)}
        </details>}
        {renderGroup(lang === 'de' ? 'Ausrüstung' : 'Gear', gearGroup)}
        {section === 'Pets' && <CompanionSheet save={save} onClose={onBack} onSetActivePet={props.onSetActivePet} />}
      </div>
    );
  }

  return (
    <div key={section} className={section === 'Market' ? 'realm-section market-page' : 'realm-section'}>
      {section !== 'Boss' && <HeaderSlot pinned={section !== 'Market'} className="mb-6"><div className="page-top-bar flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}

          aria-label={t.backToRealm}
          className="section-trigger ui-icon-control ui-touch grid shrink-0 place-items-center text-[#f5f5f7] transition-colors hover:bg-[#242429]"
        >
          <ChevronLeft size={20} strokeWidth={2.75} aria-hidden="true" />
        </button>
        {section !== 'Market' && <div>
          {!['Equipment', 'Analytics', 'Achievements', 'Challenges', 'Settings'].includes(section) && <p className="text-[11px] font-semibold uppercase tracking-wider text-secondary">{t.realmTitle}</p>}
          <h1 className="text-xl font-semibold tracking-[-0.02em] text-[#f5f5f7]">
            {section === 'Equipment' ? (lang === 'de' ? 'Ausrüstung' : 'Equipment') : getRealmSectionTitle(section, lang)}
          </h1>
        </div>}
        {section === 'Analytics' && <AnalyticsPeriodSwitch period={analyticsPeriod} onChange={setAnalyticsPeriod} language={lang} />}
        {section === 'Market' && (
          <RewardValue kind="gold" value={save.gold} className="ml-auto rounded-full border border-[#e7c583]/35 bg-[#272117] px-3 py-2 text-sm font-bold text-[#e7c583]" />
        )}
      </div></HeaderSlot>}

      {section === 'Travel Album' && <TravelAlbum save={save} onSave={props.onSaveMemory} />}

      {section === 'Analytics' && <AnalyticsSection onOpenHabit={props.onOpenHabit} save={save} period={analyticsPeriod} />}
      {section === 'Boss' && (
        <BossSection update={props.updateHero}
          save={save}
          onBack={onBack}
          onOpenResolve={props.onOpenResolveDay}
          onEvening={props.onEvening}
          onOpenCutscene={props.onOpenStoryCutscene}
        />
      )}
      {section === 'Challenges' && (
        <ChallengesSection
          save={save}
          onJoinWeekly={props.onJoinWeeklyChallenge}
          onClaimWeekly={props.onClaimWeeklyChallenge}
          onJoinDaily={props.onJoinDailyChallenge}
          onClaimDaily={props.onClaimDailyChallenge}
        />
      )}
      {section === 'Market' && (
        <MarketSection
          save={save}
          onSell={props.onSellItem}
          onBuy={props.onBuyItem}
          onBuyQuestItem={props.onBuyQuestItem}
          onEquipItem={props.onEquipItem}
          onBuyCosmetic={props.onBuyCosmetic}
          onActivateCosmetic={props.onActivateCosmetic}
        />
      )}
      {section === 'Equipment' && <EquipmentSection save={save} onToggleCostume={props.onToggleCostumeMode} onOpenSlot={props.onOpenEquipSelect} />}
      {section === 'Achievements' && <AchievementsSection save={save} />}
      {section === 'Settings' && (
        <div className="grid min-w-0 max-w-full gap-[var(--ui-section-gap)] overflow-x-hidden">
          <SettingsSection
            save={save}
            onAccent={accent=>props.updateHero(d=>{d.accent=accent})}
            onCollapse={enabled=>props.updateHero(d=>{d.autoCollapseHabits=enabled})}
            audio={<>
          <div className="audio-mix">
            {(['masterVolume','effectsVolume'] as const).map(key => {
              const master = key === 'masterVolume';
              const value = save[key] ?? (master ? 1 : .75);
              return <label key={key}>
                <span>{master ? (lang==='de'?'Gesamtlautstärke':'Master Volume') : (lang==='de'?'Soundeffekte':'Sound Effects')}</span>
                <output>{Math.round(value*100)}%</output>
                <input type="range" min="0" max="100" value={Math.round(value*100)}
                  onChange={event=>{
                    const volume = event.currentTarget.valueAsNumber / 100;
                    props.updateHero(draft=>{draft[key]=volume;});
                  }}/>
              </label>;
            })}
          </div>
          <h2>{lang==='de'?'Hintergrundmusik':'Ambient Music'}</h2>
          {props.ambientSettings}
            </>}
            onToggleSound={props.onToggleSound}
            onChangeLanguage={props.onChangeLanguage}
            onReplay={props.onReplayOnboarding}
            onExport={props.onExportSave}
            onImport={props.onImportSave}
            onGoStart={props.onGoStart}
            onReset={props.onOpenResetConfirm}
          />

        </div>
      )}
    </div>
  );
}

function MeterBar({ value, max, color }: { value: number; max: number; color: string }) {
  const pct = Math.max(0, Math.min(100, (100 * value) / Math.max(1, max)));
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-[#111114]">
      <div className={`h-full rounded-full transition-all duration-300 ${color}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

function StatsSection({ save }: { save: HeroSave }) {
  const lang = save.language || 'en';
  const st = calcStats(save);
  const rankProg = getRankProgress(save);
  const rankName = lang === 'de' ? rankProg.rank.nameDe : rankProg.rank.nameEn;
  const nextRankName = rankProg.nextRank
    ? lang === 'de'
      ? rankProg.nextRank.nameDe
      : rankProg.nextRank.nameEn
    : null;
  return (
    <div className="space-y-4">
      <section className="relative isolate mx-auto w-full max-w-sm overflow-hidden rounded-3xl px-6 py-6 text-center">
        <div
          className="pointer-events-none absolute left-1/2 top-2 -z-10 h-36 w-36 -translate-x-1/2 blur-2xl"
          style={{
            background: `radial-gradient(circle, ${rankProg.rank.coreHex}3a 0%, transparent 72%)`,
          }}
        />
        <RankEmblem rank={rankProg.rank} size="lg" className="mx-auto" />
        <h2 className="mt-3 text-xl font-bold text-[#f5f5f7]">{rankName} · {rankProg.rank.tierNumeral}</h2>
        <p className="font-mono-num mt-2 text-xs text-secondary">
          {rankProg.currentXp.toLocaleString()} · {rankProg.isMax
            ? (lang === 'de' ? 'Höchster Rang' : 'Highest rank')
            : `${rankProg.xpToGo.toLocaleString()} ${lang === 'de' ? 'bis' : 'to'} ${nextRankName}`}
        </p>
        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full" style={{
            width: `${rankProg.pct}%`, background: `linear-gradient(90deg, ${rankProg.rank.coreHex}, #efd0b2)`,
          }} />
        </div>
      </section>

      <div className="rounded-2xl bg-[#141318] px-4 py-4">
        <div className="space-y-4">
          <div>
            <div className="mb-1 flex justify-between text-xs">
              <span className="font-semibold text-[#f5f5f7]">HP</span>
              <span className="font-mono-num text-[#ff6961]">
                {save.hp} / {maxHp(save.level)}
              </span>
            </div>
            <MeterBar value={save.hp} max={maxHp(save.level)} color="bg-gradient-to-r from-[#ff453a] to-[#ff6961]" />
          </div>
          <div>
            <div className="mb-1 flex justify-between text-xs">
              <span className="font-semibold text-[#f5f5f7]">EXP</span>
              <span className="font-mono-num text-[#ffd60a]">
                {save.xp} / {xpNeeded(save.level)}
              </span>
            </div>
            <MeterBar value={save.xp} max={xpNeeded(save.level)} color="bg-gradient-to-r from-[#d49b2a] to-[#f5c249]" />
          </div>
          <div>
            <div className="mb-1 flex justify-between text-xs">
              <span className="font-semibold text-[#f5f5f7]">MP</span>
              <span className="font-mono-num text-[#64d2ff]">
                {save.level < 10 ? 'Unlocks at level 10' : `${save.mp} / ${maxMp(save.level)}`}
              </span>
            </div>
            <MeterBar value={save.level < 10 ? 0 : save.mp} max={maxMp(save.level)} color="bg-gradient-to-r from-[#0a84ff] to-[#64d2ff]" />
          </div>
        </div>
      </div>

      <section className="ui-card-radius border border-white/[0.08] bg-[#18171b] p-4">
        <h2 className="font-semibold text-[#f5f5f7]">{lang === 'de' ? 'Attribute' : 'Attributes'}</h2>
        <dl className="mt-3 grid grid-cols-4 gap-1">
          {(['str', 'def', 'int', 'agi'] as const).map((stat) => (
            <div key={stat} className="flex items-baseline gap-2">
              <dt className="text-[11px] font-semibold uppercase text-[#bdb6c4]">{stat}</dt>
              <dd className="font-mono-num text-sm font-bold text-white">{st[stat]}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}

const SPECIALIZATION_ATTRIBUTES = [
  ['str', 'sword'],
  ['def', 'shield'],
  ['int', 'book'],
  ['agi', 'wind'],
] as const;

const SPECIALIZATION_BONUSES = [
  ['focusXpMult', 'Focus XP', 'Fokus-XP', 'target', true],
  ['questXpMult', 'Quest XP', 'Quest-XP', 'scroll', true],
  ['focusGoldMult', 'Focus Gold', 'Fokus-Gold', 'coin', true],
  ['focusDmgMult', 'Focus DMG', 'Fokus-Schaden', 'target', true],
  ['bossDmgMult', 'Boss DMG', 'Boss-Schaden', 'sword', true],
  ['skillDmgMult', 'Skill DMG', 'Skill-Schaden', 'spark', true],
  ['bonusGoldPerQuest', 'Quest Gold', 'Quest-Gold', 'coin', false],
  ['rolloverBlock', 'Daily Block', 'Tageswechsel-Block', 'shield', false],
  ['cleanHealHp', 'Clean Day HP', 'HP an sauberen Tagen', 'heart', false],
  ['cleanHealMp', 'Clean Day MP', 'MP an sauberen Tagen', 'bolt', false],
] as const;

function SpecializationStats({ spec, de }: { spec: ClassSpecializationDef; de: boolean }) {
  const values: { key: string; label: string; value: string; glyph: SkillStatGlyph }[] = SPECIALIZATION_ATTRIBUTES.flatMap(([key, glyph]) => {
    const value = spec.stats[key];
    return value ? [{ key, label: key.toUpperCase(), value: `+${value}`, glyph }] : [];
  });
  for (const [key, en, localized, glyph, percent] of SPECIALIZATION_BONUSES) {
    const bonus = spec[key];
    if (bonus === undefined || bonus === (percent ? 1 : 0)) continue;
    const value = percent ? `${Math.round((bonus - 1) * 100)}%` : String(bonus);
    values.push({ key, label: de ? localized : en, value: `+${value}`, glyph });
  }

  return (
    <dl className="skill-stats">
      {values.map(({ key, label, value, glyph }) => (
        <div key={key}>
          <dt><SkillStatIcon glyph={glyph} />{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function SkillsSection({
  onBack,
  save,
  onCast,
  onSwitch,
  onSelectSpec,
}: {
  save: HeroSave;
  onBack: () => void;
  onCast: (idx: number) => void;
  onSwitch: () => void;
  onSelectSpec: (specId: ClassSpecId) => void;
}) {
  const de = save.language === 'de';
  const specPair = CLASS_SPECIALIZATIONS[save.className];
  const activeSpec = getActiveClassSpec(save);
  const specUnlocked = save.level >= 15;
  const [previewId, setPreviewId] = useState<ClassSpecId | null>(null);
  const preview = specPair.find((spec) => spec.id === previewId) ?? activeSpec ?? specPair[0];
  const previewActive = activeSpec?.id === preview.id;

  return (
    <article className="skill-book">
      <header className="skill-hall">
        <div className="skill-banner-art" aria-hidden="true">
          {specPair.map(spec => <Emblem key={spec.id} id={spec.id} />)}
        </div>
        <div className="skill-navigation">
          <button type="button" className="ui-icon-control" aria-label={getT(save.language).backToRealm} onClick={onBack}><ChevronLeft /></button>
          <div><h1>{getT(save.language).realmTitle}</h1><p>{getRealmSectionTitle('Skills', save.language)}</p></div>
        </div>
      </header>
      <section className="skill-content">
        <header>
          <h2>{save.className} Skills{activeSpec && <span> · {de ? activeSpec.nameDe : activeSpec.nameEn}</span>}</h2>
          <span className="skill-mana" aria-label={`Mana ${save.mp} / ${maxMp(save.level)}`}><Mana />{save.mp} / {maxMp(save.level)}</span>
        </header>
        {save.level < 10 && <p>{de ? 'Ab Level 10 verfügbar' : 'Locked until level 10'}</p>}
        {CLASS_SKILLS[save.className].map(([name, cost, desc], idx) => (
          <div key={name} className="skill-spell">
            <span className="skill-art"><SpellArt name={name} /></span>
            <div>
              <h3>{name}</h3>
              <p>{desc}</p>
            </div>
            <span className="skill-cost" aria-label={`${cost} MP`}><Mana />{cost}</span>
            <button type="button" className="skill-action" disabled={save.level < 10 || save.mp < cost} onClick={() => onCast(idx)}>
              {save.level < 10 ? (de ? 'Gesperrt' : 'Locked') : (de ? 'Wirken' : 'Cast')}
            </button>
          </div>
        ))}
        <div className="skill-divider" aria-hidden="true"><FilledIcon name="crystal" size={14} /></div>
        <header>
          <h2>{de ? `${save.className}-Spezialisierung` : `${save.className} Specialization`}</h2>
          <button type="button" className="skill-classes" onClick={onSwitch}>
            {de ? 'Klassen ansehen' : 'View Classes'} <ChevronRight aria-hidden="true" />
          </button>
        </header>
        <div className="skill-pair">
          {specPair.map(spec => (
            <button type="button" key={spec.id} aria-pressed={preview.id === spec.id} onClick={() => setPreviewId(spec.id)}>
              <Emblem id={spec.id} />
              {de ? spec.nameDe : spec.nameEn}
              {activeSpec?.id === spec.id && <><Check aria-hidden="true"/><span className="sr-only">{de ? 'Aktiv' : 'Active'}</span></>}
            </button>
          ))}
        </div>
        <div aria-live="polite">
          <h3 className="skill-summary">{previewActive ? (de ? 'Aktive Spezialisierung' : 'Active Specialization') : (de ? 'Vorschau' : 'Specialization Preview')}</h3>
          <SpecializationStats spec={preview} de={de} />
          {!previewActive && <button type="button" className="skill-action skill-activate" disabled={!specUnlocked} onClick={() => onSelectSpec(preview.id)}>
            {!specUnlocked ? 'Lv. 15' : de ? 'Spezialisierung aktivieren' : 'Activate Specialization'}
          </button>}
        </div>
      </section>
    </article>
  );
}

const equipmentGroups = [
  { title: ['Weapons', 'Waffen'], slots: [{ id: 'Weapon', icon: Sword, label: ['Main hand', 'Haupthand'] }, { id: 'Off-hand', icon: Shield, label: ['Off hand', 'Nebenhand'] }] },
  { title: ['Armor', 'Rüstung'], slots: [{ id: 'Head', icon: VenetianMask, label: ['Head', 'Kopf'] }, { id: 'Armor', icon: Shirt, label: ['Chest', 'Brust'] },
    { id: 'Legs', icon: Footprints, label: ['Legs', 'Beine'] }, { id: 'Gloves', icon: Hand, label: ['Gloves', 'Handschuhe'] },
    { id: 'Boots', icon: Footprints, label: ['Boots', 'Stiefel'] }, { id: 'Eyewear', icon: () => <FilledIcon name="eyewear" size={19} />, label: ['Eyewear', 'Brille'] }] },
  { title: ['Accessories', 'Accessoires'], slots: [{ id: 'Back', icon: Wind, label: ['Back', 'Rücken'] }, { id: 'Accessory', icon: Gem, label: ['Trinket', 'Schmuck'] },
    { id: 'Necklace', icon: Gem, label: ['Necklace', 'Halskette'] }, { id: 'Ring', icon: CircleDot, label: ['Ring', 'Ring'] }] },
] as const;

function EquipmentSection({
  save,
  onToggleCostume,
  onOpenSlot,
}: {
  save: HeroSave;
  onToggleCostume: (enabled: boolean) => void;
  onOpenSlot: (slot: EquipSlot) => void;
}) {
  const [view, setView] = useView<'gear' | 'stats'>('RealmViewsview','gear');
  const st = calcStats(save);
  const de = save.language === 'de';
  const lang = de ? 1 : 0;
  const activeMap = save.costumeMode ? save.costume : save.equipped;
  const equippedCount = equipmentGroups.flatMap(group => [...group.slots]).filter(slot => Boolean(activeMap[slot.id])).length;

  return (
    <section className="gear-panel">
      <div className="gear-panel-heading">
        <h2>{de ? 'Ausrüstung' : 'Equipment'}</h2>
        <span>{equippedCount} / {equipmentGroups.reduce((count, group) => count + group.slots.length, 0)}</span>
      </div>
      <div className="gear-segmented" role="group" aria-label={de ? 'Ansicht' : 'View'}>
        <button type="button" aria-pressed={view === 'gear'} onClick={() => setView('gear')}><FilledIcon name="shirt" size={16} /> Gear</button>
        <button type="button" aria-pressed={view === 'stats'} onClick={() => setView('stats')}><FilledIcon name="analytics" size={16} /> Stats</button>
      </div>
      {view === 'gear' ? <>
        <button type="button" className="gear-costume" aria-pressed={save.costumeMode} onClick={() => onToggleCostume(!save.costumeMode)}>
          {de ? 'Kostüm' : 'Costume'} · {save.costumeMode ? (de ? 'An' : 'On') : (de ? 'Aus' : 'Off')}
        </button>
        {equipmentGroups.map(group => (
          <section className="gear-group" key={group.title[0]}>
            <h3>{group.title[lang]}</h3>
            <div className="gear-slot-grid">
              {group.slots.map(({ id, icon: Icon, label }) => {
                const item = ITEMS.find(candidate => candidate.id === activeMap[id]);
                return (
                  <button type="button" className="gear-slot-row" key={id} onClick={() => onOpenSlot(id)}>
                    <span className="gear-slot-art">{item ? <GearIcon itemId={item.id} sprite={item.sprite} className="h-full w-full" /> : <Icon size={19} aria-hidden="true" />}</span>
                    <span className="gear-slot-copy">
                      <span className="gear-slot-label">{label[lang]}</span>
                      <span className="gear-slot-name" data-empty={!item}>{item?.name ?? (de ? 'Leer' : 'Empty')}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </> : (
        <dl className="gear-slot-grid gear-stats">
          {([['strength', de ? 'Stärke' : 'Strength', st.str], ['defense', de ? 'Verteidigung' : 'Defense', st.def],
            ['intelligence', de ? 'Intelligenz' : 'Intelligence', st.int], ['agility', de ? 'Beweglichkeit' : 'Agility', st.agi]] as const).map(([glyph, label, value]) => (
            <div className="gear-slot-row" key={glyph}>
              <dt>{label}</dt><dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}

export function CompanionSheet({ save, onClose, onSetActivePet }: {
  save: HeroSave; onClose: () => void; onSetActivePet: (id: string | null) => void;
}) {
  return <CompanionMotionSheet className="companion-sheet pet-collection-sheet" labelledBy="companion-title" onClose={onClose}>{dismiss => (
    <div className="companion-sheet-body">
      <header className="companion-heading">
        <h1 id="companion-title" tabIndex={-1} data-sheet-autofocus>{save.language === 'de' ? 'Gefährten' : 'Companions'}</h1>
        <div className="task-header-actions">
          <button type="button" className="pet-sheet-close"
            data-sheet-close aria-label={save.language === 'de' ? 'Schließen' : 'Close'} onClick={() => dismiss()}>
            <FilledIcon name="close" />
          </button>
        </div>
      </header>
      <PetsSection save={save} onSetActivePet={onSetActivePet} />
    </div>
  )}</CompanionMotionSheet>;
}

function PetsSection({ save, onSetActivePet }: { save: HeroSave; onSetActivePet: (id: string | null) => void }) {
  const de = save.language === 'de';
  const cards = companionCards(save);
  const unlocked = cards.filter((entry) => entry.unlocked);
  return <section className="companion-collection" aria-label={de ? 'Gefährten' : 'Companions'}>
    <div className="companion-heading"><h2>{de ? 'Deine Gefährten' : 'Your companions'}</h2><span>{unlocked.length} / {cards.length}</span></div>
    {!unlocked.length && <p>{de ? 'Der Fuchs schließt sich dir ab Stufe 2 an.' : 'The fox joins you at level 2.'}</p>}
    <div className="companion-grid">
      {unlocked.map(({ pet, def }) => {
        const active = save.activePetId === pet.id;
        return <button type="button" className="companion-card" key={pet.id} aria-pressed={active}
          onClick={() => onSetActivePet(active ? null : pet.id)}>
          <PetSprite pet={def} className="companion-sprite" />
          <strong>{pet.name}</strong><small>{active ? (de ? 'Aktiv' : 'Equipped') : (de ? 'Auswählen' : 'Equip')}</small>
        </button>;
      })}
    </div>
    {unlocked.length < cards.length && <>
      <div className="companion-heading"><h2>{de ? 'Entdecken' : 'Discover'}</h2></div>
      <div className="companion-grid">{cards.filter(({ unlocked: open }) => !open).map(({ def, pet }) => (
        <div className="companion-card companion-locked" key={pet.id}>
          <PetSprite pet={def} className="companion-sprite" />
          <strong>{pet.name}</strong>
          <small>{def.season === 'winter' ? (de ? 'Dez.–Feb.' : 'Dec–Feb')
            : def.season === 'fall' ? (de ? 'Okt.–Nov.' : 'Oct–Nov')
            : <>{de ? 'Stufe' : 'Lv.'} {def.level}
              {def.checks && <><br />{def.checks} {de ? 'Quests' : 'quests'}</>}
              {def.minutes && <><br />{def.minutes} {de ? 'Dungeon-Minuten' : 'dungeon min'}</>}
            </>}</small>
        </div>
      ))}</div>
    </>}
  </section>;
}

export function BossSection({
  onEvening,
  update,
  save,
  onBack,
  onOpenResolve,
  onOpenCutscene,
  onOpenWorldMap,
  fullFigure = false,
}: {
  save: HeroSave;
  onBack: () => void;
  onOpenResolve: () => void;
  onEvening: () => void;
  onOpenCutscene?: (arcId: WorldMapId, stageId?: string, mode?: 'stage' | 'victory') => void;
  onOpenWorldMap?: () => void;
  update: (fn: (s: HeroSave) => void) => void;
  fullFigure?: boolean;
}) {
  const briefing = useRef<HTMLDialogElement>(null);
  const attachSheet = useDraggableDialog(briefing);
  const [briefingOpen, setBriefingOpen] = useState(false);
  const briefingTitle = useId();
  const lang = save.language || 'en';
  const de = lang === 'de';
  const boss = getCurrentBossDef(save);
  const activeArc = getActiveStoryArc(save);
  const mech = getBossMechanicInfo(boss.mechanic, boss.mechanicDomain, lang);
  const targetRegion = boss.regionId
    ? WORLD_REGIONS.find((r) => r.id === boss.regionId)
    : undefined;
  const chapterTrophy = HOME_TROPHIES[activeArc.arc.rewardTrophyId];
  const isStoryBoss = Boolean(activeArc.stage && boss.arcId);

  return (
    <div>
      <RaidBossCard update={update} onEvening={onEvening}
        fullFigure={fullFigure}
        save={save}
        onBack={onBack}
        onStrike={onOpenResolve}
        onBriefing={() => { briefing.current?.showModal(); setBriefingOpen(true); }}
      />
      <dialog ref={attachSheet} aria-labelledby={briefingTitle} className="raid-briefing" onClose={() => setBriefingOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) briefing.current?.close();
        }}>
        <div className="p-6">
          <header className="flex items-center justify-between gap-3">
            <h2 id={briefingTitle} className="text-base font-semibold text-[#f5f5f7]">{de ? 'Merlins Briefing' : "Merlin's Briefing"}</h2>
            <form method="dialog">
              <button type="submit" className="raid-round-action text-[#d9d4df]" data-sheet-close aria-label={de ? 'Schließen' : 'Close'}>
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
          </header>
          {onOpenCutscene && (
            <button type="button" className="mt-3 inline-flex min-h-9 items-center gap-2 text-sm font-semibold text-[#d1b3ee]"
              onClick={() => {
                briefing.current?.close();
                onOpenCutscene(activeArc.arc.id, activeArc.stage?.id, activeArc.completed ? 'victory' : 'stage');
              }}>
              <Play className="h-4 w-4" aria-hidden="true" />{de ? 'Geschichte ansehen' : 'Watch story'}
            </button>
          )}
          {targetRegion && onOpenWorldMap && (
            <button type="button" onClick={() => {
              briefing.current?.close();
              onOpenWorldMap();
            }} className="mt-3 inline-flex items-center gap-2 text-xs text-[#c8aacd] hover:text-white">
              <MapIcon className="h-3.5 w-3.5" />{targetRegion.name}
            </button>
          )}
          {((save.bossBonusMaxHp || 0) > 0 || (save.bossHealedTotal || 0) > 0) && (
            <div className="mx-auto mt-4 flex max-w-md flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-xl border border-[#ff453a]/30 bg-[#2a1719] px-4 py-2 text-xs text-[#fca5a5]">
              {(save.bossBonusMaxHp || 0) > 0 && (
                <span className="font-mono-num inline-flex items-center gap-1 font-semibold">
                  <RewardValue kind="hp" value={`+${save.bossBonusMaxHp}`} iconClassName="h-3.5 w-3.5" />
                  <span>{de ? 'Max gestärkt' : 'Bonus Max'}</span>
                </span>
              )}
              {(save.bossHealedTotal || 0) > 0 && (
                <span className="font-mono-num inline-flex items-center gap-1 font-semibold">
                  <RewardValue kind="hp" value={`+${save.bossHealedTotal}`} iconClassName="h-3.5 w-3.5" />
                  <span>{de ? 'regeneriert' : 'regenerated'}</span>
                </span>
              )}
              {(save.bossEnrageCount || 0) > 0 && (
                <span className="font-mono-num text-[#f87171]">
                  {de ? `(${save.bossEnrageCount}x Wut)` : `(${save.bossEnrageCount}x Enraged)`}
                </span>
              )}
            </div>
          )}

          {/* Active Boss Special Mechanic & Chapter Trophy Panel */}
          <div className="mt-6 grid grid-cols-1 gap-3 text-left sm:grid-cols-2">
            {briefingOpen && <MerlinDialogue title={mech.title} text={mech.detail} emphasis={mech.emphasis} />}

            <div className="rounded-xl border border-white/[0.06] bg-[#121216] p-4">
              <div className="flex items-center gap-2">
                <Trophy className="h-4 w-4 shrink-0 text-[#e8b84b]" />
                <p className="text-xs font-bold text-[#e8b84b]">
                  {isStoryBoss
                    ? de
                      ? `Kapitel-${activeArc.arc.chapterNumeral}-Trophäe`
                      : `Chapter ${activeArc.arc.chapterNumeral} Trophy`
                    : de
                      ? 'Endlos-Raid Belohnung'
                      : 'Endless Raid Reward'}
                </p>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#d4d4d8]">
                {isStoryBoss && chapterTrophy ? (
                  <>
                    <span>{de ? (chapterTrophy.nameDe || chapterTrophy.name) : chapterTrophy.name} ·</span>
                    <RewardList
                      iconClassName="h-3.5 w-3.5"
                      items={[
                        { kind: 'xp', value: `+${activeArc.arc.rewardXp}` },
                        { kind: 'gold', value: `+${activeArc.arc.rewardGold}` },
                      ]}
                    />
                  </>
                ) : (
                  <RewardList
                    iconClassName="h-3.5 w-3.5"
                    items={[
                      { kind: 'gold', value: '+' },
                      { kind: 'xp', value: '+' },
                    ]}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </dialog>
    </div>
  );
}

export function SoundscapeCoverArt({ trackId }: { trackId: AmbientSoundscapeId }) {
  if (Object.hasOwn(NEW_SOUNDSCAPES, trackId)) {
    return <img src={soundscapeCoverUrl(trackId)} alt="" className="pixel-svg h-full w-full object-cover" />;
  }
  if (trackId === 'guild-hall') {
    return (
      <svg viewBox="0 0 24 24" className="pixel-svg h-full w-full" shapeRendering="crispEdges" aria-hidden="true">
        <rect width="24" height="24" fill="#251611" />
        <rect x="2" y="16" width="20" height="8" fill="#3b2319" />
        <rect x="6" y="7" width="12" height="12" fill="#180e0b" />
        <rect x="5" y="6" width="14" height="2" fill="#5e3a29" />
        <rect x="10" y="11" width="4" height="6" fill="#f97316" />
        <rect x="11" y="9" width="2" height="4" fill="#fde047" />
        <rect x="9" y="14" width="6" height="4" fill="#ea580c" />
        <rect x="8" y="17" width="8" height="2" fill="#7c2d12" />
      </svg>
    );
  }
  if (trackId === 'forest-path') {
    return (
      <svg viewBox="0 0 24 24" className="pixel-svg h-full w-full" shapeRendering="crispEdges" aria-hidden="true">
        <rect width="24" height="24" fill="#0d2119" />
        <rect x="16" y="3" width="4" height="4" fill="#d9f99d" />
        <rect x="4" y="12" width="6" height="7" fill="#14532d" />
        <rect x="5" y="8" width="4" height="5" fill="#166534" />
        <rect x="6" y="5" width="2" height="4" fill="#22c55e" />
        <rect x="13" y="10" width="7" height="9" fill="#14532d" />
        <rect x="14" y="7" width="5" height="4" fill="#15803d" />
        <rect x="0" y="19" width="24" height="5" fill="#1a3b2a" />
        <rect x="9" y="19" width="6" height="5" fill="#5c4738" />
      </svg>
    );
  }
  if (trackId === 'boss-arena') {
    return (
      <svg viewBox="0 0 24 24" className="pixel-svg h-full w-full" shapeRendering="crispEdges" aria-hidden="true">
        <rect width="24" height="24" fill="#1b0d12" />
        <rect x="4" y="4" width="3" height="6" fill="#7f1d1d" />
        <rect x="17" y="4" width="3" height="6" fill="#7f1d1d" />
        <rect x="7" y="8" width="10" height="9" fill="#38131d" />
        <rect x="9" y="11" width="2" height="2" fill="#f87171" />
        <rect x="13" y="11" width="2" height="2" fill="#f87171" />
        <rect x="10" y="15" width="4" height="2" fill="#ef4444" />
        <rect x="2" y="19" width="20" height="5" fill="#271018" />
        <rect x="6" y="19" width="12" height="2" fill="#dc2626" />
      </svg>
    );
  }
  if (trackId === 'arcane-study') {
    return (
      <svg viewBox="0 0 24 24" className="pixel-svg h-full w-full" shapeRendering="crispEdges" aria-hidden="true">
        <rect width="24" height="24" fill="#161124" />
        <rect x="5" y="4" width="14" height="10" fill="#241c3d" />
        <rect x="7" y="6" width="1" height="3" fill="#93c5fd" />
        <rect x="12" y="5" width="1" height="4" fill="#c4b5fd" />
        <rect x="16" y="7" width="1" height="3" fill="#93c5fd" />
        <rect x="6" y="15" width="12" height="6" fill="#4c1d95" />
        <rect x="8" y="16" width="8" height="4" fill="#a855f7" />
        <rect x="11" y="15" width="2" height="6" fill="#e9d5ff" />
      </svg>
    );
  }
  if (trackId === 'dark-castle') {
    return (
      <svg viewBox="0 0 24 24" className="pixel-svg h-full w-full" shapeRendering="crispEdges" aria-hidden="true">
        <rect width="24" height="24" fill="#0d111a" />
        <rect x="17" y="3" width="4" height="4" fill="#cbd5e1" />
        <rect x="4" y="9" width="4" height="15" fill="#1e293b" />
        <rect x="16" y="9" width="4" height="15" fill="#1e293b" />
        <rect x="8" y="12" width="8" height="12" fill="#334155" />
        <rect x="10" y="6" width="4" height="6" fill="#1e293b" />
        <rect x="11" y="3" width="2" height="3" fill="#475569" />
        <rect x="10" y="17" width="4" height="7" fill="#0f172a" />
        <rect x="5" y="13" width="2" height="2" fill="#f59e0b" />
        <rect x="17" y="13" width="2" height="2" fill="#f59e0b" />
      </svg>
    );
  }
  if (trackId === 'hide-drift') {
    return (
      <svg viewBox="0 0 24 24" className="pixel-svg h-full w-full" shapeRendering="crispEdges" aria-hidden="true">
        <rect width="24" height="24" fill="#1f1024" />
        <rect x="0" y="15" width="24" height="9" fill="#2e1042" />
        <rect x="5" y="4" width="14" height="10" fill="#be185d" />
        <rect x="6" y="6" width="12" height="6" fill="#f472b6" />
        <rect x="7" y="9" width="10" height="5" fill="#fb923c" />
        <rect x="8" y="11" width="8" height="3" fill="#fde047" />
        <rect x="0" y="16" width="24" height="2" fill="#831843" />
        <rect x="4" y="19" width="16" height="2" fill="#db2777" />
      </svg>
    );
  }
  if (trackId === 'sunken-temple') {
    return (
      <svg viewBox="0 0 24 24" className="pixel-svg h-full w-full" shapeRendering="crispEdges" aria-hidden="true">
        <rect width="24" height="24" fill="#081c2b" />
        <rect x="4" y="3" width="2" height="2" fill="#7dd3fc" />
        <rect x="16" y="5" width="2" height="2" fill="#bae6fd" />
        <rect x="5" y="10" width="3" height="12" fill="#0f3d56" />
        <rect x="16" y="10" width="3" height="12" fill="#0f3d56" />
        <rect x="4" y="8" width="16" height="3" fill="#155e75" />
        <rect x="10" y="13" width="4" height="5" fill="#38bdf8" />
        <rect x="11" y="14" width="2" height="3" fill="#e0f2fe" />
        <rect x="0" y="20" width="24" height="4" fill="#0c4a6e" />
      </svg>
    );
  }
  if (trackId === 'starlight-observatory') {
    return (
      <svg viewBox="0 0 24 24" className="pixel-svg h-full w-full" shapeRendering="crispEdges" aria-hidden="true">
        <rect width="24" height="24" fill="#0c0f24" />
        <rect x="4" y="4" width="2" height="2" fill="#fde047" />
        <rect x="17" y="5" width="2" height="2" fill="#c7d2fe" />
        <rect x="9" y="3" width="1" height="1" fill="#ffffff" />
        <rect x="14" y="9" width="1" height="1" fill="#ffffff" />
        <rect x="7" y="11" width="10" height="8" fill="#1e1b4b" />
        <rect x="9" y="9" width="6" height="3" fill="#312e81" />
        <rect x="12" y="8" width="6" height="2" fill="#818cf8" />
        <rect x="5" y="19" width="14" height="5" fill="#3730a3" />
      </svg>
    );
  }
  if (trackId === 'alchemist-cellar') {
    return (
      <svg viewBox="0 0 24 24" className="pixel-svg h-full w-full" shapeRendering="crispEdges" aria-hidden="true">
        <rect width="24" height="24" fill="#121c16" />
        <rect x="9" y="4" width="6" height="3" fill="#4ade80" />
        <rect x="11" y="2" width="2" height="2" fill="#bbf7d0" />
        <rect x="6" y="11" width="12" height="8" fill="#1f2937" />
        <rect x="7" y="9" width="10" height="3" fill="#374151" />
        <rect x="8" y="10" width="8" height="2" fill="#22c55e" />
        <rect x="8" y="20" width="8" height="2" fill="#f97316" />
        <rect x="10" y="19" width="4" height="2" fill="#fde047" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="pixel-svg h-full w-full" shapeRendering="crispEdges" aria-hidden="true">
      <rect width="24" height="24" fill="#0d1e2b" />
      <rect x="3" y="4" width="16" height="2" fill="#2dd4bf" />
      <rect x="6" y="6" width="12" height="2" fill="#67e8f9" />
      <rect x="3" y="13" width="7" height="7" fill="#1e3a5f" />
      <rect x="5" y="10" width="4" height="4" fill="#93c5fd" />
      <rect x="13" y="11" width="8" height="9" fill="#164e63" />
      <rect x="15" y="9" width="4" height="3" fill="#e0f2fe" />
      <rect x="0" y="19" width="24" height="5" fill="#0f293d" />
    </svg>
  );
}

export function AmbientPlayerCard({
  lang,
  enabled,
  trackId,
  volume,
  onToggle,
  onSelectTrack,
  onChangeVolume,
}: {
  lang: AppLanguage;
  enabled: boolean;
  trackId: AmbientSoundscapeId;
  volume: number;
  onToggle: (enabled: boolean) => void;
  onSelectTrack: (trackId: AmbientSoundscapeId) => void;
  onChangeVolume: (volume: number) => void;
}) {
  const de = lang === 'de';
  const currentIdx = Math.max(
    0,
    AMBIENT_SOUNDSCAPES.findIndex((t) => t.id === trackId)
  );
  const track = AMBIENT_SOUNDSCAPES[currentIdx] || AMBIENT_SOUNDSCAPES[0];
  const [elapsedSec, setElapsedSec] = useState(0);
  const swipeStartXRef = useRef<number | null>(null);

  const cycleSeconds = 60;

  const elapsedMs = useRef(0);
  useEffect(() => {
    elapsedMs.current = 0;
    setElapsedSec(0);
  }, [trackId]);

  useEffect(() => {
    if (!enabled) return;
    const start = Date.now() - elapsedMs.current;
    const stop = visibleClock(() => {
      setElapsedSec(Math.floor((Date.now() - start) / 1000) % cycleSeconds);
    }, 1000, start);
    return () => {
      stop();
      elapsedMs.current = Date.now() - start;
    };
  }, [enabled, trackId]);

  const stepTrack = (delta: number) => {
    unlockAudio();
    const nextIdx =
      (currentIdx + delta + AMBIENT_SOUNDSCAPES.length) % AMBIENT_SOUNDSCAPES.length;
    onSelectTrack(AMBIENT_SOUNDSCAPES[nextIdx].id);
  };

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, input')) return;
    swipeStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    const startX = swipeStartXRef.current;
    swipeStartXRef.current = null;
    if (startX === null) return;
    const endX = e.changedTouches[0]?.clientX ?? startX;
    const diff = endX - startX;
    if (Math.abs(diff) >= 40) {
      stepTrack(diff < 0 ? 1 : -1);
    }
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, input')) return;
    swipeStartXRef.current = e.clientX;
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    const startX = swipeStartXRef.current;
    swipeStartXRef.current = null;
    if (startX === null) return;
    const diff = e.clientX - startX;
    if (Math.abs(diff) >= 44) {
      stepTrack(diff < 0 ? 1 : -1);
    }
  };

  const volPct = Math.round(volume * 100);
  const progressPct = enabled ? Math.max(4, Math.round((elapsedSec / cycleSeconds) * 100)) : 0;
  const mins = Math.floor(elapsedSec / 60);
  const secs = String(elapsedSec % 60).padStart(2, '0');

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      className="min-w-0 max-w-full cursor-grab select-none overflow-hidden ui-card-radius border border-white/[0.08] bg-[#151519] px-4 py-4 touch-pan-y active:cursor-grabbing"
    >
      {/* Top Row: Cover + Track Name (Top-Left) & Volume Slider (Top-Right) */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-white/[0.1] bg-[#111114] shadow-sm">
            <SoundscapeCoverArt trackId={track.id} />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold leading-tight text-[#f5f5f7]">
              {de ? track.nameDe : track.name}
            </p>
            <p className="mt-1 truncate text-[11px] text-secondary">
              {de ? track.subtitleDe : track.subtitle}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => {
              unlockAudio();
              onChangeVolume(volume > 0 ? 0 : 0.45);
            }}
            aria-label={
              volume === 0
                ? de
                  ? 'Ton einschalten'
                  : 'Unmute ambient audio'
                : de
                  ? 'Stummschalten'
                  : 'Mute ambient audio'
            }
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-secondary transition-colors hover:bg-[#222228] hover:text-[#f5f5f7]"
          >
            {volume === 0 || !enabled ? (
              <VolumeX className="h-4 w-4" strokeWidth={1.75} />
            ) : (
              <Volume2 className="h-4 w-4" strokeWidth={1.75} />
            )}
          </button>
          <input
            type="range"
            min={0}
            max={100}
            value={volPct}
            onChange={(e) => {
              unlockAudio();
              onChangeVolume(Number(e.target.value) / 100);
            }}
            aria-label={de ? 'Lautstärke' : 'Volume'}
            className="h-1.5 w-14 cursor-pointer accent-[#f5f5f7] sm:w-20"
          />
        </div>
      </div>

      {/* Playleiste (Looping Progress Bar) */}
      <div className="mt-3">
        <div className="relative h-1 w-full overflow-hidden rounded-full bg-white/[0.1]">
          <div
            className="h-full rounded-full transition-[width] duration-700 ease-linear"
            style={{
              width: `${progressPct}%`,
              backgroundColor: enabled ? '#f5f5f7' : 'rgba(255,255,255,0.28)',
            }}
          />
        </div>
        <div className="font-mono-num mt-1 flex items-center justify-between text-[10px] text-[#71717a]">
          <span>
            {mins}:{secs}
          </span>
          <span>
            {currentIdx + 1}/{AMBIENT_SOUNDSCAPES.length} · ∞
          </span>
        </div>
      </div>

      {/* Spotify-Style Transport Controls: Previous / Play-Pause / Next */}
      <div className="mt-1 flex items-center justify-center gap-6">
        <button
          type="button"
          onClick={() => stepTrack(-1)}
          aria-label={de ? 'Vorheriges Theme' : 'Previous theme'}
          className="grid h-11 w-11 place-items-center rounded-full text-secondary transition-colors hover:bg-white/[0.06] hover:text-[#f5f5f7]"
        >
          <SkipBack className="h-5 w-5 fill-current" />
        </button>

        <button
          type="button"
          onClick={() => {
            unlockAudio();
            onToggle(!enabled);
          }}
          aria-label={
            enabled
              ? de
                ? 'Pausieren'
                : 'Pause'
              : de
                ? 'Abspielen'
                : 'Play'
          }
          className="grid h-11 w-11 place-items-center rounded-full bg-[#f5f5f7] text-[#111113] transition-transform hover:bg-white"
        >
          {enabled ? (
            <Pause className="h-5 w-5 fill-current" />
          ) : (
            <Play className="ml-1 h-5 w-5 fill-current" />
          )}
        </button>

        <button
          type="button"
          onClick={() => stepTrack(1)}
          aria-label={de ? 'Nächstes Theme' : 'Next theme'}
          className="grid h-11 w-11 place-items-center rounded-full text-secondary transition-colors hover:bg-white/[0.06] hover:text-[#f5f5f7]"
        >
          <SkipForward className="h-5 w-5 fill-current" />
        </button>
      </div>
    </div>
  );
}

function ChallengesSection({
  save,
  onJoinWeekly,
  onClaimWeekly,
  onJoinDaily,
  onClaimDaily,
}: {
  save: HeroSave;
  onJoinWeekly: (id: string) => void;
  onClaimWeekly: (id: string) => void;
  onJoinDaily: (id: string) => void;
  onClaimDaily: (id: string) => void;
}) {
  const de = save.language === 'de';
  const dailyState = syncDailyChallenges(save);
  const weeklyState = syncWeeklyChallenges(save);
  const [selected, setSelected] = useState<string>();
  function cards(state: typeof dailyState | typeof weeklyState) {
    const weekly = 'weekKey' in state;
    const pool = weekly ? WEEKLY_CHALLENGE_POOL : DAILY_CHALLENGE_POOL;
    const join = weekly ? onJoinWeekly : onJoinDaily;
    const claim = weekly ? onClaimWeekly : onClaimDaily;
    return state.entries.map(entry => {
      const def = pool.find(item => item.id === entry.id);
      if (!def) return null;
      const title = de ? def.nameDe : def.name;
      const description = de ? def.descDe : def.desc;
      const badge = {
        weekly, completed: entry.done || entry.claimed,
        id: 'badgeId' in def ? def.badgeId : def.id,
        name: de && 'badgeNameDe' in def ? def.badgeNameDe : def.badgeName,
      };
      const rewards = <RewardList iconClassName="h-3.5 w-3.5" items={[
        { kind: 'xp', value: `+${def.completionXP}` },
        { kind: 'gold', value: `+${def.completionGold}` },
      ]}/>;
      return <div key={def.id} className={`relative ui-card-radius border bg-[#18181b] ${weekly ? 'border-white/[0.07] p-6' : 'border-white/[0.08] p-4 sm:p-6'}`}>
        <div className="flex items-start gap-4">
          <ChallengeBadgeIcon {...badge} className="-mt-1 h-16 w-16 shrink-0 sm:h-[72px] sm:w-[72px]" />
          <div className="min-w-0 flex-1">
            <h3 className="text-base font-semibold text-[#f5f5f7]">{title}</h3>
            <p className="text-[11px] font-semibold uppercase tracking-wider" style={{color:def.color}}>
              {de ? 'Siegel' : 'Badge'} · {badge.name}
            </p>
            <div className="font-mono-num mt-2 text-xs font-semibold text-[#e8b84b]">{rewards}</div>
            <p className="mt-2 text-xs text-secondary">{description}</p>
            <div className="mt-3" role="progressbar" aria-label={title} aria-valuenow={entry.progress} aria-valuemin={0} aria-valuemax={def.target}>
              <MeterBar value={entry.progress} max={def.target} color="bg-gradient-to-r from-[#d49b2a] to-[#f5c249]" />
            </div>
            {entry.joined && <div className="mt-3 text-xs text-secondary">
              {entry.claimed ? <span className="inline-flex items-center gap-2 font-semibold text-[#30d158]">
                <Check className="h-3.5 w-3.5" />
                {weekly ? (de ? 'Siegel erhalten · Eingelöst' : 'Badge Earned · Claimed') : (de ? 'Eingelöst' : 'Claimed')}
              </span> : entry.done ? (
                <button type="button" onClick={() => claim(def.id)}
                  className="min-h-[38px] rounded-full bg-[#30d158] px-4 py-2 font-semibold text-[#092110] hover:bg-[#4cd96e]">
                  {weekly ? (de ? 'Siegel & Belohnung abholen' : 'Claim Badge & Reward') : (de ? 'Belohnung abholen' : 'Claim Reward')}
                </button>
              ) : (de ? 'Läuft…' : 'In Progress')}
            </div>}
          </div>
        </div>
        {!entry.joined && <button type="button" className="absolute inset-0 w-full rounded-[inherit]" aria-haspopup="dialog"
          aria-label={title} onClick={() => setSelected(def.id)} />}
        {!entry.joined && selected === def.id && <CompanionMotionSheet className="completion-sheet trial-sheet" label={title}
          onClose={() => setSelected(undefined)}>{dismiss => (
          <div className="completion-sheet-content">
            <div className="completion-toolbar">
              <span/>
              <ChallengeBadgeIcon {...badge} className="mt-1 h-24 w-24"/>
              <button type="button" data-sheet-close aria-label={de ? 'Schließen' : 'Close'} onClick={() => dismiss()}><FilledIcon name="close" size={19}/></button>
            </div>
            <p className="completion-divider">{badge.name}</p>
            <h2 tabIndex={-1} data-sheet-autofocus className="completion-task-name">{title}</h2>
            <p className="text-sm text-[#bdb8c5]">{description}</p>
            <p className="completion-divider">{de ? 'Bei Abschluss' : 'On completion'}</p>
            <div className="font-mono-num text-sm font-semibold text-[#e8b84b]">{rewards}</div>
            <button type="button" className="completion-continue" onClick={() => dismiss(() => join(def.id))}>
              {de ? 'Annehmen & beitreten für' : 'Accept & join for'}
              <RewardValue kind="gold" value={`+${def.joinGold}`} iconClassName="h-5 w-5"/>
            </button>
          </div>
        )}</CompanionMotionSheet>}
      </div>;
    });
  }


  return (
    <div className="space-y-6">
      {/* Daily Rotating Challenges */}
      <div className="space-y-3">
        <div className="px-1">
          <h2 className="text-base font-semibold text-[#f5f5f7]">
            {de ? 'Tägliche Herausforderungen' : "Today's Daily Challenges"}
          </h2>
          <p className="text-xs text-secondary">
            {de
              ? 'Jeden Tag 3 neue Quests · Jederzeit annehmen & heute abschließen'
              : '3 fresh challenges every day · Join & complete before midnight'}
          </p>
        </div>

        <div className="space-y-3">
          {cards(dailyState)}
        </div>
      </div>

      {/* Weekly Rotating Realm Mastery Challenges */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2 px-1">
          <div>
            <h2 className="text-base font-semibold text-[#f5f5f7]">
              {de ? 'Wöchentliche Reichs-Challenges' : 'Weekly Realm Mastery Challenges'}
            </h2>
            <p className="text-xs text-secondary">
              {de
                ? 'Wechseln jeden Montag · Schließe alle Aufgaben ab & verdiene das Wochen-Siegel'
                : 'Rotates every Monday · Join, complete & earn each weekly badge'}
            </p>
          </div>
          <span className="font-mono-num text-xs font-semibold text-secondary">
            {weeklyState.weekKey}
          </span>
        </div>

        <div className="space-y-3">
          {cards(weeklyState)}
        </div>
      </div>
    </div>
  );
}

function ShopDiscountBanner({ save }: { save: HeroSave }) {
  if ((save.world?.merchantDiscountPct || 0) <= 0) return null;
  const t = getT(save.language);
  return (
    <div className="flex items-center gap-2 rounded-xl border border-[#eab949]/35 bg-[#292214] px-4 py-3 text-xs font-semibold text-[#f3ca6b]">
      <Tag className="h-3.5 w-3.5 shrink-0" />
      <span>{t.merchantDiscountBanner}</span>
    </div>
  );
}

// Shop recommendations only. Inventory equipment rules stay unchanged.
const shopClasses: Record<string, HeroSave['className'][]> = {
  oakshield: ['Knight'], 'iron-buckler': ['Knight'], 'dragon-kite': ['Knight'],
  wardbook: ['Mage', 'Healer'], 'crystal-orb': ['Mage', 'Healer'],
  ironhelm: ['Knight'], 'paladin-helm': ['Knight'], steelplate: ['Knight'],
  'ranger-hat': ['Bowman'], 'emerald-tunic': ['Bowman'],
  'astral-hat': ['Mage', 'Healer', 'Rogue'], 'star-robe': ['Mage', 'Healer'],
  'shadow-leathers': ['Rogue'],
};

const cosmeticArt: Record<string, string> = {
  'winter-crown': 'legendary-lvl20', 'badge-chrono-orb': 'moon-compass',
  'badge-phoenix-spark': 'rare-streak-7', 'autumn-wisp': 'lotus',
  'time-rune': 'epic-focus-120', 'badge-halo': 'rare-daily-3',
};

const MARKET_CATEGORIES = [
  { id: 'Supplies', de: 'Vorräte', art: 'mana-tonic' },
  { id: 'Gear', de: 'Ausrüstung', art: 'basic-equipped-3' },
  { id: 'Cosmetics', de: 'Kosmetik', art: 'legendary-lvl20' },
  { id: 'Seasonal', de: 'Saison', art: 'basic-clean-3' },
] as const;
type MarketCategory = (typeof MARKET_CATEGORIES)[number]['id'];

function MarketSection({
  onSell,
  save,
  onBuy,
  onBuyQuestItem,
  onEquipItem,
  onBuyCosmetic,
  onActivateCosmetic,
}: {
  save: HeroSave;
  onSell: (id: string) => void;
  onBuy: (id: string) => void;
  onBuyQuestItem: (id: string, quantity?: number) => void;
  onEquipItem: (id: string) => void;
  onBuyCosmetic: (id: string) => void;
  onActivateCosmetic: (id: string) => void;
}) {
  const [category, setCategory] = useView<MarketCategory>('market.category','Supplies');

  const [selling, setSelling] = useView('RealmViewsselling',false);
  const [pending, setPending] = useState('');
  const de = save.language === 'de';
  const [quote] = useState(() => {
    const lines = [
      getMerlinMarketQuote(save, save.language),
      ...(de ? [
        'Die Tränke sind frisch. Die **Flaschen** sind älter als ich.',
        'Der Stab dort hat dich ausgesucht. Das behauptet er jedenfalls.',
        'Sieh dich um! Ich muss nur kurz die **Truhe** füttern.',
        'Mein Rat? Lass immer etwas Gold für den Heimweg übrig.',
        'Heute Morgen hat mir ein Rabe diese **Schriftrollen** gebracht.',
        'Wenn die Rüstung flüstert, grüß bitte zurück.',
      ] : [
        'Fresh potions today. The **bottles** are older than I am.',
        'That staff chose you. Or so it tells me.',
        'Take a look around! I just need to feed the **chest**.',
        'My advice? Save a little gold for the journey home.',
        'A raven brought me these **scrolls** this morning.',
        'If the armour whispers, do say hello.',
      ]),
    ];
    let previous = '';
    try { previous = localStorage.getItem('arcana.market.line') || ''; } catch { /* private storage */ }
    const choices = lines.filter(line => line !== previous);
    return choices[Math.floor(Math.random() * choices.length)];
  });
  useEffect(() => {
    try { localStorage.setItem('arcana.market.line', quote); } catch { /* private storage */ }
  }, [quote]);
  const [speaking, setSpeaking] = useState(true);
  useEffect(() => {
    const timer = window.setTimeout(() => setSpeaking(false), Math.max(4700, merlinRevealDuration(quote) + 1400));
    return () => window.clearTimeout(timer);
  }, [quote]);

  const season = getActiveSeason();
  const buy = de ? 'Kaufen' : 'Buy';
  const sell = de ? 'Verkaufen' : 'Sell';
  const equip = de ? 'Anlegen' : 'Equip';
  const active = de ? 'Aktiv' : 'Active';
  const rows: MarketRow[] = [];
  if (category === 'Supplies' && !selling) {
    for (const item of QUEST_SHOP) {
      rows.push({ ...item, detail: item.desc, art: <AchievementArt id={item.id === 'bounty-writ' ? 'epic-quests-50' : item.id === 'scroll-damage' ? 'legendary-arsenal-10' : item.id} />, run: quantity => onBuyQuestItem(item.id, quantity) });
    }
  }
  for (const item of ITEMS) {
    if (!item.cost || !isGearAllowedForClass(item, save.className)) continue;
    const classes = item.allowedClasses ?? shopClasses[item.id];
    if (classes && !classes.includes(save.className)) continue;
    const gear = classes || ['Legs', 'Boots', 'Gloves', 'Eyewear', 'Necklace', 'Ring'].includes(item.slot);
    const group = item.seasonal && (gear || item.slot === 'Off-hand') ? 'Seasonal' : gear ? 'Gear' : 'Cosmetics';
    if (category !== group || (!selling && item.seasonal && item.seasonal !== season)) continue;
    const owned = save.owned.includes(item.id);
    const equipped = save.equipped[item.slot] === item.id;
    rows.push({
      ...item, owned, worn: equipped || save.costume[item.slot] === item.id,
      detail: [item.slot, ...Object.entries(item.stats).map(([k,v]) => '+' + v + ' ' + k.toUpperCase())].join(' · '),
      comparison:!equipped&&<EquipmentDelta save={save} item={item}/>,
      art: <MarketGearArt sprite={item.sprite} rarity={item.rarity} />,
      action: equipped ? active : equip,
      run: () => owned ? onEquipItem(item.id) : onBuy(item.id),
    });
  }
  if (category === 'Cosmetics') {
    for (const item of AVATAR_BACKDROPS) {
      if (!item.cost) continue;
      const worn = AVATAR_BACKDROPS[save.avatar.bg - LEGACY_BACKDROP_COUNT]?.id === item.id;
      rows.push({
        ...item, name: de ? item.nameDe : item.name, owned: save.ownedBackdrops?.includes(item.id), worn,
        detail: de ? 'Hintergrund' : 'Backdrop', action: worn ? active : equip,
        art: <svg viewBox="0 13 48 32" className="w-9 rounded" aria-hidden="true"
          dangerouslySetInnerHTML={{ __html: paintLandscape(LEGACY_BACKDROP_COUNT + AVATAR_BACKDROPS.indexOf(item)) }} />,
        run: () => onBuyQuestItem(item.id),
      });
    }
    for (const item of COSMETICS) {
      if (!selling && (item.shop === 'Time Traveler Shop' || (item.seasonal && item.seasonal !== season))) continue;
      const owned = save.ownedCosmetics.includes(item.id);
      const worn = save.activeCosmetics[item.type] === item.id;
      rows.push({
        ...item, owned, worn, detail: item.type, action: worn ? (de ? 'Ablegen' : 'Remove') : equip,
        art: <AchievementArt id={cosmeticArt[item.id] ?? (item.type === 'Frame' ? 'market-frame' : 'basic-streak-3')} />,
        run: () => owned ? onActivateCosmetic(item.id) : onBuyCosmetic(item.id),
      });
    }
  }
  const visible = rows.filter(row => !selling || row.owned);
  const selected = visible.find(row => row.id === pending);
  return (
    <div className="market-content">
      <div>
        <div className="market-stone-wall relative isolate flex min-h-44 items-end justify-center overflow-hidden">
          <PaintedMarketWall />
          <img className="market-keeper" src={merlin} alt="Merlin" />
          <div className="market-counter absolute inset-x-0 bottom-0 z-10 h-8" aria-hidden="true" />
        </div>
        <h1>{de ? 'Merlins Markt' : 'Merlin’s Market'}</h1>
        <div className={`market-greeting ${speaking ? '' : 'silent'}`} aria-hidden={!speaking}>
          <div><div className="p-3"><MerlinDialogue text={quote} /></div></div>
        </div>
      </div>
      <div className="trade-switch" role="group" aria-label={de ? 'Handel' : 'Trade'}>
        {[buy, sell].map((label,i) => (
          <button key={label} type="button" aria-pressed={selling === Boolean(i)}
            onClick={() => { setSelling(Boolean(i)); setPending(''); if (i && category === 'Supplies') setCategory('Gear'); }}
            >
            {de ? label : label + ' Items'}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-4 gap-2" role="group" aria-label={de ? 'Kategorien' : 'Categories'}>
        {MARKET_CATEGORIES.map(item => (
          <button type="button" key={item.id} aria-pressed={category === item.id}
            onClick={() => { setCategory(item.id); setPending(''); }}
            className="flex flex-col items-center gap-2 rounded-xl border border-white/10 bg-white/[.055] py-2 text-[10px] font-semibold aria-pressed:border-[var(--arcana-lavender)] aria-pressed:bg-[#a58bcd]/15">
            <AchievementArt id={item.art} />{de ? item.de : item.id}
          </button>
        ))}
      </div>
      {!selling && <ShopDiscountBanner save={save} />}
      <div className="market-list">
        {!visible.length && <p className="col-span-full py-6 text-center text-sm text-white/60">
          {category === 'Supplies' ? (de ? 'Vorräte findest du unter Ausrüstung → Werte.' : 'Use supplies under Equipment → Stats.')
            : selling ? (de ? 'Keine Gegenstände zum Verkaufen.' : 'No items to sell in this category.')
            : (de ? 'Derzeit keine Angebote.' : 'No items available this season.')}
        </p>}
        {visible.map(item => (
          <button key={item.id} type="button" aria-haspopup="dialog" aria-label={item.name}
            onClick={() => setPending(item.id)}>
            <span className="market-art">{item.art}</span>
            <span className="min-w-0 flex-1">
              <strong>{item.name}</strong>
              <small>{item.detail}</small>
            </span>
            {selling || !item.owned
              ? <RewardValue kind="gold" value={selling ? '+' + saleGold(item.cost) : getDiscountedCost(save, item.cost)}/>
              : <span>{item.action}</span>}
          </button>
        ))}
      </div>
      {selected && <MarketSheet item={selected} selling={selling} supply={category === 'Supplies'}
        de={de} price={selling ? saleGold(selected.cost) : getDiscountedCost(save, selected.cost)}
        gold={save.gold} close={() => setPending('')} sell={onSell} />}
    </div>
  );
}

interface RelicEntry {
  id: string;
  tier: 'Prologue' | AchievementTier;
  title: string;
  desc: string;
  unlocked: boolean;
  current: number;
  target: number;
  vaultSlot?: 'core4x4' | 'milestones';
}

function AchievementsSection({ save }: { save: HeroSave }) {
  const [vaultView, setVaultView] = useView<'core4x4' | 'milestones'>('vault.tab','core4x4');
  const [selectedId, setSelectedId] = useView<string | null>('achievement.expanded',null);
  const de = save.language === 'de';

  const onboarding = getOnboardingTasks(save);
  const onboardingBadgeMap: Record<string, { doneText: string; todoText: string }> = {
    'create-task': {
      doneText: de ? 'Erste Quest ins Tagebuch eingetragen.' : 'Created your first task.',
      todoText: de ? 'Erstelle deine erste Gewohnheit oder Aufgabe.' : 'Add your first Habit or To-Do.',
    },
    'complete-task': {
      doneText: de ? 'Erste Prüfung erfolgreich abgeschlossen.' : 'Completed your first task.',
      todoText: de ? 'Hake eine Gewohnheit oder Aufgabe ab.' : 'Check off any Habit or To-Do.',
    },
    'buy-gear': {
      doneText: de ? 'Erstes Ausrüstungsstück erworben.' : 'Purchased your first piece of equipment.',
      todoText: de ? 'Kaufe Ausrüstung auf dem Marktplatz.' : 'Buy gear from the Market.',
    },
  };

  const maxStreak = save.habits.reduce((m, h) => Math.max(m, h.streak || 0), 0);
  const roomLevelsSum = Object.values(save.home.rooms).reduce((a, b) => a + b, 0);
  const routesCleared = Math.max(save.village?.cleared.length ?? 0, (save.world?.exploredRegions?.length ?? 0) >= 3 ? 3 : 0);
  const focusMin = save.focus?.totalMinutes || 0;
  const skillNodesCount = save.skillTree?.unlockedNodes?.length || 0;
  const dailyDone = save.dailyChallengesCompletedCount || 0;
  const lifetimeChallengesClaimed =
    (save.weeklyChallengesCompletedCount || 0) +
    Object.values(save.challenges).filter((c) => c.claimed).length;
  const equippedCount = Object.keys(save.equipped).length;
  const finishes = Object.values(save.legacy?.finishes ?? {});
  const refined = roomLevelsSum > 1 || save.home.furniture.length > 0 || finishes.some(f => f.max >= 1);
  const eternal = !!save.home.masterworks?.length || (save.home.ascensionLevel ?? 0) > 0 || finishes.some(f => f.max >= 4);
  const companionCount = companionCards(save).filter(({ unlocked }) => unlocked).length;
  const totalQuestsDone = save.habitChecks + save.todoChecks;

  const prologueEntries: RelicEntry[] = onboarding.map((t) => {
    const meta = onboardingBadgeMap[t.id] || {
      doneText: t.hint,
      todoText: t.hint,
    };
    return {
      id: t.id,
      tier: 'Prologue',
      title: t.title,
      desc: t.done ? meta.doneText : meta.todoText,
      unlocked: t.done,
      current: t.done ? 1 : 0,
      target: 1,
      vaultSlot: 'milestones',
    };
  });

  const tieredList: RelicEntry[] = [
    // BASIC (4 in 4x4 Row 1 + 2 in Milestones)
    {
      id: 'basic-streak-3',
      tier: 'Basic',
      title: de ? '3er-Serie' : '3-Day Spark',
      desc: de ? 'Halte bei einer Gewohnheit eine 3-Tage-Serie.' : 'Reach a 3-day habit streak.',
      unlocked: maxStreak >= 3,
      current: maxStreak,
      target: 3,
      vaultSlot: 'core4x4',
    },
    {
      id: 'basic-clean-3',
      tier: 'Basic',
      title: de ? '3 Klare Tage' : 'Clear Skies',
      desc: de ? 'Meistere 3 Tageswechsel ohne Ausrutscher.' : 'Complete 3 clean day rollovers.',
      unlocked: save.cleanDays >= 3,
      current: save.cleanDays,
      target: 3,
      vaultSlot: 'core4x4',
    },
    {
      id: 'basic-lvl5',
      tier: 'Basic',
      title: de ? 'Held Lv. 5' : 'Level 5 Hero',
      desc: de ? 'Erreiche Helden-Level 5 durch Quests und Fokus.' : 'Reach Hero Level 5 through quests & focus.',
      unlocked: save.level >= 5,
      current: save.level,
      target: 5,
      vaultSlot: 'core4x4',
    },
    {
      id: 'basic-pets-2',
      tier: 'Basic',
      title: de ? '2 Gefährten' : '2 Companions',
      desc: de ? 'Sammle mindestens 2 treue Begleiter.' : 'Collect at least 2 loyal companions.',
      unlocked: save.pets.length >= 2,
      current: save.pets.length,
      target: 2,
      vaultSlot: 'core4x4',
    },
    {
      id: 'basic-home-1',
      tier: 'Basic',
      title: de ? 'Erste Veredelung' : 'First Refinement',
      desc: de ? 'Veredle eine Waffe.' : 'Refine a weapon in The Forge.',
      unlocked: refined,
      current: refined ? 1 : 0,

      target: 1,
      vaultSlot: 'milestones',
    },
    {
      id: 'basic-equipped-3',
      tier: 'Basic',
      title: de ? '3 Ausrüstungen' : '3 Gear Slots',
      desc: de ? 'Lege in 3 Ausrüstungsslots Gegenstände an.' : 'Equip items in 3 gear slots.',
      unlocked: equippedCount >= 3,
      current: equippedCount,
      target: 3,
      vaultSlot: 'milestones',
    },

    // RARE (4 in 4x4 Row 2 + 2 in Milestones)
    {
      id: 'rare-streak-7',
      tier: 'Rare',
      title: de ? '7er-Flamme' : '7-Day Flame',
      desc: de ? 'Halte eine 7-Tage-Serie ununterbrochen.' : 'Sustain a 7-day habit streak.',
      unlocked: maxStreak >= 7,
      current: maxStreak,
      target: 7,
      vaultSlot: 'core4x4',
    },
    {
      id: 'rare-boss-1',
      tier: 'Rare',
      title: de ? 'Boss-Sieger' : 'Boss Slayer',
      desc: de ? 'Besiege deinen ersten Raid-Boss.' : 'Defeat your first Weekly Raid Boss.',
      unlocked: save.bossWins >= 1,
      current: save.bossWins,
      target: 1,
      vaultSlot: 'core4x4',
    },
    {
      id: 'rare-lvl10',
      tier: 'Rare',
      title: de ? 'Klasse Lv. 10' : 'Awakened Lv. 10',
      desc: de ? 'Erreiche Level 10 und schalte Klassen-Skills frei.' : 'Reach Level 10 to unlock Class Skills.',
      unlocked: save.level >= 10,
      current: save.level,
      target: 10,
      vaultSlot: 'core4x4',
    },
    {
      id: 'rare-map-3',
      tier: 'Rare',
      title: de ? '3 Routen' : '3 Routes',
      desc: de ? 'Schließe 3 verschiedene Expeditionsrouten ab.' : 'Complete 3 different expedition routes.',
      unlocked: routesCleared >= 3,
      current: routesCleared,
      target: 3,
      vaultSlot: 'core4x4',
    },
    {
      id: 'rare-challenge-1',
      tier: 'Rare',
      title: de ? 'Challenge-Sieg' : 'Challenge Clear',
      desc: de ? 'Schließe eine Reichs-Challenge ab.' : 'Complete and claim any Realm Challenge.',
      unlocked: lifetimeChallengesClaimed >= 1,
      current: lifetimeChallengesClaimed,
      target: 1,
      vaultSlot: 'milestones',
    },
    {
      id: 'rare-daily-3',
      tier: 'Rare',
      title: de ? '3 Tages-Quests' : '3 Dailies',
      desc: de ? 'Meistere 3 Tages-Challenges.' : 'Complete 3 daily challenges.',
      unlocked: dailyDone >= 3,
      current: dailyDone,
      target: 3,
      vaultSlot: 'milestones',
    },

    // EPIC (4 in 4x4 Row 3 + 2 in Milestones)
    {
      id: 'epic-streak-14',
      tier: 'Epic',
      title: de ? '14T Rhythmus' : '14-Day Rhythm',
      desc: de ? 'Erreiche eine 14-Tage-Serie bei einer Gewohnheit.' : 'Reach a 14-day habit streak.',
      unlocked: maxStreak >= 14,
      current: maxStreak,
      target: 14,
      vaultSlot: 'core4x4',
    },
    {
      id: 'epic-boss-3',
      tier: 'Epic',
      title: de ? '3 Bosse besiegt' : '3 Raid Wins',
      desc: de ? 'Bezwungene Raid-Bosse insgesamt: 3.' : 'Defeat 3 Weekly Raid Bosses.',
      unlocked: save.bossWins >= 3,
      current: save.bossWins,
      target: 3,
      vaultSlot: 'core4x4',
    },
    {
      id: 'epic-focus-120',
      tier: 'Epic',
      title: de ? '120m Fokus' : '120m Focus',
      desc: de ? 'Sammle 120 Minuten im Fokus-Dungeon.' : 'Log 120 minutes inside the Focus Dungeon.',
      unlocked: focusMin >= 120,
      current: focusMin,
      target: 120,
      vaultSlot: 'core4x4',
    },
    {
      id: 'epic-quests-50',
      tier: 'Epic',
      title: de ? '50 Quests' : '50 Quests',
      desc: de ? 'Schließe insgesamt 50 Gewohnheiten & To-Dos ab.' : 'Complete 50 total habits & to-dos.',
      unlocked: totalQuestsDone >= 50,
      current: totalQuestsDone,
      target: 50,
      vaultSlot: 'core4x4',
    },
    {
      id: 'epic-home-15',
      tier: 'Epic',
      title: de ? 'Baumeister' : 'Master Builder',
      desc: de ? 'Erreiche insgesamt 15 Raumstufen.' : 'Reach 15 combined room levels.',
      unlocked: roomLevelsSum >= 15,
      current: roomLevelsSum,
      target: 15,

      vaultSlot: 'milestones',
    },
    {
      id: 'epic-pet-5',
      tier: 'Epic',
      title: de ? 'Fünf Gefährten' : 'Five companions',
      desc: de ? 'Schalte fünf Gefährten frei.' : 'Unlock five companions.',
      unlocked: companionCount >= 5,
      current: companionCount,
      target: 5,
      vaultSlot: 'milestones',
    },

    // LEGENDARY (4 in 4x4 Row 4 + 2 in Milestones)
    {
      id: 'legendary-streak-30',
      tier: 'Legendary',
      title: de ? '30T Legende' : '30-Day Legend',
      desc: de ? 'Schmiede eine unbrechbare 30-Tage-Serie.' : 'Forge an unbreakable 30-day streak.',
      unlocked: maxStreak >= 30,
      current: maxStreak,
      target: 30,
      vaultSlot: 'core4x4',
    },
    {
      id: 'legendary-boss-7',
      tier: 'Legendary',
      title: de ? '7 Bosse besiegt' : '7 Raid Wins',
      desc: de ? 'Bezwungene Raid-Bosse insgesamt: 7.' : 'Vanquish 7 Raid Bosses.',
      unlocked: save.bossWins >= 7,
      current: save.bossWins,
      target: 7,
      vaultSlot: 'core4x4',
    },
    {
      id: 'legendary-lvl20',
      tier: 'Legendary',
      title: de ? 'Champion Lv. 20' : 'Paragon Lv. 20',
      desc: de ? 'Steige bis auf Helden-Level 20 auf.' : 'Ascend to Hero Level 20.',
      unlocked: save.level >= 20,
      current: save.level,
      target: 20,
      vaultSlot: 'core4x4',
    },
    {
      id: 'legendary-arsenal-10',
      tier: 'Legendary',
      title: de ? '10 Relikte' : '10 Gear Pieces',
      desc: de ? 'Sammle 10 verschiedene Ausrüstungsstücke.' : 'Collect 10 distinct pieces of gear.',
      unlocked: save.owned.length >= 10,
      current: save.owned.length,
      target: 10,
      vaultSlot: 'core4x4',
    },
    {
      id: 'legendary-masterwork',
      tier: 'Legendary',
      title: de ? 'Ewige Schmiede' : 'Eternal Smith',
      desc: de ? 'Schmiede eine ewige Waffe.' : 'Forge an Eternal weapon.',
      unlocked: eternal,
      current: eternal ? 1 : 0,

      target: 1,
      vaultSlot: 'milestones',
    },
    {
      id: 'legendary-skilltree-8',
      tier: 'Legendary',
      title: de ? '8 Talente' : '8 Skill Nodes',
      desc: de ? 'Schalte 8 Talente im Talentbaum frei.' : 'Unlock 8 nodes in the Skill Tree.',
      unlocked: skillNodesCount >= 8,
      current: skillNodesCount,
      target: 8,
      vaultSlot: 'milestones',
    },
  ];

  const newMilestones: Array<Omit<RelicEntry, 'unlocked' | 'vaultSlot'>> = [
    { id: 'quill', tier: 'Basic', title: de ? 'Erste Seiten' : 'First Pages',
      desc: de ? 'Erledige 10 To-dos.' : 'Complete 10 to-dos.', current: save.todoChecks, target: 10 },
    { id: 'ritual', tier: 'Rare', title: de ? 'Tagesrhythmus' : 'Daily Rhythm',
      desc: de ? 'Hake 25 Gewohnheiten ab.' : 'Check off 25 habits.', current: save.habitChecks, target: 25 },
    { id: 'ledger', tier: 'Epic', title: de ? 'Abgeschlossene Kapitel' : 'Closed Chapters',
      desc: de ? 'Erledige 100 To-dos.' : 'Complete 100 to-dos.', current: save.todoChecks, target: 100 },
    { id: 'oak', tier: 'Legendary', title: de ? 'Tiefe Wurzeln' : 'Deep Roots',
      desc: de ? 'Hake 500 Gewohnheiten ab.' : 'Check off 500 habits.', current: save.habitChecks, target: 500 },
    { id: 'dawn', tier: 'Rare', title: de ? 'Klarer Himmel' : 'Clear Skies',
      desc: de ? 'Schaffe 10 perfekte Tage.' : 'Finish 10 clean days.', current: save.cleanDays, target: 10 },
    { id: 'zenith', tier: 'Legendary', title: de ? 'Goldener Kalender' : 'Golden Calendar',
      desc: de ? 'Schaffe 100 perfekte Tage.' : 'Finish 100 clean days.', current: save.cleanDays, target: 100 },
    { id: 'sand', tier: 'Basic', title: de ? 'Stille Stunde' : 'Quiet Spell',
      desc: de ? 'Sammle 30 Fokusminuten.' : 'Focus for 30 minutes in total.', current: focusMin, target: 30 },
    { id: 'tower', tier: 'Epic', title: de ? 'Stiller Turm' : 'Silent Tower',
      desc: de ? 'Sammle 10 Fokusstunden.' : 'Focus for 10 hours in total.', current: Math.floor(focusMin/60), target: 10 },
    { id: 'library', tier: 'Legendary', title: de ? 'Großgelehrter' : 'Grand Scholar',
      desc: de ? 'Sammle 100 Fokusstunden.' : 'Focus for 100 hours in total.', current: Math.floor(focusMin/60), target: 100 },
    { id: 'hunter', tier: 'Epic', title: de ? 'Riesenbezwinger' : 'Giant Slayer',
      desc: de ? 'Gewinne 20 Raids.' : 'Win 20 raids.', current: save.bossWins, target: 20 },
    { id: 'titan', tier: 'Legendary', title: de ? 'Ewige Wache' : 'Endless Watch',
      desc: de ? 'Gewinne 100 Raids.' : 'Win 100 raids.', current: save.bossWins, target: 100 },
    { id: 'merchant', tier: 'Rare', title: de ? 'Stammkunde' : 'Market Regular',
      desc: de ? 'Kaufe 5 Ausrüstungsstücke.' : 'Buy 5 pieces of gear.', current: save.gearPurchasedCount, target: 5 },
    { id: 'pack', tier: 'Rare', title: de ? 'Treuer Hüter' : 'Faithful Keeper',
      desc: de ? 'Schalte 3 Begleiter frei.' : 'Unlock 3 companions.', current: companionCount, target: 3 },
    { id: 'guild', tier: 'Epic', title: de ? 'Erprobter Herausforderer' : 'Seasoned Challenger',
      desc: de ? 'Schließe 30 Tagesherausforderungen ab.' : 'Complete 30 daily challenges.', current: dailyDone, target: 30 },
    { id: 'beacon', tier: 'Legendary', title: de ? 'Leuchtfeuer' : 'Guiding Light',
      desc: de ? 'Erreiche Level 40.' : 'Reach level 40.', current: save.level, target: 40 },
    { id: 'treasure', tier: 'Rare', title: de ? 'Schatzsucher' : 'Cache Seeker',
      desc: de ? 'Öffne 3 Welttruhen.' : 'Open 3 world chests.', current: save.world?.claimedChests?.length ?? 0, target: 3 },
    { id: 'scribe', tier: 'Epic', title: de ? 'Hüter der Erinnerungen' : 'Keeper of Memories',
      desc: de ? 'Schreibe an 7 Tagen Tagebuchnotizen.' : 'Write journal notes on 7 days.', current: Object.values(save.dailyHistory).filter(day => day.note?.trim()).length, target: 7 },
    { id: 'ash-standard', tier: 'Epic', title: de ? 'Banner in der Asche' : 'Banner in the Ash',
      desc: de ? 'Schließe Kapitel IV ab.' : 'Complete Chapter IV.', current: Number(save.storyArc?.completedArcs.includes('map-4') ?? false), target: 1 },
    { id: 'moon-compass', tier: 'Legendary', title: de ? 'Kompass aus Mondlicht' : 'Moonveil Cartographer',
      desc: de ? 'Schließe Kapitel V ab.' : 'Complete Chapter V.', current: Number(save.storyArc?.completedArcs.includes('map-5') ?? false), target: 1 },
    { id: 'streak-30', tier: 'Epic', title: de ? 'Ein Monat am Stück' : 'Unbroken Moon',
      desc: de ? 'Erreiche eine 30-Tage-Serie.' : 'Reach a 30-day habit streak.', current: maxStreak, target: 30 },
    { id: 'focus-1500', tier: 'Legendary', title: de ? 'Zeitwächter' : 'Keeper of Hours',
      desc: de ? 'Sammle 1.500 Fokusminuten.' : 'Accumulate 1,500 focus minutes.', current: focusMin, target: 1500 },
    { id: 'raid-50', tier: 'Legendary', title: de ? 'Narben aus Sternenstaub' : 'Starforged Veteran',
      desc: de ? 'Gewinne 50 Raid-Kämpfe.' : 'Win 50 raid encounters.', current: save.bossWins, target: 50 },
    { id: 'backdrops-4', tier: 'Rare', title: de ? 'Galerie der Reiche' : 'Gallery of Realms',
      desc: de ? 'Sammle vier Hintergründe vom Marktplatz.' : 'Collect four Market backdrops.', current: save.ownedBackdrops?.length ?? 0, target: 4 },
  ];
  tieredList.push(...newMilestones.map((entry) => ({
    ...entry, unlocked: entry.current >= entry.target, vaultSlot: 'milestones' as const,
  })));

  const allEntries: RelicEntry[] = [...tieredList, ...prologueEntries];
  const coreGridEntries = tieredList.filter((e) => e.vaultSlot === 'core4x4');
  const milestoneEntries = [
    ...prologueEntries,
    ...tieredList.filter((e) => e.vaultSlot === 'milestones'),
  ];
  const [filter, setFilter] = useView<'all' | 'next' | 'earned'>('vault.filter','all');
  const collection = vaultView === 'core4x4' ? coreGridEntries : milestoneEntries;

  const visibleEntries = filter === 'all' ? collection : filter === 'earned'
    ? collection.filter(entry => entry.unlocked)
    : collection.filter(entry => !entry.unlocked)
        .sort((a,b) => b.current / b.target - a.current / a.target);
  const totalUnlocked = allEntries.filter((a) => a.unlocked).length;
  const totalPossible = allEntries.length;
  return (
    <div className="reflection-layout">
      <section className="reflection-card achievement-overview">
        <div className="achievement-medal"><AchievementArt id="collection" /></div>
        <div>
          <h2>{de ? 'Deine Sammlung' : 'Your collection'}</h2>
          <p>{totalUnlocked} / {totalPossible} {de ? 'freigeschaltet' : 'unlocked'}</p>
        </div>
        <strong>{Math.round(100 * totalUnlocked / totalPossible)}%</strong>
        <progress max={totalPossible} value={totalUnlocked} aria-label={de ? 'Freigeschaltete Erfolge' : 'Unlocked achievements'} />
      </section>
      <div className="reflection-tabs" role="group" aria-label={de ? 'Sammlung' : 'Collection'}>
        <button type="button" aria-pressed={vaultView === 'core4x4'} onClick={() => setVaultView('core4x4')}>{de ? 'Ruhmeshalle' : 'Relic Vault'}</button>
        <button type="button" aria-pressed={vaultView === 'milestones'} onClick={() => setVaultView('milestones')}>{de ? 'Meilensteine' : 'Milestones'}</button>
      </div>
      <div className="achievement-filters" role="group" aria-label={de ? 'Erfolge filtern' : 'Filter achievements'}>
        {([['all', de ? 'Alle' : 'All'], ['next', de ? 'Als Nächstes' : 'Closest first'],
          ['earned', de ? 'Erreicht' : 'Unlocked']] as const).map(([key, label]) =>
          <button type="button" key={key} aria-pressed={filter === key} onClick={() => setFilter(key)}>{label}</button>)}
      </div>
      {!visibleEntries.length && <p role="status">{filter === 'earned'
        ? (de ? 'Hier hast du noch keine Erfolge freigeschaltet.' : 'No achievements unlocked here yet.')
        : (de ? 'Alle Erfolge dieser Sammlung erreicht!' : 'All achievements in this collection unlocked!')}</p>}
      <div className="reflection-card achievement-list">
        {visibleEntries.map(entry => {
          const expanded = selectedId === entry.id;
          const current = Math.min(entry.current, entry.target);
          return <div className="achievement-item" key={entry.id}>
            <button type="button" className="achievement-row" aria-expanded={expanded}
              onClick={() => setSelectedId(expanded ? null : entry.id)}>
              <span className="achievement-medal" data-unlocked={entry.unlocked}>
                <AchievementArt id={entry.id} />
              </span>
              <span className="achievement-label"><strong>{entry.title}</strong><small>{entry.tier}</small>
                {!entry.unlocked && <progress max={entry.target} value={current} aria-label={entry.title} />}
              </span>
              <span className="achievement-status">{entry.unlocked ? <BadgeCheck size={16} aria-label={de ? 'Freigeschaltet' : 'Unlocked'} /> : `${current}/${entry.target}`}</span>
            </button>
            {expanded && <div className="achievement-detail">
              <p>{entry.desc}</p>
            </div>}
          </div>;
        })}
      </div>
    </div>
  );
}

function SettingsSection({
  save, audio, onCollapse, onAccent,
  onToggleSound,
  onChangeLanguage,
  onReplay,
  onExport,
  onImport,
  onGoStart,
  onReset,
}: {
  save: HeroSave; audio: React.ReactNode; onAccent:(name:string)=>void; onCollapse:(enabled:boolean)=>void;
  onToggleSound: (enabled: boolean) => void;
  onChangeLanguage: (lang: AppLanguage) => void;
  onReplay: () => void;
  onExport: () => void;
  onImport: (file: File) => void;
  onGoStart: () => void;
  onReset: () => void;
}) {
  const lang = save.language || 'en';
  const t = getT(lang);

  const [dockGeometry, setDockGeometry] = useState('');
  const measureDock = () => {
    const dock = document.querySelector<HTMLElement>('.pixel-dock');
    if (!dock) return;
    const viewport = window.visualViewport;
    const viewportBottom = (viewport?.offsetTop ?? 0) + (viewport?.height ?? window.innerHeight);
    const dockBottom = dock.getBoundingClientRect().bottom;
    const padding = parseFloat(getComputedStyle(dock).paddingBottom);
    setDockGeometry(
      `App ${Math.round(viewportBottom)} px · Nav ${Math.round(dockBottom)} px · ${lang === 'de' ? 'Innenabstand' : 'Padding'} ${Math.round(padding)} px`,
    );
  };

  const handleFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImport(file);
      e.target.value = '';
    }
  };

  return (
    <>
    <section className="settings-category">
      <h2>{lang==='de'?'Personalisierung':'Personalization'}</h2>
    <div className="settings-row-group min-w-0 max-w-full overflow-x-hidden ui-card-radius border border-white/[0.07] bg-[#18181b]">
      <div className="flex flex-wrap items-center justify-between gap-4 p-6">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <Globe className="mt-1 h-4 w-4 shrink-0 text-secondary" />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#f5f5f7]">{t.languageLabel}</p>
            <p className="text-xs text-secondary">{t.languageDesc}</p>
          </div>
        </div>
        <div className="flex shrink-0 rounded-full border border-white/[0.08] bg-[#111114] p-1">
          {(['en', 'de'] as const).map((code) => {
            const active = lang === code;
            return (
              <button
                key={code}
                type="button"
                onClick={() => onChangeLanguage(code)}
                className={`min-h-[32px] rounded-full px-4 py-1 text-xs font-semibold transition-colors ${
                  active ? 'bg-[#f5f5f7] text-[#111113]' : 'text-secondary hover:text-[#f5f5f7]'
                }`}
              >
                {code === 'en' ? 'English' : 'Deutsch'}
              </button>
            );
          })}
        </div>
      </div>

      <AppIconPicker de={lang==='de'}/>
      <AccentPicker value={save.accent??'Arcane Lavender'} change={onAccent} de={lang==='de'}/>
      </div>
    </section>
    <section className="settings-category">
      <h2>{lang==='de'?'Habits':'Habits'}</h2>
    <div className="settings-row-group min-w-0 max-w-full overflow-x-hidden ui-card-radius border border-white/[0.07] bg-[#18181b]">
      <label className="flex items-center justify-between gap-4 p-6 text-sm font-semibold">
        {lang==='de'?'Erledigte Habit-Gruppen automatisch einklappen':'Auto-collapse completed habit groups'}
        <input type="checkbox" role="switch" className="collapse-setting" checked={!!save.autoCollapseHabits}
          onChange={event=>onCollapse(event.target.checked)}/>
      </label>
      </div>
    </section>
    <section className="settings-category">
      <h2>{lang==='de'?'Ton':'Sound'}</h2>
    <div className="settings-row-group min-w-0 max-w-full overflow-x-hidden ui-card-radius border border-white/[0.07] bg-[#18181b]">
      <div className="flex flex-wrap items-center justify-between gap-4 p-6">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-[#f5f5f7]">{lang==='de'?'Soundeffekte':'Sound Effects'}</p>
          <p className="text-xs text-secondary">{lang==='de'?'Aktionen und Naturgeräusche':'Action cues and nature sounds'}</p>
        </div>
        <button
          type="button"
          onClick={() => onToggleSound(!save.soundEnabled)}
          className={`min-h-[36px] rounded-full px-4 py-2 text-xs font-semibold ${
            save.soundEnabled
              ? 'bg-[#30d158] text-[#092110]'
              : 'border border-white/[0.08] bg-[#202024] text-secondary'
          }`}
        >
          {save.soundEnabled ? t.soundOn : t.soundOff}
        </button>
      </div>
      </div>
      {audio}
    </section>
    <section className="settings-category">
      <h2>{lang==='de'?'App':'App'}</h2>
    <div className="settings-row-group min-w-0 max-w-full overflow-x-hidden ui-card-radius border border-white/[0.07] bg-[#18181b]">
      <div className="flex flex-wrap items-center justify-between gap-4 p-6">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <Smartphone className="mt-1 h-4 w-4 shrink-0 text-secondary" />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#f5f5f7]">{t.pwaSectionTitle}</p>
            <p className="text-xs text-secondary">{t.pwaSectionDesc}</p>
          </div>
        </div>
        <PWAInstallButton lang={lang} variant="settings" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 p-6">
        <div>
          <p className="text-sm font-semibold text-[#f5f5f7]">{t.revisitMerlin}</p>
          <p className="text-xs text-secondary">{t.revisitMerlinDesc}</p>
        </div>
        <button
          type="button"
          onClick={onReplay}
          className="min-h-[36px] rounded-full border border-white/[0.08] bg-[#202024] px-4 py-2 text-xs font-semibold text-[#f5f5f7] hover:bg-[#2a2a30]"
        >
          {t.replayOnboarding}
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 p-6">
        <div>
          <p className="text-sm font-semibold text-[#f5f5f7]">{t.titleScreen}</p>
          <p className="text-xs text-secondary">{t.titleScreenDesc}</p>
        </div>
        <button
          type="button"
          onClick={onGoStart}
          className="min-h-[36px] rounded-full border border-white/[0.08] bg-[#202024] px-4 py-2 text-xs font-semibold text-[#f5f5f7] hover:bg-[#2a2a30]"
        >
          {t.goToStart}
        </button>
      </div>
      </div>
    </section>
    <section className="settings-category">
      <h2>{lang==='de'?'Daten & Sicherung':'Data & backup'}</h2>
    <div className="settings-row-group min-w-0 max-w-full overflow-x-hidden ui-card-radius border border-white/[0.07] bg-[#18181b]">
      <div className="flex flex-wrap items-center justify-between gap-4 p-6">
        <div>
          <p className="text-sm font-semibold text-[#f5f5f7]">{t.saveBackup}</p>
          <p className="text-xs text-secondary">{t.saveBackupDesc}</p>
          <p role="status" className="text-xs text-secondary">{hasPendingSave() ? (save.language === "de" ? "Speicherung ausstehend" : "Save pending") : (save.language === "de" ? "Auf diesem Gerät gespeichert" : "Saved on this device")}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onExport}
            className="min-h-[36px] rounded-full border border-white/[0.08] bg-[#202024] px-4 py-2 text-xs font-semibold text-[#f5f5f7] hover:bg-[#2a2a30]"
          >
            {t.exportJson}
          </button>
          <label className="inline-flex min-h-[36px] cursor-pointer items-center rounded-full border border-white/[0.08] bg-[#202024] px-4 py-2 text-xs font-semibold text-[#f5f5f7] hover:bg-[#2a2a30]">
            {t.importJson}
            <input type="file" accept="application/json,.json" onChange={handleFile} className="hidden" />
          </label>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 p-6">
        <div>
          <p className="text-sm font-semibold text-[#ff453a]">{t.resetProgress}</p>
          <p className="text-xs text-secondary">{t.resetProgressDesc}</p>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="min-h-[36px] rounded-full bg-[#ff453a]/15 px-4 py-2 text-xs font-semibold text-[#ff6961] hover:bg-[#ff453a]/25"
        >
          {t.resetGame}
        </button>
      </div>
      </div>
    </section>
    <section className="settings-category">
      <h2>{lang==='de'?'Über Arcana':'About'}</h2>
    <div className="settings-row-group min-w-0 max-w-full overflow-x-hidden ui-card-radius border border-white/[0.07] bg-[#18181b]">
      <div className="flex flex-wrap items-center justify-between gap-3 p-6">
        <div>
          <p className="text-xs text-secondary">Build {import.meta.env.VITE_ARCANA_BUILD}</p>
          {dockGeometry && <p className="mt-1 text-xs text-secondary" role="status">{dockGeometry}</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={measureDock}
            className="ui-touch rounded-full bg-[#202024] px-4 text-xs font-semibold text-[#f5f5f7] hover:bg-[#2a2a30] lg:hidden">
            {lang === 'de' ? 'Nav-Abstand prüfen' : 'Check navigation position'}
          </button>
          <button type="button" onClick={() => window.location.reload()}
            className="ui-touch rounded-full bg-[#202024] px-4 text-xs font-semibold text-[#f5f5f7] hover:bg-[#2a2a30]">
            {lang === 'de' ? 'App neu laden' : 'Reload app'}
          </button>
        </div>
      </div>
      </div>
    </section>
    </>
  );
}
