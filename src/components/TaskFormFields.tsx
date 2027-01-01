import { useState, type ReactNode } from 'react';
import {FilledIcon} from './FilledIcon';
import { PRIORITY_CONFIG, type TaskPriority, type HabitRhythm, ITEMS, type HeroSave, type TaskExtras, type TaskFormExtras } from '../types/arcana';
import { availableStakeItems } from '../engine/taskExtras';

export function TaskOption({ label, children }: { label: string; children: ReactNode }) {
  return <label className="task-option-row"><span>{label}</span>{children}</label>;
}

export function useTaskFormExtras(initial?: TaskExtras) {
  const [icon,setIcon]=useState(initial?.icon??'');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [steps, setSteps] = useState(initial?.steps ?? []);
  const [draft, setDraft] = useState('');
  const cleanSteps = [...steps, {title:draft}].flatMap(step =>
    step.title.trim() ? [{ ...step, title:step.title.trim() }] : []);
  const [stakeKind, setStakeKind] = useState<'none' | 'gold' | 'item'>('none');
  const [gold, setGold] = useState('');
  const [itemId, setItemId] = useState('');

  const data = (): TaskFormExtras => ({
    icon:icon||undefined,
    description: description.trim(),
    steps: cleanSteps,
    stakeChoice: stakeKind === 'gold' ? { kind: 'gold', amount: Number(gold) }
      : stakeKind === 'item' ? { kind: 'item', itemId } : undefined,
  });
  return { icon,setIcon,description, setDescription, steps, setSteps, draft, setDraft, cleanSteps, stakeKind, setStakeKind, gold, setGold, itemId, setItemId, data };
}

type Fields = ReturnType<typeof useTaskFormExtras>;

export function TaskStepFields({ fields, de, limit = 12 }: { fields: Fields; de: boolean; limit?: number }) {
  const {steps,setSteps,draft,setDraft}=fields;
  function commitStep(){
    const title=draft.trim();
    if(title && steps.length<limit) setSteps(current=>[...current,{title}]);
    setDraft('');
  }
  return <>
    {steps.map(({title},i)=><div className="ql-step" key={i}>
      <div className="task-step-field">
        <input value={title} maxLength={70} aria-label={(de?'Schritt ':'Step ')+(i+1)}
          onChange={e=>setSteps(steps.map((step,j)=>j===i?{...step,title:e.target.value}:step))}
          onKeyDown={e=>{if(e.key==='Enter'&&!e.nativeEvent.isComposing){e.preventDefault();e.currentTarget.blur()}}}/>
        <button type="button" aria-label={de?'Schritt entfernen':'Remove step'} onClick={()=>setSteps(steps.filter((_,j)=>j!==i))}><FilledIcon name="close" size={14}/></button>
      </div>
    </div>)}
    {steps.length < limit && <label className="task-create-step"><FilledIcon name="plus" size={15}/>
      <input placeholder={de?'Schritt hinzufügen':'Add step'} aria-label={de?'Schritt hinzufügen':'Add step'}
        value={draft} maxLength={70} enterKeyHint="next" onChange={e=>setDraft(e.target.value)}
        onBlur={commitStep} onKeyDown={e=>{
          if(e.key==='Enter'&&!e.nativeEvent.isComposing){e.preventDefault();commitStep()}
        }}/>
    </label>}
  </>;
}

