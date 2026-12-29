import { TimeOfDayIcon } from './TimeOfDayIcon';
import { getTimeOfDayLabel } from '../i18n/translations';
import { HeaderSlot } from './HeaderSlot';
import { HabitArt } from './HabitArt';
import { FilledIcon } from './FilledIcon';
import { MerlinDialogue } from './MerlinDialogue';
import { TaskChecklist } from './TaskFormFields';
import { useEffect, useState, type ReactNode } from 'react';
import { Check, Search, Weight } from 'lucide-react';
import { TaskPriorityBadge } from './PixelWorkspace';
import { favoredTask, inferDomain, shiftDate, today } from '../engine/game';
import type { HeroSave, TodoItem } from '../types/arcana';

export const effortLabels = { varies:['Variiert','Varies'], light:['Leicht','Light'], medium:['Mittel','Medium'], heavy:['Hoch','Heavy'] } as const;

export function TodoWorkspace({save,onAdd,onEdit,onComplete,onToggleStep,settings}: {
  save:HeroSave;onAdd:()=>void;onEdit:(todo:TodoItem)=>void;onComplete:(id:string)=>void;onToggleStep:(id:string,index:number)=>void;settings:ReactNode;
}) {
  const de=save.language==='de';
  const lang=de?0:1;
  const [status,setStatus]=useState('unfinished');
  const [sort,setSort]=useState('due');
  const [range,setRange]=useState('all');
  const [effort,setEffort]=useState('all');
  const [searchOpen,setSearchOpen]=useState(false);
  const [query,setQuery]=useState('');
  const [stack,setStack]=useState(false);
  const [recentlyChecked, setRecentlyChecked] = useState<string[]>([]);
  useEffect(() => {
    if (!recentlyChecked.length) return;
    const timer = window.setTimeout(() => setRecentlyChecked([]), 650);
    return () => clearTimeout(timer);
  }, [recentlyChecked]);
  const allClear = status === 'unfinished' && range === 'all' && effort === 'all' &&
    !query.trim() && save.todos.every(todo => todo.done && !recentlyChecked.includes(todo.id));
  const date=today();
  const favor=favoredTask(save,date);
  const blessed=(todo:HeroSave['todos'][number])=>!todo.done && favor==='todo:'+todo.id;
  const todos=save.todos.filter(todo => {
    if (todo.skippedDates?.includes(date)) return false;
    const justChecked = status === 'unfinished' && recentlyChecked.includes(todo.id);
    if (!justChecked && status !== 'all' && todo.done !== (status === 'done')) return false;
    if (effort!=='all' && (todo.effort ?? 'varies')!==effort) return false;
    if (range==='today' && todo.dueDate!==date || range==='week' && (!todo.dueDate || todo.dueDate<date || todo.dueDate>shiftDate(date,6))
      || range==='undated' && todo.dueDate || range==='overdue' && (!todo.dueDate || todo.dueDate>=date)) return false;
    return todo.title.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase());
  }).sort((a,b)=>Number(blessed(b))-Number(blessed(a)) || Number(a.snoozedOn===date)-Number(b.snoozedOn===date) || (sort==='title' ? a.title.localeCompare(b.title,save.language)
    : sort==='priority' ? (a.priority ?? 'B').localeCompare(b.priority ?? 'B')
      : (a.dueDate || '9999').localeCompare(b.dueDate || '9999')));
  const dateLabel=(value:string)=>new Date(`${value}T12:00:00`).toLocaleDateString(de?'de-DE':'en-GB',{day:'numeric',month:'short'});
  return <section className="todo-workspace">
    <HeaderSlot><header className="page-top-bar task-workspace-header todo-workspace-header">
      <h1>{de?'Aufgaben':'To-Dos'}</h1>
      <div className="task-header-actions">
        <button type="button" aria-label={de?'Aufgabe hinzufügen':'Add to-do'} onClick={onAdd}><FilledIcon name="plus" /></button>
        <button type="button" aria-label={de?'Aufgabenoptionen':'Task options'} aria-expanded={stack} onClick={()=>setStack(!stack)}><FilledIcon name="layers" size={19} /></button>
        <button type="button" aria-label={de?'Aufgaben suchen':'Search tasks'} className="todo-search-toggle" aria-expanded={searchOpen}
          onClick={()=>{setSearchOpen(!searchOpen);if(searchOpen)setQuery('');}}><FilledIcon name="search" size={19} /></button>
      </div>
    </header></HeaderSlot>
    {searchOpen && <input className="todo-search" type="search" autoFocus aria-label={de?'Aufgaben suchen':'Search tasks'}
      placeholder={de?'Aufgaben suchen':'Search tasks'} value={query} onChange={event=>setQuery(event.target.value)} />}
    <div className="todo-filter-strip" role="group" aria-label={de?'Aufgabenfilter':'Task filters'}>
      <label><span aria-hidden="true">●</span><select aria-label={de?'Status':'Status'} value={status} onChange={event=>{ setRecentlyChecked([]); setStatus(event.target.value); }}>
        <option value="unfinished">{de?'Offen':'Unfinished'}</option><option value="all">{de?'Alle Aufgaben':'All tasks'}</option><option value="done">{de?'Erledigt':'Completed'}</option>
      </select></label>
      <label><FilledIcon name="calendar" size={15} /><select aria-label={de?'Sortierung':'Sort by'} value={sort} onChange={event=>setSort(event.target.value)}>
        <option value="due">{de?'Nach Fälligkeit':'Sorted by Due date'}</option><option value="title">{de?'Nach Titel':'Sorted by title'}</option><option value="priority">{de?'Nach Priorität':'Sorted by priority'}</option>
      </select></label>
      <label><select aria-label={de?'Zeitraum':'Range'} value={range} onChange={event=>setRange(event.target.value)}>
        <option value="all">{de?'Zeitraum':'Range'}</option><option value="today">{de?'Heute':'Today'}</option><option value="week">{de?'Nächste 7 Tage':'Next 7 days'}</option><option value="overdue">{de?'Überfällig':'Overdue'}</option><option value="undated">{de?'Ohne Datum':'Undated'}</option>
      </select></label>
      <label><select aria-label={de?'Aufwand':'Effort'} value={effort} onChange={event=>setEffort(event.target.value)}>
        <option value="all">{de?'Aufwand':'Effort'}</option>{Object.entries(effortLabels).map(([key,label])=><option key={key} value={key}>{label[lang]}</option>)}
      </select></label>
    </div>
    {stack && settings}
    {todos.length ? <ul className="todo-flat-list">{todos.map(todo=><li key={todo.id}><div className="todo-flat-row" data-favored={blessed(todo)} data-done={todo.done}>
      <button type="button" className="todo-row-edit" onClick={()=>onEdit(todo)}>
        <HabitArt title={todo.title} domain={todo.domain ?? inferDomain(todo.title)} />
        <span className="min-w-0 flex-1">
          <span className="todo-row-title compact-task-title">{todo.title}</span>
          <span className="task-row-meta">
            {blessed(todo) && <b className="favor-extra">✦ +50%</b>}
            <TaskPriorityBadge priority={todo.priority ?? 'B'} label={de?'Priorität':'Priority'} />
            {todo.timeOfDay && todo.timeOfDay !== 'any' && (
              <span role="img" aria-label={getTimeOfDayLabel(todo.timeOfDay, save.language)}>
                <TimeOfDayIcon slot={todo.timeOfDay} />
              </span>
            )}
            <Weight size={12} aria-hidden="true"/>
            <span>{effortLabels[todo.effort ?? 'varies'][lang]}{todo.dueDate && <> · {dateLabel(todo.dueDate)}</>}{todo.dueTime && ` · ${todo.dueTime}`}{todo.repeat && " ↻"}</span>
          </span>
        </span>
      </button>
      <button type="button" className="todo-row-check" disabled={todo.done || (!!todo.repeat && todo.dueDate>date)} aria-label={todo.done ? (de?`${todo.title} erledigt`:`${todo.title} completed`) : (de?`${todo.title} erledigen`:`Complete ${todo.title}`)}
        onClick={() => {
          setRecentlyChecked(current => current.includes(todo.id) ? current : [...current, todo.id]);
          onComplete(todo.id);
        }}><span>{todo.done && <Check size={12} className={recentlyChecked.includes(todo.id) ? 'animate-check-pop' : undefined}/>}</span></button>
      </div>
      {todo.steps && todo.steps.length > 0 && <TaskChecklist steps={todo.steps} de={de} onToggle={index=>onToggleStep(todo.id,index)} />}
    </li>)}</ul> : allClear ? (
      <EmptyTodos de={de} completed={save.todos.length > 0} onAdd={onAdd}/>
    ) : <p className="todo-workspace-empty">{de?'Keine Aufgaben in dieser Ansicht.':'No tasks in this view.'}</p>}
  </section>;
}

