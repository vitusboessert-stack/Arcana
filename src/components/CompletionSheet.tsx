import { useRef, useState } from "react";
import { CelebrationSparks, PromotionSheet, type Promotion } from "./PromotionSheet";
import { rankAt } from "./Progression";
import type { CSSProperties } from 'react';
import { CompanionMotionSheet } from './CompanionMotionSheet';
import { FilledIcon } from './FilledIcon';
import { getDomainLabel } from '../i18n/translations';
import type { LifeDomain } from '../types/arcana';
import { DomainBadgeIcon, RewardIcon } from './RewardIcons';
import type { CompletionEvent } from '../engine/completionEvents';

export type CompletedTask = {
  key: string;
  title: string;
  xp: number;
  gold: number;
  details: string;
  event: CompletionEvent | null;
  streak?: number;
  perfectDay?: boolean;
  domainReward?: { domain: LifeDomain; xp: number };
};

export function CompletionSheet({ task, lang, undoLabel, progress, onUndo, onClose, ...promotion }: Promotion & {
  task: CompletedTask;
  lang: 'en' | 'de';
  undoLabel: string;
  progress: { before: number; after: number; max: number };
  onUndo: () => void;
  onClose: () => void;
}) {
  const advance = useRef(false);
  const [page, setPage] = useState<"reward" | "level" | "rank">("reward");
  if (page !== "reward") return <PromotionSheet key={page} {...promotion} lang={lang} rank={page === "rank"}
    onClose={onClose} onNext={page === "level" && rankAt(promotion.to) > rankAt(promotion.from) ? () => setPage("rank") : onClose} />;
  const de = lang === 'de';
  const domainLabel = task.domainReward ? getDomainLabel(task.domainReward.domain, lang) : '';

  return <CompanionMotionSheet className={task.perfectDay ? "completion-sheet daily-trophy" : "completion-sheet"} labelledBy="completion-title" onClose={() => advance.current && promotion.to > promotion.from ? setPage("level") : onClose()}>{dismiss => (
      <div className="completion-sheet-content">
        {task.perfectDay && <CelebrationSparks/>}
        <div className="completion-toolbar">
          <button type="button" onClick={() => dismiss(onUndo)}><FilledIcon name="undo" size={16} />{undoLabel}</button>
          <div className="completion-emblem" aria-hidden="true"><FilledIcon name={task.perfectDay ? "trophy" : "check"} size={33} /></div>
          <button type="button" onClick={() => dismiss()} data-sheet-close aria-label={de ? 'Schließen' : 'Close'}><FilledIcon name="close" size={19} /></button>
        </div>
        <p className="completion-divider">{task.perfectDay ? (de ? 'Alle Gewohnheiten für heute erledigt' : 'All habits completed today') : task.key.startsWith('habit:')
          ? (de ? 'Gewohnheit erledigt' : 'Habit completed')
          : (de ? 'Aufgabe erledigt' : 'To-do completed')}</p>
        <h2 id="completion-title" tabIndex={-1} data-sheet-autofocus className="completion-task-name">{task.title}</h2>
        {!!task.streak && <p className="completion-streak">
          <FilledIcon name="flame" size={16} className="completion-flame" />
          {de ? `${task.streak} ${task.streak === 1 ? 'Tag' : 'Tage'} in Folge` : `${task.streak} day streak`}
        </p>}
        <p className="completion-divider">{de ? 'Belohnungen' : 'Rewards'}</p>
        <dl className="completion-rewards">
          <div><dt><span aria-hidden="true"><RewardIcon kind="xp" /></span>{de ? 'Erfahrung' : 'Experience'}</dt><dd>+{task.xp} XP</dd></div>
          <div><dt><span aria-hidden="true"><RewardIcon kind="gold" /></span>Gold</dt><dd>+{task.gold} Gold</dd></div>
          {task.domainReward && <div>
            <dt><span aria-hidden="true"><DomainBadgeIcon domain={task.domainReward.domain} label={domainLabel} /></span>{domainLabel}</dt>
            <dd>+{task.domainReward.xp} XP</dd>
          </div>}
        </dl>
        <div className="completion-meter" role="meter" aria-label="XP"
          aria-valuemin={0} aria-valuemax={progress.max} aria-valuenow={Math.min(progress.after, progress.max)}>
          <div className="completion-xp-fill" style={{
            '--progress-from': `${Math.min(100, 100 * progress.before / progress.max)}%`,
            width: `${Math.min(100, 100 * progress.after / progress.max)}%`,
          } as CSSProperties} />
        </div>
        {task.details && <p className="completion-details">{task.details}</p>}
        {task.event && <div className="completion-event">
          <span aria-hidden="true"><RewardIcon kind="xp" className="h-[19px] w-[19px]" /></span>
          <div>
            <strong>{task.event.title[lang]}</strong>
            <p>{task.event.description[lang]} · +{task.event.gold} Gold</p>
          </div>
        </div>}
        <button type="button" className="completion-continue" onClick={() => { advance.current = true; dismiss(); }}>
          {de ? 'Weiter' : 'Continue'} <FilledIcon name="arrowRight" size={19} />
        </button>
      </div>
  )}</CompanionMotionSheet>;
}
