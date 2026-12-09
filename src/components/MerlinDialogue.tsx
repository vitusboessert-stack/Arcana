import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { MerlinAvatar } from './PixelSprite';

export const MERLIN_WORD_MS = 305;

function MerlinWords({ text, active, spokenWord }: { text: string; active: boolean; spokenWord: number | null }) {
  const [word, setWord] = useState(-1);
  const words = text.split(/(\s+)/);
  const count = words.filter((part) => part.trim()).length;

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
  return <>{words.map((part, key) => {
    if (!part.trim()) return part;
    index += 1;
    return index === (spokenWord ?? word)
      ? <mark key={key} className="rounded-sm bg-[#e8b84b]/20 text-[#ffe3a2]">{part}</mark>
      : part;
  })}</>;
}

export function MerlinDialogue({ text, title = 'Merlin', active = true, lang = 'en', children }: {
  text: string; title?: string; active?: boolean; lang?: 'de' | 'en'; children?: ReactNode;
}) {
  const [spokenWord, setSpokenWord] = useState<number | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  const de = lang === 'de';

  useEffect(() => () => {
    if (!utteranceRef.current) return;
    utteranceRef.current = null;
    window.speechSynthesis.cancel();
  }, [text]);

  function toggleVoice() {
    if (utteranceRef.current) {
      utteranceRef.current = null;
      window.speechSynthesis.cancel();
      setSpokenWord(null);
      return;
    }
    const voice = new SpeechSynthesisUtterance(text);
    voice.lang = de ? 'de-DE' : 'en-US';
    voice.rate = 0.78;
    voice.onboundary = (event) => {
      if (utteranceRef.current !== voice || event.name !== 'word') return;
      setSpokenWord(text.slice(0, event.charIndex).trim().split(/\s+/).filter(Boolean).length);
    };
    voice.onend = voice.onerror = () => {
      if (utteranceRef.current !== voice) return;
      utteranceRef.current = null;
      setSpokenWord(null);
    };
    window.speechSynthesis.cancel();
    utteranceRef.current = voice;
    setSpokenWord(0);
    window.speechSynthesis.speak(voice);
  }

  return (
    <div className="merlin-dialogue flex items-start gap-3 rounded-2xl border border-[#584357] bg-[#211b27] p-3.5">
      <MerlinAvatar speaking={false} includeBackground={false} classNameWrapper="h-14 w-10 shrink-0" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-bold tracking-wide text-[#e8b84b]">{title}</p>
          {canSpeak && (
            <button type="button" onClick={toggleVoice} aria-pressed={spokenWord !== null}
              aria-label={de ? 'Merlins Stimme' : "Merlin's voice"}
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-[#dec6f2] hover:bg-white/10">
              {spokenWord === null ? <Volume2 size={16} aria-hidden="true" /> : <VolumeX size={16} aria-hidden="true" />}
            </button>
          )}
        </div>
        <p className="mt-1 text-sm leading-relaxed text-[#eee7f5]">
          <MerlinWords text={text} active={active && spokenWord === null} spokenWord={spokenWord} />
        </p>
        {children}
      </div>
    </div>
  );
}
