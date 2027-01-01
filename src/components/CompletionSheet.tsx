import {TaskBonusSheet} from './TaskBonus';
import { useLayoutEffect, useRef, useState } from "react";
import { CelebrationSparks, PromotionSheet, type Promotion } from "./PromotionSheet";
import { rankAt } from "./Progression";
import type { CSSProperties } from 'react';
import { CompanionMotionSheet } from './CompanionMotionSheet';
import { FilledIcon } from './FilledIcon';
import { getDomainLabel } from '../i18n/translations';
import type { LifeDomain } from '../types/arcana';
import { DomainBadgeIcon, RewardIcon } from './RewardIcons';
import type { CompletionEvent } from '../engine/completionEvents';

const milestones:Record<number,[string,string]>={
  3:['First Steps','Erste Schritte'], 7:['Finding Rhythm','Im Rhythmus'],
  14:['Steady Hands','Ruhige Hände'], 30:['Unbroken','Ungebrochen'],
  60:['Devoted','Hingabe'], 100:['Relentless','Unaufhaltsam'], 365:['Legendary','Legendär']
};

export type CompletedTask = {
  key: string;
  title: string;
  bonus?:import('../engine/questlines').TaskBonus;
  xp: number;
  gold: number;
  details: string;
  event: CompletionEvent | null;
  streak?: number;
  perfectDay?: boolean;
  favored?: boolean;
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
  // Let the saved checkmark paint before showModal triggers layout and blur.
  const [ready, setReady] = useState(false);
  useLayoutEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 120);
    return () => window.clearTimeout(timer);
  }, []);
  const advance = useRef(false);
  const undoing = useRef(false);
  const [page, setPage] = useState<"reward" | "bonus" | "streak" | "level" | "rank">("reward");
  if (!ready) return null;
  const milestone = task.streak && milestones[task.streak];
  const next = () => advance.current && promotion.to > promotion.from ? setPage("level") : onClose();
  const de = lang === 'de';
  if(page==='bonus' && task.bonus)return <TaskBonusSheet bonus={task.bonus} de={de} close={next}/>;
  if (page === "streak" && milestone) return <CompanionMotionSheet key="streak" className="completion-sheet milestone" labelledBy="streak-title" onClose={next}>
    {dismiss=><div className="completion-sheet-content">
      <CelebrationSparks/>
      <div className="completion-toolbar">
        <div className="completion-emblem" aria-hidden="true"><FilledIcon name="flame" size={32}/></div>
        <button data-sheet-close aria-label={de?'Schließen':'Close'} onClick={()=>dismiss()}/>
      </div>
      <p className="completion-divider">{task.streak} {de?'Tage in Folge':'day streak'}</p>
      <h2 id="streak-title" className="completion-task-name">{milestone[de?1:0]}</h2>
      <p className="milestone-name">{task.title}</p>
      <button className="completion-continue" onClick={()=>dismiss()}>{de?'Weiter':'Continue'} <FilledIcon name="arrowRight" size={19}/></button>
    </div>}
  </CompanionMotionSheet>;
  if (page === "level" || page === "rank") return <PromotionSheet key={page} {...promotion} lang={lang} rank={page === "rank"}
    onClose={onClose} onNext={page === "level" && rankAt(promotion.to) > rankAt(promotion.from) ? () => setPage("rank") : onClose} />;
  // The engine totals include the rewards shown on the following bonus sheets.
  const taskXp=task.xp-(task.bonus?.bird?.xp??0)-(task.bonus?.project?.xp??0);
  const taskGold=task.gold-(task.bonus?.project?.gold??0);
  const domainLabel = task.domainReward ? getDomainLabel(task.domainReward.domain, lang) : '';

  return <CompanionMotionSheet className={task.perfectDay ? "completion-sheet daily-trophy" : "completion-sheet"} labelledBy="completion-title" onClose={() => !undoing.current && task.bonus ? setPage('bonus') : !undoing.current && milestone ? setPage("streak") : next()}>{dismiss => (
      <div className="completion-sheet-content">
        {task.perfectDay && <CelebrationSparks/>}
        <div className="completion-toolbar">
          <button type="button" onClick={() => { undoing.current=true; dismiss(onUndo); }}><FilledIcon name="undo" size={16} />{undoLabel}</button>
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
        {task.favored && <b className="favor-extra">✦ {de?'Merlins Gunst':'Merlin’s Favor'} · +50%</b>}
        <dl className="completion-rewards">
          <div><dt><span aria-hidden="true"><RewardIcon kind="xp" /></span>{de ? 'Erfahrung' : 'Experience'}</dt><dd>+{taskXp} XP</dd></div>
          <div><dt><span aria-hidden="true"><RewardIcon kind="gold" /></span>Gold</dt><dd>+{taskGold} Gold</dd></div>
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
