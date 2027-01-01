import {EarlyFeather} from './TaskBonus';
import {projectFor} from '../engine/questlines';
import {TaskPicker,type PickerField,type TaskChange} from './TaskPicker';
import { StreakFlame } from './StreakFlame';
import {habitRecord,habitStatus} from '../engine/habitHistory';
import {HabitReport} from './HabitReport';
import {repeatInterval,isOverdue,showTodoCheck} from '../engine/todoSchedule';
import {MerlinFavor} from './MerlinFavor';
import { TimeOfDayIcon } from './TimeOfDayIcon';
import { useMemo, useState } from 'react';
import { FilledIcon } from './FilledIcon';
import { getDomainLabel, getTimeOfDayLabel } from '../i18n/translations';
import { favoredTask, getHabitRewardPreview, getTodoRewardPreview, getPriorityConfig, inferDomain, isHabitDue, shiftDate, today } from '../engine/game';
import type { HabitItem, TodoItem, HeroSave } from '../types/arcana';
import { CompanionMotionSheet } from './CompanionMotionSheet';
import { AchievementArt } from './AchievementArt';
import { HabitArt } from './HabitArt';
import { effortLabels } from './TodoWorkspace';
import './taskDetails.css';

export type Task = HabitItem | TodoItem;
export type TaskAction = 'pin'|'duplicate'|'archive'|'snooze'|'skip'|'edit'|'complete'|'focus'|'stake'|'notes';

