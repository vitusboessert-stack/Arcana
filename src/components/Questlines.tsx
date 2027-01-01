import {settleTaskStake} from '../engine/taskExtras';
import {TaskOption,PriorityPicker,RepeatFields,StakeFields,useTaskFormExtras} from './TaskFormFields';
import {useState,type ReactNode} from 'react';
import {DeadlineField,IconField,TaskSymbol} from './TaskPickers';
import {FilledIcon} from './FilledIcon';
import {LIFE_DOMAINS,type TaskPriority,type HabitRhythm,type HeroSave,type LifeDomain,type TodoItem} from '../types/arcana';
import {createProject} from '../engine/camp';
import {today,shiftDate} from '../engine/game';
import {availableStep,milestones,prize,type Questline} from '../engine/questlines';
import {getDomainLabel} from '../i18n/translations';
import {CompanionMotionSheet} from './CompanionMotionSheet';
import './questlines.css';


type Props={save:HeroSave;update:(fn:(s:HeroSave)=>void)=>void};
function Rewards({count,percent,domain,de}:{count:number;percent:number;domain:LifeDomain;de:boolean}){
  return <div className="ql-rewards">{milestones.map(mark=>{
    const r=prize(mark,count);
    return <div key={mark} data-earned={percent>=mark}>
      <b>{mark}%</b>
      <span>{mark===75?(de?'Kleine Truhe · ':'Small chest · '):''}
      {r.skill?r.skill+' '+getDomainLabel(domain,de?'de':'en')+' XP':(r.xp?r.xp+' XP + ':'')+r.gold+' Gold'}</span>
      {percent>=mark?<FilledIcon name="checkCircle" size={15}/>:mark===100?<FilledIcon name="trophy" size={15}/>:null}
    </div>;
  })}</div>;
}

function NewProject({save,update,close,created}:Props & {close:()=>void;created:(id:string)=>void}){
  const de=save.language==='de';
  const [name,setName]=useState('');
  const [icon,setIcon]=useState('Castle');
  const [deadline,setDeadline]=useState(shiftDate(today(),7));
  const [domain,setDomain]=useState<LifeDomain>('Knowledge');
  const [ids,setIds]=useState<string[]>([]);
  const fields=useTaskFormExtras();
  const [priority,setPriority]=useState<TaskPriority>('B');
  const [rhythm,setRhythm]=useState<HabitRhythm|'none'>('none');
  const [everyDays,setEveryDays]=useState(2);
  const [weekdays,setWeekdays]=useState([1,2,3,4,5]);
  const [draft,setDraft]=useState('');
  const [steps,setSteps]=useState<{id:number;title:string}[]>([]);
  function commitStep(){
    if(draft.trim())setSteps(current=>[...current,{id:(current.at(-1)?.id??0)+1,title:draft.trim()}]);
    setDraft('');
  }
  const eligible=save.todos.filter(t=>availableStep(save,t));
  const titles=[...steps.map(step=>step.title.trim()),draft.trim()].filter(Boolean);
  const count=titles.length+ids.length;
  const title=de?'Neues Projekt':'New questline';
  return <CompanionMotionSheet className="task-details companion-sheet ql-sheet" label={title} onClose={close}>
    {dismiss=><form className="ql-form" onSubmit={e=>{
      e.preventDefault();
      let id:string|undefined;
      update(s=>{id=createProject(s,{name,description:fields.description.trim(),icon:icon||'magic',domain,deadline,priority,
        repeat:rhythm==='none'?undefined:{rhythm,everyDays,weekdays,anchor:Number(deadline.slice(-2))}},
        ids,titles,fields.data().stakeChoice)});
      if(id) dismiss(()=>created(id!));
    }}>
      <div className="td-handle"/>
      <header><h2>{title}</h2><button type="button" data-sheet-close aria-label={de?'Schließen':'Close'} onClick={()=>dismiss()}/></header>
      <div className="ql-editor">
        <div className="ql-title">
          <IconField value={icon} onChange={setIcon} de={de}/>
          <input required aria-label={de?'Projektname':'Project name'} placeholder={de?'Projektname':'Project name'} maxLength={70} value={name} onChange={e=>setName(e.target.value)}/>
        </div>
        <input aria-label={de?'Beschreibung':'Description'} placeholder={de?'Beschreibung hinzufügen':'Add a description'}
          value={fields.description} onChange={e=>fields.setDescription(e.target.value)}/>
        {steps.map(({id,title},i)=><div className="ql-step" key={id}>
          <div className="task-step-field">
            <input value={title} maxLength={70} aria-label={(de?'Schritt ':'Step ')+(i+1)}
              onChange={e=>setSteps(steps.map(step=>step.id===id?{id,title:e.target.value}:step))}
              onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();e.currentTarget.blur()}}}/>
            <button type="button" aria-label={de?'Schritt entfernen':'Remove step'} onClick={()=>setSteps(steps.filter(step=>step.id!==id))}><FilledIcon name="close" size={14}/></button>
          </div>
        </div>)}
        <label className="task-create-step"><FilledIcon name="plus" size={15}/>
          <input placeholder={de?'Schritt hinzufügen':'Add step'} aria-label={de?'Schritt hinzufügen':'Add step'}
            value={draft} maxLength={70} enterKeyHint="next" onChange={e=>setDraft(e.target.value)}
            onBlur={commitStep} onKeyDown={e=>{
              if(e.key==='Enter'&&!e.nativeEvent.isComposing){e.preventDefault();commitStep()}
            }}/>
        </label>
      </div>
      <div className="task-form">
        <div className="task-create-options">
          <div className="task-option-row"><span>{de?'Frist':'Deadline'}</span><DeadlineField required value={deadline} onChange={setDeadline} de={de}/></div>
          <TaskOption label="Skill"><select value={domain} onChange={e=>setDomain(e.target.value as LifeDomain)}>
            {LIFE_DOMAINS.map(d=><option key={d} value={d}>{getDomainLabel(d,de?'de':'en')}</option>)}
          </select></TaskOption>
          <PriorityPicker de={de} value={priority} onChange={setPriority}/>
          <RepeatFields optional de={de} {...{rhythm,setRhythm,everyDays,setEveryDays,weekdays,setWeekdays}}/>
          <StakeFields fields={fields} save={save} de={de} editable/>
        </div>
      </div>
      {eligible.length>0 && <details className="ql-existing"><summary>{de?'Bestehende Aufgaben':'Existing tasks'} · {ids.length}</summary>
        <fieldset>{eligible.map(t=><label key={t.id}><input type="checkbox" checked={ids.includes(t.id)}
          onChange={e=>setIds(e.target.checked?[...ids,t.id]:ids.filter(id=>id!==t.id))}/>{t.title}</label>)}</fieldset>
        <small>{de?'Neue Aufgaben erhalten die Projektfrist. Bestehende behalten ihre Frist.':'New tasks use the project deadline. Existing deadlines stay unchanged.'}</small>
      </details>}
      {count>=2?<details className="ql-existing"><summary>{de?'Belohnungen':'Rewards'}</summary>
        <Rewards count={count} percent={0} domain={domain} de={de}/></details>:<small>{de?'Mindestens zwei Aufgaben auswählen oder hinzufügen.':'Select or add at least two tasks.'}</small>}
      <button className="tp-save" disabled={!name.trim()||count<2}>{de?'Projekt starten':'Start questline'} · {count}</button>
    </form>}
  </CompanionMotionSheet>;
}

