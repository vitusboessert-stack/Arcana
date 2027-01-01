import { useState, type ReactNode } from 'react';
import {FilledIcon} from './FilledIcon';
import { Plus, X } from 'lucide-react';
import { ITEMS, type HeroSave, type TaskExtras, type TaskFormExtras } from '../types/arcana';
import { availableStakeItems } from '../engine/taskExtras';

export function TaskOption({ label, children }: { label: string; children: ReactNode }) {
  return <label className="task-option-row"><span>{label}</span>{children}</label>;
}

export function useTaskFormExtras(initial?: TaskExtras) {
  const [icon,setIcon]=useState(initial?.icon??'');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [steps, setSteps] = useState(initial?.steps ?? []);
  const [stakeKind, setStakeKind] = useState<'none' | 'gold' | 'item'>('none');
  const [gold, setGold] = useState('');
  const [itemId, setItemId] = useState('');

  const data = (): TaskFormExtras => ({
    icon:icon||undefined,
    description: description.trim(),
    steps: steps.flatMap(step => step.title.trim() ? [{ ...step, title: step.title.trim() }] : []),
    stakeChoice: stakeKind === 'gold' ? { kind: 'gold', amount: Number(gold) }
      : stakeKind === 'item' ? { kind: 'item', itemId } : undefined,
  });
  return { icon,setIcon,description, setDescription, steps, setSteps, stakeKind, setStakeKind, gold, setGold, itemId, setItemId, data };
}

type Fields = ReturnType<typeof useTaskFormExtras>;

export function TaskStepFields({ fields, de, limit = 12 }: { fields: Fields; de: boolean; limit?: number }) {
  return <>
    {fields.steps.map((step, index) => (
      <div key={index} className="task-step-field">
        <input autoFocus={!step.title} placeholder={de ? "Etappe" : "Step"} aria-label={`${de ? 'Etappe' : 'Step'} ${index + 1}`} maxLength={70} value={step.title}
          onChange={event => {
            const title = event.target.value;
            fields.setSteps(current => current.map((entry, i) => i === index ? { title } : entry));
          }} />
        <button type="button" aria-label={`${de ? 'Etappe entfernen' : 'Remove step'} ${index + 1}`}
          onClick={() => fields.setSteps(current => current.filter((_, i) => i !== index))}><X size={15} /></button>
      </div>
    ))}
    {fields.steps.length < limit && <button className="task-create-step" type="button"
      onClick={() => fields.setSteps(current => [...current, { title: '' }])}>
      <Plus size={17} aria-hidden="true" />{de ? 'Etappe hinzufügen' : 'Add step'}
    </button>}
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
