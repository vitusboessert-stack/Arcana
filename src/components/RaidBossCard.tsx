import { ArrowLeft, BookOpen, Play } from 'lucide-react';
import type { CSSProperties } from 'react';
import { getActiveStoryArc, getBossRemainingDays, getCurrentBossDef, getCurrentBossMaxHp } from '../engine/game';
import { getT } from '../i18n/translations';
import type { HeroSave } from '../types/arcana';
import { BossSprite } from './PixelSprite';
import { RewardValue } from './RewardIcons';

export function displayBossName(name: string) {
  if (name !== name.toUpperCase()) return name;
  return name.toLowerCase().replace(/\b[a-z]+/g, (word, index) =>
    index > 0 && ['the', 'of', 'and'].includes(word) ? word : word[0].toUpperCase() + word.slice(1));
}

export function RaidBossCard({
  save,
  onStrike,
  onBack,
  onOpenRaid,
  onBriefing,
  fullFigure = false,
}: {
  save: HeroSave;
  onStrike: () => void;
  onBack?: () => void;
  onOpenRaid?: () => void;
  onBriefing?: () => void;
  fullFigure?: boolean;
}) {
  const boss = getCurrentBossDef(save);
  const maxHp = getCurrentBossMaxHp(save);
  const de = save.language === 'de';
  const days = getBossRemainingDays();
  const arc = boss.arcId ? getActiveStoryArc(save).arc : undefined;
  const title = arc ? (de ? arc.titleDe : arc.titleEn) : (de ? 'Endlos-Raid' : 'Endless Raid');
  const encounter = arc
    ? `${de ? 'Kapitel' : 'Chapter'} ${boss.arcChapter} · ${(boss.stageIndex ?? 0) + 1}/${boss.totalStages}`
    : `${de ? 'Begegnung' : 'Encounter'} ${save.bossWins + 1} · ${days}${de ? ' T übrig' : 'd left'}`;
  const hp = Math.max(0, Math.min(save.bossHp, maxHp));
  const hpPercent = 100 * hp / Math.max(1, maxHp);
  const name = displayBossName(boss.name);
  const Heading = onBack ? 'h1' : 'h2';

  return (
    <article className="raid-encounter raid-backdrop mx-auto w-full max-w-[32rem]" style={{ '--boss-color': boss.color } as CSSProperties}>
      <header className={`flex min-h-11 items-center gap-3 ${onBack && !fullFigure ? "page-top-bar" : "relative z-10"}`}>
        {onBack && (
          <button type="button" onClick={onBack} data-ui-sound={fullFigure ? "off" : undefined} aria-label={getT(save.language ?? 'en').backToRealm}
            className="raid-round-action shrink-0 text-[#f5f5f7]">
            <ArrowLeft className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>
        )}
        <div className="min-w-0">
          <Heading className="text-[17px] leading-tight font-semibold text-[#f5f5f7]">{title}</Heading>
          <p className="mt-0.5 text-[13px] leading-tight text-[#a6a6ad]">{encounter}</p>
        </div>
      </header>

      <div className="raid-hero">
        <div className="raid-hero-art" aria-hidden="true">
          <BossSprite portrait={!fullFigure} wins={save.bossRotationIndex ?? save.bossWins} art={boss.art} name={boss.name} className="block h-auto w-full" />
        </div>
        <div className="raid-hero-copy">
          <h2 className="text-[21px] leading-tight font-semibold tracking-[-.01em] text-[#f5f5f7]">
            {onOpenRaid ? (
              <button type="button" onClick={onOpenRaid} className="text-left hover:text-white/80">{name}</button>
            ) : name}
          </h2>
          <p className="mt-1 text-[13px] leading-snug text-[#b3b3bb]">{de ? boss.subtitleDe ?? boss.subtitle : boss.subtitle}</p>
        </div>
      </div>

      <div className="mt-3">
        <div className="mb-2 flex justify-between gap-2 text-[13px] font-semibold text-[#f5f5f7]">
          <span>Boss HP</span><span className="font-mono-num">{save.bossHp} / {maxHp}</span>
        </div>
        <div className="h-[7px] overflow-hidden rounded-full bg-[#2c2024]" role="meter" aria-label="Boss HP" aria-valuemin={0} aria-valuemax={maxHp} aria-valuenow={hp}>
          <div className="h-full rounded-full bg-[var(--boss-hp-fill)] transition-[width]" style={{ width: `${hpPercent}%` }} />
        </div>
      </div>

      {!onOpenRaid && (
        <dl className="raid-stats mt-5 grid grid-cols-2 gap-2">
          <div>
            <dt>{de ? 'Vorgemerkt' : 'Queued'}</dt>
            <dd className="text-[#e7c171]"><RewardValue kind="dmg" value={save.damageQueued} /></dd>
          </div>
          <div>
            <dt>{de ? 'Siege' : 'Victories'}</dt>
            <dd className="font-mono-num text-[#f5f5f7]">{save.bossWins}</dd>
          </div>
        </dl>
      )}

      <div className="raid-actions mt-7 flex items-center gap-2.5">
        {(onBriefing || onOpenRaid) && (
          <button type="button" onClick={onBriefing ?? onOpenRaid} data-ui-sound={onBriefing ? "off" : undefined}
            aria-label={onBriefing ? (de ? 'Merlins Briefing' : "Merlin's Briefing") : (de ? 'Begegnungsdetails' : 'Encounter details')}
            aria-haspopup={onBriefing ? 'dialog' : undefined}
            className="raid-round-action h-[50px] w-[50px] shrink-0 text-[#caa8fa]">
            <BookOpen className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
        <button type="button" onClick={onStrike}
          className="flex min-h-[50px] min-w-0 flex-1 items-center justify-center gap-2 rounded-full bg-[#f5f5f7] px-3 py-2 text-sm leading-tight font-bold text-[#141416] hover:bg-white">
          <Play className="h-4 w-4 shrink-0 fill-current" aria-hidden="true" />{getT(save.language ?? 'en').endDayStrike}
        </button>
      </div>
    </article>
  );
}
