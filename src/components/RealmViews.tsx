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
  Flame,
  GitBranch,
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
  getPetRarityStyle,
  HOME_TROPHIES,
  ITEMS,
  LEGACY_BACKDROP_COUNT,
  PETS,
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
  type HomeRoomId,
  type OwnedPet,
  type RealmSection,
  type WorldMapId,
} from '../types/arcana';
import {
  calcStats,
  formatPetPerkTags,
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
  getPetPerkEffects,
  getPetStageLabel,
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
  PetEggIcon,
  PetSprite,
  SkillBadgeIcon,
} from './PixelSprite';
import { RankEmblem } from './RankBadgeArt';
import { AnalyticsPeriodSwitch, AnalyticsSection, SkillTreeSection, WeeklyReviewSection } from './GrowthAnalyticsViews';
import { HomeSection, WorldMapSection } from './WorldHomeViews';
import { PWAInstallButton } from './PwaControls';
import { RewardList, RewardValue, type RewardChipItem } from './RewardIcons';
import type { AchievementBadgeId, ChallengeBadgeId } from '../sprites/worldSprites';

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
  onHatchEgg: () => OwnedPet | null | undefined;
  onFeedPet: (petId: string) => void;
  onBuyPetTreats: () => void;
  onSetActivePet: (petId: string | null) => void;
  onRenamePet: (petId: string, nickname: string) => void;
  onOpenResolveDay: () => void;
  onJoinWeeklyChallenge: (id: string) => void;
  onClaimWeeklyChallenge: (id: string) => void;
  onJoinDailyChallenge: (id: string) => void;
  onClaimDailyChallenge: (id: string) => void;
  onUnlockSkillNode: (nodeId: string) => void;
  onTravelRegion: (regionId: string) => void;
  onAcknowledgeMap: (mapId: WorldMapId) => void;
  onChooseCommission: (mapId: WorldMapId, route: 0 | 1, todoId?: string) => void;
  onPlaceCamp: (item: { banner: WorldMapId | null } | { statue: CampStatue | null }) => void;
  onSaveMemory: (id: WorldMapId, note: string) => void;
  onExploreRegion: (regionId: string, mode?: 'scout' | 'trial') => RegionEncounterResult | undefined;
  onUpgradeHomeRoom: (roomId: HomeRoomId) => void;
  onBuyHomeFurniture: (id: string) => void;
  onBuyHomeMasterwork: (id: string) => void;
  onAscendHome: () => void;
  onRenameHome: (name: string) => void;
  onEvaluateWeeklyBoss: () => void;
  onSaveWeeklyReview: (goals: string[]) => void;
  onBuyItem: (id: string) => void;
  onBuyQuestItem: (id: string) => void;
  onBuyCosmetic: (id: string) => void;
  onActivateCosmetic: (id: string) => void;
  onToggleSound: (enabled: boolean) => void;
  onChangeLanguage: (lang: AppLanguage) => void;
  onReplayOnboarding: () => void;
  onExportSave: () => void;
  onImportSave: (file: File) => void;
  onGoStart: () => void;
  onOpenResetConfirm: () => void;
  onSelectStoryArc?: (mapId: WorldMapId) => void;
  onOpenStoryCutscene?: (arcId: WorldMapId, stageId?: string, mode?: 'stage' | 'victory') => void;
  onToggleAmbient: (enabled: boolean) => void;
  onSelectAmbientTrack: (trackId: AmbientSoundscapeId) => void;
  onChangeAmbientVolume: (volume: number) => void;
  onToggleAmbientAutoWeather?: (enabled: boolean) => void;
  onChangeAtmosphere?: (mode: AtmosphereOverride) => void;
}

