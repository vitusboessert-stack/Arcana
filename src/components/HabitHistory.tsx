import {Check, Minus, X} from 'lucide-react';
import type {HeroSave} from '../types/arcana';
import {habitDay} from '../engine/habitHistory';
import {inferDomain} from '../engine/game';
import {HabitArt} from './HabitArt';

export function HabitHistory({save,date,today}:{save:HeroSave;date:string;today:string}) {
  const rows=habitDay(save,date,today);
  const de=save.language==='de';
  const labels={
    done:de?'Erledigt':'Completed', open:de?'Offen':'Not completed',
    clean:de?'Kein Rückfall erfasst':'No slip recorded', slip:de?'Rückfall erfasst':'Slip recorded',
    skipped:de?'Übersprungen':'Skipped', planned:de?'Geplant':'Scheduled'
  };
  return <section className="habit-history-list" aria-live="polite">
    {!rows.length ? <div className="habit-history-empty">
      <h2>{de?'Nichts geplant':'Nothing scheduled'}</h2>
      <p>{de?'Für diesen Tag sind keine Habits geplant.':'There are no habits scheduled for this day.'}</p>
    </div> : <>
      <header><h2>Habits</h2>{date<today && <span>{rows.filter(row=>row.complete).length} / {rows.length}</span>}</header>
      {rows.map(({habit,status,complete})=><div className="habit-task-card" key={habit.id} data-status={status}>
        <HabitArt icon={habit.icon} title={habit.title} domain={habit.domain || inferDomain(habit.title)}/>
        <div className="min-w-0 flex-1">
          <strong className="compact-task-title block truncate">{habit.title}</strong>
          <span className="block truncate leading-tight">{status==='done' && habit.minimalDates?.includes(date)
            ? (de?'Minimalziel erreicht':'Minimum goal reached') : labels[status]}</span>
        </div>
        {date<today && <i aria-hidden="true" data-complete={complete}>
          {complete ? <Check/> : status==='slip' ? <X/> : status==='skipped' ? <Minus/> : null}
        </i>}
      </div>)}
    </>}
  </section>;
}
