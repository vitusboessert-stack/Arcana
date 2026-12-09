import { useEffect, useState, type ReactNode } from 'react';
import { MerlinAvatar } from './PixelSprite';

export const MERLIN_WORD_MS = 305;

function MerlinWords({ text, active }: { text: string; active: boolean }) {
  const [word, setWord] = useState(-1);
  const parts = text.split(/(\s+)/);
  const count = parts.filter((part) => part.trim()).length;

  useEffect(() => {
    if (!active || !count || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setWord(-1);
      return;
    }
    let index = 0;
    setWord(0);
    const timer = window.setInterval(() => {
      index += 1;
      setWord(index < count ? index : -1);
      if (index >= count) window.clearInterval(timer);
    }, MERLIN_WORD_MS);
    return () => window.clearInterval(timer);
  }, [text, active, count]);

  let index = -1;
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {parts.map((part, key) => {
          if (!part.trim()) return part;
          index += 1;
          if (!active || word < 0 || index < word) return part;
          return index === word
            ? <mark key={key} className="rounded-sm bg-[#e8b84b]/20 text-[#ffe3a2]">{part}</mark>
            : <span key={key} className="invisible">{part}</span>;
        })}
      </span>
    </>
  );
}

export function MerlinDialogue({ text, title = 'Merlin', active = true, children }: {
  text: string; title?: string; active?: boolean; children?: ReactNode;
}) {
  return (
    <div className="merlin-dialogue flex items-start gap-3 rounded-2xl border border-[#584357] bg-[#211b27] p-3.5">
      <MerlinAvatar speaking={false} includeBackground={false} classNameWrapper="h-14 w-10 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="text-xs font-bold tracking-wide text-[#e8b84b]">{title}</p>
        <p className="mt-1 text-sm leading-relaxed text-[#eee7f5]">
          <MerlinWords key={text} text={text} active={active} />
        </p>
        {children}
      </div>
    </div>
  );
}
