import {getCurrentBossMaxHp, isHabitDue, today} from '../engine/game';
import {preparationProgress} from '../engine/encounters';
import type {HeroSave} from '../types/arcana';

export function taskMeter(save:HeroSave, day=today()) {
  const habits = save.habits.filter(h => h.kind === 'good' && isHabitDue(h,day));
  const pending = save.todos.filter(t => !t.done && !t.skippedDates?.includes(day) && (!t.dueDate || t.dueDate <= day));
  const completed = save.dailyHistory[day]?.todosCompleted ??
    save.todos.filter(t => t.done && t.completedOn === day).length;
  const remaining = pending.length + habits.filter(h => !h.doneDates.includes(day)).length;
  return {remaining, total:habits.length + pending.length + completed};
}

function Meter({value,max,label,health,mystery,current}:{current?:number;mystery?:boolean;health?:boolean;value:number;max:number;label:string}) {
  return <span className="dock-meter" data-mystery={mystery} role="progressbar" aria-label={label}
    aria-valuenow={value} aria-valuemin={0} aria-valuemax={max || 1} aria-valuetext={mystery?value+'%':value+'/'+max}>
    {current!==undefined && current>value && <i className="pending-hit" style={{width:100*current/max+"%"}}/>}
    <span style={{transform: `scaleX(${max ? value/max : 0})`}}/>
    {mystery?<strong>?</strong>:<svg key={value} viewBox="0 0 20 20" aria-hidden="true" fill="currentColor"><path d={health?"M10 18 3 11C-3 4 5-2 10 4 15-2 23 4 17 11Z":"M1 10 4 7 8 11 16 2 19 5 8 17Z"}/></svg>}
    <b>{mystery?'??? · '+value+'%':value+'/'+max}</b>
  </span>;
}

export function DockMeters({save,day}:{save:HeroSave;day?:string}) {
  const {remaining,total}=taskMeter(save,day);
  const hp=getCurrentBossMaxHp(save);
  const de=save.language==='de';
  const revealing=!save.encounter?.started;
  const reveal=Math.floor(preparationProgress(save.encounter).fraction*100);
  // Resolve Day applies the queue once. Only preview its effect here.
  const remainingHp=Math.max(0,Math.min(hp,save.bossHp-save.damageQueued));
  return <div className="dock-meters">
    <Meter value={remaining} max={total} label={de?'Offene Aufgaben':'Tasks remaining'}/>
    {revealing
      ? <Meter mystery value={reveal} max={100} label={de?'Boss entdecken':'Boss discovery'}/>
      : <Meter health current={Math.min(save.bossHp,hp)} value={remainingHp} max={hp} label={de?'Voraussichtliches Boss-Leben':'Projected boss health'}/>}
  </div>;
}
