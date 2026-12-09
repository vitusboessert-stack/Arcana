import { useEffect, useState, type ReactNode } from 'react';
import { MerlinAvatar } from './PixelSprite';

export const MERLIN_WORD_MS = 305;

export function MerlinDialogue({ text, emphasis, title, active = true, children }: {
  text: string; emphasis?: string | null; title?: string; active?: boolean; children?: ReactNode;
}) {
  const [visibleWords, setVisibleWords] = useState<number | null>(null);
  const inlineEmphasis = emphasis === undefined ? text.split('**') : [];
  const hasInlineEmphasis = inlineEmphasis.length === 3;
  const phrase = emphasis || (hasInlineEmphasis ? inlineEmphasis[1] : '');
  const plainText = hasInlineEmphasis ? inlineEmphasis.join('') : text;
  const start = hasInlineEmphasis ? inlineEmphasis[0].length : phrase ? plainText.indexOf(phrase) : -1;
  const parts = start < 0
    ? [plainText]
    : [plainText.slice(0, start), phrase, plainText.slice(start + phrase.length)];
  const words = [...plainText.matchAll(/\S+/g)];
  const count = words.length;
  const visibleEnd = active && visibleWords !== null ? words[visibleWords]?.index ?? plainText.length : plainText.length;

  useEffect(() => {
    setVisibleWords(null);
    if (!active || count < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let visible = 1;
    setVisibleWords(visible);
    const timer = window.setInterval(() => {
      visible += 1;
      setVisibleWords(visible);
      if (visible >= count) window.clearInterval(timer);
    }, MERLIN_WORD_MS);
    return () => window.clearInterval(timer);
  }, [plainText, count, active]);

  let offset = 0;
  return (
    <div className="merlin-dialogue">
      <div className="merlin-nameplate">
        <MerlinAvatar speaking={false} includeBackground={false} classNameWrapper="merlin-portrait" />
        <span><strong>Merlin</strong> <span>The Wise</span></span>
      </div>
      {title && <p className="merlin-context">{title}</p>}
      <p className="merlin-copy">
        <span className="sr-only">{plainText}</span>
        <span aria-hidden="true">
          {parts.map((part, index) => {
            const split = Math.max(0, visibleEnd - offset);
            offset += part.length;
            const content = <>{part.slice(0, split)}<span className="invisible">{part.slice(split)}</span></>;
            return index === 1 ? <mark key={index}>{content}</mark> : <span key={index}>{content}</span>;
          })}
        </span>
      </p>
      {children && <div className="merlin-actions">{children}</div>}
    </div>
  );
}
