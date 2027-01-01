import {habitProgress} from '../engine/habitHistory';
import { TurtleIcon } from './TurtleIcon';
import { HeaderSlot } from './HeaderSlot';
import { FilledIcon } from './FilledIcon';
import {useView} from './viewMemory';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { shiftDate } from '../engine/game';
import type { HeroSave } from '../types/arcana';

const toDate = (key: string) => new Date(`${key}T12:00:00`);
const keyFor = (d: Date) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const startOfMonth = (date: string) => `${date.slice(0,7)}-01`;
const mondayOffset = (date: string) => (toDate(date).getDay()+6)%7;

// Reuse the visible weeks across tab remounts. A new save or day invalidates them.
const calendars = new WeakMap<HeroSave, {today: string; days: Map<string, ReturnType<typeof habitProgress>>}>();

// Only the two supported locales are used. Reuse formatters across tab remounts.
function createFormats(locale: string) {
  return {
    weekday: new Intl.DateTimeFormat(locale, {weekday: 'short'}),
    full: new Intl.DateTimeFormat(locale, {dateStyle: 'full'}),
    header: new Intl.DateTimeFormat(locale, {weekday: 'short', month: 'short', day: 'numeric', numberingSystem: 'latn'}),
  };
}
const formatters = new Map<string, ReturnType<typeof createFormats>>();
function dateFormats(locale: 'de-DE' | 'en-GB') {
  let formats = formatters.get(locale);
  if (!formats) {
    formats = createFormats(locale);
    formatters.set(locale, formats);
  }
  return formats;
}

export function HabitCalendar({save,date,today,lang,onDate,minimal,onMinimal,onAdd}: {
  save:HeroSave; date:string; today:string; lang:HeroSave['language']; onDate:(date:string)=>void; minimal:boolean; onMinimal:()=>void; onAdd:()=>void;
}) {
  const de=lang==='de';
  const locale=de?'de-DE':'en-GB';
  const [expanded,setExpanded]=useView('calendar.expanded',false);
  const [month,setMonth]=useView('calendar.month',()=>startOfMonth(date));
  // Retain the grid only through the closing transition.
  const [closingGrid,retainGrid]=useState(expanded);
  useEffect(()=>{
    if(expanded){retainGrid(true);return;}
    if(!closingGrid)return;
    const timer=window.setTimeout(()=>retainGrid(false),280);
    return ()=>clearTimeout(timer);
  },[expanded,closingGrid]);
  const weekStart=shiftDate(date,-mondayOffset(date));
  const weeks = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const rail = weeks.current;
    if (!rail || expanded) return;
    // Keep weeks in chronological order, with the selected week centered.
    const center = () => { rail.scrollLeft = rail.clientWidth; };
    center();
    const resize = new ResizeObserver(center);
    resize.observe(rail);
    let settle: number;
    const scroll = () => {
      clearTimeout(settle);
      settle = window.setTimeout(() => {
        if (!rail.clientWidth) return;
        const offset = Math.round(rail.scrollLeft / rail.clientWidth) - 1;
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
  const formats = dateFormats(locale);
  let cache = calendars.get(save);
  if (!cache || cache.today !== today || cache.days.size > 180) {
    cache = {today, days: new Map()};
    calendars.set(save, cache);
  }
  const progressByDay = cache.days;
  const selectedLabel=formats.header.formatToParts(toDate(date));
  const dayButton=(key:string,weekly:boolean)=>{
    const day=toDate(key);
    if(!progressByDay.has(key))progressByDay.set(key,habitProgress(save,key,today));
    const progress=progressByDay.get(key);
    return <button key={key} type="button" className="habit-day" aria-pressed={key===date}
    aria-label={formats.full.format(day)} aria-current={key===today?'date':undefined}
    data-future={key>today} onClick={()=>{onDate(key); if(expanded)setExpanded(false);}}>
    {weekly && <span>{formats.weekday.format(day).slice(0,1)}</span>}
    <strong>{day.getDate()}</strong>
    {key<=today && save.perfectDays?.includes(key) ? <i className="day-star" aria-hidden>★</i> : progress && <span data-progress={progress} aria-hidden="true" className="habit-today-dot" />}
  </button>;
  };

  return <>
    <HeaderSlot><header className="page-top-bar task-workspace-header habit-workspace-header">
      <h1>{selectedLabel.map(({ type, value }, i) => type === 'day'
        ? <span className="habit-header-day" key={i}>{value}</span>
        : value)}</h1>
      <div className="task-header-actions">
        {date!==today ? <button type="button" className="habit-return" aria-label={de?'Heute':'Today'} onClick={()=>{onDate(today);setExpanded(false)}}>
          <FilledIcon name="undo" />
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
        {(expanded||closingGrid) && <MonthGrid month={month} setMonth={setMonth} de={de} renderDay={key=>dayButton(key,false)}/>}
      </div></div>
      <div className="habit-calendar-reveal habit-week-reveal" inert={expanded}><div>
        <div className="habit-weeks" ref={weeks} onKeyDown={event => {
          if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
          event.preventDefault();
          onDate(shiftDate(date, event.key === 'ArrowLeft' ? -7 : 7));
        }}>
          {[-1, 0, 1].map(offset => (
            <div className="habit-calendar-grid habit-week" key={offset} inert={offset !== 0}>
              {Array.from({length:7}, (_,i) => dayButton(shiftDate(weekStart, offset * 7 + i), true))}
            </div>
          ))}
        </div>
      </div></div>
    </section>
  </>;
}

export function MonthGrid({month,setMonth,de,renderDay}:{
  month:string;setMonth:(month:string)=>void;de:boolean;renderDay:(date:string)=>React.ReactNode;
}){
  const locale=de?'de-DE':'en-GB';
  const weekday=(day:string)=>toDate(day).toLocaleDateString(locale,{weekday:'short'});
  const monthDate=toDate(month);
  const monthCount=new Date(monthDate.getFullYear(),monthDate.getMonth()+1,0).getDate();
  const changeMonth=(by:number)=>setMonth(keyFor(new Date(monthDate.getFullYear(),monthDate.getMonth()+by,1,12)));
  return <>
        <div className="habit-month-heading">
          <button type="button" aria-label={de?'Vorheriger Monat':'Previous month'} onClick={()=>changeMonth(-1)}><ChevronLeft size={18}/></button>
          <h2>{monthDate.toLocaleDateString(locale,{month:'long',year:'numeric'})}</h2>
          <button type="button" aria-label={de?'Nächster Monat':'Next month'} onClick={()=>changeMonth(1)}><ChevronRight size={18}/></button>
        </div>
        <div className="habit-calendar-grid habit-weekdays">
          {Array.from({length:7},(_,i)=><span key={i}>{weekday(shiftDate(month,i-mondayOffset(month))).replace(/\.$/,'').slice(0,2)}</span>)}
        </div>
        <div className="habit-calendar-grid habit-month-days">
          {Array.from({length:mondayOffset(month)},(_,i)=><span key={`gap-${i}`}/>)}
          {Array.from({length:monthCount},(_,i)=>renderDay(shiftDate(month,i)))}
        </div>
  </>;
}
