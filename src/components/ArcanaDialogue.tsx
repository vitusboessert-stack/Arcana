import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { DialogueCopy, type DialogueSpan } from './MerlinDialogue';

export function ArcanaDialogue({ name, role, portrait, spans, leave, onLeave, actions }: {
  name: string;
  role?: string;
  portrait?: ReactNode;
  spans: DialogueSpan[];
  leave: string;
  onLeave: () => void;
  actions?: ReactNode;
}) {
  const title = useId();
  const panel = useRef<HTMLElement>(null);
  const lastLetter = useRef<Element | null>(null);
  const [revealed, setRevealed] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);

  useLayoutEffect(() => {
    lastLetter.current = Array.from(panel.current?.querySelectorAll('.merlin-letter') ?? []).at(-1) ?? null;
    panel.current?.focus({ preventScroll: true });
  }, []);

  return <section ref={panel} tabIndex={-1} aria-labelledby={title} className="arcana-speech"
    onAnimationEnd={(event) => {
      if (event.animationName === 'merlin-letter-in'
        && event.target === lastLetter.current) setRevealed(true);
    }}
    onKeyDown={(event) => {
      if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); onLeave(); }
      if (!revealed && event.target === event.currentTarget && (event.key === ' ' || event.key === 'Enter')) {
        event.preventDefault();
        setRevealed(true);
      }
    }}
    onClick={() => { if (!revealed) setRevealed(true); }}>
    <header className="arcana-speech-nameplate">
      {portrait}
      <h2 id={title}>{name}{role && <small>{role}</small>}</h2>
    </header>
    <DialogueCopy spans={spans} active={!revealed} />
    <footer className="arcana-speech-actions">
      <button type="button" className="arcana-speech-leave" onClick={onLeave}>{leave}</button>
      <div className="arcana-speech-choices" style={{ visibility: revealed ? 'visible' : 'hidden' }}>{actions}</div>
    </footer>
  </section>;
}
