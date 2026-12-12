import { CosmeticCollection } from './CosmeticCollection';
import { RegionalMap } from './JourneyViews';
import { companionCards } from '../engine/companions';
import { getLoadedWorldAtlas, loadWorldAtlas } from '../world/entry';
import { lazy, Suspense, type ComponentProps } from 'react';
import { MerlinDialogue } from './MerlinDialogue';
import type { CampStatue } from '../engine/adventure';
import { TravelAlbum } from './AdventureViews';
import { buildClassRelic } from '../sprites/classRelics';
import { SkillStatIcon, type SkillStatGlyph } from './SkillStatIcon';
import { specializationHeraldry } from '../sprites/specializationHeraldry';
import { RaidBossCard } from './RaidBossCard';
import { sceneUrl, soundscapeCoverUrl } from './sceneArt';
import { NEW_SOUNDSCAPES } from '../engine/soundscapeTracks';
import { useEffect, useId, useMemo, useRef, useState, type ChangeEvent, type PointerEvent, type TouchEvent } from 'react';
import {
  Award,
  BookOpen,
  BarChart3,
  CalendarCheck2,
  ChevronRight,
  Check,
  Crown,
  Dumbbell,
  Eye,
  Flame,
  Network,
  Globe,
  Home,
  Lock,
  Map as MapIcon,
  Package,
  Paintbrush,
  Pause,
  PawPrint,
  Pencil,
  Play,
  Settings,
  ShieldAlert,
  SkipBack,
  SkipForward,
  Smartphone,
  Sparkles,
  Store,
  Swords,
  Tag,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  AVATAR_BACKDROPS,
  CLASS_COLORS,
  CLASS_SKILLS,
  CLASS_SPECIALIZATIONS,
  COSMETICS,
  DAILY_CHALLENGE_POOL,
  EQUIP_SLOTS,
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
  getDailyDealGear,
  getDiscountedCost,
  getMarketItemPrice,
  getMerlinMarketQuote,
  getOnboardingTasks,
  getRankProgress,
  isGearAllowedForClass,
  maxHp,
  maxMp,
  syncDailyChallenges,
  syncWeeklyChallenges,
  today,
  xpNeeded,
  type RegionEncounterResult,
} from '../engine/game';
import { AMBIENT_SOUNDSCAPES, unlockAudio } from '../engine/sound';
import { getRealmSectionTitle, getT } from '../i18n/translations';
import {
  AchievementBadgeIcon,
  ChallengeBadgeIcon,
  GearIcon,
  HeroAvatar,
  MarketSupplyIcon,
  MerlinAvatar,
  PetSprite,
  SkillBadgeIcon,
} from './PixelSprite';
import { RankEmblem } from './RankBadgeArt';
import { AnalyticsPeriodSwitch, AnalyticsSection, SkillTreeSection, WeeklyReviewSection } from './GrowthAnalyticsViews';
import { HomeSection } from './WorldHomeViews';
import type { WorldCameraState } from '../types/arcana';
import { PWAInstallButton } from './PwaControls';
import { RewardList, RewardValue, type RewardChipItem } from './RewardIcons';
import type { AchievementBadgeId } from '../sprites/worldSprites';

const WorldAtlas = lazy(loadWorldAtlas);



interface RealmViewsProps {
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
  onJoinWeeklyChallenge: (id: string) => void;
  onClaimWeeklyChallenge: (id: string) => void;
  onJoinDailyChallenge: (id: string) => void;
  onClaimDailyChallenge: (id: string) => void;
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
  onRenameHome: (name: string) => void;
  onEvaluateWeeklyBoss: () => void;
  onSaveWeeklyReview: (goals: string[]) => void;
  onSelectCosmetic: (id: string, purchase: boolean) => void;
  onBuyItem: (id: string) => void;
  onBuyQuestItem: (id: string) => void;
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
  const [analyticsPeriod, setAnalyticsPeriod] = useState<'week' | 'month'>('week');
  const { save, section, onBack } = props;
  const lang = save.language || 'en';
  const t = getT(lang);
  const activePet = save.pets.find((p) => p.id === save.activePetId) || null;

