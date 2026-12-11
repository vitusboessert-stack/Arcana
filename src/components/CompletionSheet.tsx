import { useEffect, useRef, type CSSProperties } from 'react';
import { Check, Coins, Sparkles } from 'lucide-react';
import type { CompletionEvent } from '../engine/completionEvents';

export type CompletedTask = {
  key: string;
  title: string;
  xp: number;
  gold: number;
  details: string;
  event: CompletionEvent | null;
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
        <div className="completion-handle" aria-hidden="true" />
        <div className="completion-emblem" aria-hidden="true"><Check size={26} strokeWidth={2.5} /></div>
        <h2 id="completion-title">{task.key.startsWith('habit:')
          ? (de ? 'Gewohnheit erledigt' : 'Habit completed')
          : (de ? 'Aufgabe erledigt' : 'To-do completed')}</h2>
        <p className="completion-task-name">{task.title}</p>
        <div className="completion-rewards">
          <span><Sparkles size={16} aria-hidden="true" /> +{task.xp} XP</span>
          <span><Coins size={16} aria-hidden="true" /> +{task.gold} Gold</span>
        </div>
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
        <div className="completion-actions">
          <button type="button" onClick={onUndo}>{undoLabel}</button>
          <button type="button" ref={continueButton} onClick={onClose}>{de ? 'Weiter' : 'Continue'}</button>
        </div>
      </div>
    </dialog>
  );
}