export function StakeFields({ fields, save, initial, de, editable }: {
  fields: Fields; save: HeroSave; initial?: TaskExtras['stake']; de: boolean; editable: boolean;
}) {
  if (initial) return <p className="task-option-row task-stake-select">
    <span>{de ? 'Einsatz' : 'Stakes'}</span>
    <span>{initial.kind === 'gold' ? `${initial.amount} Gold` : ITEMS.find(item => item.id === initial.itemId)?.name} · {initial.day}</span>
  </p>;
  if (!editable) return null;
  const items = availableStakeItems(save);
  return <>
    <TaskOption label={de ? 'Einsatz' : 'Stakes'}>
      <select className="task-stake-select" value={fields.stakeKind} onChange={event => fields.setStakeKind(event.target.value as Fields['stakeKind'])}>
        <option value="none">{de ? 'Keiner' : 'None'}</option>
        <option value="gold" disabled={save.gold < 1}>Gold</option>
        <option value="item" disabled={!items.length}>{de ? 'Gegenstand' : 'Item'}</option>
      </select>
    </TaskOption>
    {fields.stakeKind === 'gold' && <TaskOption label={de ? 'Goldbetrag' : 'Gold amount'}>
      <input type="number" value={fields.gold} onChange={event => fields.setGold(event.target.value)} min={1} max={save.gold} required />
    </TaskOption>}
    {fields.stakeKind === 'item' && <TaskOption label={de ? 'Gegenstand' : 'Item'}>
      <select required value={fields.itemId} onChange={event => fields.setItemId(event.target.value)}>
        <option value="" disabled>{de ? 'Aus Inventar wählen' : 'Choose from inventory'}</option>
        {items.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
      </select>
    </TaskOption>}
    {fields.stakeKind !== 'none' && <p className="task-stake-note">{de
      ? 'Einmaliger Einsatz für den nächsten fälligen Termin. Bei Erfolg erhältst du ihn zurück, bei einem verpassten Termin verfällt er.'
      : 'One-time stake for the next due day. Completing it returns your stake. Missing it forfeits the stake.'}</p>}
  </>;
}

export function TaskChecklist({ steps, day, de, onToggle }: {
  steps: NonNullable<TaskExtras['steps']>; day?: string; de: boolean; onToggle: (index: number) => void;
}) {
  const isChecked = (step: (typeof steps)[number]) => Boolean(step.checkedOn && (!day || step.checkedOn === day));
  const [open,setOpen]=useState(false);
  const count=steps.filter(isChecked).length;
  return <div className="ap-steps">
    <button type="button" className="ap-progress" aria-expanded={open} onClick={()=>setOpen(!open)}>
      {count} {de?'von':'of'} {steps.length} {de?'Schritten':'steps'}
      <progress value={count} max={steps.length}/><FilledIcon name="chevron" size={14}/>
    </button>
    <div className="ql-fold" inert={!open}><div>
      {steps.map((step,index)=><button type="button" key={index} aria-pressed={isChecked(step)} onClick={()=>onToggle(index)}>
        <span>{step.title}</span><i>{isChecked(step) && <FilledIcon name="check" size={14}/>}</i>
      </button>)}
    </div></div>
  </div>;
}

const WEEKDAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export function PriorityPicker({de,value,onChange}: {
  de:boolean; value:TaskPriority; onChange:(priority:TaskPriority)=>void;
}) {
  const label=de?'Priorität':'Priority';
  return <div className="task-option-row">
    <span>{label}</span>
    <div className="priority-picker" role="radiogroup" aria-label={label}>
      {(['A','B','C'] as const).map(grade=>{
        const {color,bg,xpMult}=PRIORITY_CONFIG[grade];
        const hint=grade+' · '+xpMult.toLocaleString(de?'de':'en')+'× XP';
        return <label key={grade} title={hint} style={{color}}>
          <input type="radio" name="priority" value={grade} checked={value===grade}
            aria-label={hint} onChange={()=>onChange(grade)}/>
          <span style={{backgroundColor:value===grade?bg:undefined}}>{grade}</span>
        </label>;
      })}
    </div>
  </div>;
}

export function RepeatFields({de,rhythm,setRhythm,everyDays,setEveryDays,weekdays,setWeekdays,locked=false,optional=false}:{
  de:boolean; rhythm:HabitRhythm|'none'; setRhythm:(value:HabitRhythm|'none')=>void;
  everyDays:number; setEveryDays:(value:number)=>void; weekdays:number[]; setWeekdays:(value:number[])=>void;
  locked?:boolean; optional?:boolean;
}) {
  const lang=de?'de':'en';
  return <>
          <TaskOption label={de ? 'Wiederholen' : 'Repeat'}>
            <select value={rhythm} disabled={locked} onChange={event => setRhythm(event.target.value as HabitRhythm | "none")}>
              {optional && <option value="none">{de?'Nie':'Never'}</option>}
              <option value="daily">{de ? 'Täglich' : 'Daily'}</option><option value="every">{de ? 'Alle N Tage' : 'Every N days'}</option>
              <option value="monthly">{de ? 'Monatlich' : 'Monthly'}</option><option value="weekdays">{de ? 'Wochentage' : 'Weekdays'}</option>
            </select>
          </TaskOption>
          {rhythm === 'every' && <TaskOption label={de ? 'Tage' : 'Days'}>
            <input type="number" min={2} max={7} required value={everyDays} disabled={locked}
              onChange={event => setEveryDays(Number(event.target.value))} />
          </TaskOption>}
          {rhythm === 'weekdays' && <TaskOption label={de ? 'Wochentage' : 'Weekdays'}>
            <select required multiple value={weekdays.map(String)} disabled={locked}
              onChange={event => setWeekdays(Array.from(event.target.selectedOptions, option => Number(option.value)))}>
              {WEEKDAY_NAMES.map((day, index) => <option key={day} value={index}>{new Intl.DateTimeFormat(lang, { weekday: 'short' }).format(new Date(2026, 0, 4 + index))}</option>)}
            </select>
          </TaskOption>}
  </>;
}
