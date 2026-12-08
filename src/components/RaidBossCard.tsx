import { BookOpen, ChevronRight, Play } from 'lucide-react';
import { getBossRemainingDays, getCurrentBossDef, getCurrentBossMaxHp } from '../engine/game';
import { getT } from '../i18n/translations';
import type { HeroSave } from '../types/arcana';
import { BossSprite } from './PixelSprite';
import { RewardValue } from './RewardIcons';

export function RaidBossCard({
  save,
  onStrike,
  onOpenRaid,
  onBriefing,
}: {
  save: HeroSave;
  onStrike: () => void;
  onOpenRaid?: () => void;
  onBriefing?: () => void;
}) {
  const boss = getCurrentBossDef(save);
  const maxHp = getCurrentBossMaxHp(save);
  const de = save.language === 'de';
  const compact = Boolean(onOpenRaid);
  const days = getBossRemainingDays();
  const encounter = boss.arcId
    ? `${de ? 'Kapitel' : 'Chapter'} ${boss.arcChapter} · ${(boss.stageIndex ?? 0) + 1}/${boss.totalStages}`
    : `${de ? 'Begegnung' : 'Encounter'} ${save.bossWins + 1} · ${days}${de ? ' T übrig' : 'd left'}`;
  const hpPercent = Math.min(100, Math.max(0, 100 * save.bossHp / Math.max(1, maxHp)));

  return (
    <article className="overflow-hidden rounded-[1.4rem] border border-white/10 bg-[#100e13]">
      <div className={`relative isolate flex flex-col justify-end overflow-hidden px-5 pb-4 ${compact ? 'min-h-52' : 'min-h-64 sm:min-h-80'}`}
        style={{ background: `radial-gradient(ellipse at 63% 46%, ${boss.color}67, #1d1521 59%, #100e13 86%)` }}>
        <div className={`pointer-events-none absolute -right-[13%] -top-2 w-[93%] sm:-right-[5%] sm:w-[78%] ${compact ? 'h-56 sm:h-64' : 'h-72 sm:h-[23rem]'}`}>
          <BossSprite portrait wins={save.bossRotationIndex ?? save.bossWins} art={boss.art} className="h-full w-full" />
        </div>
        <div className="pointer-events-none absolute inset-0" style={{
          background: 'linear-gradient(0deg,#100e13 2%,#100e13d9 16%,transparent 73%), linear-gradient(90deg,#100e13a8,transparent 58%)',
        }} />
        <div className="relative min-w-0">
          <p className="text-xs font-semibold tracking-wide text-[#ddd0de]">{encounter}</p>
          {onOpenRaid ? (
            <button type="button" onClick={onOpenRaid} className="mt-1 flex items-center gap-2 text-left text-xl font-bold text-white hover:text-[#f3d9aa]">
              {boss.name}<ChevronRight aria-hidden="true" className="h-4 w-4 shrink-0" />
            </button>
          ) : <h2 className="mt-1 text-2xl font-bold text-white sm:text-3xl">{boss.name}</h2>}
          <p className="mt-1 text-sm text-[#cdc4d0]">{de ? boss.subtitleDe ?? boss.subtitle : boss.subtitle}</p>
        </div>
      </div>
      <div className="space-y-4 px-5 pb-5">
        <div>
          <div className="mb-1.5 flex justify-between text-xs font-semibold text-[#f5f5f7]">
            <span>Boss HP</span><span className="font-mono-num">{save.bossHp} / {maxHp}</span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-[#302429]" role="meter" aria-label="Boss HP" aria-valuemin={0} aria-valuemax={maxHp} aria-valuenow={Math.max(0, Math.min(save.bossHp, maxHp))}>
            <div className="h-full rounded-full bg-gradient-to-r from-[#f14e58] to-[#ff9690] transition-[width]" style={{ width: `${hpPercent}%` }} />
          </div>
        </div>
        {!compact && (
          <dl className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl border border-white/[0.07] bg-white/[0.035] p-2.5">
              <dt className="text-xs text-[#b8afbf]">{de ? 'Bereit' : 'Queued'}</dt>
              <dd className="mt-1 text-base font-semibold text-[#e7c171]"><RewardValue kind="dmg" value={save.damageQueued} /></dd>
            </div>
            <div className="rounded-xl border border-white/[0.07] bg-white/[0.035] p-2.5">
              <dt className="text-xs text-[#b8afbf]">{de ? 'Siege' : 'Victories'}</dt>
              <dd className="font-mono-num mt-1 text-base font-semibold text-white">{save.bossWins}</dd>
            </div>
            <div className="rounded-xl border border-white/[0.07] bg-white/[0.035] p-2.5">
              <dt className="text-xs text-[#b8afbf]">{de ? 'Eier' : 'Eggs'}</dt>
              <dd className="mt-1 text-base font-semibold text-[#91e5a9]"><RewardValue kind="egg" value={save.eggs} /></dd>
            </div>
          </dl>
        )}
        <div className="flex items-center gap-2">
          {onBriefing && (
            <button type="button" onClick={onBriefing} aria-label={de ? 'Merlins Briefing' : "Merlin's Briefing"} className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/10 bg-white/5 text-[#caa8fa] hover:bg-white/10">
              <BookOpen className="h-5 w-5" />
            </button>
          )}
          <button type="button" onClick={onStrike} className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-[#f2eaf5] px-3 text-xs font-bold text-[#1b141d] hover:bg-white sm:text-sm">
            <Play className="h-4 w-4 fill-current" aria-hidden="true" />{getT(save.language ?? 'en').endDayStrike}
          </button>
        </div>
      </div>
    </article>
  );
}