export function TaskDetails({save,task,close,act,onChange,onPriority}:{
  onChange:(change:TaskChange)=>void; onPriority:(key?:string)=>void; save:HeroSave; task:Task; close:()=>void; act:(action:TaskAction)=>void;
}) {
  const [picker,openPicker]=useState<PickerField>();
  const [menu,setMenu] = useState(false);
  const lang = save.language || 'en', de = lang === 'de';
  const t = (en:string, german:string) => de ? german : en;
  const habit = 'kind' in task ? task : null;
  const bad = habit?.kind === 'bad';
  const date = today();
  const events = 'done' in task ? (task.completedOn ? [task.completedOn] : []) : bad ? task.slips : task.doneDates;
  const done = 'done' in task ? showTodoCheck(task,date) : events.includes(date);
  const priority = task.priority ?? 'B', domain = task.domain ?? inferDomain(task.title);
  const [explaining,explain]=useState(false);
  const key=(habit?'habit:':'todo:')+task.id;
  const pinned=save.dailyPriority?.date===date && save.dailyPriority.key===key;
  const blessed=favoredTask(save,date)===key && !done && !bad;
  const reward = 'kind' in task ? getHabitRewardPreview(save,priority,domain,key) : getTodoRewardPreview(save,priority,domain,task.effort,key);
  const days = Array.from({length:7},(_,i)=>shiftDate(date,i-6));
  const eligible = days.filter(d=>habit ? isHabitDue(habit,d) : d >= (task.addedOn ?? events[0] ?? date));
  const [analytics,showAnalytics]=useState(false);
  const record=useMemo(()=>habit && habitRecord(save,habit,date),[save,habit,date]);
  const states=days.map(d=>habit?habitStatus(save,habit,d,date):events.includes(d)?'active':eligible.includes(d)?'open':'off');
  const recent=states.filter(state=>state==='active').length;
  const schedule = 'kind' in task ? ({
    daily:t('Every day','Täglich'), monthly:t('Monthly','Monatlich'),
    weekdays:task.weekdays.map(day=>new Date(2023,0,1+day).toLocaleDateString(lang,{weekday:'short'})).join(', '),
    every:t('Every '+task.everyDays+' days','Alle '+task.everyDays+' Tage'),
  })[task.rhythm] : task.dueDate ? new Date(task.dueDate+'T12:00:00').toLocaleDateString(lang,{day:'numeric',month:'short'}) : t('No deadline','Ohne Frist');
  const pin = task.pinnedToBoard;
  const locked = !!task.stake || ('chainId' in task && !!task.chainId);
  return <><CompanionMotionSheet dragToClose label={task.title} className="companion-sheet task-details" onClose={close}>
    {dismiss=>{
      const run=(action:TaskAction)=>dismiss(()=>act(action));
      if(analytics && habit && record)return <HabitReport save={save} habit={habit} record={record} end={date} back={()=>showAnalytics(false)}/>;
      return <div className="td-body">
        <div className="td-handle"/>
        <header>
          <HabitArt icon={task.icon} title={task.title} domain={domain}/>
          <div><button className="td-time" onClick={()=>openPicker("time")}><TimeOfDayIcon slot={task.timeOfDay ?? "any"} />{getTimeOfDayLabel(task.timeOfDay ?? "any",lang)}</button>
          <h2>{task.title}</h2></div>
          <button aria-label={t('More actions','Weitere Aktionen')} aria-expanded={menu} className="td-more" onClick={()=>setMenu(!menu)}><FilledIcon name="more"/></button>
        </header>
        {menu && <>
          <button className="td-dismiss" aria-label={t('Close menu','Menü schließen')} onClick={()=>setMenu(false)}/>
          <div className="td-menu">
            {!bad && !done && <button onClick={()=>run('pin')}>{pin?<FilledIcon name="unpin"/>:<FilledIcon name="pin"/>}{pin?t('Unpin','Loslösen'):t('Pin to top of Camp','Im Camp anheften')}</button>}
            <button onClick={()=>run('duplicate')}><FilledIcon name="duplicate"/>{t('Duplicate','Duplizieren')}</button>
            <button disabled={locked} onClick={()=>run('archive')}><FilledIcon name="archive"/>{t('Archive','Archivieren')}</button>
            {locked && <small>{t('Finish the stake or quest first.','Schließe erst den Einsatz oder die Quest ab.')}</small>}
          </div>
        </>}
        <div className="td-tags">
          {"done" in task && isOverdue(task,date) && <button disabled={!!task.stake} className="overdue-tag" onClick={()=>openPicker('deadline')}>✦ {t("Overdue","Überfällig")}</button>}
          {blessed && <button type="button" className="favor-tag" onClick={()=>explain(true)}>✦ {t('Merlin’s Favor','Merlins Gunst')}</button>}
          {habit && <button disabled={!!habit.stake} onClick={()=>openPicker('kind')}>{bad?t('Break','Ablegen'):t('Build','Aufbauen')}</button>}
          <button disabled={!!task.stake} onClick={()=>openPicker(habit?'repeat':'deadline')}>{'done' in task && <EarlyFeather todo={task} date={date}/>}{schedule}{'done' in task && task.dueTime && ' · '+task.dueTime}</button>
          {'done' in task && !task.chainId && !projectFor(save,task.id) && <button disabled={task.done} onClick={()=>openPicker('repeat')}>↻ {task.repeat ? ({
            daily:t('Daily','Täglich'), monthly:t('Monthly','Monatlich'),
            every:repeatInterval(task.repeat.everyDays,de),
            weekdays:task.repeat.weekdays.map(day=>new Date(2023,0,1+day).toLocaleDateString(lang,{weekday:'short'})).join(', ')
          })[task.repeat.rhythm]:t('Once','Einmalig')}</button>}
          <button onClick={()=>openPicker('domain')}>{getDomainLabel(domain,lang)}</button>
          <button onClick={()=>openPicker('priority')}>{t('Priority','Priorität')} {priority}</button>
          {'done' in task && <button onClick={()=>openPicker('effort')}>{effortLabels[task.effort ?? 'varies'][de?0:1]}</button>}</div>
        {task.description && <p className="td-note">{task.description}</p>}
        <h3>{t('History','Verlauf')}{record && <button className="td-series" aria-label={t('Habit analytics','Habit-Statistik')} onClick={()=>showAnalytics(true)}><StreakFlame size={18}/>{record.current}<FilledIcon name="chevron" className="rotate-180" size={13}/></button>}</h3>
        <section className="td-history">
          <div>{days.map((d,i)=><div key={d}><i data-state={states[i]}/>
            {new Date(d+'T12:00:00').toLocaleDateString(lang,{weekday:'narrow'})}</div>)}</div>
          {habit ? <p>{recent} {bad?t('clean days','Tage ohne Rückfall'):t('completed','erledigt')} {t('in 7 days','in 7 Tagen')} · {record?.success} {t('all time','insgesamt')}</p>
            : <p>{done?t('Completed','Erledigt'):t('Open','Offen')} · {schedule}</p>}
        </section>
        {!bad && !done && <>
          <h3>{t('You’ll earn','Deine Belohnung')}<span>XP × {getPriorityConfig(priority).xpMult*(blessed?1.5:1)}</span></h3>
          <section className="td-rewards">
            <div><AchievementArt id="xp"/><strong>{reward.xp}</strong>XP</div>
            <div><AchievementArt id="coin"/><strong>{reward.gold}</strong>Gold</div>
          </section>
        </>}
        <h3>{t('Options','Optionen')}</h3>
        <section className="td-options">
          {(!done || pinned) && <button aria-pressed={pinned} onClick={()=>{onPriority(pinned?undefined:key);close()}}>
            <span style={{color:'#83e7ae'}} aria-hidden="true">★</span>
            {pinned?t('Remove priority','Priorität entfernen'):t('Make this my priority','Als Tagespriorität markieren')}
          </button>}
          {!bad && !done && !save.focus.active && <button onClick={()=>run('focus')}><FilledIcon name="timer"/>{t('Start a focus session','Fokus vorbereiten')}<FilledIcon name="next"/></button>}
          {!done && <button onClick={()=>run('stake')}><FilledIcon name="coins"/>{task.stake?t('View stake','Einsatz ansehen'):t('Add a stake','Einsatz hinzufügen')}<FilledIcon name="next"/></button>}
          <button onClick={()=>run('notes')}><FilledIcon name="notes"/>{t('Notes & steps','Notizen & Schritte')}<FilledIcon name="next"/></button>
        </section>
        <footer>
          {!done && !bad && <>
            <button onClick={()=>run('snooze')}><FilledIcon name="moon"/>{task.snoozedOn===date?t('Resume','Zurückholen'):t('Snooze','Später')}</button>
            {!locked && <button onClick={()=>run('skip')}><FilledIcon name="skip"/>{t('Skip today','Heute auslassen')}</button>}
          </>}
          <button onClick={()=>run('edit')}><FilledIcon name="edit"/>{t('Edit','Bearbeiten')}</button>
        </footer>
        <button disabled={'done' in task && !!task.repeat && task.dueDate>date && !done} className="td-complete" onClick={()=>done?dismiss():run('complete')}>
          {bad&&!done?<FilledIcon name="close"/>:<FilledIcon name="check"/>}{done?t('Close','Schließen'):bad?t('Log slip','Ausrutscher erfassen'):t('Complete','Erledigen')}{blessed && <span className="favor-mult">{de?'×1,5':'×1.5'}</span>}
        </button>
      </div>;
    }}
  </CompanionMotionSheet>
    {picker && <TaskPicker field={picker} save={save} task={task} close={()=>openPicker(undefined)} apply={onChange}/>}
    {explaining && blessed && <MerlinFavor title={task.title} de={de} close={()=>explain(false)}/>}
  </>;
}
