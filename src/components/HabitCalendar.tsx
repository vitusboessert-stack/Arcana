import { WorkspaceRankIcon } from './PixelWorkspace';
import { useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { shiftDate } from '../engine/game';
import type { HeroSave } from '../types/arcana';

const toDate = (key: string) => new Date(`${key}T12:00:00`);
const keyFor = (d: Date) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const startOfMonth = (date: string) => `${date.slice(0,7)}-01`;
const mondayOffset = (date: string) => (toDate(date).getDay()+6)%7;

export function HabitCalendar({date,today,lang,onDate,onRank,onAdd}: {
  date:string; today:string; lang:HeroSave['language']; onDate:(date:string)=>void; onRank:()=>void; onAdd:()=>void;
}) {
  const de=lang==='de';
  const locale=de?'de-DE':'en-US';
  const [expanded,setExpanded]=useState(false);
  const [month,setMonth]=useState(()=>startOfMonth(date));
  const monthDate=toDate(month);
  const monthCount=new Date(monthDate.getFullYear(),monthDate.getMonth()+1,0).getDate();
  const weekStart=shiftDate(date,-mondayOffset(date));
  const weekday=(day:string) => toDate(day).toLocaleDateString(locale,{weekday:'short'});
  const selectedLabel=new Intl.DateTimeFormat(locale,{weekday:'short',month:'short',day:'numeric',numberingSystem:'latn'}).formatToParts(toDate(date));
  const changeMonth=(by:number)=>setMonth(keyFor(new Date(monthDate.getFullYear(),monthDate.getMonth()+by,1,12)));
  const dayButton=(key:string,weekly:boolean)=><button key={key} type="button" className="habit-day" aria-pressed={key===date}
    aria-label={toDate(key).toLocaleDateString(locale,{dateStyle:'full'})} aria-current={key===today?'date':undefined}
    data-future={key>today} onClick={()=>{onDate(key); if(expanded)setExpanded(false);}}>
    {weekly && <span>{weekday(key).slice(0,1)}</span>}
    <strong>{toDate(key).getDate()}</strong>
    {key === today && <span aria-hidden="true" className="habit-today-dot" />}
  </button>;

  return <>
    <header className="page-top-bar task-workspace-header habit-workspace-header">
      <h1>{selectedLabel.map(({ type, value }, i) => type === 'day'
        ? <span className="habit-header-day" key={i}>{value}</span>
        : value)}</h1>
      <div className="task-header-actions">
        <button type="button" aria-label={de?'Erfolge':'Achievements'} onClick={onRank}>
          <WorkspaceRankIcon />
        </button>
        <button type="button" aria-label={de?'Monatskalender':'Month calendar'} aria-expanded={expanded} aria-controls="habit-month-calendar"
          onClick={()=>{if(!expanded)setMonth(startOfMonth(date));setExpanded(!expanded);}}><CalendarDays size={19} strokeWidth={2.25}/></button>
        <button type="button" aria-label={de?'Habit hinzufügen':'Add habit'} onClick={onAdd}><Plus size={20} strokeWidth={2.2}/></button>
      </div>
    </header>
    <section className="habit-calendar" data-expanded={expanded}>
      <div id="habit-month-calendar" className="habit-calendar-reveal" inert={!expanded}><div>
        <div className="habit-month-heading">
          <button type="button" aria-label={de?'Vorheriger Monat':'Previous month'} onClick={()=>changeMonth(-1)}><ChevronLeft size={18}/></button>
          <h2>{monthDate.toLocaleDateString(locale,{month:'long',year:'numeric'})}</h2>
          <button type="button" aria-label={de?'Nächster Monat':'Next month'} onClick={()=>changeMonth(1)}><ChevronRight size={18}/></button>
        </div>
        <div className="habit-calendar-grid habit-weekdays">
          {Array.from({length:7},(_,i)=><span key={i}>{weekday(shiftDate(weekStart,i)).replace(/\.$/,'').slice(0,2)}</span>)}
        </div>
        <div className="habit-calendar-grid habit-month-days">
          {Array.from({length:mondayOffset(month)},(_,i)=><span key={`gap-${i}`}/>)}
          {Array.from({length:monthCount},(_,i)=>dayButton(shiftDate(month,i),false))}
        </div>
      </div></div>
      <div className="habit-calendar-reveal habit-week-reveal" inert={expanded}><div><div className="habit-calendar-grid habit-week">
        {Array.from({length:7},(_,i)=>dayButton(shiftDate(weekStart,i),true))}
      </div></div></div>
    </section>
  </>;
}
