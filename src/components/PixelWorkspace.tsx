import { getTimeOfDayLabel } from '../i18n/translations';
import type { HeroSave, RankDef, TimeOfDay } from '../types/arcana';

export function WorkGlyph({kind,className}: {kind: string; className?: string}) {
  const paths: Record<string,string> = {
    habits:'M3 4h6v1h2v13H9v-1H3V4zm12 0h6v13h-6v1h-2V5h2V4zM1 7h1v12h7v1h6v-1h7V7h1v13h-8v2H9v-2H1z',
    todos:'M3 2h18v2h2v16h-2v2H3v-2H1V4h2zm1 3v14h16V5zM7 11h2v2h2v-2h2V9h2V7h2v3h-2v2h-2v2h-2v2H9v-2H7z',
    camp:'M11 3h2v2h7v2h-1v3h3v7h-5v-7h1V7h-5v4l6 9h-5l-3-7-3 7H2l8-11V7H8V5h3zm7 9v3h3v-3z',
    focus:'M4 2h16v3h-2v5h-2v2h-2v1h2v2h2v5h2v3H4v-3h2v-5h2v-2h2v-1H8v-2H6V5H4zm5 3v3h2v2h2V8h2V5zm2 10v2H9v3h6v-3h-2v-2z',
    realm:'M2 3h4v3h3V3h6v3h3V3h4v8h-2v9h2v2H2v-2h2v-9H2zm8 10v7h4v-7h-1v-1h-2v1z',
    moon:'M10 2h6v2h-3v2h-2v3H9v5h2v2h4v-1h5v-2h2v5h-2v2h-3v2H8v-2H5v-2H3v-3H2V9h2V6h2V4h4z',
    sun:'M11 0h2v4h-2zm0 20h2v4h-2zM0 11h4v2H0zm20 0h4v2h-4zM3 3h3v3H3zm15 0h3v3h-3zM3 18h3v3H3zm15 0h3v3h-3zM9 5h6v2h2v2h2v6h-2v2h-2v2H9v-2H7v-2H5V9h2V7h2z',
    pack:'M8 3h8v4h3v2h2v12H3V9h2V7h3zm2 2v2h4V5zM7 12v5h10v-5z',
  };
  return <svg viewBox="0 0 24 24" className={className} aria-hidden="true" shapeRendering="crispEdges">
    <path d={paths[kind] ?? paths.pack} fill="currentColor" fillRule="evenodd" />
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