export function RealmViews(props: RealmViewsProps) {
  const [analyticsPeriod, setAnalyticsPeriod] = useState<'week' | 'month'>('week');
  const { save, section, onBack } = props;
  const lang = save.language || 'en';
  const t = getT(lang);
  const activePet = save.pets.find((p) => p.id === save.activePetId) || null;

  if (!section) {
    const activeSeason = getActiveSeason();

    const growthGroup: { name: RealmSection; icon: typeof Sparkles; badge?: string }[] = [
      { name: 'Skill Tree', icon: GitBranch },
      { name: 'Stats', icon: Dumbbell },
      { name: 'Skills', icon: Sparkles },
      { name: 'Achievements', icon: Award },
    ];

    const worldGroup: { name: RealmSection; icon: typeof Sparkles; badge?: string }[] = [
      { name: 'World Map', icon: MapIcon },
      { name: 'Travel Album', icon: BookOpen },
      { name: 'My Home', icon: Home },
      { name: 'Boss', icon: Flame },
      { name: 'Challenges', icon: Crown },
    ];

    const insightsGroup: { name: RealmSection; icon: typeof Sparkles; badge?: string }[] = [
      { name: 'Analytics', icon: BarChart3 },
      { name: 'Weekly Review', icon: CalendarCheck2 },
    ];

    const gearShopGroup: { name: RealmSection | 'Avatar Customization'; icon: typeof Store; badge?: string }[] = [
      { name: 'Equipment', icon: Swords },
      { name: 'Avatar Customization', icon: Paintbrush },
      { name: 'Pets', icon: PawPrint },
      {
        name: 'Market',
        icon: Store,
        badge:
          activeSeason === 'christmas'
            ? lang === 'de'
              ? 'Winter-Event'
              : 'Winter Event'
            : lang === 'de'
              ? 'Herbst-Event'
              : 'Fall Event',
      },
    ];

    const handleRowClick = (name: RealmSection | 'Avatar Customization') => {
      if (name === 'Avatar Customization') {
        props.onOpenAvatarEdit();
      } else {
        props.onOpenSection(name);
      }
    };

    const handleTag = save.name.toLowerCase().replace(/[^a-z0-9_]+/g, '') || 'hero';

    const renderGroup = (
      rows: { name: RealmSection | 'Avatar Customization'; icon: typeof Sparkles; badge?: string }[]
    ) => (
      <div className="divide-y divide-white/[0.06] rounded-2xl border border-white/[0.07] bg-[#18181b]">
        {rows.map((row) => {
          const Icon = row.icon;
          const displayTitle =
            row.name === 'Avatar Customization'
              ? lang === 'de'
                ? 'Avatar anpassen'
                : 'Avatar Customization'
              : getRealmSectionTitle(row.name, lang);
          return (
            <button
              key={row.name}
              type="button"
              onClick={() => handleRowClick(row.name)}
              className="section-trigger flex min-h-[54px] w-full items-center gap-3.5 px-4 py-3 text-left transition-colors first:rounded-t-2xl last:rounded-b-2xl hover:bg-[#202024]"
            >
              <Icon className="h-[18px] w-[18px] shrink-0 text-[#8e8e93]" strokeWidth={1.75} />
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-semibold tracking-[-0.01em] text-[#f5f5f7]">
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
      <div key="realm-home" className="section-enter space-y-4">
        {/* Compact Top Realm Bar */}
        <div className="flex items-center justify-between gap-3 px-1 pb-1">
          <button
            type="button"
            onClick={() => props.onOpenSection('Profile')}
            className="flex min-w-0 items-center gap-3 text-left"
          >
            <HeroAvatar
              avatar={save.avatar}
              className={save.className}
              equipped={save.equipped}
              costume={save.costume}
              costumeMode={save.costumeMode}
              activeCosmetics={save.activeCosmetics}
              activePet={null}
              plainPortrait
              classNameWrapper="h-11 w-11 shrink-0 rounded-xl border border-white/[0.1]"
            />
            <div className="min-w-0">
              <p className="truncate text-[15px] font-semibold leading-tight text-[#f5f5f7]">{save.name}</p>
              <p className="truncate text-xs text-[#8e8e93]">@{handleTag}</p>
            </div>
          </button>

          <div className="flex items-center gap-2">
            <PWAInstallButton lang={lang} variant="compact" />
            <button
              type="button"
              onClick={() => props.onOpenSection('Settings')}
              aria-label={t.settings}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/[0.07] bg-[#18181b] text-[#8e8e93] transition-colors hover:bg-[#242429] hover:text-[#f5f5f7]"
            >
              <Settings className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        </div>

        <AmbientPlayerCard
          lang={lang}
          enabled={Boolean(save.ambientEnabled)}
          trackId={save.ambientTrack || 'guild-hall'}
          volume={typeof save.ambientVolume === 'number' ? save.ambientVolume : 0.45}
          onToggle={props.onToggleAmbient}
          onSelectTrack={props.onSelectAmbientTrack}
          onChangeVolume={props.onChangeAmbientVolume}
        />

        {renderGroup(growthGroup)}
        {renderGroup(worldGroup)}
        {renderGroup(insightsGroup)}
        {renderGroup(gearShopGroup)}
      </div>
    );
  }

  return (
    <div key={section} className="section-enter">
      {section !== 'Boss' && <div className="mb-5 flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label={t.backToRealm}
          className="section-trigger grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/[0.08] bg-[#18181b] text-xl text-[#f5f5f7] transition-colors hover:bg-[#242429]"
        >
          ‹
        </button>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8e8e93]">{t.realmTitle}</p>
          <h1 className="text-xl font-semibold tracking-[-0.02em] text-[#f5f5f7]">
            {getRealmSectionTitle(section, lang)}
          </h1>
        </div>
        {section === 'Analytics' && <AnalyticsPeriodSwitch period={analyticsPeriod} onChange={setAnalyticsPeriod} language={lang} />}
        {section === 'Market' && (
          <RewardValue kind="gold" value={save.gold} className="ml-auto rounded-full border border-[#e7c583]/35 bg-[#272117] px-3 py-1.5 text-sm font-bold text-[#e7c583]" />
        )}
      </div>}

      {section === 'Profile' && (
        <div className="rounded-2xl border border-white/[0.07] bg-[#18181b] p-6 text-center">
          <HeroAvatar
            avatar={save.avatar}
            className={save.className}
            equipped={save.equipped}
            costume={save.costume}
            costumeMode={save.costumeMode}
            activeCosmetics={save.activeCosmetics}
            activePet={activePet}
            plainPortrait
            classNameWrapper="mx-auto aspect-[3/4] w-48 rounded-2xl border border-white/[0.1]"
          />
          <h2 className="mt-5 text-2xl font-semibold tracking-[-0.02em] text-[#f5f5f7]">{save.name}</h2>
          <p className="mt-1 text-sm text-[#8e8e93]">
            Level {save.level} · {save.className}
            {(() => {
              const activeSpec = getActiveClassSpec(save);
              return activeSpec ? ` (${lang === 'de' ? activeSpec.nameDe : activeSpec.nameEn})` : '';
            })()}{' '}
            · {save.home.houseName}
          </p>
          {(() => {
            const rp = getRankProgress(save);
            const rName = lang === 'de' ? rp.rank.nameDe : rp.rank.nameEn;
            return (
              <div className="mt-3 inline-flex items-center gap-2 rounded-2xl border border-white/[0.08] bg-[#111114] px-3.5 py-1.5">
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
      {section === 'World Map' && (
        <WorldMapSection
          save={save}
          onTravel={props.onTravelRegion}
          onAcknowledgeMap={props.onAcknowledgeMap}
          onChooseCommission={props.onChooseCommission}
          onPlaceCamp={props.onPlaceCamp}
          onAlbum={() => props.onOpenSection('Travel Album')}
          onViewBoss={() => props.onOpenSection('Boss')}
          onExplore={props.onExploreRegion}
          onSelectStoryArc={props.onSelectStoryArc}
          onOpenStoryCutscene={props.onOpenStoryCutscene}
        />
      )}
      {section === 'Travel Album' && <TravelAlbum save={save} onSave={props.onSaveMemory} />}
      {section === 'My Home' && (
        <HomeSection
          save={save}
          onUpgradeRoom={props.onUpgradeHomeRoom}
          onBuyFurniture={props.onBuyHomeFurniture}
          onBuyMasterwork={props.onBuyHomeMasterwork}
          onAscendHome={props.onAscendHome}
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
      {section === 'Equipment' && (
        <EquipmentSection
          save={save}
          onToggleCostume={props.onToggleCostumeMode}
          onOpenSlot={props.onOpenEquipSelect}
        />
      )}
      {section === 'Pets' && (
        <PetsSection
          save={save}
          onHatch={props.onHatchEgg}
          onFeedPet={props.onFeedPet}
          onBuyTreats={props.onBuyPetTreats}
          onSetActivePet={props.onSetActivePet}
          onRenamePet={props.onRenamePet}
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
      {section === 'Market' && (
        <MarketSection
          save={save}
          onBuy={props.onBuyItem}
          onBuyQuestItem={props.onBuyQuestItem}
          onEquipItem={props.onEquipItem}
          onBuyCosmetic={props.onBuyCosmetic}
          onActivateCosmetic={props.onActivateCosmetic}
        />
      )}
      {section === 'Achievements' && <AchievementsSection save={save} />}
      {section === 'Settings' && (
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

      <section className="rounded-2xl border border-white/[0.08] bg-[#18171b] p-4">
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
              <div className="flex h-11 w-11 shrink-0 sm:h-14 sm:w-14 items-center justify-center rounded-2xl border border-white/[0.08] bg-[#111114] p-1.5">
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
      <div className="rounded-2xl border border-white/[0.07] bg-[#18181b] p-4 sm:p-5">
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
              className="flex min-h-[120px] flex-col items-center justify-center gap-2 rounded-2xl border border-white/[0.07] bg-[#18181b] p-3 text-center transition-colors hover:bg-[#202024]"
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

function PetsSection({
  save,
  onHatch,
  onFeedPet,
  onBuyTreats,
  onSetActivePet,
  onRenamePet,
}: {
  save: HeroSave;
  onHatch: () => OwnedPet | null | undefined;
  onFeedPet: (petId: string) => void;
  onBuyTreats: () => void;
  onSetActivePet: (id: string | null) => void;
  onRenamePet: (petId: string, nickname: string) => void;
}) {
  const lang = save.language || 'en';
  const de = lang === 'de';
  const [rosterFilter, setRosterFilter] = useState<string>('All');
  const [compendiumFilter, setCompendiumFilter] = useState<string>('All');
  const [editingPetId, setEditingPetId] = useState<string | null>(null);
  const [nameDraft, setNameDraft] = useState<string>('');
  const [lastHatched, setLastHatched] = useState<OwnedPet | null>(null);

  const rarities = ['All', 'Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'] as const;
  const activePet = save.pets.find((p) => p.id === save.activePetId) || null;
  const treatCost = getDiscountedCost(save, 15);
  const discoveredSprites = new Set(save.pets.map((p) => p.sprite));

  const rarityWeight: Record<string, number> = {
    Legendary: 5,
    Epic: 4,
    Rare: 3,
    Uncommon: 2,
    Common: 1,
  };

  const sortedPets = [...save.pets].sort((a, b) => {
    if (a.id === save.activePetId) return -1;
    if (b.id === save.activePetId) return 1;
    const lvlDiff = (b.level || 1) - (a.level || 1);
    if (lvlDiff !== 0) return lvlDiff;
    return (rarityWeight[b.rarity] || 0) - (rarityWeight[a.rarity] || 0);
  });

  const filteredRoster = sortedPets.filter(
    (p) => rosterFilter === 'All' || p.rarity === rosterFilter
  );

  const filteredCompendium = PETS.filter(
    (p) => compendiumFilter === 'All' || p.rarity === compendiumFilter
  );

  const handleHatch = () => {
    const hatched = onHatch();
    if (hatched) setLastHatched(hatched);
  };

  const startRename = (pet: OwnedPet) => {
    setEditingPetId(pet.id);
    setNameDraft(pet.nickname || pet.name);
  };

  const submitRename = (petId: string) => {
    onRenamePet(petId, nameDraft);
    setEditingPetId(null);
  };

  return (
    <div className="space-y-6">
      {/* 1. Starlit Enchanted Companion Stage */}
      <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-b from-[#141221] via-[#15151e] to-[#111114] p-5 sm:p-6">
        {/* Subtle Pixel Starfield Backdrop */}
        <svg
          viewBox="0 0 360 120"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-45"
          aria-hidden="true"
        >
          {[
            [24, 18], [68, 34], [112, 14], [186, 22], [238, 12], [290, 28], [336, 16], [42, 82], [312, 92],
          ].map(([sx, sy], idx) => (
            <rect
              key={idx}
              x={sx}
              y={sy}
              width={idx % 2 === 0 ? 2 : 1.5}
              height={idx % 2 === 0 ? 2 : 1.5}
              fill={idx % 3 === 0 ? '#fde047' : '#c4b5fd'}
            />
          ))}
        </svg>

        {activePet ? (
          (() => {
            const rarityStyle = getPetRarityStyle(activePet.rarity);
            const petLevel = activePet.level || 1;
            const feedCount = activePet.feedCount ?? Math.max(0, (petLevel - 1) * 2);
            const treatsIntoLevel = feedCount % 2;
            const perk = getPetPerkEffects(activePet);
            const perkTags = formatPetPerkTags(perk);
            const stageLabel = getPetStageLabel(petLevel, lang);
            const displayName = activePet.nickname || activePet.name;

            return (
              <div className="relative z-10 flex flex-col items-center gap-5 sm:flex-row sm:justify-between">
                <div className="flex flex-col items-center gap-4 sm:flex-row">
                  {/* Runic Glow Pedestal */}
                  <div className="relative grid h-32 w-32 shrink-0 place-items-center rounded-2xl border border-white/[0.08] bg-[#0c0b12]/80">
                    <div
                      className="pointer-events-none absolute inset-1 rounded-full blur-md"
                      style={{ background: rarityStyle.auraBg }}
                    />
                    <div
                      className="pointer-events-none absolute bottom-3 h-2 w-20 rounded-full opacity-55"
                      style={{ background: rarityStyle.hex }}
                    />
                    <PetSprite
                      pet={activePet}
                      rarity={activePet.rarity}
                      className="relative h-24 w-24"
                    />
                  </div>

                  <div className="min-w-0 text-center sm:text-left">
                    {editingPetId === activePet.id ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          submitRename(activePet.id);
                        }}
                        className="flex items-center justify-center gap-2 sm:justify-start"
                      >
                        <input
                          type="text"
                          maxLength={24}
                          autoFocus
                          value={nameDraft}
                          onChange={(e) => setNameDraft(e.target.value)}
                          className="w-44 rounded-lg border border-white/[0.15] bg-[#111114] px-2.5 py-1 text-base font-semibold text-[#f5f5f7] focus:border-white/40 focus:outline-none sm:text-sm"
                        />
                        <button
                          type="submit"
                          className="min-h-[36px] rounded-full bg-[#f5f5f7] px-3 py-1 text-xs font-semibold text-[#111113]"
                        >
                          {de ? 'OK' : 'Save'}
                        </button>
                      </form>
                    ) : (
                      <div className="flex items-center justify-center gap-2 sm:justify-start">
                        <h2 className="truncate text-2xl font-bold tracking-[-0.02em] text-[#f5f5f7]">
                          {displayName}
                        </h2>
                        <button
                          type="button"
                          onClick={() => startRename(activePet)}
                          aria-label={de ? 'Umbenennen' : 'Rename'}
                          className="grid h-7 w-7 place-items-center rounded-full text-[#8e8e93] hover:bg-white/[0.07] hover:text-[#f5f5f7]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}

                    <div className="mt-1 flex flex-wrap items-center justify-center gap-2 text-xs sm:justify-start">
                      <span className="font-bold" style={{ color: rarityStyle.hex }}>
                        {activePet.rarity}
                      </span>
                      <span className="text-[#636369]" aria-hidden="true">·</span>
                      <span className="font-mono-num font-bold text-[#f5f5f7]">Lv. {petLevel}</span>
                      <span className="text-[#636369]" aria-hidden="true">·</span>
                      <span className="text-[#a1a1aa]">{stageLabel}</span>
                    </div>

                    {/* Visual Treat Pips to Next Level */}
                    <div className="mt-3 flex items-center justify-center gap-2 sm:justify-start">
                      {[0, 1].map((pip) => {
                        const filled = pip < treatsIntoLevel;
                        return (
                          <span
                            key={pip}
                            className="h-2.5 w-10 rounded-full transition-colors"
                            style={{
                              backgroundColor: filled ? rarityStyle.hex : 'rgba(255,255,255,0.1)',
                              boxShadow: filled ? `0 0 8px ${rarityStyle.hex}` : 'none',
                            }}
                          />
                        );
                      })}
                      <span className="font-mono-num text-[11px] font-semibold text-[#8e8e93]">
                        {treatsIntoLevel}/2
                      </span>
                    </div>

                    <p className="font-mono-num mt-2.5 text-xs font-semibold text-[#d4d4d8]">
                      {perkTags.join(' · ')}
                    </p>
                  </div>
                </div>

                {/* Compact Stage Actions */}
                <div className="flex shrink-0 flex-row gap-2 sm:flex-col">
                  <button
                    type="button"
                    disabled={save.petFood < 1}
                    onClick={() => onFeedPet(activePet.id)}
                    className="min-h-[42px] whitespace-nowrap rounded-full bg-[#f5f5f7] px-5 py-2 text-xs font-semibold text-[#111113] transition-colors hover:bg-white disabled:bg-[#27272c] disabled:text-[#636369]"
                  >
                    {de ? `Füttern (${save.petFood})` : `Feed (${save.petFood})`}
                  </button>
                  <button
                    type="button"
                    onClick={() => onSetActivePet(null)}
                    className="min-h-[42px] whitespace-nowrap rounded-full border border-white/[0.1] bg-[#202024] px-5 py-2 text-xs font-semibold text-[#f5f5f7] transition-colors hover:bg-[#2a2a30]"
                  >
                    {de ? 'Ausruhen' : 'Rest'}
                  </button>
                </div>
              </div>
            );
          })()
        ) : (
          <div className="relative z-10 flex items-center justify-center gap-4 py-3 text-center sm:justify-start sm:text-left">
            <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl border border-white/[0.08] bg-[#0c0b12] text-[#8e8e93]">
              <PawPrint className="h-7 w-7" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#f5f5f7]">
                {de ? 'Kein aktiver Gefährte' : 'Sanctuary Pedestal Empty'}
              </h2>
              <p className="mt-0.5 text-xs text-[#8e8e93]">
                {de ? 'Rufe einen Gefährten oder brüte ein Ei aus.' : 'Summon a companion or hatch an egg below.'}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* 2. Compact Visual Hatchery & Treat Bar */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-[#18181b] p-4">
          <div className="flex items-center gap-3">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#111114]">
              <PetEggIcon className="h-10 w-10" />
            </div>
            <div>
              <p className="font-mono-num text-base font-bold text-[#f5f5f7]">
                <RewardValue kind="egg" value={save.eggs} iconClassName="h-4 w-4" />
              </p>
              <p className="text-[11px] text-[#8e8e93]">{de ? 'Duplikat = Lv. 2' : 'Duplicate = Lv. 2'}</p>
            </div>
          </div>
          <button
            type="button"
            disabled={save.eggs < 1}
            onClick={handleHatch}
            className="min-h-[40px] whitespace-nowrap rounded-full bg-[#f5f5f7] px-5 py-2 text-xs font-semibold text-[#111113] hover:bg-white disabled:bg-[#27272c] disabled:text-[#636369]"
          >
            {de ? 'Ausbrüten' : 'Hatch'}
          </button>
        </div>

        <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-[#18181b] p-4">
          <div className="flex items-center gap-3">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#111114]">
              <MarketSupplyIcon id="pet-treats" className="h-9 w-9" />
            </div>
            <div>
              <p className="font-mono-num text-base font-bold text-[#f5f5f7]">
                <RewardValue kind="treats" value={save.petFood} iconClassName="h-4 w-4" />
              </p>
              <p className="font-mono-num text-[11px] text-[#8e8e93]">
                <RewardList
                  iconClassName="h-3 w-3"
                  items={[
                    { kind: 'xp', value: '+6' },
                    { kind: 'gold', value: '+2' },
                  ]}
                />
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={save.gold < treatCost}
            onClick={onBuyTreats}
            className="font-mono-num inline-flex min-h-[40px] items-center gap-1 whitespace-nowrap rounded-full bg-[#d4ab5a] px-4 py-2 text-xs font-semibold text-[#1c1508] hover:bg-[#e3ba68] disabled:bg-[#27272c] disabled:text-[#636369]"
          >
            <span>+3</span>
            <span className="opacity-85">
              (<RewardValue kind="gold" value={treatCost} iconClassName="h-3 w-3" />)
            </span>
          </button>
        </div>
      </div>

      {/* Just Hatched Reveal */}
      {lastHatched && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/[0.12] bg-[#1d1d22] p-4">
          <div className="flex items-center gap-3.5">
            <div className="relative grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-[#111114]">
              <div
                className="pointer-events-none absolute inset-0 rounded-xl"
                style={{ background: getPetRarityStyle(lastHatched.rarity).auraBg }}
              />
              <PetSprite pet={lastHatched} rarity={lastHatched.rarity} className="relative h-12 w-12" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#f5f5f7]">
                {lastHatched.name}{' '}
                <span className="ml-1 text-xs font-semibold" style={{ color: getPetRarityStyle(lastHatched.rarity).hex }}>
                  {lastHatched.rarity}
                </span>
              </p>
              <p className="font-mono-num text-xs text-[#8e8e93]">
                {formatPetPerkTags(getPetPerkEffects(lastHatched)).join(' · ')}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {save.activePetId !== lastHatched.id && (
              <button
                type="button"
                onClick={() => onSetActivePet(lastHatched.id)}
                className="min-h-[36px] whitespace-nowrap rounded-full bg-[#30d158] px-4 py-1.5 text-xs font-semibold text-[#092110]"
              >
                {de ? 'Rufen' : 'Summon'}
              </button>
            )}
            <button
              type="button"
              onClick={() => setLastHatched(null)}
              aria-label={de ? 'Schließen' : 'Dismiss'}
              className="grid h-8 w-8 place-items-center rounded-full text-[#8e8e93] hover:bg-white/[0.08] hover:text-[#f5f5f7]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* 3. Visual Companion Gallery */}
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-semibold text-[#f5f5f7]">
            {de ? `Gefährten (${save.pets.length})` : `Companions (${save.pets.length})`}
          </h3>
          {save.pets.length > 1 && (
            <div className="flex flex-wrap items-center gap-1 rounded-xl bg-[#18181b] p-1">
              {rarities.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRosterFilter(r)}
                  className={`min-h-[30px] whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                    rosterFilter === r ? 'bg-[#2a2a30] text-[#f5f5f7]' : 'text-[#8e8e93] hover:text-[#f5f5f7]'
                  }`}
                >
                  {r === 'All' && de ? 'Alle' : r}
                </button>
              ))}
            </div>
          )}
        </div>

        {save.pets.length > 0 ? (
          filteredRoster.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {filteredRoster.map((p) => {
                const isActive = save.activePetId === p.id;
                const petLevel = p.level || 1;
                const feedCount = p.feedCount ?? Math.max(0, (petLevel - 1) * 2);
                const treatsIntoLevel = feedCount % 2;
                const rarityStyle = getPetRarityStyle(p.rarity);
                const perkTags = formatPetPerkTags(getPetPerkEffects(p));
                const displayName = p.nickname || p.name;

                return (
                  <div
                    key={p.id}
                    style={{
                      borderColor: isActive ? 'rgba(48, 209, 88, 0.55)' : rarityStyle.cardBorder,
                      backgroundColor: isActive ? '#141f18' : '#18181b',
                    }}
                    className="flex flex-col items-center rounded-2xl border p-3.5 text-center transition-colors"
                  >
                    <div className="relative grid h-20 w-20 place-items-center rounded-2xl bg-[#101015]">
                      <div
                        className="pointer-events-none absolute inset-1 rounded-full blur-[3px]"
                        style={{ background: rarityStyle.auraBg }}
                      />
                      <PetSprite pet={p} rarity={p.rarity} className="relative h-16 w-16" />
                    </div>

                    <p className="mt-2.5 w-full truncate text-sm font-semibold text-[#f5f5f7]">
                      {displayName}
                    </p>
                    <p className="font-mono-num text-[11px] font-semibold">
                      <span style={{ color: rarityStyle.hex }}>{p.rarity}</span>
                      <span className="mx-1 text-[#636369]" aria-hidden="true">·</span>
                      <span className="text-[#e4e4e7]">Lv. {petLevel}</span>
                    </p>
                    <p className="font-mono-num mt-1 w-full truncate text-[10px] text-[#8e8e93]">
                      {perkTags[0]}
                    </p>

                    <div className="mt-2 flex items-center gap-1">
                      {[0, 1].map((pip) => (
                        <span
                          key={pip}
                          className="h-1.5 w-5 rounded-full"
                          style={{
                            backgroundColor: pip < treatsIntoLevel ? rarityStyle.hex : 'rgba(255,255,255,0.12)',
                          }}
                        />
                      ))}
                    </div>

                    <div className="mt-3 flex w-full gap-1.5">
                      <button
                        type="button"
                        onClick={() => onSetActivePet(isActive ? null : p.id)}
                        className={`min-h-[34px] flex-1 whitespace-nowrap rounded-full px-2.5 text-[11px] font-semibold transition-colors ${
                          isActive
                            ? 'bg-[#30d158] text-[#092110]'
                            : 'border border-white/[0.1] bg-[#202024] text-[#f5f5f7] hover:bg-[#2a2a30]'
                        }`}
                      >
                        {isActive ? '✓' : de ? 'Rufen' : 'Summon'}
                      </button>
                      <button
                        type="button"
                        disabled={save.petFood < 1}
                        onClick={() => onFeedPet(p.id)}
                        className="min-h-[34px] flex-1 whitespace-nowrap rounded-full bg-[#f5f5f7] px-2.5 text-[11px] font-semibold text-[#111113] hover:bg-white disabled:bg-[#27272c] disabled:text-[#636369]"
                      >
                        {de ? 'Füttern' : 'Feed'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-white/[0.07] bg-[#18181b] p-5 text-center text-xs text-[#8e8e93]">
              {de ? `Keine Gefährten (${rosterFilter}).` : `No ${rosterFilter} companions yet.`}
            </div>
          )
        ) : (
          <div className="rounded-2xl border border-dashed border-white/[0.1] bg-[#18181b] p-6 text-center text-xs text-[#8e8e93]">
            {de ? 'Brüte oben ein Ei aus.' : 'Hatch an egg above to begin.'}
          </div>
        )}
      </div>

      {/* 4. Visual Compendium Tiles */}
      <div className="border-t border-white/[0.07] pt-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <h3 className="text-base font-semibold text-[#f5f5f7]">
              {de ? 'Kompendium' : 'Compendium'}
            </h3>
            <span className="font-mono-num text-xs font-semibold text-[#8e8e93]">
              {discoveredSprites.size}/{PETS.length}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-xl bg-[#18181b] p-1">
            {rarities.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setCompendiumFilter(r)}
                className={`min-h-[30px] whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                  compendiumFilter === r ? 'bg-[#2a2a30] text-[#f5f5f7]' : 'text-[#8e8e93] hover:text-[#f5f5f7]'
                }`}
              >
                {r === 'All' && de ? 'Alle' : r}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-4 lg:grid-cols-6">
          {filteredCompendium.map((p) => {
            const discovered = discoveredSprites.has(p.sprite);
            const rarityStyle = getPetRarityStyle(p.rarity);

            return (
              <div
                key={p.name}
                className="flex flex-col items-center rounded-2xl border border-white/[0.07] bg-[#18181b] p-3 text-center"
              >
                <div className="relative grid h-14 w-14 place-items-center">
                  {discovered && (
                    <div
                      className="pointer-events-none absolute inset-0 rounded-full blur-[2px]"
                      style={{ background: rarityStyle.auraBg }}
                    />
                  )}
                  <PetSprite
                    pet={p}
                    rarity={discovered ? p.rarity : undefined}
                    silhouette={!discovered}
                    className="relative h-12 w-12"
                  />
                </div>
                <p className="mt-1.5 w-full truncate text-[11px] font-semibold text-[#f5f5f7]">
                  {discovered ? p.name : '???'}
                </p>
                <p className="font-mono-num text-[10px]" style={{ color: rarityStyle.hex }}>
                  {p.rarity}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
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
        onBriefing={() => briefing.current?.showModal()}
      />
      <dialog ref={briefing} aria-labelledby={briefingTitle} className="raid-briefing"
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
            <div className="rounded-xl border border-white/[0.06] bg-[#121216] p-3.5">
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 shrink-0" style={{ color: mech.accent }} />
                <p className="text-xs font-bold" style={{ color: mech.accent }}>
                  {de ? 'Boss-Mechanik:' : 'Special Mechanic:'} {mech.title}
                </p>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#b4b4c0]">{mech.detail}</p>
            </div>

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
                      { kind: 'egg', value: '+1' },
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

function AmbientPlayerCard({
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
      className="cursor-grab select-none rounded-2xl border border-white/[0.08] bg-[#151519] px-4 py-3.5 active:cursor-grabbing"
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

const DAILY_BADGE_FRAMES = {
  round: 'M8 1h8v1h3v2h2v3h2v10h-2v3h-2v2h-3v1H8v-1H5v-2H3v-3H1V7h2V4h2V2h3z',
  octagon: 'M7 1h10v2h2v2h2v2h2v10h-2v2h-2v2h-2v2H7v-2H5v-2H3v-2H1V7h2V5h2V3h2z',
  shield: 'M2 1h20v13h-2v3h-2v2h-2v2h-2v2h-4v-2H8v-2H6v-2H4v-3H2z',
  gear: 'M8 1h8v2h4v3h2v3h1v6h-1v3h-2v3h-4v2H8v-2H4v-3H2v-3H1V9h1V6h2V3h4z',
} as const;

const DAILY_CHALLENGE_EMBLEMS: Record<string, {
  path: string; bounds: string; frame: keyof typeof DAILY_BADGE_FRAMES;
}> = {
  'dc-habit-3': { frame: 'gear', bounds: '5 6 11 9',
    path: 'M5 8h2v3h2V8h1V6h1v2h1v3h2V8h2v7H5z' },
  'dc-habit-5': { frame: 'round', bounds: '5 4 11 13',
    path: 'M11 4v5h5v2h-2v2h-2v2h-2v2H8v-6H5V9h2V7h2V5h2z' },
  'dc-priority-a': { frame: 'octagon', bounds: '5 5 11 11',
    path: 'M5 5h2v1h1v1h1v1h1v2H8V9H7V8H6V7H5zM14 5h2v2h-1v1h-1v1h-1v1h-1v1h-1v1h-1v1h1v1H9l-2 2H5v-2l2-2v-2h1v1h1v-1h1V9h1V8h1V7h1V6h1zM13 11h1v1h1v1h-1v1h1v1h1v1h-2l-2-2h-1v-1h1v-1h1z' },
  'dc-todo-2': { frame: 'shield', bounds: '5 4 11 12',
    path: 'M6 4h8v2h2v8h-2v2H5v-2h1zm2 6v2h2v2h2v-2h2V9h-2v2h-2v-1z' },
  'dc-todo-4': { frame: 'octagon', bounds: '5 5 10 11',
    path: 'M6 5h8v1h1v10H5V6h1zm1 3v1h1v1h1V9h1V8h1V7h-1v1H9v1H8V8zm4 1v1h3V9zm-4 3v1h1v1h1v-1h1v-1h1v-1h-1v1H9v1H8v-1zm4 1v1h3v-1z' },
  'dc-boss-40': { frame: 'shield', bounds: '5 6 10 9',
    path: 'M5 6h2v2h2V6h2v2h2V6h2v4h-1v5H6v-5H5zm4 5v4h2v-4z' },
  'dc-boss-75': { frame: 'round', bounds: '5 4 11 12',
    path: 'M6 4h2v3h4V5h3v2h-1v2h2v4h-4v3H7v-2H5v-4h1zm4 5v2h2V9z' },
  'dc-clean-1': { frame: 'gear', bounds: '5 4 10 12',
    path: 'M10 4h2v4h2v2h1v4h-2v2H7v-2H5v-4h2V8h2zm0 6v3H8v2h4v-4z' },
  'dc-focus-25': { frame: 'round', bounds: '6 4 8 12',
    path: 'M6 4h8v2h-1v3h-2v2h2v3h1v2H6v-2h1v-3h2V9H7V6H6zm2 2v1h4V6zm1 7v1h2v-1z' },
  'dc-explore-1': { frame: 'octagon', bounds: '5 4 11 12',
    path: 'M10 4h2v4h4v2h-3v2h-2v4H9v-3H5v-2h3V9h2zm0 6v2h2v-2z' },
};

function DailyChallengeBadge({ id, color, name, completed }: {
  id: string; color: string; name: string; completed: boolean;
}) {
  const emblem = DAILY_CHALLENGE_EMBLEMS[id];
  const frame = DAILY_BADGE_FRAMES[emblem.frame];
  return (
    <svg viewBox="0 0 24 24" shapeRendering="crispEdges" role="img" aria-label={name}
      className="daily-challenge-medallion h-16 w-16 shrink-0 self-center sm:h-[72px] sm:w-[72px]"
      style={{ color, filter: completed ? `drop-shadow(0 0 5px ${color}66)` : undefined }}>
      <path d={frame} fill="#100e17" />
      <path d={frame} transform="translate(1 1) scale(.92)" fill="currentColor" />
      <path d={frame} transform="translate(2 2) scale(.84)" fill="#332938" />
      <path d={frame} transform="translate(3 3) scale(.75)" fill="#191623" />
      <svg x="6" y="6" width="12" height="12" viewBox={emblem.bounds} overflow="hidden">
        <path d={emblem.path} fill="currentColor" fillRule="evenodd" />
      </svg>
    </svg>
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
              <div key={def.id} className="rounded-2xl border border-white/[0.08] bg-[#18181b] p-4 sm:p-5">
                <div className="flex items-start gap-4">
                  <DailyChallengeBadge id={def.id} color={def.color} name={def.badgeName} completed={entry.done || entry.claimed} />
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
                        ...(def.bonusTreats ? [{ kind: 'treats' as const, value: `+${def.bonusTreats}` }] : []),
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
              <div key={def.id} className="rounded-2xl border border-white/[0.07] bg-[#18181b] p-5">
                <div className="flex items-start gap-4">
                  <div
                    className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl border bg-[#111114] p-1.5"
                    style={{
                      borderColor: badgeCompleted ? `${def.color}66` : 'rgba(255,255,255,0.08)',
                    }}
                  >
                    <ChallengeBadgeIcon
                      id={def.badgeId as ChallengeBadgeId}
                      completed={badgeCompleted}
                      className="h-12 w-12"
                    />
                  </div>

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
                              ...(def.bonusTreats ? [{ kind: 'treats' as const, value: `+${def.bonusTreats}` }] : []),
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

function ShopDiscountBanner({ save }: { save: HeroSave }) {
  if ((save.world?.merchantDiscountPct || 0) <= 0) return null;
  const t = getT(save.language);
  return (
    <div className="flex items-center gap-2 rounded-xl border border-[#eab949]/35 bg-[#292214] px-3.5 py-2.5 text-xs font-semibold text-[#f3ca6b]">
      <Tag className="h-3.5 w-3.5 shrink-0" />
      <span>{t.merchantDiscountBanner}</span>
    </div>
  );
}

const MARKET_CATEGORIES = [
  { id: 'Supplies', de: 'Vorräte', supply: 'mana-tonic' },
  { id: 'Gear', de: 'Ausrüstung', sprite: 'sword' },
  { id: 'Cosmetics', de: 'Kosmetik', sprite: 'witchhat' },
  { id: 'Seasonal', de: 'Saison', sprite: 'froststaff' },
] as const;
type MarketCategory = (typeof MARKET_CATEGORIES)[number]['id'];

function MarketSection({
  save,
  onBuy,
  onBuyQuestItem,
  onEquipItem,
  onBuyCosmetic,
  onActivateCosmetic,
}: {
  save: HeroSave;
  onBuy: (id: string) => void;
  onBuyQuestItem: (id: string) => void;
  onEquipItem: (id: string) => void;
  onBuyCosmetic: (id: string) => void;
  onActivateCosmetic: (id: string) => void;
}) {
  const [category, setCategory] = useState<MarketCategory>('Supplies');

  const lang = save.language || 'en';
  const dailyDeal = getDailyDealGear(today(), save.className);
  const dailyDealPrice = getMarketItemPrice(save, dailyDeal.id);
  const dailyDealOwned = save.owned.includes(dailyDeal.id);
  const dailyDealEquipped = save.equipped[dailyDeal.slot] === dailyDeal.id;
  const merlinQuote = getMerlinMarketQuote(save, lang);

  const quickPickIds = ['healing-elixir', 'scroll-damage', 'mana-tonic', 'pet-treats'];
  const featuredSupplies = quickPickIds.flatMap((id) => QUEST_SHOP.filter((item) => item.id === id));
  const de = lang === 'de';

  const activeSeason = getActiveSeason();
  const upcomingSeason = activeSeason === 'fall' ? 'christmas' : 'fall';
  const seasonLabel = activeSeason === 'christmas' ? 'Christmas Collection' : 'Fall / Halloween Collection';
  const upcomingLabel =
    upcomingSeason === 'christmas'
      ? 'Arriving December 1 · Christmas Collection'
      : 'Returns Next Autumn · Fall / Halloween';

  const gear = ITEMS.filter((item) => !item.seasonal);
  const seasonalGear = ITEMS.filter((item) => item.seasonal === activeSeason);
  const seasonalCosmetics = COSMETICS.filter((item) => item.shop === 'Seasonal Shop' && item.seasonal === activeSeason);
  const upcomingGear = ITEMS.filter((item) => item.seasonal === upcomingSeason);
  const upcomingCosmetics = COSMETICS.filter((item) => item.shop === 'Seasonal Shop' && item.seasonal === upcomingSeason);
  const backdrops = AVATAR_BACKDROPS.filter(({ cost }) => cost > 0);

  return (
    <div className="space-y-5">
      <ShopDiscountBanner save={save} />

      <div id="market-featured" className="scroll-mt-24 overflow-hidden rounded-[1.4rem] border border-[#a58bcd]/25 bg-[#191620] shadow-xl">
        <div className="market-stone-wall relative isolate flex min-h-44 items-end justify-center overflow-hidden">
          <MerlinAvatar speaking includeBackground={false} classNameWrapper="relative z-10 mb-4 h-36 w-28" />
          <div className="market-counter absolute inset-x-0 bottom-0 z-10 h-8" aria-hidden="true" />
        </div>
        <div className="relative grid grid-cols-3 gap-1 border-b border-[#a58bcd]/15 p-2 text-center text-xs font-semibold">
          <a href="#market-featured" className="rounded-xl bg-[#e7c583] px-2 py-2.5 text-[#22180f]">{de ? 'Empfohlen' : 'Featured'}</a>
          <a href="#market-categories" className="rounded-xl border border-white/10 bg-white/5 px-2 py-2.5 text-[#eee6f3]">{de ? 'Kategorien' : 'Categories'}</a>
          <a href="#market-deal" className="rounded-xl border border-white/10 bg-white/5 px-2 py-2.5 text-[#eee6f3]">{de ? 'Angebot' : 'Deal'}</a>
        </div>
        <p className="px-4 py-2.5 text-xs leading-relaxed text-[#c5b8d2]">
          <strong className="text-[#e7c583]">Merlin</strong> · {merlinQuote}
        </p>

      <div id="market-deal" className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] bg-[#18181b] px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#111114] p-1">
            <GearIcon sprite={dailyDeal.sprite} className="h-full w-full" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className="truncate text-sm font-semibold text-[#f5f5f7]">{dailyDeal.name}</p>
              <span className="rounded bg-[#5b21b6] px-1.5 py-0.5 text-[10px] font-bold text-white">
                Daily Deal −25%
              </span>
            </div>
            <p className="font-mono-num truncate text-xs text-[#8e8e93]">
              {dailyDeal.slot} · {dailyDeal.rarity} ·{' '}
              {Object.entries(dailyDeal.stats)
                .map(([k, v]) => `+${v} ${k.toUpperCase()}`)
                .join(' · ')}
            </p>
          </div>
        </div>
        {dailyDealOwned ? (
          <button
            type="button"
            onClick={() => onEquipItem(dailyDeal.id)}
            className={`min-h-[38px] shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold ${
              dailyDealEquipped
                ? 'bg-[#30d158] text-[#092110]'
                : 'border border-white/[0.08] bg-[#202024] text-[#f5f5f7] hover:bg-[#2a2a30]'
            }`}
          >
            {dailyDealEquipped ? 'Equipped' : 'Equip'}
          </button>
        ) : (
          <button
            type="button"
            disabled={save.gold < dailyDealPrice.finalCost}
            onClick={() => onBuy(dailyDeal.id)}
            className="font-mono-num inline-flex min-h-[38px] shrink-0 items-center gap-1 rounded-full bg-[#e8b84b] px-4 py-1.5 text-xs font-semibold text-[#1a1305] transition-colors hover:bg-[#f2c65e] disabled:bg-[#27272c] disabled:text-[#636369]"
          >
            <span>Buy ·</span>
            <RewardValue kind="gold" value={dailyDealPrice.finalCost} iconClassName="h-3.5 w-3.5" />
            <span className="ml-1 line-through opacity-60">{dailyDeal.cost}</span>
          </button>
        )}
      </div>
      </div>

      <section aria-labelledby="market-quick-picks" className="space-y-2.5">
        <h2 id="market-quick-picks" className="text-sm font-bold text-[#f3e8d4]">{de ? 'Schnellauswahl' : 'Quick Picks'}</h2>
        <div className="grid grid-cols-4 gap-1.5 sm:gap-3">
          {featuredSupplies.map((item) => {
            const cost = getDiscountedCost(save, item.cost);
            return (
              <button key={item.id} type="button" onClick={() => onBuyQuestItem(item.id)} disabled={save.gold < cost}
                title={item.desc}
                className="flex min-w-0 flex-col items-center justify-between gap-1.5 rounded-xl border border-[#a58bcd]/20 bg-gradient-to-b from-[#2a2233] to-[#18151f] px-1 py-2.5 text-center hover:border-[#d9b477]/65 disabled:opacity-50 sm:p-3">
                <MarketSupplyIcon id={item.id} className="h-8 w-8" />
                <span className="text-[11px] leading-tight text-[#f3eaf5] sm:text-xs">{item.name}</span>
                <RewardValue kind="gold" value={cost} className="rounded-full bg-[#ddbb78] px-1.5 py-0.5 text-[10px] font-bold text-[#281b0e]" />
              </button>
            );
          })}
        </div>
      </section>

      <section id="market-categories" aria-labelledby="market-category-heading" className="scroll-mt-24 space-y-2.5">
        <h2 id="market-category-heading" className="text-sm font-bold text-[#f3e8d4]">{de ? 'Kategorien' : 'Categories'}</h2>
        <div className="grid grid-cols-4 gap-1.5 sm:gap-3" role="group" aria-labelledby="market-category-heading">
          {MARKET_CATEGORIES.map((item) => (
            <button key={item.id} type="button" onClick={() => setCategory(item.id)} aria-pressed={category === item.id}
              className={`flex min-w-0 flex-col items-center gap-1.5 rounded-xl border px-1 py-2.5 text-center text-[10px] font-semibold sm:text-xs ${category === item.id
                ? 'border-[#a980e5] bg-[#2d2141] text-white'
                : 'border-[#a58bcd]/20 bg-[#1d1923] text-[#ded5e6] hover:border-[#a980e5]/65'}`}>
              {'supply' in item ? <MarketSupplyIcon id={item.supply} className="h-8 w-8" /> : <GearIcon sprite={item.sprite} className="h-8 w-8" />}
              {de ? item.de : item.id}
            </button>
          ))}
        </div>
      </section>

      {/* Supplies & Chests Catalog */}
      {category === 'Supplies' && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-semibold text-[#f5f5f7]">Merlin&apos;s Supplies &amp; Chests</h2>
            <span className="font-mono-num text-xs text-[#8e8e93]">{QUEST_SHOP.length} items</span>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {QUEST_SHOP.map((q) => {
              const cost = getDiscountedCost(save, q.cost);
              return (
                <div
                  key={q.id}
                  className="flex items-center gap-3.5 rounded-2xl border border-white/[0.07] bg-[#18181b] p-3.5"
                >
                  <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#111114] p-1.5">
                    <MarketSupplyIcon id={q.id} className="h-full w-full" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[#f5f5f7]">{q.name}</p>
                    <p className="line-clamp-2 text-xs text-[#8e8e93]">{q.desc}</p>
                  </div>
                  <button
                    type="button"
                    disabled={save.gold < cost}
                    onClick={() => onBuyQuestItem(q.id)}
                    className="font-mono-num min-h-[36px] shrink-0 rounded-full bg-[#e8b84b] px-4 py-1.5 text-xs font-semibold text-[#1a1305] hover:bg-[#f2c65e] disabled:bg-[#27272c] disabled:text-[#636369]"
                  >
                    <RewardValue kind="gold" value={cost} iconClassName="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Armory Equipment Catalog */}
      {category === 'Gear' && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-semibold text-[#f5f5f7]">Armory Equipment</h2>
            <span className="font-mono-num text-xs text-[#8e8e93]">{gear.length} items</span>
          </div>
          {gear.length > 0 ? (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {gear.map((item) => {
                const owned = save.owned.includes(item.id);
                const equipped = save.equipped[item.slot] === item.id;
                const price = getMarketItemPrice(save, item.id);
                const allowed = isGearAllowedForClass(item, save.className);
                return (
                  <div
                    key={item.id}
                    className={`flex items-center gap-3.5 rounded-2xl border bg-[#18181b] p-3.5 ${
                      price.isDailyDeal && !owned ? 'border-[#a78bfa]/40' : 'border-white/[0.07]'
                    } ${allowed ? '' : 'opacity-70'}`}
                  >
                    <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#111114] p-1">
                      <GearIcon sprite={item.sprite} className="h-full w-full" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate text-sm font-semibold text-[#f5f5f7]">{item.name}</p>
                        {price.isDailyDeal && !owned && (
                          <span className="shrink-0 rounded bg-[#5b21b6] px-1.5 py-0.5 text-[9px] font-bold text-white">
                            −25%
                          </span>
                        )}
                      </div>
                      <p className="font-mono-num truncate text-xs text-[#8e8e93]">
                        {item.slot} · {item.rarity}
                        {item.allowedClasses ? ` · ${item.allowedClasses.join('/')}` : ''}
                      </p>
                      <p className="font-mono-num mt-0.5 truncate text-[11px] text-[#30d158]">
                        {Object.entries(item.stats)
                          .map(([k, v]) => `+${v} ${k.toUpperCase()}`)
                          .join(' · ')}
                      </p>
                    </div>
                    {!allowed ? (
                      <span className="shrink-0 rounded-full border border-white/[0.08] bg-[#202024] px-3 py-1.5 text-[11px] font-semibold text-[#8e8e93]">
                        {item.allowedClasses?.join('/')} Only
                      </span>
                    ) : owned ? (
                      <button
                        type="button"
                        onClick={() => onEquipItem(item.id)}
                        className={`min-h-[36px] shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                          equipped
                            ? 'bg-[#30d158] text-[#092110]'
                            : 'border border-white/[0.08] bg-[#202024] text-[#f5f5f7] hover:bg-[#2a2a30]'
                        }`}
                      >
                        {equipped ? 'Equipped' : 'Equip'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={save.gold < price.finalCost}
                        onClick={() => onBuy(item.id)}
                        className="font-mono-num inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-full bg-[#d4ab5a] px-4 py-1.5 text-xs font-semibold text-[#1c1508] hover:bg-[#e3ba68] disabled:bg-[#27272c] disabled:text-[#636369]"
                      >
                        <RewardValue kind="gold" value={price.finalCost} iconClassName="h-3.5 w-3.5" />
                        {price.finalCost < item.cost && (
                          <span className="ml-0.5 line-through opacity-60">{item.cost}</span>
                        )}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="rounded-2xl border border-dashed border-white/[0.08] bg-[#18181b] p-6 text-center text-xs text-[#8e8e93]">
              No equipment matches your current filters.
            </p>
          )}
        </div>
      )}

      {category === 'Cosmetics' && (
        <section className="space-y-2.5" aria-labelledby="market-backdrops">
          <h2 id="market-backdrops" className="text-sm font-bold text-[#f3e8d4]">{de ? 'Avatar-Hintergründe' : 'Avatar Backdrops'}</h2>
          <div className="grid grid-cols-2 gap-2.5">
            {backdrops.map((backdrop) => {
              const owned = save.ownedBackdrops?.includes(backdrop.id);
              const active = AVATAR_BACKDROPS[save.avatar.bg - LEGACY_BACKDROP_COUNT]?.id === backdrop.id;
              const cost = getDiscountedCost(save, backdrop.cost);
              const name = de ? backdrop.nameDe : backdrop.name;
              return (
                <article key={backdrop.id} className="overflow-hidden rounded-xl border border-[#a58bcd]/20 bg-[#211b29]">
                  <img src={sceneUrl(backdrop.scene)} alt="" className="pixel-svg aspect-[5/3] w-full object-cover" />
                  <div className="space-y-2 p-2.5">
                    <p className="text-xs font-semibold text-[#f3ecf7]">{name}</p>
                    <button type="button" onClick={() => onBuyQuestItem(backdrop.id)} disabled={active || (!owned && save.gold < cost)}
                      aria-label={owned ? `${de ? 'Anlegen' : 'Equip'} ${name}` : `${de ? 'Kaufen' : 'Buy'} ${name}`}
                      className="min-h-8 rounded-full bg-[#ddbb78] px-3 text-xs font-bold text-[#2b1d0d] disabled:opacity-55">
                      {active ? (de ? 'Aktiv' : 'Active') : owned ? (de ? 'Anlegen' : 'Equip') : <RewardValue kind="gold" value={cost} />}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Seasonal Event Collection & Upcoming Preview */}
      {category === 'Seasonal' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/[0.08] bg-[#18181b] p-4">
              <div>
                <p className="text-xs font-semibold text-[#e8b84b]">Active Seasonal Event</p>
                <h2 className="text-base font-semibold text-[#f5f5f7]">{seasonLabel}</h2>
                <p className="mt-0.5 text-xs text-[#8e8e93]">
                  {activeSeason === 'christmas'
                    ? 'Festive winter gear & cosmetics are available now and also decorate your Sanctuary.'
                    : 'Autumn & Halloween gear and cosmetics are active now. Christmas unlocks December 1.'}
                </p>
              </div>
              <span className="font-mono-num text-xs text-[#8e8e93]">
                {seasonalGear.length + seasonalCosmetics.length} active
              </span>
            </div>

            {(seasonalGear.length > 0 || seasonalCosmetics.length > 0) && (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {seasonalGear.map((item) => {
                  const owned = save.owned.includes(item.id);
                  const equipped = save.equipped[item.slot] === item.id;
                  const cost = getDiscountedCost(save, item.cost);
                  const allowed = isGearAllowedForClass(item, save.className);
                  return (
                    <div
                      key={item.id}
                      className={`flex items-center gap-3.5 rounded-2xl border border-white/[0.07] bg-[#18181b] p-3.5 ${
                        allowed ? '' : 'opacity-70'
                      }`}
                    >
                      <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#111114] p-1">
                        <GearIcon sprite={item.sprite} className="h-full w-full" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-[#f5f5f7]">{item.name}</p>
                        <p className="font-mono-num truncate text-xs text-[#8e8e93]">
                          {item.slot} · Seasonal
                          {item.allowedClasses ? ` · ${item.allowedClasses.join('/')}` : ''}
                        </p>
                        <p className="font-mono-num mt-0.5 truncate text-[11px] text-[#30d158]">
                          {Object.entries(item.stats)
                            .map(([k, v]) => `+${v} ${k.toUpperCase()}`)
                            .join(' · ')}
                        </p>
                      </div>
                      {!allowed ? (
                        <span className="shrink-0 rounded-full border border-white/[0.08] bg-[#202024] px-3 py-1.5 text-[11px] font-semibold text-[#8e8e93]">
                          {item.allowedClasses?.join('/')} Only
                        </span>
                      ) : owned ? (
                        <button
                          type="button"
                          onClick={() => onEquipItem(item.id)}
                          className={`min-h-[36px] shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                            equipped
                              ? 'bg-[#30d158] text-[#092110]'
                              : 'border border-white/[0.08] bg-[#202024] text-[#f5f5f7] hover:bg-[#2a2a30]'
                          }`}
                        >
                          {equipped ? 'Equipped' : 'Equip'}
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={save.gold < cost}
                          onClick={() => onBuy(item.id)}
                          className="font-mono-num min-h-[36px] shrink-0 rounded-full bg-[#d4ab5a] px-4 py-1.5 text-xs font-semibold text-[#1c1508] hover:bg-[#e3ba68] disabled:bg-[#27272c] disabled:text-[#636369]"
                        >
                          <RewardValue kind="gold" value={cost} iconClassName="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  );
                })}

                {seasonalCosmetics.map((c) => {
                  const owned = save.ownedCosmetics.includes(c.id);
                  const active = save.activeCosmetics[c.type] === c.id;
                  const cost = getDiscountedCost(save, c.cost);
                  return (
                    <div key={c.id} className="flex items-center justify-between gap-3.5 rounded-2xl border border-white/[0.07] bg-[#18181b] p-3.5">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#111114] text-xl text-[#f5f5f7]">
                          {c.icon}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[#f5f5f7]">{c.name}</p>
                          <p className="truncate text-xs text-[#8e8e93]">{c.type} · Seasonal</p>
                        </div>
                      </div>
                      {owned ? (
                        <button
                          type="button"
                          onClick={() => onActivateCosmetic(c.id)}
                          className={`min-h-[36px] shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold ${
                            active
                              ? 'bg-[#30d158] text-[#092110]'
                              : 'border border-white/[0.08] bg-[#202024] text-[#f5f5f7] hover:bg-[#2a2a30]'
                          }`}
                        >
                          {active ? 'Active' : 'Equip'}
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={save.gold < cost}
                          onClick={() => onBuyCosmetic(c.id)}
                          className="font-mono-num min-h-[36px] shrink-0 rounded-full bg-[#d4ab5a] px-4 py-1.5 text-xs font-semibold text-[#1c1508] hover:bg-[#e3ba68] disabled:bg-[#27272c] disabled:text-[#636369]"
                        >
                          <RewardValue kind="gold" value={cost} iconClassName="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <div className="space-y-2.5 rounded-2xl border border-dashed border-white/[0.1] bg-[#18181b]/70 p-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-[#d1d1d6]">{upcomingLabel}</h3>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#8e8e93]">
                  <Lock className="h-3.5 w-3.5" />
                  Preview
                </span>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {upcomingGear.map((item) => (
                  <div key={item.id} className="flex items-center gap-3 rounded-xl bg-[#202024]/80 p-2.5 opacity-80">
                    <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[#111114] p-1">
                      <GearIcon sprite={item.sprite} className="h-full w-full" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-[#f5f5f7]">{item.name}</p>
                      <p className="font-mono-num truncate text-[11px] text-[#8e8e93]">
                        {item.slot} ·{' '}
                        {Object.entries(item.stats)
                          .map(([k, v]) => `+${v} ${k.toUpperCase()}`)
                          .join(' · ')}
                      </p>
                    </div>
                    <span className="font-mono-num text-[11px] font-semibold text-[#e8b84b]">
                      <RewardValue kind="gold" value={item.cost} iconClassName="h-3 w-3" />
                    </span>
                  </div>
                ))}
                {upcomingCosmetics.map((c) => (
                  <div key={c.id} className="flex items-center gap-3 rounded-xl bg-[#202024]/80 p-2.5 opacity-80">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[#111114] text-lg text-[#f5f5f7]">
                      {c.icon}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-[#f5f5f7]">{c.name}</p>
                      <p className="text-[11px] text-[#8e8e93]">{c.type} · Cosmetic</p>
                    </div>
                    <span className="font-mono-num text-[11px] font-semibold text-[#e8b84b]">
                      <RewardValue kind="gold" value={c.cost} iconClassName="h-3 w-3" />
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
    </div>
  );
}

const TIER_COLORS: Record<AchievementTier, string> = {
  Basic: '#a1a1aa',
  Rare: '#60a5fa',
  Epic: '#c084fc',
  Legendary: '#fb923c',
};

interface RelicEntry {
  id: string;
  tier: 'Prologue' | AchievementTier;
  badge: AchievementBadgeId;
  title: string;
  desc: string;
  unlocked: boolean;
  current: number;
  target: number;
  vaultSlot?: 'core4x4' | 'milestones';
}

function AchievementsSection({ save }: { save: HeroSave }) {
  const [vaultView, setVaultView] = useState<'core4x4' | 'milestones'>('core4x4');
  const [selectedId, setSelectedId] = useState<string>('basic-streak-3');
  const de = save.language === 'de';

  const onboarding = getOnboardingTasks(save);
  const onboardingBadgeMap: Record<string, { badge: AchievementBadgeId; doneText: string; todoText: string }> = {
    'create-task': {
      badge: 'onb-create',
      doneText: de ? 'Erste Quest ins Tagebuch eingetragen.' : 'Created your first task.',
      todoText: de ? 'Erstelle deine erste Gewohnheit oder Aufgabe.' : 'Add your first Habit or To-Do.',
    },
    'complete-task': {
      badge: 'onb-complete',
      doneText: de ? 'Erste Prüfung erfolgreich abgeschlossen.' : 'Completed your first task.',
      todoText: de ? 'Hake eine Gewohnheit oder Aufgabe ab.' : 'Check off any Habit or To-Do.',
    },
    'hatch-pet': {
      badge: 'onb-hatch',
      doneText: de ? 'Ersten treuen Gefährten ausgebrütet.' : 'Hatched your first pet.',
      todoText: de ? 'Brüte ein Ei bei den Gefährten aus.' : 'Hatch an egg in Pets & Companions.',
    },
    'feed-pet': {
      badge: 'onb-feed',
      doneText: de ? 'Den Begleiter erstmals gestärkt.' : 'Fed your first pet.',
      todoText: de ? 'Gib einem Begleiter ein Leckerli.' : 'Feed any pet a treat in Pets.',
    },
    'buy-gear': {
      badge: 'onb-gear',
      doneText: de ? 'Erstes Ausrüstungsstück erworben.' : 'Purchased your first piece of equipment.',
      todoText: de ? 'Kaufe Ausrüstung auf dem Marktplatz.' : 'Buy gear from the Market.',
    },
  };

  const maxStreak = save.habits.reduce((m, h) => Math.max(m, h.streak || 0), 0);
  const roomLevelsSum = Object.values(save.home.rooms).reduce((a, b) => a + b, 0);
  const exploredRegionsCount = save.world?.exploredRegions?.length || 1;
  const focusMin = save.focus?.totalMinutes || 0;
  const skillNodesCount = save.skillTree?.unlockedNodes?.length || 0;
  const dailyDone = save.dailyChallengesCompletedCount || 0;
  const lifetimeChallengesClaimed =
    (save.weeklyChallengesCompletedCount || 0) +
    Object.values(save.challenges).filter((c) => c.claimed).length;
  const equippedCount = Object.keys(save.equipped).length;
  const masterworksCount = save.home.masterworks?.length || 0;
  const maxPetLevel = save.pets.reduce((m, p) => Math.max(m, p.level || 1), 0);
  const totalQuestsDone = save.habitChecks + save.todoChecks;

  const prologueEntries: RelicEntry[] = onboarding.map((t) => {
    const meta = onboardingBadgeMap[t.id] || {
      badge: 'onb-create' as AchievementBadgeId,
      doneText: t.hint,
      todoText: t.hint,
    };
    return {
      id: t.id,
      tier: 'Prologue',
      badge: meta.badge,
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
      badge: 'streak',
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
      badge: 'clean',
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
      badge: 'lvl5',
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
      badge: 'pets',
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
      badge: 'guild',
      title: de ? 'Renovierung' : 'First Upgrade',
      desc: de
        ? `Baue einen Raum aus oder platziere Deko in ${save.home.houseName}.`
        : `Upgrade a room or place decor in ${save.home.houseName}.`,
      unlocked: roomLevelsSum > 1 || save.home.furniture.length > 0,
      current: roomLevelsSum > 1 || save.home.furniture.length > 0 ? 1 : 0,
      target: 1,
      vaultSlot: 'milestones',
    },
    {
      id: 'basic-equipped-3',
      tier: 'Basic',
      badge: 'equipped',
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
      badge: 'streak',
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
      badge: 'boss',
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
      badge: 'lvl10',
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
      badge: 'map',
      title: de ? '3 Regionen' : '3 Regions',
      desc: de ? 'Erkunde 3 Regionen auf der Weltkarte.' : 'Explore 3 regions on the World Map.',
      unlocked: exploredRegionsCount >= 3,
      current: exploredRegionsCount,
      target: 3,
      vaultSlot: 'core4x4',
    },
    {
      id: 'rare-challenge-1',
      tier: 'Rare',
      badge: 'challenge',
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
      badge: 'star',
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
      badge: 'streak',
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
      badge: 'boss',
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
      badge: 'focus',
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
      badge: 'gold',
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
      badge: 'guild',
      title: de ? '15 Raum-Stufen' : '15 Room Levels',
      desc: de ? 'Erreiche 15 gesamte Raum-Ausbaustufen.' : 'Reach 15 total room upgrade levels.',
      unlocked: roomLevelsSum >= 15,
      current: roomLevelsSum,
      target: 15,
      vaultSlot: 'milestones',
    },
    {
      id: 'epic-pet-5',
      tier: 'Epic',
      badge: 'pets',
      title: de ? 'Pet Lv. 5' : 'Pet Lv. 5',
      desc: de ? 'Trainiere einen Gefährten auf Level 5.' : 'Train any companion to Level 5.',
      unlocked: maxPetLevel >= 5,
      current: maxPetLevel,
      target: 5,
      vaultSlot: 'milestones',
    },

    // LEGENDARY (4 in 4x4 Row 4 + 2 in Milestones)
    {
      id: 'legendary-streak-30',
      tier: 'Legendary',
      badge: 'streak',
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
      badge: 'boss',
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
      badge: 'lvl10',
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
      badge: 'equipped',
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
      badge: 'master',
      title: de ? 'Großwerk' : 'Grand Estate',
      desc: de ? 'Errichte mindestens 1 Großwerk in deinem Zuhause.' : 'Construct at least 1 Grand Masterwork.',
      unlocked: masterworksCount >= 1 || (save.home.ascensionLevel || 0) > 0,
      current: masterworksCount + ((save.home.ascensionLevel || 0) > 0 ? 1 : 0),
      target: 1,
      vaultSlot: 'milestones',
    },
    {
      id: 'legendary-skilltree-8',
      tier: 'Legendary',
      badge: 'star',
      title: de ? '8 Talente' : '8 Skill Nodes',
      desc: de ? 'Schalte 8 Talente im Talentbaum frei.' : 'Unlock 8 nodes in the Skill Tree.',
      unlocked: skillNodesCount >= 8,
      current: skillNodesCount,
      target: 8,
      vaultSlot: 'milestones',
    },
  ];

  const newMilestones: Array<Omit<RelicEntry, 'unlocked' | 'vaultSlot'>> = [
    { id: 'ash-standard', tier: 'Epic', badge: 'map', title: de ? 'Banner in der Asche' : 'Banner in the Ash',
      desc: de ? 'Schließe Kapitel IV ab.' : 'Complete Chapter IV.', current: Number(save.storyArc?.completedArcs.includes('map-4') ?? false), target: 1 },
    { id: 'moon-compass', tier: 'Legendary', badge: 'map', title: de ? 'Kompass aus Mondlicht' : 'Moonveil Cartographer',
      desc: de ? 'Schließe Kapitel V ab.' : 'Complete Chapter V.', current: Number(save.storyArc?.completedArcs.includes('map-5') ?? false), target: 1 },
    { id: 'streak-30', tier: 'Epic', badge: 'streak', title: de ? 'Ein Monat am Stück' : 'Unbroken Moon',
      desc: de ? 'Erreiche eine 30-Tage-Serie.' : 'Reach a 30-day habit streak.', current: maxStreak, target: 30 },
    { id: 'focus-1500', tier: 'Legendary', badge: 'focus', title: de ? 'Zeitwächter' : 'Keeper of Hours',
      desc: de ? 'Sammle 1.500 Fokusminuten.' : 'Accumulate 1,500 focus minutes.', current: focusMin, target: 1500 },
    { id: 'raid-50', tier: 'Legendary', badge: 'boss', title: de ? 'Narben aus Sternenstaub' : 'Starforged Veteran',
      desc: de ? 'Gewinne 50 Raid-Kämpfe.' : 'Win 50 raid encounters.', current: save.bossWins, target: 50 },
    { id: 'backdrops-4', tier: 'Rare', badge: 'star', title: de ? 'Galerie der Reiche' : 'Gallery of Realms',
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
  const visibleEntries = vaultView === 'core4x4' ? coreGridEntries : milestoneEntries;

  const totalUnlocked = allEntries.filter((a) => a.unlocked).length;
  const totalPossible = allEntries.length;
  const pctTotal = totalPossible > 0 ? Math.round((totalUnlocked / totalPossible) * 100) : 0;

  const tiers: AchievementTier[] = ['Basic', 'Rare', 'Epic', 'Legendary'];
  const getTierAccent = (tier: 'Prologue' | AchievementTier) =>
    tier === 'Prologue' ? '#eab949' : TIER_COLORS[tier];

  const selectedRelic =
    allEntries.find((e) => e.id === selectedId) || visibleEntries[0] || allEntries[0];
  const selectedAccent = getTierAccent(selectedRelic.tier);
  const selectedRatio = Math.min(1, selectedRelic.current / Math.max(1, selectedRelic.target));

  const ringRadius = 26;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDashOffset = ringCircumference * (1 - totalUnlocked / Math.max(1, totalPossible));

  const switchVaultView = (nextView: 'core4x4' | 'milestones') => {
    setVaultView(nextView);
    const nextList = nextView === 'core4x4' ? coreGridEntries : milestoneEntries;
    if (!nextList.some((e) => e.id === selectedId) && nextList[0]) {
      setSelectedId(nextList[0].id);
    }
  };

  return (
    <div className="space-y-4">
      {/* Obsidian Vault Telemetry Header */}
      <div className="rounded-2xl border border-white/[0.08] bg-gradient-to-b from-[#1a1a21] to-[#141418] p-4 sm:p-5">
        <div className="flex items-center gap-4">
          {/* Circular Vault Mastery Arc */}
          <div className="relative grid h-16 w-16 shrink-0 place-items-center">
            <svg viewBox="0 0 64 64" className="h-16 w-16 -rotate-90">
              <circle
                cx="32"
                cy="32"
                r={ringRadius}
                fill="none"
                stroke="rgba(255,255,255,0.07)"
                strokeWidth="4.5"
              />
              <circle
                cx="32"
                cy="32"
                r={ringRadius}
                fill="none"
                stroke="#eab949"
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringDashOffset}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-mono-num text-xs font-bold text-[#f5f5f7]">
                {totalUnlocked}/{totalPossible}
              </span>
            </div>
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="truncate text-base font-bold text-[#f5f5f7] sm:text-lg">
                {de ? 'Schatzkammer der Relikte' : 'Vault of Honor'}
              </h2>
              <span className="font-mono-num shrink-0 text-xs font-semibold text-[#eab949]">
                {pctTotal}%
              </span>
            </div>
            <p className="mt-0.5 text-xs text-[#8e8e93]">
              {de
                ? `${save.name} · Tippe auf ein Relikt für Details & Fortschritt`
                : `${save.name} · Tap any relic to inspect its trial`}
            </p>

            {/* Clean Tier Telemetry Dot Strip (No pills) */}
            <div className="mt-2.5 flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[11px] text-[#a1a1aa]">
              {tiers.map((tier) => {
                const list = tieredList.filter((x) => x.tier === tier);
                const done = list.filter((x) => x.unlocked).length;
                return (
                  <span key={tier} className="inline-flex items-center gap-1.5 font-mono-num">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: TIER_COLORS[tier] }}
                      aria-hidden="true"
                    />
                    <span className="text-[#d4d4d8]">{tier}</span>
                    <span className="text-[#8e8e93]">
                      {done}/{list.length}
                    </span>
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Museum Spotlight Pedestal */}
      <div
        key={selectedRelic.id}
        style={{
          borderColor: selectedRelic.unlocked ? `${selectedAccent}50` : 'rgba(255,255,255,0.08)',
          backgroundImage: selectedRelic.unlocked
            ? `radial-gradient(circle at 18% 35%, ${selectedAccent}1c, transparent 58%)`
            : undefined,
        }}
        className="animate-relic-in rounded-2xl border bg-[#16161b] p-4 sm:p-5"
      >
        <div className="flex items-center gap-4">
          <div
            style={{
              borderColor: selectedRelic.unlocked ? `${selectedAccent}55` : 'rgba(255,255,255,0.08)',
              boxShadow: selectedRelic.unlocked
                ? `0 0 24px ${selectedAccent}24`
                : 'inset 0 2px 8px rgba(0,0,0,0.6)',
            }}
            className="grid h-20 w-20 shrink-0 place-items-center rounded-2xl border bg-[#101014]"
          >
            <AchievementBadgeIcon
              badge={selectedRelic.badge}
              unlocked={selectedRelic.unlocked}
              tier={selectedRelic.tier === 'Prologue' ? undefined : selectedRelic.tier}
              className="h-14 w-14"
            />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span
                className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em]"
                style={{ color: selectedAccent }}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: selectedAccent }}
                  aria-hidden="true"
                />
                {selectedRelic.tier}
              </span>
              <span
                className="text-[11px] font-semibold"
                style={{ color: selectedRelic.unlocked ? '#30d158' : '#8e8e93' }}
              >
                {selectedRelic.unlocked
                  ? de
                    ? 'Freigeschaltet'
                    : 'Unlocked'
                  : de
                    ? 'Versiegelt'
                    : 'Sealed'}
              </span>
            </div>

            <h3 className="mt-1 truncate text-base font-bold text-[#f5f5f7]">
              {selectedRelic.title}
            </h3>
            <p className="mt-0.5 text-xs leading-relaxed text-[#a1a1aa]">{selectedRelic.desc}</p>

            {/* Live Trial Progress Bar */}
            <div className="mt-2.5 flex items-center gap-2.5">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#101014]">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.round(selectedRatio * 100)}%`,
                    backgroundColor: selectedRelic.unlocked ? selectedAccent : `${selectedAccent}99`,
                  }}
                />
              </div>
              <span className="font-mono-num shrink-0 text-[11px] font-semibold text-[#d4d4d8]">
                {Math.min(selectedRelic.current, selectedRelic.target)}/{selectedRelic.target}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Vault View Switcher */}
      <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-white/[0.07] bg-[#111114] p-1">
        <button
          type="button"
          onClick={() => switchVaultView('core4x4')}
          className={`flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
            vaultView === 'core4x4'
              ? 'bg-[#f5f5f7] text-[#111114]'
              : 'text-[#8e8e93] hover:text-[#f5f5f7]'
          }`}
        >
          <span>{de ? 'Ruhmeshalle' : 'Relic Vault'}</span>
          <span className="font-mono-num opacity-75">
            ({coreGridEntries.filter((e) => e.unlocked).length}/{coreGridEntries.length})
          </span>
        </button>
        <button
          type="button"
          onClick={() => switchVaultView('milestones')}
          className={`flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
            vaultView === 'milestones'
              ? 'bg-[#f5f5f7] text-[#111114]'
              : 'text-[#8e8e93] hover:text-[#f5f5f7]'
          }`}
        >
          <span>{de ? 'Meilensteine' : 'Milestones'}</span>
          <span className="font-mono-num opacity-75">
            ({milestoneEntries.filter((e) => e.unlocked).length}/{milestoneEntries.length})
          </span>
        </button>
      </div>

      {/* 4x4 Relic Pedestal Matrix (Zero tickboxes) */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#141418] p-3 sm:p-4">
        <div className="grid grid-cols-4 gap-2 sm:gap-3">
          {visibleEntries.map((entry) => {
            const accent = getTierAccent(entry.tier);
            const selected = selectedRelic.id === entry.id;
            const ratio = Math.min(1, entry.current / Math.max(1, entry.target));

            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => setSelectedId(entry.id)}
                style={{
                  borderColor: selected
                    ? accent
                    : entry.unlocked
                      ? `${accent}42`
                      : 'rgba(255,255,255,0.07)',
                  backgroundImage: entry.unlocked
                    ? `radial-gradient(circle at 50% 42%, ${accent}22, transparent 72%)`
                    : undefined,
                }}
                className={`group relative flex aspect-square flex-col items-center justify-between rounded-2xl border p-2 transition-all sm:p-3 ${
                  entry.unlocked
                    ? 'bg-[#1b1b22] hover:bg-[#22222b]'
                    : 'bg-[#101014] opacity-75 hover:opacity-100'
                } ${selected ? 'scale-[1.02] shadow-lg' : ''}`}
              >
                {/* Top Tier Accent Dot */}
                <span
                  className="h-1.5 w-1.5 self-end rounded-full"
                  style={{
                    backgroundColor: entry.unlocked ? accent : 'rgba(255,255,255,0.12)',
                  }}
                  aria-hidden="true"
                />

                {/* Relic Pixel Sprite */}
                <AchievementBadgeIcon
                  badge={entry.badge}
                  unlocked={entry.unlocked}
                  tier={entry.tier === 'Prologue' ? undefined : entry.tier}
                  className="h-9 w-9 transition-transform group-hover:scale-105 sm:h-12 sm:w-12"
                />

                {/* Title + Subtle Bottom Micro-Progress Hairline */}
                <div className="w-full space-y-1">
                  <p
                    className={`truncate text-center text-[10px] font-semibold leading-tight sm:text-[11px] ${
                      entry.unlocked ? 'text-[#f5f5f7]' : 'text-[#8e8e93]'
                    }`}
                  >
                    {entry.title}
                  </p>
                  <div className="mx-auto h-[2px] w-4/5 overflow-hidden rounded-full bg-white/[0.07]">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.round(ratio * 100)}%`,
                        backgroundColor: entry.unlocked ? accent : `${accent}88`,
                      }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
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

  const handleFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImport(file);
      e.target.value = '';
    }
  };

  return (
    <div className="divide-y divide-white/[0.06] rounded-2xl border border-white/[0.07] bg-[#18181b]">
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
