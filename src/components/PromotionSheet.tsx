import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { playSfx } from '../engine/sound';
import type { HeroSave } from '../types/arcana';
import { ClassBanner, rankAt, ranks } from './Progression';
import { CompanionMotionSheet } from './CompanionMotionSheet';
import { FilledIcon } from './FilledIcon';
import './promotion.css';

export type Promotion = { from: number; to: number; hero: HeroSave['className']; sound: boolean };

export function PromotionSheet({from, to, hero, sound, lang, rank, onClose, onNext}: Promotion & {
  lang: 'de' | 'en'; rank: boolean; onClose: () => void; onNext: () => void;
}) {
  const advance = useRef(false);
  const de = lang === 'de';
  const start = rank ? rankAt(from) : from;
  const end = rank ? rankAt(to) : to;
  const [reduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [value, setValue] = useState(reduced ? end : start);
  const done = value === end;
  const title = rank ? (de ? 'Rangaufstieg' : 'Rank up') : (de ? 'Levelaufstieg' : 'Level up');
  const name = (n: number) => rank ? ranks[n][de ? 2 : 1] : n;
  useEffect(() => {
    if (done) return;
    const timer = window.setTimeout(() => {
      const next = value + 1;
      setValue(next);
      if (next === end) playSfx('level', sound);
    }, value === start ? 1040 : 780);
    return () => clearTimeout(timer);
  }, [value, start, end, done, sound]);

  return <CompanionMotionSheet className="completion-sheet promotion" label={title} onClose={() => advance.current ? onNext() : onClose()}>{dismiss => (
    <div className="completion-sheet-content">
      <button className="promotion-close" data-sheet-close aria-label={de ? 'Schließen' : 'Close'} onClick={() => dismiss()}><FilledIcon name="close" size={18}/></button>
      <div className="promotion-ring" aria-hidden="true">
        <svg key={`ring-${value}`} className={done ? 'complete' : value === start ? 'initial' : ''} viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="47" pathLength="100"/>
        </svg>
        {rank ? <div key={value} className="promotion-value"><ClassBanner hero={hero} index={value}/></div>
          : <strong key={value} className="promotion-value">{value}</strong>}
      </div>
      <p className="completion-divider">{title}</p>
      <h2 tabIndex={-1} data-sheet-autofocus aria-live="polite">
        {rank ? name(value) : 'Level ' + value}
      </h2>
      <p className="promotion-delta">{name(start)} → {name(end)}</p>
      <button disabled={!done} className="completion-continue" onClick={() => { advance.current = true; dismiss(); }}>
        {de ? 'Weiter' : 'Continue'} <FilledIcon name="arrowRight" size={19}/>
      </button>
      {done && !reduced && <CelebrationSparks/>}
    </div>
  )}</CompanionMotionSheet>;
}

export function CelebrationSparks() {
  return <div className="promotion-sparks" aria-hidden="true">
        {Array.from({length:36}, (_,i) => <i key={i} style={{
          left: (i * 39 % 101) + '%', animationDelay: (i * 83 % 470) + 'ms',
          '--drift': (i * 53 % 130 - 65) + 'px',
        } as CSSProperties}/>)}
      </div>;
}
