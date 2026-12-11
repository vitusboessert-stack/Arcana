import type { ReactNode } from 'react';
import { getTimeOfDayLabel } from '../i18n/translations';
import type { HeroSave, RankDef, TimeOfDay } from '../types/arcana';

export function WorkGlyph({kind,className}: {kind: string; className?: string}) {
  const dock: Record<string,string> = {
    habits:'M12 5.5C9.4 4 6.7 3.8 3.5 4.7v13c3.2-.9 6-.6 8.5 1.1 2.5-1.7 5.3-2 8.5-1.1v-13c-3.2-.9-5.9-.7-8.5.8Zm0 0v13.3',
    todos:'M7 5H5a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-2M9 4V3h6v4H9V4Zm-1 9 2.6 2.5 5.4-5',
    camp:'M2.8 19 11 5l8.4 14H2.8ZM8 19l3-6 3.4 6M9.3 7l2.7-3.6L14.2 7M20 5v4m-2-2h4',
    focus:'M7 3.5h10M7 20.5h10m-9-17v3.7c0 1.4 1 2.2 4 4.8 3-2.6 4-3.4 4-4.8V3.5m-8 17v-3.7c0-1.4 1-2.2 4-4.8 3 2.6 4 3.4 4 4.8v3.7M10 17.5h4',
    realm:'M3.5 20.5h17M5 20V10l-1.5-2V4h3v2.5h3V4h5v2.5h3V4h3v4L19 10v10M9.5 20v-4a2.5 2.5 0 0 1 5 0v4',
  };
  if (dock[kind]) return <svg viewBox="0 0 24 24" className={className} aria-hidden="true"
    fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round">
    <path d={dock[kind]} />
  </svg>;
  const paths: Record<string,string> = {
    moon:'M10 2h6v2h-3v2h-2v3H9v5h2v2h4v-1h5v-2h2v5h-2v2h-3v2H8v-2H5v-2H3v-3H2V9h2V6h2V4h4z',
    sun:'M11 0h2v4h-2zm0 20h2v4h-2zM0 11h4v2H0zm20 0h4v2h-4zM3 3h3v3H3zm15 0h3v3h-3zM3 18h3v3H3zm15 0h3v3h-3zM9 5h6v2h2v2h2v6h-2v2h-2v2H9v-2H7v-2H5V9h2V7h2z',
    pack:'M8 3h8v4h3v2h2v12H3V9h2V7h3zm2 2v2h4V5zM7 12v5h10v-5z',
  };
  return <svg viewBox="0 0 24 24" className={className} aria-hidden="true" shapeRendering="crispEdges">
    <path d={paths[kind] ?? paths.pack} fill="currentColor" fillRule="evenodd" />
  </svg>;
}

export function QuestCardHeading({title,description,count,icon}: {title:string;description:string;count:string;icon:ReactNode}) {
  return <>
    {icon}
    <span className="quest-board-copy"><strong>{title}</strong><small>{description}</small></span>
    <span className="quest-board-count">{count}</span>
    <svg viewBox="0 0 24 24" className="quest-card-chevron" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>
  </>;
}

export function QuestCardIcon({chain=false}: {chain?:boolean}) {
  return chain ? <svg viewBox="0 0 32 32" className="quest-card-icon" aria-hidden="true" fill="none"
    stroke="#666771" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round">
    <path d="M13 18a5.3 5.3 0 0 0 7.5 0l4.8-4.8a5.3 5.3 0 0 0-7.5-7.5l-2.5 2.5M19 14a5.3 5.3 0 0 0-7.5 0l-4.8 4.8a5.3 5.3 0 1 0 7.5 7.5l2.5-2.5" />
  </svg> : <svg viewBox="0 0 32 32" className="quest-card-icon" aria-hidden="true" shapeRendering="crispEdges">
    <path fill="#513930" d="M6 4h16v3h4v20h-3v2H6v-2H4V7h2z"/>
    <path fill="#ae7851" d="M7 6h14v2h3v18h-2v1H7v-2H6V8h1z"/>
    <path fill="#f3d09d" d="M8 8h12v2h2v13H8z"/>
    <path fill="#895e41" d="M10 12h8v1h-8zm0 4h6v1h-6zM9 25h10v1H9z"/>
    <path fill="#583a3e" d="M22 18h6v2h2v5h-2v3h-6v-2h-2v-6h2z"/>
    <path fill="#bf695a" d="M23 20h4v1h1v4h-1v1h-4v-1h-1v-4h1z"/>
    <path fill="#ffb28e" d="M24 21h2v2h-2z"/>
  </svg>;
}

export function RankPennant({rank}: {rank: RankDef}) {
  return <svg className="rank-pennant" viewBox="0 0 24 28" shapeRendering="crispEdges" aria-hidden="true">
    <path fill="#382541" d="M1 3h22v3h-2v19h-4v-2h-3v-2h-4v2H7v2H3V6H1z"/>
    <path fill={rank.accentHex} d="M3 4h18v2h-2v16h-2v-2h-3v-2h-4v2H7v2H5V6H3z"/>
    <path fill="#281d30" d="M7 6h10v12h-2v-2H9v2H7z"/>
    <path fill={rank.coreBright} d="M10 8h4v2h2v3h-2v2h-4v-2H8v-3h2z"/>
    <text x="12" y="13" textAnchor="middle" fill="#36283a" fontSize="5" fontFamily="monospace">{rank.nameEn.slice(0,1)}</text>
  </svg>;
}

type Slot = 'all' | TimeOfDay;
export function TimeCarousel({value,onChange,lang}: {value:Slot; onChange:(value:Slot)=>void; lang:HeroSave['language']}) {
  return <div className="time-carousel" role="group" aria-label={lang==='de'?'Tageszeit':'Time of day'}>
    {(['all','morning','day','evening','any'] as const).map(slot=><button type="button" key={slot} aria-pressed={slot===value}
      onClick={()=>onChange(slot)}>{slot==='all'?(lang==='de'?'Alle':'All'):getTimeOfDayLabel(slot,lang)}</button>)}
  </div>;
}
