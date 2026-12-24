import { useState } from 'react';
import { Archive, Check, ChevronRight, Copy, Ellipsis, Flame, Moon, Pencil, Pin, PinOff, SkipForward, Timer, FileText, Coins, X } from 'lucide-react';
import { getDomainLabel, getTimeOfDayLabel } from '../i18n/translations';
import { getHabitRewardPreview, getTodoRewardPreview, getPriorityConfig, inferDomain, isHabitDue, shiftDate, today } from '../engine/game';
import type { HabitItem, TodoItem, HeroSave } from '../types/arcana';
import { CompanionMotionSheet } from './CompanionMotionSheet';
import { AchievementArt } from './AchievementArt';
import { HabitArt } from './HabitArt';
import { effortLabels } from './TodoWorkspace';
import './taskDetails.css';

export type Task = HabitItem | TodoItem;
export type TaskAction = 'pin'|'duplicate'|'archive'|'snooze'|'skip'|'edit'|'complete'|'focus'|'stake'|'notes';

export function TaskDetails({save,task,close,act}:{
  save:HeroSave; task:Task; close:()=>void; act:(action:TaskAction)=>void;
}) {
  const [menu,setMenu] = useState(false);
  const lang = save.language || 'en', de = lang === 'de';
  const t = (en:string, german:string) => de ? german : en;
  const habit = 'kind' in task ? task : null;
  const bad = habit?.kind === 'bad';
  const date = today();
  const events = 'done' in task ? (task.completedOn ? [task.completedOn] : []) : bad ? task.slips : task.doneDates;
  const done = 'done' in task ? task.done : events.includes(date);
  const priority = task.priority ?? 'B', domain = task.domain ?? inferDomain(task.title);
  const reward = 'kind' in task ? getHabitRewardPreview(save,priority,domain) : getTodoRewardPreview(save,priority,domain,task.effort);
  const days = Array.from({length:7},(_,i)=>shiftDate(date,i-6));
  const eligible = days.filter(d=>habit ? isHabitDue(habit,d) : d >= (task.addedOn ?? events[0] ?? date));
  const recent = days.filter(d=>events.includes(d)).length;
  const schedule = 'kind' in task ? ({
    daily:t('Every day','Täglich'), monthly:t('Monthly','Monatlich'),
    weekdays:task.weekdays.map(day=>new Date(2023,0,1+day).toLocaleDateString(lang,{weekday:'short'})).join(', '),
    every:t('Every '+task.everyDays+' days','Alle '+task.everyDays+' Tage'),
  })[task.rhythm] : task.dueDate ? new Date(task.dueDate+'T12:00:00').toLocaleDateString(lang,{day:'numeric',month:'short'}) : t('No deadline','Ohne Frist');
  const pin = task.pinnedToBoard;
  const locked = !!task.stake || ('chainId' in task && !!task.chainId);
  return <CompanionMotionSheet label={task.title} className="companion-sheet task-details" onClose={close}>
    {dismiss=>{
      const run=(action:TaskAction)=>dismiss(()=>act(action));
      return <div className="td-body">
        <div className="td-handle"/>
        <header>
          <HabitArt title={task.title} domain={domain}/>
          <div><button className="td-time" onClick={()=>run('edit')}>{getTimeOfDayLabel(task.timeOfDay ?? 'any',lang)} <ChevronRight/></button>
          <h2>{task.title}</h2></div>
          <button aria-label={t('More actions','Weitere Aktionen')} aria-expanded={menu} className="td-more" onClick={()=>setMenu(!menu)}><Ellipsis/></button>
        </header>
        {menu && <>
          <button className="td-dismiss" aria-label={t('Close menu','Menü schließen')} onClick={()=>setMenu(false)}/>
          <div className="td-menu">
            {!bad && !done && <button onClick={()=>run('pin')}>{pin?<PinOff/>:<Pin/>}{pin?t('Unpin','Loslösen'):t('Pin to top of Camp','Im Camp anheften')}</button>}
            <button onClick={()=>run('duplicate')}><Copy/>{t('Duplicate','Duplizieren')}</button>
            <button disabled={locked} onClick={()=>run('archive')}><Archive/>{t('Archive','Archivieren')}</button>
            {locked && <small>{t('Finish the stake or quest first.','Schließe erst den Einsatz oder die Quest ab.')}</small>}
          </div>
        </>}
        <div className="td-tags"><span>{schedule}</span><span>{getDomainLabel(domain,lang)}</span><span>{t('Priority','Priorität')} {priority}</span>
          {'done' in task && <span>{effortLabels[task.effort ?? 'varies'][de?0:1]}</span>}</div>
        {task.description && <p className="td-note">{task.description}</p>}
        <h3>{t('History','Verlauf')}{habit && !bad && <span><Flame/>{habit.streak}</span>}</h3>
        <section className="td-history">
          <div>{days.map(d=><div key={d}><i data-state={events.includes(d)?(bad?'slip':'active'):eligible.includes(d)?'open':'off'}/>
            {new Date(d+'T12:00:00').toLocaleDateString(lang,{weekday:'narrow'})}</div>)}</div>
          {habit ? <p>{recent} / {eligible.length} {bad?t('slips','Ausrutscher'):t('completed','erledigt')} · {events.length} {t('all time','insgesamt')}</p>
            : <p>{done?t('Completed','Erledigt'):t('Open','Offen')} · {schedule}</p>}
        </section>
        {!bad && !done && <>
          <h3>{t('You’ll earn','Deine Belohnung')}<span>XP × {getPriorityConfig(priority).xpMult}</span></h3>
          <section className="td-rewards">
            <div><AchievementArt id="xp"/><strong>{reward.xp}</strong>XP</div>
            <div><AchievementArt id="coin"/><strong>{reward.gold}</strong>Gold</div>
          </section>
        </>}
        <h3>{t('Options','Optionen')}</h3>
        <section className="td-options">
          {!bad && !done && !save.focus.active && <button onClick={()=>run('focus')}><Timer/>{t('Start a focus session','Fokus vorbereiten')}<ChevronRight/></button>}
          {!done && <button onClick={()=>run('stake')}><Coins/>{task.stake?t('View stake','Einsatz ansehen'):t('Add a stake','Einsatz hinzufügen')}<ChevronRight/></button>}
          <button onClick={()=>run('notes')}><FileText/>{t('Notes & steps','Notizen & Schritte')}<ChevronRight/></button>
        </section>
        <footer>
          {!done && !bad && <>
            <button onClick={()=>run('snooze')}><Moon/>{task.snoozedOn===date?t('Resume','Zurückholen'):t('Snooze','Später')}</button>
            {!locked && <button onClick={()=>run('skip')}><SkipForward/>{t('Skip today','Heute auslassen')}</button>}
          </>}
          <button onClick={()=>run('edit')}><Pencil/>{t('Edit','Bearbeiten')}</button>
        </footer>
        <button className="td-complete" onClick={()=>done?dismiss():run('complete')}>
          {bad&&!done?<X/>:<Check/>}{done?t('Close','Schließen'):bad?t('Log slip','Ausrutscher erfassen'):t('Complete','Erledigen')}
        </button>
      </div>;
    }}
  </CompanionMotionSheet>;
}
