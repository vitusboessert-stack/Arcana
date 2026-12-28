import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react';
import merlin from '../assets/journeys/merlin-0.webp?inline';

const LETTER_MS = 44;
const FADE_MS = 170;
const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
const letters = (text: string) => segmenter
  ? Array.from(segmenter.segment(text), ({ segment }) => segment)
  : Array.from(text);
export type DialogueSpan = { text: string; highlighted?: boolean };
const pauseAfter = (letter: string) => /[.!?]/.test(letter) ? 180 : /[,;:]/.test(letter) ? 90 : 0;

export function merlinRevealDuration(text: string) {
  return letters(text.replace(/\*\*/g, '')).reduce(
    (total, segment) => total + LETTER_MS + pauseAfter(segment), FADE_MS,
  );
}

export function MerlinDialogue({ translucent, text, emphasis, title, active = true, onReveal, children }: {
  translucent?: boolean; text: string; emphasis?: string | null; title?: string; active?: boolean; onReveal?: () => void; children?: ReactNode;
}) {
  return (
    <MerlinBubble translucent={translucent}>
      {title && <p className="merlin-context">{title}</p>}
      <DialogueCopy text={text} emphasis={emphasis} active={active} onReveal={onReveal} />
      {children && <div className="merlin-actions">{children}</div>}
    </MerlinBubble>
  );
}

export function MerlinBubble({ translucent, children }: { translucent?: boolean; children: ReactNode }) {
  return (
    <div className={translucent ? "merlin-dialogue merlin-glass" : "merlin-dialogue"}>
      <div className="merlin-nameplate">
        <img width={32} height={32} src={merlin} alt="" className="merlin-portrait" />
        <span><strong>Merlin</strong> <span className="merlin-en">The Wise</span><span className="merlin-de">der Weise</span></span>
      </div>
      {children}
    </div>
  );
}

export function DialogueCopy({ text = '', emphasis, active = true, onReveal, spans }: { text?: string; emphasis?: string | null; active?: boolean; onReveal?: () => void; spans?: DialogueSpan[] }) {
  const inlineEmphasis = emphasis === undefined ? text.split('**') : [];
  const hasInlineEmphasis = inlineEmphasis.length === 3;
  const phrase = emphasis || (hasInlineEmphasis ? inlineEmphasis[1] : '');
  const plainText = hasInlineEmphasis ? inlineEmphasis.join('') : text;
  const start = hasInlineEmphasis ? inlineEmphasis[0].length : phrase ? plainText.indexOf(phrase) : -1;
  const parts = start < 0
    ? [plainText]
    : [plainText.slice(0, start), phrase, plainText.slice(start + phrase.length)];
  return <DialogueText key={spans?.map(s => s.text).join('') ?? text} onReveal={onReveal} spans={spans ?? parts.map((text, index) => ({ text, highlighted: index === 1 }))} active={active} />;
}

function DialogueText({ spans, active, onReveal }: { spans: DialogueSpan[]; active: boolean; onReveal?: () => void }) {
  const copy = useRef<HTMLParagraphElement>(null);
  const [visible, setVisible] = useState(false);
  const [done, setDone] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const revealing = active && !done;
  useEffect(() => {
    if (!revealing) { onReveal?.(); return; }
    const element = copy.current;
    if (!element) return;
    if (!window.IntersectionObserver) { setVisible(true); return; }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setVisible(true); observer.disconnect(); }
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [revealing, onReveal]);
  const plainText = spans.map(({ text }) => text).join('');
  let delay = 0;
  let remaining = plainText.trimEnd().length;
  return (
    <p ref={copy} className="merlin-copy" role={revealing ? 'button' : undefined}
      tabIndex={revealing ? 0 : undefined}
      onClick={() => setDone(true)}
      onKeyDown={event => {
        if (revealing && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault();
          event.currentTarget.click();
        }
      }}
      onAnimationEnd={event => {
        if (event.animationName === 'merlin-letter-in' && (event.target as HTMLElement).hasAttribute('data-last-letter')) setDone(true);
      }}>
        <span className="sr-only">{plainText}</span>
        <span key={plainText} aria-hidden="true" className={revealing ? 'merlin-reveal' : undefined} data-visible={visible}>
          {spans.map(({ text: part, highlighted }, index) => {
            const content = part.split(/(\s+)/).map((token, tokenIndex) => {
              if (!token.trim()) {
                if (token) delay += LETTER_MS;
                remaining -= token.length;
                return token;
              }
              return <Fragment key={tokenIndex}>{letters(token).map((segment, character) => {
                const at = delay;
                delay += LETTER_MS + pauseAfter(segment);
                remaining -= segment.length;
                return <span data-last-letter={remaining === 0 || undefined} className="merlin-letter" key={character} style={{ animationDelay: `${at}ms` }}>{segment}</span>;
              })}</Fragment>;
            });
            return highlighted ? <mark key={index}>{content}</mark> : <Fragment key={index}>{content}</Fragment>;
          })}
        </span>
      </p>
  );
}
