import {getCurrentBossMaxHp, isHabitDue, today} from '../engine/game';
import type {HeroSave} from '../types/arcana';

export function taskMeter(save:HeroSave, day=today()) {
  const habits = save.habits.filter(h => h.kind === 'good' && isHabitDue(h,day));
  const pending = save.todos.filter(t => !t.done && !t.skippedDates?.includes(day) && (!t.dueDate || t.dueDate <= day));
  const completed = save.dailyHistory[day]?.todosCompleted ??
    save.todos.filter(t => t.done && t.completedOn === day).length;
  const remaining = pending.length + habits.filter(h => !h.doneDates.includes(day)).length;
  return {remaining, total:habits.length + pending.length + completed};
}

function Meter({value,max,label,health}:{health?:boolean;value:number;max:number;label:string}) {
  return <span className="dock-meter" role="progressbar" aria-label={label}
    aria-valuenow={value} aria-valuemin={0} aria-valuemax={max || 1} aria-valuetext={value+'/'+max}>
    <span style={{width:(max ? 100*value/max : 0)+'%'}}/>
    <svg key={value} viewBox="0 0 20 20" aria-hidden="true" fill="currentColor"><path d={health?"M10 18 3 11C-3 4 5-2 10 4 15-2 23 4 17 11Z":"M1 10 4 7 8 11 16 2 19 5 8 17Z"}/></svg>
    <b>{value}/{max}</b>
  </span>;
}

export function DockMeters({save}:{save:HeroSave}) {
  const {remaining,total}=taskMeter(save);
  const hp=getCurrentBossMaxHp(save);
  const de=save.language==='de';
  return <div className="dock-meters">
    <Meter value={total-remaining} max={total} label={de?'Erledigte Aufgaben':'Tasks completed'}/>
    <Meter health value={Math.max(0,Math.min(hp,save.bossHp))} max={hp} label={de?'Boss-Leben':'Boss health'}/>
  </div>;
}
