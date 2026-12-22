import { Fragment, type ReactNode } from 'react';
import merlin from '../assets/journeys/merlin-0.webp';

const LETTER_MS = 29;
const FADE_MS = 110;
const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
const letters = (text: string) => segmenter
  ? Array.from(segmenter.segment(text), ({ segment }) => segment)
  : Array.from(text);
export type DialogueSpan = { text: string; highlighted?: boolean };
const pauseAfter = (letter: string) => /[.!?]/.test(letter) ? 92 : /[,;:]/.test(letter) ? 46 : 0;

export function merlinRevealDuration(text: string) {
  return letters(text.replace(/\*\*/g, '')).reduce(
    (total, segment) => total + LETTER_MS + pauseAfter(segment), FADE_MS,
  );
}

export function MerlinDialogue({ translucent, text, emphasis, title, active = true, children }: {
  translucent?: boolean; text: string; emphasis?: string | null; title?: string; active?: boolean; children?: ReactNode;
}) {
  return (
    <MerlinBubble translucent={translucent}>
      {title && <p className="merlin-context">{title}</p>}
      <DialogueCopy text={text} emphasis={emphasis} active={active} />
      {children && <div className="merlin-actions">{children}</div>}
    </MerlinBubble>
  );
}

export function MerlinBubble({ translucent, children }: { translucent?: boolean; children: ReactNode }) {
  return (
    <div className={translucent ? "merlin-dialogue merlin-glass" : "merlin-dialogue"}>
      <div className="merlin-nameplate">
        <img src={merlin} alt="" className="merlin-portrait" />
        <span><strong>Merlin</strong> <span>The Wise</span></span>
      </div>
      {children}
    </div>
  );
}

export function DialogueCopy({ text = '', emphasis, active = true, spans }: { text?: string; emphasis?: string | null; active?: boolean; spans?: DialogueSpan[] }) {
  const inlineEmphasis = emphasis === undefined ? text.split('**') : [];
  const hasInlineEmphasis = inlineEmphasis.length === 3;
  const phrase = emphasis || (hasInlineEmphasis ? inlineEmphasis[1] : '');
  const plainText = hasInlineEmphasis ? inlineEmphasis.join('') : text;
  const start = hasInlineEmphasis ? inlineEmphasis[0].length : phrase ? plainText.indexOf(phrase) : -1;
  const parts = start < 0
    ? [plainText]
    : [plainText.slice(0, start), phrase, plainText.slice(start + phrase.length)];
  return <DialogueText spans={spans ?? parts.map((text, index) => ({ text, highlighted: index === 1 }))} active={active} />;
}

function DialogueText({ spans, active }: { spans: DialogueSpan[]; active: boolean }) {
  const plainText = spans.map(({ text }) => text).join('');
  let delay = 0;
  return (
    <p className="merlin-copy">
        <span className="sr-only">{plainText}</span>
        <span key={plainText} aria-hidden="true" className={active ? 'merlin-reveal' : undefined}>
          {spans.map(({ text: part, highlighted }, index) => {
            const content = part.split(/(\s+)/).map((token, tokenIndex) => {
              if (!token.trim()) {
                if (token) delay += LETTER_MS;
                return token;
              }
              return <Fragment key={tokenIndex}>{letters(token).map((segment, character) => {
                const at = delay;
                delay += LETTER_MS + pauseAfter(segment);
                return <span className="merlin-letter" key={character} style={{ animationDelay: `${at}ms` }}>{segment}</span>;
              })}</Fragment>;
            });
            return highlighted ? <mark key={index}>{content}</mark> : <Fragment key={index}>{content}</Fragment>;
          })}
        </span>
      </p>
  );
}
