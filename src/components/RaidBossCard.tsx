import { HeaderSlot } from './HeaderSlot';
import { armorProgress, phase, preparation, preparationProgress, discipline, power } from '../engine/encounters';
import { FilledIcon } from './FilledIcon';
import { ArrowLeft, Check, Play } from 'lucide-react';
import type { CSSProperties } from 'react';
import { getActiveStoryArc, discoverBoss, today, shiftDate, getCurrentBossDef, getCurrentBossMaxHp } from '../engine/game';
import { getT } from '../i18n/translations';
import type { HeroSave } from '../types/arcana';
import { BossSprite } from './PixelSprite';

export function displayBossName(name: string) {
  if (name !== name.toUpperCase()) return name;
  return name.toLowerCase().replace(/\b[a-z]+/g, (word, index) =>
    index > 0 && ['the', 'of', 'and'].includes(word) ? word : word[0].toUpperCase() + word.slice(1));
}

export function RaidBossCard({
  update,
  save,
  onStrike, onEvening,
  onBack,
  onOpenRaid,
  onBriefing,
  fullFigure = false,
}: {
  update: (fn: (s: HeroSave) => void) => void;
  save: HeroSave;
  onStrike: () => void;
  onEvening: () => void;
  onBack?: () => void;
  onOpenRaid?: () => void;
  onBriefing?: () => void;
  fullFigure?: boolean;
}) {
  const boss = getCurrentBossDef(save);
  const maxHp = getCurrentBossMaxHp(save);
  const de = save.language === 'de';
  const work = save.encounter;
  const stage = phase(save.bossHp, maxHp);
  const rule = discipline(boss.name);
  const progress = work ? armorProgress(work, boss.name, shiftDate(today(), -1)) : 0;
  const { done, fraction } = preparationProgress(work);
  const arc = boss.arcId ? getActiveStoryArc(save).arc : undefined;
  const title = arc ? (de ? arc.titleDe : arc.titleEn) : null;
  const chapter = arc
    ? `${de ? 'Kapitel' : 'Chapter'} ${boss.arcChapter} · ${(boss.stageIndex ?? 0) + 1}/${boss.totalStages}`
    : null;
  const hp = Math.max(0, Math.min(save.bossHp, maxHp));
  const hpPercent = 100 * hp / Math.max(1, maxHp);
  const name = displayBossName(boss.name);
  const Heading = onBack ? 'h1' : 'h2';

  return (
    <article className="raid-encounter raid-backdrop mx-auto w-full max-w-[32rem]" style={{ '--boss-color': boss.color } as CSSProperties}>
      <HeaderSlot pinned={Boolean(onBack && !fullFigure)}><header className={`flex min-h-11 items-center gap-3 ${onBack && !fullFigure ? "page-top-bar" : "relative z-10"}`}>
        {onBack && (
          <button type="button" onClick={onBack} data-sheet-close={fullFigure || undefined}
            aria-label={fullFigure ? (de ? 'Schließen' : 'Close') : getT(save.language ?? 'en').backToRealm}
            className="raid-round-action shrink-0 text-[#f5f5f7]">
            <ArrowLeft className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>
        )}
        {title && <div className="min-w-0">
          <Heading className="text-[17px] leading-tight font-semibold text-[#f5f5f7]">{title}</Heading>
          {chapter && <p className="mt-1 text-[13px] leading-tight text-[#a6a6ad]">{chapter}</p>}
        </div>}
        <button type="button" className="raid-round-action ml-auto shrink-0 text-[#f5f5f7]"
          aria-label={de ? 'Abendreflexion und Tagesabschluss' : 'Evening reflection and end day'}
          onClick={onEvening}>
          <svg viewBox="0 0 24 24" width="21" height="21" fill="currentColor" aria-hidden="true">
            <path d="M2 11h10v2.4L6.4 19H12v3H2v-2.5L7.6 14H2zm11-5h9v2l-5 5h5v2.5h-9v-2l5-5h-5zM5 1h7v1.8L8.5 6H12v2H5V6.2L8.5 3H5z"/>
          </svg>
        </button>
      </header></HeaderSlot>

      <div className="raid-hero" style={{"--discover":fraction*.8} as CSSProperties} data-phase={work?.started ? stage : 0}>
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

      <div className="mt-4">
        <div className="mb-2 flex justify-between gap-2 text-[13px] font-semibold text-[#f5f5f7]">
          <span>{work?.started ? 'Phase ' + 'I'.repeat(stage) + ' · ' : ''}Boss HP</span><span className="font-mono-num">{save.bossHp} / {maxHp}</span>
        </div>
        <div className="raid-meter h-[7px] overflow-hidden rounded-full bg-[#2c2024]" role="meter" aria-label="Boss HP" aria-valuemin={0} aria-valuemax={maxHp} aria-valuenow={hp}>
          <div className="h-full rounded-full bg-[var(--boss-hp-fill)] transition-[width]" style={{ width: `${hpPercent}%` }} />
        </div>
      </div>

      {work?.started ? <section className="raid-guard">
        <strong>{de ? 'Rüstung' : 'Armor'} · {rule[2]-progress}/{rule[2]}</strong>
        <b>{de ? 'Schaden' : 'Damage'} × {power(boss.name,progress,stage)/100}</b>
        <p>{rule[de ? 1 : 0]} · {progress}/{rule[2]}</p>
        <p>{progress === rule[2] ? (de ? 'Rüstung zerstört' : 'Armor broken') :
          (de ? 'Zerstöre die Rüstung für mehr Schaden.' : 'Break the armor to increase damage.')}
          {' '}{stage < 3 && (de ? 'Nächste Phase bei ' : 'Next phase at ') + (stage === 1 ? '60%' : '25%') + ' HP.'}</p>
      </section> : <section className="raid-preparation">
        <h3>{de ? 'Vorbereitung' : 'Preparation'}<span>{done} / {preparation.length}</span></h3>
        <div className="raid-prep-track" role="progressbar" aria-label={de ? 'Vorbereitung' : 'Preparation'} aria-valuenow={Math.round(fraction * 100)}>
          <div style={{ width: (fraction * 100) + '%' }} />
        </div>
        {preparation.map(([key, goal, en, german]) => {
          const count = Math.min(work?.[key] ?? 0, goal);
          return <div className="raid-prep-row" key={key}>
            <span aria-hidden="true" className={count === goal
              ? 'grid place-items-center rounded-md border border-white bg-white text-[#111114] shadow-[0_0_12px_rgba(255,255,255,0.22)]'
              : 'rounded-md border border-white/[0.16] bg-white/[0.08]'}>
              {count === goal && <Check size={16} strokeWidth={3} />}
            </span>
            {de ? `${goal} ${german} abschließen` : `Complete ${goal} ${en}`}
            <span>{count} / {goal}</span>
          </div>;
        })}
      </section>}

      <div className="raid-actions mt-4 flex items-center gap-3">
        {(onBriefing || onOpenRaid) && (
          <button type="button" onClick={onBriefing ?? onOpenRaid}
            aria-label={onBriefing ? (de ? 'Merlins Briefing' : "Merlin's Briefing") : (de ? 'Begegnungsdetails' : 'Encounter details')}
            aria-haspopup={onBriefing ? 'dialog' : undefined}
            className="raid-round-action h-[50px] w-[50px] shrink-0 text-[var(--arcana-lavender)]">
            <FilledIcon name="journal" size={21} />
          </button>
        )}
        <button type="button" onClick={!work ? () => update(discoverBoss) : work.started ? onStrike : onBack}
          className="flex min-h-[50px] min-w-0 flex-1 items-center justify-center gap-2 rounded-full bg-[var(--arcana-lavender)] px-3 py-2 text-sm leading-tight font-bold text-[#141416] active:brightness-95">
          <Play className="h-4 w-4 shrink-0 fill-current" aria-hidden="true" />{!work ? (de ? 'Boss entdecken' : 'Discover boss') : !work.started ? (de ? 'Verstanden' : 'Got it') : getT(save.language ?? 'en').endDayStrike}
        </button>
      </div>
    </article>
  );
}