  if (!section || section === 'Pets') {
    const activeSeason = getActiveSeason();

    const growthGroup: { name: RealmSection; icon: typeof Sparkles; badge?: string }[] = [
      { name: 'Stats', icon: Dumbbell },
      { name: 'Achievements', icon: Award },
    ];

    const worldGroup: { name: RealmSection; icon: typeof Sparkles; badge?: string }[] = [
      { name: 'World Map', icon: MapIcon },
      { name: 'My Home', icon: Home },
    ];

    const insightsGroup: { name: RealmSection; icon: typeof Sparkles; badge?: string }[] = [
      { name: 'Analytics', icon: BarChart3 },
      { name: 'Weekly Review', icon: CalendarCheck2 },
    ];

    const gearShopGroup: { name: RealmSection | 'Avatar Customization'; icon: typeof Store; badge?: string }[] = [
      { name: 'Equipment', icon: Swords },
      { name: 'Avatar Customization', icon: Paintbrush },
      { name: 'Pets', icon: PawPrint },
      { name: 'Market', icon: Store },
    ];

    const handleRowClick = (name: RealmSection | 'Avatar Customization') => {
      if (name === 'Avatar Customization') {
        props.onOpenAvatarEdit();
      } else {
        props.onOpenSection(name);
      }
    };

    const renderGroup = (
      rows: { name: RealmSection | 'Avatar Customization'; icon: typeof Sparkles; badge?: string }[]
    ) => (
      <div className="divide-y divide-white/[0.06] ui-card-radius border border-white/[0.07] bg-[#18181b]">
        {rows.map((row) => {
          const Icon = row.icon;
          const displayTitle =
            row.name === 'Avatar Customization'
              ? lang === 'de'
                ? 'Avatar anpassen'
                : 'Avatar Customization'
              : row.name === 'My Home' ? 'Oakage Estate' : row.name === 'World Map' ? (lang === 'de' ? 'Regionalkarte' : 'Regional map') : row.name === 'Equipment' ? (lang === 'de' ? 'Inventar' : 'Inventory') : getRealmSectionTitle(row.name, lang);
          return (
            <button
              key={row.name}
              type="button"
              onClick={() => handleRowClick(row.name)}
              className="section-trigger flex min-h-[var(--ui-habit-height)] w-full items-center gap-3 px-[var(--ui-card-padding)] py-2 text-left transition-colors first:rounded-t-2xl last:rounded-b-2xl hover:bg-[#202024]"
            >
              <Icon className="h-3.5 w-3.5 shrink-0 text-[#8e8e93]" strokeWidth={1.75} />
              <div className="min-w-0 flex-1">
                <p className="compact-task-title tracking-[-0.01em] text-[#f5f5f7]">
                  {displayTitle}
                </p>
              </div>
              {row.badge && (
                <span className="font-mono-num shrink-0 rounded-full border border-white/[0.08] bg-[#27272c] px-2.5 py-0.5 text-[11px] font-semibold text-[#f5f5f7]">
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
    );

    return (
      <div key="realm-home" className="section-enter space-y-[var(--ui-section-gap)]">
        <header className="page-top-bar task-workspace-header realm-profile-header">
          <h1>{t.realmTitle}</h1>
          <HeroAvatar
            avatar={save.avatar}
            className={save.className}
            equipped={save.equipped}
            costume={save.costume}
            costumeMode={save.costumeMode}
            activeCosmetics={save.activeCosmetics}
            activePet={null}
            plainPortrait
            classNameWrapper="realm-profile-avatar"
          />
          <div className="task-header-actions">
            <button type="button" onClick={() => props.onOpenSection('Settings')} aria-label={t.settings}>
              <Settings size={17} />
            </button>
          </div>
        </header>
        <section className="realm-profile-overview" aria-label={lang === 'de' ? 'Profilübersicht' : 'Profile overview'}>
          <div className="realm-profile-identity">
            <h2>{save.name}</h2>
            <p>Level {save.level}</p>
          </div>
          <div className="realm-profile-actions">
            <button type="button" onClick={() => props.onOpenSection('Profile')}>
              <Eye size={16} aria-hidden="true" />
              {lang === 'de' ? 'Profil ansehen' : 'View Profile'}
            </button>
            <button type="button" onClick={props.onOpenAvatarEdit}>
              <Pencil size={16} aria-hidden="true" />
              {lang === 'de' ? 'Profil bearbeiten' : 'Edit Profile'}
            </button>
          </div>
        </section>

        {renderGroup(growthGroup)}
        {renderGroup(worldGroup)}
        {renderGroup(insightsGroup)}
        {renderGroup(gearShopGroup)}
        {section === 'Pets' && <CompanionSheet save={save} onClose={onBack} onSetActivePet={props.onSetActivePet} />}
      </div>
    );
  }

  if (section === 'World Map') return <RegionalMap save={save} onBack={onBack} />;

  return (
    <div key={section} className="realm-section section-enter">
      {section !== 'Boss' && section !== 'My Home' && <div className="page-top-bar mb-5 flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label={t.backToRealm}
          className="section-trigger ui-icon-control ui-touch grid shrink-0 place-items-center text-[#f5f5f7] transition-colors hover:bg-[#242429]"
        >
          ‹
        </button>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8e8e93]">{t.realmTitle}</p>
          <h1 className="text-xl font-semibold tracking-[-0.02em] text-[#f5f5f7]">
            {section === 'Equipment' ? (lang === 'de' ? 'Inventar' : 'Inventory') : getRealmSectionTitle(section, lang)}
          </h1>
        </div>
        {section === 'Analytics' && <AnalyticsPeriodSwitch period={analyticsPeriod} onChange={setAnalyticsPeriod} language={lang} />}
        {section === 'Market' && (
          <RewardValue kind="gold" value={save.gold} className="ml-auto rounded-full border border-[#e7c583]/35 bg-[#272117] px-3 py-1.5 text-sm font-bold text-[#e7c583]" />
        )}
      </div>}

      {section === 'Profile' && (
        <div className="ui-card-radius border border-white/[0.07] bg-[#18181b] p-6 text-center">
          <HeroAvatar
            avatar={save.avatar}
            className={save.className}
            equipped={save.equipped}
            costume={save.costume}
            costumeMode={save.costumeMode}
            activeCosmetics={save.activeCosmetics}
            activePet={activePet}
            plainPortrait
            classNameWrapper="mx-auto aspect-[3/4] w-48 ui-card-radius border border-white/[0.1]"
          />
          <h2 className="mt-5 text-2xl font-semibold tracking-[-0.02em] text-[#f5f5f7]">{save.name}</h2>
          <p className="mt-1 text-sm text-[#8e8e93]">
            Level {save.level} · {save.className}
            {(() => {
              const activeSpec = getActiveClassSpec(save);
              return activeSpec ? ` (${lang === 'de' ? activeSpec.nameDe : activeSpec.nameEn})` : '';
            })()}{' '}
            · Oakage Estate
          </p>
          {(() => {
            const rp = getRankProgress(save);
            const rName = lang === 'de' ? rp.rank.nameDe : rp.rank.nameEn;
            return (
              <div className="mt-3 inline-flex items-center gap-2 ui-card-radius border border-white/[0.08] bg-[#111114] px-3.5 py-1.5">
                <RankEmblem rank={rp.rank} size="xs" />
                <span className="text-xs font-semibold text-[#f5f5f7]">
                  {rName} ({rp.rank.tierNumeral})
                </span>
                <span className="font-mono-num inline-flex items-center gap-1 text-[11px] text-[#8e8e93]">
                  · <RewardValue kind="rankxp" value={rp.currentXp.toLocaleString()} iconClassName="h-3 w-3" />
                </span>
              </div>
            );
          })()}
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            <button
              type="button"
              onClick={props.onOpenAvatarEdit}
              className="min-h-[42px] rounded-full bg-[#f5f5f7] px-5 py-2 text-xs font-semibold text-[#111113] transition-colors hover:bg-white"
            >
              Customize Character
            </button>
            <button
              type="button"
              onClick={props.onOpenClassSwitch}
              className="min-h-[42px] rounded-full border border-white/[0.1] bg-[#202024] px-5 py-2 text-xs font-semibold text-[#f5f5f7] transition-colors hover:bg-[#2a2a30]"
            >
              Switch Class
            </button>
          </div>
        </div>
      )}

      {section === 'Skill Tree' && (
        <SkillTreeSection save={save} onUnlockNode={props.onUnlockSkillNode} />
      )}
      {section === 'Travel Album' && <TravelAlbum save={save} onSave={props.onSaveMemory} />}
      {section === 'My Home' && (
        <HomeSection
          save={save}
          onBackToRealm={onBack}
          onRenameHome={props.onRenameHome}
          onChangeAtmosphere={props.onChangeAtmosphere}
        />
      )}
      {section === 'Analytics' && <AnalyticsSection save={save} period={analyticsPeriod} />}
      {section === 'Weekly Review' && (
        <WeeklyReviewSection
          save={save}
          onEvaluateBoss={props.onEvaluateWeeklyBoss}
          onSaveReview={props.onSaveWeeklyReview}
        />
      )}
      {section === 'Stats' && <StatsSection save={save} />}
      {section === 'Skills' && (
        <SkillsSection
          save={save}
          onCast={props.onCastSkill}
          onSwitch={props.onOpenClassSwitch}
          onSelectSpec={props.onSelectClassSpec}
        />
      )}
      {section === 'Boss' && (
        <BossSection
          save={save}
          onBack={onBack}
          onOpenResolve={props.onOpenResolveDay}
          onOpenCutscene={props.onOpenStoryCutscene}
          onOpenWorldMap={() => props.onOpenSection('World Map')}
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
      {section === 'Market' && <CosmeticCollection save={save} onSelect={props.onSelectCosmetic} />}
      {section === 'Equipment' && <CosmeticCollection save={save} inventory onSelect={props.onSelectCosmetic} />}
      {section === 'Achievements' && <AchievementsSection save={save} />}
      {section === 'Settings' && (
        <div className="grid gap-[var(--ui-section-gap)]">
          <SettingsSection
            save={save}
            onToggleSound={props.onToggleSound}
            onChangeLanguage={props.onChangeLanguage}
            onReplay={props.onReplayOnboarding}
            onExport={props.onExportSave}
            onImport={props.onImportSave}
            onGoStart={props.onGoStart}
            onReset={props.onOpenResetConfirm}
          />
          {props.ambientSettings}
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
        <div className="pointer-events-none absolute left-1/2 top-1 -z-10 h-40 w-40 -translate-x-1/2 rounded-full border" style={{
          borderColor: `${rankProg.rank.coreHex}70`,
          background: `radial-gradient(circle at 50% 5%, ${rankProg.rank.coreHex}45, transparent 70%)`,
        }} />
        <RankEmblem rank={rankProg.rank} size="lg" className="mx-auto" />
        <h2 className="mt-2 text-xl font-bold text-[#f5f5f7]">{rankName} · {rankProg.rank.tierNumeral}</h2>
        <p className="font-mono-num mt-2 text-xs text-[#c5bdcc]">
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
        <div className="space-y-3.5">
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
            <div key={stat} className="flex items-baseline gap-1.5">
              <dt className="text-[11px] font-semibold uppercase text-[#bdb6c4]">{stat}</dt>
              <dd className="font-mono-num text-sm font-bold text-white">{st[stat]}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}

const CLASS_SKILL_ROOMS = {
  Knight: 'skill-room-knight',
  Mage: 'skill-room-mage',
  Healer: 'skill-room-healer',
  Rogue: 'skill-room-rogue',
  Bowman: 'skill-room-bowman',
} as const;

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
    <dl className="specialization-buff-pills" style={{ '--spec-color': spec.accent } as React.CSSProperties}>
      {values.map(({ key, label, value, glyph }) => (
        <div key={key} className="specialization-buff">
          <dt><SkillStatIcon glyph={glyph} />{label}</dt>
          <dd className="font-mono-num">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function SkillsSection({
  save,
  onCast,
  onSwitch,
  onSelectSpec,
}: {
  save: HeroSave;
  onCast: (idx: number) => void;
  onSwitch: () => void;
  onSelectSpec: (specId: ClassSpecId) => void;
}) {
  const de = save.language === 'de';
  const specPair = CLASS_SPECIALIZATIONS[save.className];
  const relic = useMemo(() => buildClassRelic(save.className), [save.className]);
  const activeSpec = getActiveClassSpec(save);
  const specUnlocked = save.level >= 15;
  const [previewId, setPreviewId] = useState<ClassSpecId | null>(null);
  const preview = specPair.find((spec) => spec.id === previewId) ?? activeSpec ?? specPair[0];
  const previewActive = activeSpec?.id === preview.id;

  return (
    <div className="skills-page specialization-panel overflow-hidden rounded-[1.4rem] border" data-class={save.className.toLowerCase()}
      style={{ '--class-accent': CLASS_COLORS[save.className] } as React.CSSProperties}>
      <section className="skills-room">
        <div className="skills-room-stage" aria-hidden="true">
          <img src={sceneUrl(CLASS_SKILL_ROOMS[save.className])} alt="" className="skills-room-art" />
          <svg className="skills-room-relic" viewBox="0 0 32 32" shapeRendering="crispEdges">
            <g dangerouslySetInnerHTML={{ __html: relic }} />
          </svg>
        </div>
        <div className="skills-room-caption">
          <h2 className="text-base font-semibold text-[#f5f5f7]">
            {save.className} Skills
            {activeSpec ? ` · ${de ? activeSpec.nameDe : activeSpec.nameEn}` : ''}
          </h2>
          <p className="font-mono-num mt-1 text-xs text-[#c8b9d1]">
            {save.level < 10 ? (de ? 'Ab Level 10 verfügbar' : 'Locked until level 10') : (
              <span className="inline-flex items-center gap-1">
                <RewardValue kind="mp" value={`${save.mp} / ${maxMp(save.level)}`} iconClassName="h-3.5 w-3.5" />
                <span>{de ? 'verfügbar' : 'available'}</span>
              </span>
            )}
          </p>
        </div>
      </section>

      <div className="skills-spells space-y-2 px-3 py-3 sm:px-5">
        {CLASS_SKILLS[save.className].map(([name, cost, desc], idx) => (
          <div
            key={name}
            className="flex items-center justify-between gap-2 rounded-xl border border-[#674976]/50 bg-[#21162a] p-2.5 sm:gap-4 sm:p-4"
          >
            <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3.5">
              <div className="flex h-11 w-11 shrink-0 sm:h-14 sm:w-14 items-center justify-center ui-card-radius border border-white/[0.08] bg-[#111114] p-1.5">
                <SkillBadgeIcon
                  skillName={name}
                  classColor={CLASS_COLORS[save.className]}
                  locked={save.level < 10}
                  className="h-full w-full"
                />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold text-[#f5f5f7]">{name}</p>
                  <span className="font-mono-num rounded-md bg-[#202024] px-2 py-0.5 text-[11px] font-semibold text-[#64d2ff]">
                    <RewardValue kind="mp" value={cost} iconClassName="h-3 w-3" />
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#8e8e93]">{desc}</p>
              </div>
            </div>
            <button
              type="button"
              disabled={save.level < 10 || save.mp < cost}
              onClick={() => onCast(idx)}
              className="min-h-9 shrink-0 rounded-lg bg-[#edbd75] px-2.5 py-1.5 text-xs font-bold text-[#2c1a21] transition-colors hover:bg-[#ffdb98] disabled:bg-[#34263e] disabled:text-[#ae9eb8] sm:px-4"
            >
              {save.level < 10 ? (de ? 'Gesperrt' : 'Locked') : (de ? 'Wirken' : 'Cast')}
            </button>
          </div>
        ))}
      </div>

      <section className="skills-specialization px-3 pb-4 pt-3 sm:px-5 sm:pb-5">
        <header className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-white sm:text-base">
            {de ? `${save.className}-Spezialisierung` : `${save.className} Specialization`}
          </h3>
          <button type="button" onClick={onSwitch} className="specialization-class-link flex min-h-8 items-center gap-1 px-2.5 text-xs font-semibold text-[#ede6f5]">
            {de ? 'Klassen ansehen' : 'View Classes'} <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </header>

        <div className="specialization-gallery mt-3 grid grid-cols-2 gap-2 px-3 pt-5 sm:px-10" aria-label={de ? 'Spezialisierungen vergleichen' : 'Compare specializations'}>
          {specPair.map((spec) => {
            const { banner, mark } = specializationHeraldry(spec.id);
            const selected = preview.id === spec.id;
            const active = activeSpec?.id === spec.id;
            return (
              <button key={spec.id} type="button" aria-pressed={selected} onClick={() => setPreviewId(spec.id)}
                className="specialization-option relative z-10 flex min-w-0 flex-col items-center gap-1 rounded-lg pb-2 text-center focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{ '--spec-color': spec.accent } as React.CSSProperties}>
                <span className="specialization-hanger" aria-hidden="true">
                  <svg viewBox="0 0 28 38" className="h-full w-full" shapeRendering="crispEdges">
                    <g dangerouslySetInnerHTML={{ __html: banner }} />
                  </svg>
                  {active && <span className="specialization-check"><Check className="h-3.5 w-3.5" /></span>}
                </span>
                <span className="specialization-pedestal" aria-hidden="true">
                  <svg viewBox="0 0 11 11" className="h-3 w-3" shapeRendering="crispEdges">
                    <g dangerouslySetInnerHTML={{ __html: mark }} />
                  </svg>
                </span>
                <span className="specialization-name max-w-full break-words px-2 py-1 text-xs font-semibold text-[#eee6f5]">{de ? spec.nameDe : spec.nameEn}</span>
                {active && <span className="sr-only">{de ? 'Aktiv' : 'Active'}</span>}
              </button>
            );
          })}
        </div>

        <div className="space-y-2 pt-3" aria-live="polite">
          <SpecializationStats spec={preview} de={de} />
          <p className="text-center text-xs text-[#c8bdd4]">{de ? preview.taglineDe : preview.taglineEn}</p>
          <div className="flex justify-center">
            <button type="button" disabled={!specUnlocked || previewActive} onClick={() => onSelectSpec(preview.id)}
              className="min-h-9 rounded-full bg-[#f2ebf7] px-4 text-xs font-bold text-[#211927] hover:bg-white disabled:bg-white/10 disabled:text-[#c2b6ce]">
              {!specUnlocked ? 'Lv. 15' : previewActive ? (de ? 'Aktiv' : 'Active') : (de ? 'Spezialisierung aktivieren' : 'Activate Specialization')}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

function EquipmentSection({
  save,
  onToggleCostume,
  onOpenSlot,
}: {
  save: HeroSave;
  onToggleCostume: (enabled: boolean) => void;
  onOpenSlot: (slot: EquipSlot) => void;
}) {
  const st = calcStats(save);
  const de = save.language === 'de';
  const activeMap = save.costumeMode ? save.costume : save.equipped;

  return (
    <div className="space-y-5">
      <div className="ui-card-radius border border-white/[0.07] bg-[#18181b] ui-card-padding sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <HeroAvatar
              avatar={save.avatar}
              className={save.className}
              equipped={save.equipped}
              costume={save.costume}
              costumeMode={save.costumeMode}
              activeCosmetics={save.activeCosmetics}
              classNameWrapper="h-24 w-[72px] shrink-0 rounded-xl border border-white/[0.1]"
            />
            <div>
              <p className="text-sm font-semibold text-[#f5f5f7]">
                Costume Mode {save.costumeMode ? '(Vanity Active)' : '(Battle Gear Visible)'}
              </p>
              <p className="mt-0.5 text-xs text-[#8e8e93]">
                {de
                  ? `Tippe auf ein Slot-Feld, um ${save.className}-Ausrüstung zu wählen.`
                  : `Tap any slot below to equip your ${save.className} gear.`}
              </p>
              <p className="font-mono-num mt-2 text-xs font-semibold text-[#d1d1d6]">
                STR {st.str} · DEF {st.def} · INT {st.int} · AGI {st.agi}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onToggleCostume(!save.costumeMode)}
            className={`min-h-[38px] rounded-full px-4 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              save.costumeMode
                ? 'bg-[#30d158] text-[#0b2312]'
                : 'border border-white/[0.08] bg-[#202024] text-[#f5f5f7] hover:bg-[#2a2a30]'
            }`}
          >
            {save.costumeMode ? 'Costume: On' : 'Costume: Off'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {EQUIP_SLOTS.map((slot) => {
          const item = ITEMS.find((i) => i.id === activeMap[slot]);
          return (
            <button
              key={slot}
              type="button"
              onClick={() => onOpenSlot(slot)}
              className="flex min-h-[120px] flex-col items-center justify-center gap-2 ui-card-radius border border-white/[0.07] bg-[#18181b] p-3 text-center transition-colors hover:bg-[#202024]"
            >
              <div className="grid h-12 w-12 place-items-center rounded-xl bg-[#111114] p-1.5">
                {item ? (
                  <GearIcon sprite={item.sprite} className="h-full w-full" />
                ) : (
                  <Package className="h-5 w-5 text-[#636369]" />
                )}
              </div>
              <div>
                <p className="text-xs font-semibold text-[#f5f5f7]">{slot}</p>
                <p className="mt-0.5 text-[11px] text-[#8e8e93]">{item ? item.name : 'Empty'}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function CompanionSheet({ save, onClose, onSetActivePet }: {
  save: HeroSave; onClose: () => void; onSetActivePet: (id: string | null) => void;
}) {
  const panel = useRef<HTMLDialogElement>(null);
  useEffect(() => { panel.current?.showModal(); }, []);
  return <dialog ref={panel} className="companion-sheet" aria-labelledby="companion-title"
    onCancel={(event) => { event.preventDefault(); onClose(); }}
    onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="companion-sheet-body">
      <header className="companion-heading">
        <h1 id="companion-title">{save.language === 'de' ? 'Gefährten' : 'Companions'}</h1>
        <button type="button" className="ui-icon-control ui-touch" aria-label={save.language === 'de' ? 'Schließen' : 'Close'} onClick={onClose}>×</button>
      </header>
      <PetsSection save={save} onSetActivePet={onSetActivePet} />
    </div>
  </dialog>;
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
              {def.domain && <><br />{def.goal} {def.domain} {de ? 'Quests' : 'quests'}</>}
              {def.minutes && <><br />{def.minutes} {de ? 'Dungeon-Minuten' : 'dungeon min'}</>}
            </>}</small>
        </div>
      ))}</div>
    </>}
  </section>;
}

function BossSection({
  save,
  onBack,
  onOpenResolve,
  onOpenCutscene,
  onOpenWorldMap,
}: {
  save: HeroSave;
  onBack: () => void;
  onOpenResolve: () => void;
  onOpenCutscene?: (arcId: WorldMapId, stageId?: string, mode?: 'stage' | 'victory') => void;
  onOpenWorldMap?: () => void;
}) {
  const briefing = useRef<HTMLDialogElement>(null);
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
      <RaidBossCard
        save={save}
        onBack={onBack}
        onStrike={onOpenResolve}
        onBriefing={() => { briefing.current?.showModal(); setBriefingOpen(true); }}
      />
      <dialog ref={briefing} aria-labelledby={briefingTitle} className="raid-briefing" onClose={() => setBriefingOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) briefing.current?.close();
        }}>
        <div className="p-5">
          <header className="flex items-center justify-between gap-3">
            <h2 id={briefingTitle} className="text-base font-semibold text-[#f5f5f7]">{de ? 'Merlins Briefing' : "Merlin's Briefing"}</h2>
            <form method="dialog">
              <button type="submit" className="raid-round-action text-[#d9d4df]" aria-label={de ? 'Schließen' : 'Close'}>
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
            <div className="mx-auto mt-4 flex max-w-md flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-xl border border-[#ff453a]/30 bg-[#2a1719] px-3.5 py-2 text-xs text-[#fca5a5]">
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
          <div className="mt-5 grid grid-cols-1 gap-2.5 text-left sm:grid-cols-2">
            {briefingOpen && <MerlinDialogue title={mech.title} text={mech.detail} emphasis={mech.emphasis} />}

            <div className="rounded-xl border border-white/[0.06] bg-[#121216] p-3.5">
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
              <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-[#d4d4d8]">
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

  useEffect(() => {
    setElapsedSec(0);
  }, [trackId]);

  useEffect(() => {
    if (!enabled) return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => (prev + 1) % cycleSeconds);
    }, 1000);
    return () => window.clearInterval(id);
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
      className="cursor-grab select-none ui-card-radius border border-white/[0.08] bg-[#151519] px-4 py-3.5 active:cursor-grabbing"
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
            <p className="mt-0.5 truncate text-[11px] text-[#8e8e93]">
              {de ? track.subtitleDe : track.subtitle}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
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
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-[#8e8e93] transition-colors hover:bg-[#222228] hover:text-[#f5f5f7]"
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
          className="grid h-11 w-11 place-items-center rounded-full text-[#a1a1aa] transition-colors hover:bg-white/[0.06] hover:text-[#f5f5f7]"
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
          className="grid h-11 w-11 place-items-center rounded-full bg-[#f5f5f7] text-[#111113] transition-transform hover:scale-105 hover:bg-white active:scale-95"
        >
          {enabled ? (
            <Pause className="h-5 w-5 fill-current" />
          ) : (
            <Play className="ml-0.5 h-5 w-5 fill-current" />
          )}
        </button>

        <button
          type="button"
          onClick={() => stepTrack(1)}
          aria-label={de ? 'Nächstes Theme' : 'Next theme'}
          className="grid h-11 w-11 place-items-center rounded-full text-[#a1a1aa] transition-colors hover:bg-white/[0.06] hover:text-[#f5f5f7]"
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

  return (
    <div className="space-y-6">
      {/* Daily Rotating Challenges */}
      <div className="space-y-3">
        <div className="px-1">
          <h2 className="text-base font-semibold text-[#f5f5f7]">
            {de ? 'Tägliche Herausforderungen' : "Today's Daily Challenges"}
          </h2>
          <p className="text-xs text-[#8e8e93]">
            {de
              ? 'Jeden Tag 3 neue Quests · Jederzeit annehmen & heute abschließen'
              : '3 fresh challenges every day · Join & complete before midnight'}
          </p>
        </div>

        <div className="space-y-2.5">
          {dailyState.entries.map((entry) => {
            const def = DAILY_CHALLENGE_POOL.find((d) => d.id === entry.id);
            if (!def) return null;
            return (
              <div key={def.id} className="ui-card-radius border border-white/[0.08] bg-[#18181b] p-4 sm:p-5">
                <div className="flex items-start gap-4">
                  <ChallengeBadgeIcon id={def.id} name={def.badgeName} completed={entry.done || entry.claimed}
                    className="daily-challenge-medallion h-16 w-16 shrink-0 self-center sm:h-[72px] sm:w-[72px]" />
                  <div className="min-w-0 flex-1">
                    <h3 className="text-base font-semibold text-[#f5f5f7]">
                      {de ? def.nameDe : def.name}
                    </h3>
                    <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: def.color }}>
                      {de ? 'Siegel' : 'Badge'} · {def.badgeName}
                    </p>
                    <div className="font-mono-num mt-1.5 text-xs font-semibold text-[#e8b84b]">
                      <RewardList iconClassName="h-3.5 w-3.5" items={[
                        { kind: 'xp', value: `+${def.completionXP}` },
                        { kind: 'gold', value: `+${def.completionGold}` },
                      ]} />
                    </div>
                    <p className="mt-1.5 text-xs text-[#8e8e93]">{de ? def.descDe : def.desc}</p>
                  </div>
                </div>

                <div className="my-3">
                  <MeterBar
                    value={entry.progress}
                    max={def.target}
                    color="bg-gradient-to-r from-[#d49b2a] to-[#f5c249]"
                  />
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono-num text-xs text-[#8e8e93]">
                    {entry.progress} / {def.target}
                  </span>
                  {!entry.joined ? (
                    <button
                      type="button"
                      onClick={() => onJoinDaily(def.id)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#f5f5f7] px-4 py-1.5 text-xs font-semibold text-[#111113] hover:bg-white"
                    >
                      <span>{de ? 'Annehmen' : 'Join'}</span>
                      <RewardValue kind="gold" value={`+${def.joinGold}`} iconClassName="h-3.5 w-3.5" />
                    </button>
                  ) : entry.claimed ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#30d158]">
                      <Check className="h-3.5 w-3.5" />
                      {de ? 'Eingelöst' : 'Claimed'}
                    </span>
                  ) : entry.done ? (
                    <button
                      type="button"
                      onClick={() => onClaimDaily(def.id)}
                      className="min-h-[38px] rounded-full bg-[#30d158] px-4 py-1.5 text-xs font-semibold text-[#092110] hover:bg-[#4cd96e]"
                    >
                      {de ? 'Belohnung abholen' : 'Claim Reward'}
                    </button>
                  ) : (
                    <span className="text-xs font-semibold text-[#8e8e93]">
                      {de ? 'Läuft…' : 'In Progress'}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Weekly Rotating Realm Mastery Challenges */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2 px-1">
          <div>
            <h2 className="text-base font-semibold text-[#f5f5f7]">
              {de ? 'Wöchentliche Reichs-Challenges' : 'Weekly Realm Mastery Challenges'}
            </h2>
            <p className="text-xs text-[#8e8e93]">
              {de
                ? 'Wechseln jeden Montag · Schließe alle Aufgaben ab & verdiene das Wochen-Siegel'
                : 'Rotates every Monday · Join, complete & earn each weekly pixel badge'}
            </p>
          </div>
          <span className="font-mono-num text-xs font-semibold text-[#8e8e93]">
            {weeklyState.weekKey}
          </span>
        </div>

        <div className="space-y-2.5">
          {weeklyState.entries.map((entry) => {
            const def = WEEKLY_CHALLENGE_POOL.find((w) => w.id === entry.id);
            if (!def) return null;
            const badgeCompleted = Boolean(entry.done || entry.claimed);
            return (
              <div key={def.id} className="ui-card-radius border border-white/[0.07] bg-[#18181b] p-5">
                <div className="flex items-start gap-4">
                  <ChallengeBadgeIcon weekly id={def.badgeId} name={de ? def.badgeNameDe : def.badgeName}
                    completed={badgeCompleted} className="weekly-challenge-medallion h-16 w-16 shrink-0 self-center sm:h-[72px] sm:w-[72px]" />

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3 className="text-base font-semibold text-[#f5f5f7]">
                          {de ? def.nameDe : def.name}
                        </h3>
                        <p
                          className="text-[11px] font-semibold uppercase tracking-wider"
                          style={{ color: def.color }}
                        >
                          {de ? 'Siegel' : 'Badge'} · {de ? def.badgeNameDe : def.badgeName}
                        </p>
                      </div>
                      <span className="font-mono-num text-xs font-semibold text-[#e8b84b]">
                        <RewardList
                          iconClassName="h-3.5 w-3.5"
                          items={
                            [
                              { kind: 'xp', value: `+${def.completionXP}` },
                              { kind: 'gold', value: `+${def.completionGold}` },
                            ] as RewardChipItem[]
                          }
                        />
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-[#8e8e93]">
                      {de ? def.descDe : def.desc}
                    </p>
                  </div>
                </div>

                <div className="my-3.5">
                  <MeterBar value={entry.progress} max={def.target} color="bg-gradient-to-r from-[#d49b2a] to-[#f5c249]" />
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono-num text-xs text-[#8e8e93]">
                    {entry.progress} / {def.target}
                  </span>
                  {!entry.joined ? (
                    <button
                      type="button"
                      onClick={() => onJoinWeekly(def.id)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#f5f5f7] px-4 py-1.5 text-xs font-semibold text-[#111113] hover:bg-white"
                    >
                      <span>{de ? 'Annehmen' : 'Join'}</span>
                      <RewardValue kind="gold" value={`+${def.joinGold}`} iconClassName="h-3.5 w-3.5" />
                    </button>
                  ) : entry.claimed ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#30d158]">
                      <Check className="h-3.5 w-3.5" />
                      {de ? 'Siegel erhalten · Eingelöst' : 'Badge Earned · Claimed'}
                    </span>
                  ) : entry.done ? (
                    <button
                      type="button"
                      onClick={() => onClaimWeekly(def.id)}
                      className="min-h-[38px] rounded-full bg-[#30d158] px-4 py-1.5 text-xs font-semibold text-[#092110] hover:bg-[#4cd96e]"
                    >
                      {de ? 'Siegel & Belohnung abholen' : 'Claim Badge & Reward'}
                    </button>
                  ) : (
                    <span className="text-xs font-semibold text-[#8e8e93]">
                      {de ? 'Läuft…' : 'In Progress'}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function AchievementsSection({ save }: { save: HeroSave }) {
  const de = save.language === 'de';
  const companions = companionCards(save).filter(({ unlocked }) => unlocked).length;
  const checks = save.habitChecks + save.todoChecks;
  const milestones: { label: string; value: number; goal: number; icon: AchievementBadgeId }[] = [
    { label: de ? 'Erste erledigte Aufgabe' : 'First completed task', value: checks, goal: 1, icon: 'onb-complete' },
    { label: de ? '50 erledigte Aufgaben' : '50 completed tasks', value: checks, goal: 50, icon: 'gold' },
    { label: de ? '500 erledigte Aufgaben' : '500 completed tasks', value: checks, goal: 500, icon: 'star' },
    { label: de ? '2 Stunden Fokus' : '2 hours of focus', value: save.focus.totalMinutes, goal: 120, icon: 'focus' },
    { label: de ? '25 Stunden Fokus' : '25 hours of focus', value: save.focus.totalMinutes, goal: 1500, icon: 'focus' },
    { label: de ? '30 saubere Tage' : '30 clean days', value: save.cleanDays, goal: 30, icon: 'streak' },
    { label: de ? 'Heldenstufe 15' : 'Hero level 15', value: save.level, goal: 15, icon: 'lvl10' },
    { label: de ? 'Fünf Gefährten' : 'Five companions', value: companions, goal: 5, icon: 'pets' },
  ];
  return <ul className="journey-achievements">
    {milestones.map(({ label, value, goal, icon }) => <li key={label} data-unlocked={value >= goal}>
      <AchievementBadgeIcon badge={icon} unlocked={value >= goal} className="h-10 w-10 shrink-0" />
      <div><strong>{label}</strong><p>{value >= goal ? (de ? 'Erreicht' : 'Earned') : `${value} / ${goal}`}</p></div>
    </li>)}
  </ul>;
}

function SettingsSection({
  save,
  onToggleSound,
  onChangeLanguage,
  onReplay,
  onExport,
  onImport,
  onGoStart,
  onReset,
}: {
  save: HeroSave;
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
    <div className="divide-y divide-white/[0.06] ui-card-radius border border-white/[0.07] bg-[#18181b]">
      {/* Language Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="flex items-start gap-3">
          <Globe className="mt-0.5 h-4 w-4 shrink-0 text-[#8e8e93]" />
          <div>
            <p className="text-sm font-semibold text-[#f5f5f7]">{t.languageLabel}</p>
            <p className="text-xs text-[#8e8e93]">{t.languageDesc}</p>
          </div>
        </div>
        <div className="flex rounded-full border border-white/[0.08] bg-[#111114] p-0.5">
          {(['en', 'de'] as const).map((code) => {
            const active = lang === code;
            return (
              <button
                key={code}
                type="button"
                onClick={() => onChangeLanguage(code)}
                className={`min-h-[32px] rounded-full px-3.5 py-1 text-xs font-semibold transition-colors ${
                  active ? 'bg-[#f5f5f7] text-[#111113]' : 'text-[#8e8e93] hover:text-[#f5f5f7]'
                }`}
              >
                {code === 'en' ? 'English' : 'Deutsch'}
              </button>
            );
          })}
        </div>
      </div>

      {/* Offline PWA Install */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="flex items-start gap-3">
          <Smartphone className="mt-0.5 h-4 w-4 shrink-0 text-[#8e8e93]" />
          <div>
            <p className="text-sm font-semibold text-[#f5f5f7]">{t.pwaSectionTitle}</p>
            <p className="text-xs text-[#8e8e93]">{t.pwaSectionDesc}</p>
          </div>
        </div>
        <PWAInstallButton lang={lang} variant="settings" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <p className="text-sm font-semibold text-[#f5f5f7]">{t.soundLabel}</p>
          <p className="text-xs text-[#8e8e93]">{t.soundDesc}</p>
        </div>
        <button
          type="button"
          onClick={() => onToggleSound(!save.soundEnabled)}
          className={`min-h-[36px] rounded-full px-4 py-1.5 text-xs font-semibold ${
            save.soundEnabled
              ? 'bg-[#30d158] text-[#092110]'
              : 'border border-white/[0.08] bg-[#202024] text-[#8e8e93]'
          }`}
        >
          {save.soundEnabled ? t.soundOn : t.soundOff}
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <p className="text-sm font-semibold text-[#f5f5f7]">{t.revisitMerlin}</p>
          <p className="text-xs text-[#8e8e93]">{t.revisitMerlinDesc}</p>
        </div>
        <button
          type="button"
          onClick={onReplay}
          className="min-h-[36px] rounded-full border border-white/[0.08] bg-[#202024] px-4 py-1.5 text-xs font-semibold text-[#f5f5f7] hover:bg-[#2a2a30]"
        >
          {t.replayOnboarding}
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <p className="text-sm font-semibold text-[#f5f5f7]">{t.saveBackup}</p>
          <p className="text-xs text-[#8e8e93]">{t.saveBackupDesc}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onExport}
            className="min-h-[36px] rounded-full border border-white/[0.08] bg-[#202024] px-4 py-1.5 text-xs font-semibold text-[#f5f5f7] hover:bg-[#2a2a30]"
          >
            {t.exportJson}
          </button>
          <label className="inline-flex min-h-[36px] cursor-pointer items-center rounded-full border border-white/[0.08] bg-[#202024] px-4 py-1.5 text-xs font-semibold text-[#f5f5f7] hover:bg-[#2a2a30]">
            {t.importJson}
            <input type="file" accept="application/json,.json" onChange={handleFile} className="hidden" />
          </label>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <p className="text-sm font-semibold text-[#f5f5f7]">{t.titleScreen}</p>
          <p className="text-xs text-[#8e8e93]">{t.titleScreenDesc}</p>
        </div>
        <button
          type="button"
          onClick={onGoStart}
          className="min-h-[36px] rounded-full border border-white/[0.08] bg-[#202024] px-4 py-1.5 text-xs font-semibold text-[#f5f5f7] hover:bg-[#2a2a30]"
        >
          {t.goToStart}
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 p-5">
        <div>
          <p className="text-xs text-[#8e8e93]">Build {import.meta.env.VITE_ARCANA_BUILD}</p>
          {dockGeometry && <p className="mt-1 text-xs text-[#8e8e93]" role="status">{dockGeometry}</p>}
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

      <div className="flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <p className="text-sm font-semibold text-[#ff453a]">{t.resetProgress}</p>
          <p className="text-xs text-[#8e8e93]">{t.resetProgressDesc}</p>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="min-h-[36px] rounded-full bg-[#ff453a]/15 px-4 py-1.5 text-xs font-semibold text-[#ff6961] hover:bg-[#ff453a]/25"
        >
          {t.resetGame}
        </button>
      </div>
    </div>
  );
}
