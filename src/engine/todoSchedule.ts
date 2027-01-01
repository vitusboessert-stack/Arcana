import type {TodoItem, TodoSchedule} from '../types/arcana';
import {dayBetween, shiftDate, today} from './game';

const days = ['sunday','monday','tuesday','wednesday','thursday','friday','saturday',
  'sonntag','montag','dienstag','mittwoch','donnerstag','freitag','samstag'];
const datePattern = new RegExp('(?:^|\\s)((?:(?:am|on)\\s+)?(?:'+days.join('|')+'|today|tomorrow|heute|morgen|übermorgen|day after tomorrow))(?=\\s|$|[,!])','i');
const timePattern = /(?:^|\s)((?:(?:um|at)\s+)?(\d{1,2})(?::([0-5]\d))?(?:\s*(uhr|am|pm))?)(?=\s|$|[,!])/gi;

export function parseTodo(text:string, base=today()) {
  const dateMatch=text.match(datePattern);
  const dateToken=dateMatch?.[1];
  const day=dateToken?.toLowerCase().replace(/^(am|on)\s+/,'');
  let date='';
  if(day) {
    const weekday=days.indexOf(day)%7;
    const offset=weekday>=0 ? (weekday-new Date(base+'T12:00:00').getDay()+7)%7
      : ['morgen','tomorrow'].includes(day)?1:['übermorgen','day after tomorrow'].includes(day)?2:0;
    date=shiftDate(base,offset);
  }
  const timeText=dateToken ? text.replace(dateToken,' ') : text;
  let time='', timeToken='';
  for(const match of timeText.matchAll(timePattern)) {
    const [,raw,h,m,unit]=match;
    const suffix=unit?.toLowerCase();
    const twelve=suffix==='am'||suffix==='pm';
    if ((unit||m||/^(at|um) /i.test(raw)) && (twelve ? +h>=1 && +h<=12 : +h<24)) {
      const hour=twelve ? +h%12+(suffix==='pm'?12:0) : +h;
      time=String(hour).padStart(2,'0')+':'+(m||'00');
      timeToken=raw.trim();
      break;
    }
  }
  return {date,dateToken,time,timeToken};
}

export function nextDue(date:string, repeat:NonNullable<TodoSchedule['repeat']>, now:string) {
  const base=date||now;
  const after=base>now?base:now;
  if(repeat.rhythm==='weekdays') {
    for(let n=1;n<=7;n++) {
      const next=shiftDate(after,n);
      if(repeat.weekdays.includes(new Date(next+'T12:00:00').getDay())) return next;
    }
    return shiftDate(after,7);
  }
  if(repeat.rhythm==='monthly') {
    const day=repeat.anchor||Number(base.slice(-2));
    const d=new Date(after+'T12:00:00');
    const inMonth=(offset:number)=>today(new Date(d.getFullYear(),d.getMonth()+offset,
      Math.min(day,new Date(d.getFullYear(),d.getMonth()+offset+1,0).getDate()),12));
    return inMonth(0)>after ? inMonth(0) : inMonth(1);
  }
  const interval=repeat.rhythm==='every'?Math.max(2,repeat.everyDays||2):1;
  return shiftDate(after,interval-dayBetween(base,after)%interval);
}

export function repeatTodo(item:TodoItem, id:string, now:string):TodoItem {
  const repeat={...item.repeat!,anchor:item.repeat?.anchor||Number((item.dueDate||now).slice(-2))};
  return {id,repeat,icon:item.icon,streak:item.streak,addedOn:now,title:item.title,description:item.description,done:false,
    dueDate:nextDue(item.dueDate,repeat,now),dueTime:item.dueTime,domain:item.domain,
    timeOfDay:item.timeOfDay,priority:item.priority,effort:item.effort,
    steps:item.steps?.map(({title})=>({title}))};
}

// A generated successor carries the completed streak. Keep it open in storage
// so daily cleanup preserves it, but show the check until its scheduled date.
export function isOverdue(todo:TodoItem, date:string):boolean {
  return !todo.done && !!todo.dueDate && todo.dueDate < date;
}

export function showTodoCheck(todo:TodoItem, date:string):boolean {
  return todo.done || (!!todo.repeat && (todo.streak??0)>0 && todo.dueDate>date);
}

export function repeatInterval(days:number,de:boolean){
  return days+' '+(de?(days===1?'Tag':'Tage'):(days===1?'day':'days'));
}
