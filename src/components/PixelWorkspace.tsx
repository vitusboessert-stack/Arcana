import { BookOpen, Castle, Hourglass, SquareCheck, Tent } from 'lucide-react';
import { getTimeOfDayLabel } from '../i18n/translations';
import type { HeroSave, RankDef, TimeOfDay } from '../types/arcana';

export function WorkGlyph({kind,className}: {kind: string; className?: string}) {
  const NavigationIcon = { habits:BookOpen, todos:SquareCheck, camp:Tent, focus:Hourglass, realm:Castle }[kind as 'habits'|'todos'|'camp'|'focus'|'realm'];
  if (NavigationIcon) return <NavigationIcon className={className} strokeWidth={1.85} aria-hidden="true" />;
  const paths: Record<string,string> = {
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
