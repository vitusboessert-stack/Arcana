import { TurtleIcon } from './TurtleIcon';
import { HeaderSlot } from './HeaderSlot';
import { FilledIcon } from './FilledIcon';
import { useLayoutEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { shiftDate } from '../engine/game';
import type { HeroSave } from '../types/arcana';

const toDate = (key: string) => new Date(`${key}T12:00:00`);
const keyFor = (d: Date) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const startOfMonth = (date: string) => `${date.slice(0,7)}-01`;
const mondayOffset = (date: string) => (toDate(date).getDay()+6)%7;

export function HabitCalendar({save,date,today,lang,onDate,minimal,onMinimal,onAdd}: {
  save:HeroSave; date:string; today:string; lang:HeroSave['language']; onDate:(date:string)=>void; minimal:boolean; onMinimal:()=>void; onAdd:()=>void;
}) {
  const activity = new Set<string>();
  for (const habit of [...save.habits,...(save.archivedTasks??[])]) {
    if ('doneDates' in habit) {
      for (const day of habit.doneDates) activity.add(day);
      for (const day of habit.slips) activity.add(day);
    }
  }
  const de=lang==='de';
  const locale=de?'de-DE':'en-GB';
  const [expanded,setExpanded]=useState(false);
  const [month,setMonth]=useState(()=>startOfMonth(date));
  const monthDate=toDate(month);
  const monthCount=new Date(monthDate.getFullYear(),monthDate.getMonth()+1,0).getDate();
  const weekStart=shiftDate(date,-mondayOffset(date));
  const weeks = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const rail = weeks.current;
    if (!rail || expanded) return;
    // The left page is newer, so dragging left reveals the previous week.
    const center = () => { rail.scrollLeft = rail.clientWidth; };
    center();
    const resize = new ResizeObserver(center);
    resize.observe(rail);
    let settle: number;
    const scroll = () => {
      clearTimeout(settle);
      settle = window.setTimeout(() => {
        if (!rail.clientWidth) return;
        const offset = 1 - Math.round(rail.scrollLeft / rail.clientWidth);
        if (offset) onDate(shiftDate(date, offset * 7));
      }, 90);
    };
    rail.addEventListener('scroll', scroll);
    return () => {
      clearTimeout(settle);
      rail.removeEventListener('scroll', scroll);
      resize.disconnect();
    };
  }, [date, expanded]);
  const weekday=(day:string) => toDate(day).toLocaleDateString(locale,{weekday:'short'});
  const selectedLabel=new Intl.DateTimeFormat(locale,{weekday:'short',month:'short',day:'numeric',numberingSystem:'latn'}).formatToParts(toDate(date));
  const changeMonth=(by:number)=>setMonth(keyFor(new Date(monthDate.getFullYear(),monthDate.getMonth()+by,1,12)));
  const dayButton=(key:string,weekly:boolean)=><button key={key} type="button" className="habit-day" aria-pressed={key===date}
    aria-label={toDate(key).toLocaleDateString(locale,{dateStyle:'full'})} aria-current={key===today?'date':undefined}
    data-future={key>today} onClick={()=>{onDate(key); if(expanded)setExpanded(false);}}>
    {weekly && <span>{weekday(key).slice(0,1)}</span>}
    <strong>{toDate(key).getDate()}</strong>
    {(key === today || activity.has(key)) && <span aria-hidden="true" className="habit-today-dot" />}
  </button>;

  return <>
    <HeaderSlot><header className="page-top-bar task-workspace-header habit-workspace-header">
      <h1>{selectedLabel.map(({ type, value }, i) => type === 'day'
        ? <span className="habit-header-day" key={i}>{value}</span>
        : value)}</h1>
      <div className="task-header-actions">
        {date!==today ? <button type="button" className="habit-return" onClick={()=>{onDate(today);setExpanded(false)}}>
          {de?'Heute':'Today'}
        </button> : <button type="button" aria-label="Slow Day" aria-pressed={minimal} onClick={onMinimal}>
          <TurtleIcon/>
        </button>}
        <button type="button" aria-label={de?'Monatskalender':'Month calendar'} aria-expanded={expanded} aria-controls="habit-month-calendar"
          onClick={()=>{if(!expanded)setMonth(startOfMonth(date));setExpanded(!expanded);}}><FilledIcon name="calendar" size={19} /></button>
        {date===today && <button type="button" aria-label={de?'Habit hinzufügen':'Add habit'} onClick={onAdd}><FilledIcon name="plus" /></button>}
      </div>
    </header></HeaderSlot>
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
      <div className="habit-calendar-reveal habit-week-reveal" inert={expanded}><div>
        <div className="habit-weeks" ref={weeks} onKeyDown={event => {
          if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
          event.preventDefault();
          onDate(shiftDate(date, event.key === 'ArrowLeft' ? -7 : 7));
        }}>
          {[1, 0, -1].map(offset => (
            <div className="habit-calendar-grid habit-week" key={offset} inert={offset !== 0}>
              {Array.from({length:7}, (_,i) => dayButton(shiftDate(weekStart, offset * 7 + i), true))}
            </div>
          ))}
        </div>
      </div></div>
    </section>
  </>;
}