function EmptyTodos({de,completed,onAdd}:{de:boolean;completed:boolean;onAdd:()=>void}) {
  const [hidden,setHidden] = useState(() => {
    try { return localStorage.getItem('arcana-todo-tip-dismissed') === 'yes'; }
    catch { return false; }
  });
  const [ready,setReady] = useState(false);
  const text = de
    ? 'Du kannst eine Aufgabe auch **ohne Frist** anlegen. Wenn du weißt, wann du Zeit dafür hast, ergänze das Datum über „Bearbeiten“.'
    : 'Have a task in mind? **Leave the deadline blank** for now. When you’re ready, tap Edit to give it a date.';
  return <div className="todo-empty">
    <div className="todo-empty-main">
      <div className="todo-empty-icon"><FilledIcon name="todos" size={32}/></div>
      <h2>{completed ? (de?'Alles erledigt':'All clear') : (de?'Noch keine Aufgaben':'No todos yet')}</h2>
      <p>{de?'Eine Sache, die du erledigen möchtest.':'One thing you want to finish.'}</p>
      <button onClick={onAdd}>{de?'Aufgabe erstellen':'Create a todo'}</button>
    </div>
    {!hidden && <MerlinDialogue key={text} text={text} onReveal={() => setReady(true)}>
      <button disabled={!ready} onClick={()=>{
        setHidden(true);
        try { localStorage.setItem('arcana-todo-tip-dismissed','yes'); } catch { /* Session only */ }
      }}>{de?'Verstanden':'Got it'}</button>
    </MerlinDialogue>}
  </div>;
}
