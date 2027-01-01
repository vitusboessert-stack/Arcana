import {DeadlineField} from './TaskPickers';
import {useState, type ReactNode} from 'react';
import {ArrowLeft, Check} from 'lucide-react';
import {FilledIcon} from './FilledIcon';
import {CompanionMotionSheet} from './CompanionMotionSheet';
import {TaskSkillIcon} from './RewardIcons';
import {TimeOfDayIcon} from './TimeOfDayIcon';
import {getDomainLabel,getTimeOfDayLabel} from '../i18n/translations';
import {getPriorityConfig,getTodoRewardPreview,inferDomain,today} from '../engine/game';
import type {HeroSave,HabitRhythm} from '../types/arcana';
import type {Task} from './TaskDetails';
import {effortLabels} from './TodoWorkspace';

export type PickerField='repeat'|'deadline'|'domain'|'priority'|'effort'|'kind'|'time';
export type TaskChange=(item:Task)=>void;

export function TaskPicker({field,save,task,close,apply}:{
  field:PickerField; save:HeroSave; task:Task; close:()=>void; apply:(change:TaskChange)=>void;
}) {
  const lang=save.language||'en', de=lang==='de';
  const t=(en:string,german:string)=>de?german:en;
  const title={
    repeat:t('Repeat','Wiederholung'),deadline:t('Deadline','Fälligkeit'),
    domain:t('Skill','Fähigkeit'),priority:t('Priority','Priorität'),
    effort:t('Effort','Aufwand'),kind:t('Habit type','Gewohnheitstyp'),time:t('Time of day','Tageszeit')
  }[field];
  const todo='done' in task?task:null;
  const schedule='kind' in task?task:task.repeat;
  const [rhythm,setRhythm]=useState<HabitRhythm|'none'>(schedule?.rhythm??'none');
  const [interval,setIntervalDays]=useState(Math.max(2,schedule?.everyDays??2));
  const [days,setDays]=useState(schedule?.weekdays??[]);
  const [date,setDate]=useState(todo?.dueDate??'');
  const [time,setTime]=useState(todo?.dueTime??'');
  const [domain,setDomain]=useState(task.domain??inferDomain(task.title));
  const [priority,setPriority]=useState(task.priority??'B');
  const [effort,setEffort]=useState(todo?.effort??'varies');
  const [kind,setKind]=useState('kind' in task?task.kind:'good');
  const [slot,setSlot]=useState(task.timeOfDay??'any');
  const change:TaskChange=item=>{
    switch(field){
      case 'time': item.timeOfDay=slot; break;
      case 'domain': item.domain=domain; break;
      case 'priority': item.priority=priority; break;
      case 'effort': if('done' in item)item.effort=effort; break;
      case 'kind':
        if('kind' in item && !item.stake){
          item.kind=kind;
          if(kind==='bad')item.minimalGoal=undefined;
        }
        break;
      case 'deadline':
        if('done' in item && !item.stake){
          const deadline=date || (time || item.repeat?today():'');
          if(item.repeat && item.dueDate!==deadline)item.repeat={...item.repeat,anchor:undefined};
          item.dueDate=deadline;
          item.dueTime=time||undefined;
        }
        break;
      case 'repeat':
        if(rhythm==='none'){
          if('done' in item && !item.done && !item.chainId)item.repeat=undefined;
          break;
        }
        const repeat={rhythm,everyDays:interval,weekdays:days};
        if('kind' in item){
          if(!item.stake)Object.assign(item,repeat);
        } else if(!item.done && !item.chainId){
          item.repeat={...repeat,anchor:item.repeat?.anchor};
          item.dueDate ||= today();
        }
    }
  };
  function option(id:string,label:string,selected:boolean,choose:()=>void,info?:string,icon?:ReactNode){
    return <button className="tp-choice" key={id} aria-pressed={selected} onClick={choose}>
      {icon && <i>{icon}</i>}<span>{label}{info && <small>{info}</small>}</span>{selected && <Check size={18}/>}
    </button>;
  }
  return <CompanionMotionSheet label={title} className="task-details companion-sheet task-picker" onClose={close}>
    {dismiss=><div className="tp-body">
      <div className="td-handle"/>
      <header><button data-sheet-autofocus aria-label={t('Back','Zurück')} onClick={()=>dismiss()}><ArrowLeft size={19}/></button><h2>{title}</h2></header>
      {field==='domain' && (['Knowledge','Strength','Discipline','Mindfulness'] as const).map(d=>
        option(d,getDomainLabel(d,lang),domain===d,()=>setDomain(d),'Lv. '+save.skillTree.domainLevel[d],<TaskSkillIcon domain={d} label={getDomainLabel(d,lang)}/>))}
      {field==='priority' && (['A','B','C'] as const).map(p=>
        option(p,title+' '+p,priority===p,()=>setPriority(p),'XP × '+getPriorityConfig(p).xpMult))}
      {field==='effort' && (['varies','light','medium','heavy'] as const).map(e=>{
        const reward=getTodoRewardPreview(save,priority,domain,e,'todo:'+task.id);
        return option(e,effortLabels[e][de?0:1],effort===e,()=>setEffort(e),reward.xp+' XP · '+reward.gold+' Gold');
      })}
      {field==='time' && (['morning','day','evening','any'] as const).map(s=>
        option(s,getTimeOfDayLabel(s,lang),slot===s,()=>setSlot(s),undefined,<TimeOfDayIcon slot={s}/>))}
      {field==='kind' && <>
        {option('good',t('Build a habit','Aufbauen'),kind==='good',()=>setKind('good'),t('Check off each completion','Jeden Abschluss abhaken'),<FilledIcon name="checkCircle"/>)}
        {option('bad',t('Break a habit','Ablegen'),kind==='bad',()=>setKind('bad'),t('Track clean days and slips','Erfolgreiche Tage und Ausrutscher erfassen'),<FilledIcon name="shield"/>)}
      </>}
      {field==='deadline' && <>
        <label>{t('Date','Datum')}<DeadlineField value={date} de={de} onChange={setDate} required={!!todo?.repeat}/></label>
        <label>{t('Time','Uhrzeit')}<input type="time" value={time} onChange={e=>setTime(e.target.value)}/></label>
        {!todo?.repeat && <button onClick={()=>{setDate('');setTime('')}}>{t('Clear deadline','Frist entfernen')}</button>}
      </>}
      {field==='repeat' && <>
        {todo && option('none',t('Once','Einmalig'),rhythm==='none',()=>setRhythm('none'))}
        {option('daily',t('Every day','Täglich'),rhythm==='daily',()=>setRhythm('daily'))}
        {option('every',t('Every '+interval+' days','Alle '+interval+' Tage'),rhythm==='every',()=>setRhythm('every'))}
        {rhythm==='every' && <div className="tp-days">{[2,3,4,5,6,7].map(n=><button key={n} aria-pressed={interval===n} onClick={()=>setIntervalDays(n)}>{n}</button>)}</div>}
        {option('weekdays',t('Days of the week','Wochentage'),rhythm==='weekdays',()=>setRhythm('weekdays'))}
        {rhythm==='weekdays' && <div className="tp-days">{[1,2,3,4,5,6,0].map(n=>
          <button key={n} aria-pressed={days.includes(n)} onClick={()=>setDays(days.includes(n)?days.filter(d=>d!==n):[...days,n])}>
            {new Date(2023,0,1+n).toLocaleDateString(lang,{weekday:'short'}).slice(0,2)}
          </button>)}</div>}
        {option('monthly',t('Monthly','Monatlich'),rhythm==='monthly',()=>setRhythm('monthly'))}
      </>}
      <button className="tp-save" disabled={field==='repeat' && rhythm==='weekdays' && !days.length}
        onClick={()=>dismiss(()=>apply(change))}>{t('Save','Speichern')}</button>
    </div>}
  </CompanionMotionSheet>;
}