export function Questlines({save,update,rows,renderRow,status,filtered,query,reset}:Props & {
  rows:TodoItem[];renderRow:(t:TodoItem)=>ReactNode;status:string;filtered:boolean;query:string;reset:()=>void
}){
  const de=save.language==='de';
  const [editing,setEditing]=useState(false);
  const [open,toggle]=useState('');
  const [confirm,ask]=useState('');
  function card(p:Questline){
    const tasks=rows.filter(t=>p.steps.some(step=>step.id===t.id));
    const match=p.name.toLowerCase().includes(query.toLowerCase());
    if(filtered && !tasks.length && !(query && match && p.completedOn))return null;
    if(status==='unfinished' && p.completedOn || status==='done' && !p.completedOn && !tasks.length)return null;

    const count=p.steps.length;
    const done=p.steps.filter(s=>s.done).length;
    const percent=Math.floor(done*100/count);
    const expanded=open===p.id || (!!query && open!=='closed:'+p.id);
    return <article className="ql-card" key={p.id}>
      <button className="ql-top" aria-expanded={expanded} onClick={()=>{toggle(expanded?'closed:'+p.id:p.id);ask('')}}>
        <i>{p.completedOn?<FilledIcon name="trophy"/>:<TaskSymbol icon={p.icon}/>}</i><span><strong>{p.name}</strong>
        <small>{getDomainLabel(p.domain,de?'de':'en')} · <time className={!p.completedOn && p.deadline<today()?'ql-late':''}>
          {new Date(p.deadline+'T12:00').toLocaleDateString(de?'de-DE':'en-GB',{day:'numeric',month:'short'})}</time></small></span>
        <span className="ap-progress">{done} {de?'von':'of'} {count} {de?'Schritten':'steps'}<progress max={count} value={done}/><FilledIcon name="chevron" size={15}/></span>
      </button>
      <div className="ql-fold" inert={!expanded}><div>
        {p.description && <p className="ql-description">{p.description}</p>}
        <ul className="todo-flat-list">{tasks.map(renderRow)}
          {p.steps.filter(step=>step.done && !tasks.some(t=>t.id===step.id)).map(step=>
            <li className="ql-done" key={step.id}><FilledIcon name="checkCircle" size={16}/>{step.title}</li>)}
        </ul>
        <details className="ql-prizes"><summary>{de?"Belohnungen":"Rewards"}</summary>
          <Rewards count={count} percent={percent} domain={p.domain} de={de}/>
        </details>
        {!p.completedOn && <div className="ql-actions">{confirm===p.id?
          <><span>{de?'Aufgaben bleiben erhalten.':'Tasks will be kept.'}</span>
          <button onClick={()=>ask('')} aria-label={de?'Abbrechen':'Cancel'}><FilledIcon name="close" size={16}/></button>
          <button onClick={()=>update(s=>{const active=s.questlines?.find(q=>q.id===p.id);if(active)settleTaskStake(s,active,active.deadline>=today());s.questlines=s.questlines?.filter(q=>q.id!==p.id)})}>{de?'Auflösen':'Disband'}</button></>:
          <button onClick={()=>ask(p.id)}>{de?'Projekt auflösen':'Disband questline'}</button>}</div>}
      </div></div>
    </article>;
  }
  return <div className="ql-list">
    <button className="ql-new" onClick={()=>setEditing(true)}><FilledIcon name="plus" size={15}/>{de?'Projekt':'Questline'}</button>
    {save.questlines?.map(card)}
    {editing && <NewProject save={save} update={update} close={()=>setEditing(false)} created={id=>{reset();toggle(id)}}/>}
  </div>;
}
