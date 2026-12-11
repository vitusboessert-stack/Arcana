import { useEffect, useRef, type CSSProperties } from 'react';
import { ArrowRight, Check, Coins, Flame, Sparkles, Undo2, X } from 'lucide-react';
import { getDomainLabel } from '../i18n/translations';
import type { LifeDomain } from '../types/arcana';
import { DomainBadgeIcon } from './RewardIcons';
import type { CompletionEvent } from '../engine/completionEvents';

export type CompletedTask = {
  key: string;
  title: string;
  xp: number;
  gold: number;
  details: string;
  event: CompletionEvent | null;
  streak?: number;
  domainReward?: { domain: LifeDomain; xp: number };
};

export function CompletionSheet({ task, lang, undoLabel, progress, onUndo, onClose }: {
  task: CompletedTask;
  lang: 'en' | 'de';
  undoLabel: string;
  progress: { before: number; after: number; max: number };
  onUndo: () => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const continueButton = useRef<HTMLButtonElement>(null);
  const de = lang === 'de';
  const domainLabel = task.domainReward ? getDomainLabel(task.domainReward.domain, lang) : '';

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    continueButton.current?.focus({ preventScroll: true });
    return () => dialog?.close();
  }, []);

  return (
    <dialog ref={ref} className="completion-sheet" aria-labelledby="completion-title"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="completion-sheet-content">
        <div className="completion-toolbar">
          <button type="button" onClick={onUndo}><Undo2 size={16} aria-hidden="true" />{undoLabel}</button>
          <div className="completion-emblem" aria-hidden="true"><Check size={33} strokeWidth={2.25} /></div>
          <button type="button" onClick={onClose} aria-label={de ? 'Schließen' : 'Close'}><X size={19} aria-hidden="true" /></button>
        </div>
        <p className="completion-divider">{task.key.startsWith('habit:')
          ? (de ? 'Gewohnheit erledigt' : 'Habit completed')
          : (de ? 'Aufgabe erledigt' : 'To-do completed')}</p>
        <h2 id="completion-title" className="completion-task-name">{task.title}</h2>
        {!!task.streak && <p className="completion-streak">
          <Flame size={16} aria-hidden="true" />
          {de ? `${task.streak} ${task.streak === 1 ? 'Tag' : 'Tage'} in Folge` : `${task.streak} day streak`}
        </p>}
        <p className="completion-divider">{de ? 'Belohnungen' : 'Rewards'}</p>
        <dl className="completion-rewards">
          <div><dt><Sparkles size={18} aria-hidden="true" />{de ? 'Erfahrung' : 'Experience'}</dt><dd>+{task.xp} XP</dd></div>
          <div><dt><Coins size={18} aria-hidden="true" />Gold</dt><dd>+{task.gold} Gold</dd></div>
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
          <Sparkles size={19} aria-hidden="true" />
          <div>
            <strong>{task.event.title[lang]}</strong>
            <p>{task.event.description[lang]} · +{task.event.gold} Gold</p>
          </div>
        </div>}
        <button type="button" ref={continueButton} className="completion-continue" onClick={onClose}>
          {de ? 'Weiter' : 'Continue'} <ArrowRight size={19} aria-hidden="true" />
        </button>
      </div>
    </dialog>
  );
}
