import type {HabitItem, HeroSave} from '../types/arcana';
import {isHabitDue} from './game';

export function habitDay(save: HeroSave, date: string, today: string) {
  const past = date < today;
  const plan = past ? save.dailyHistory[date]?.habitPlan : undefined;
  const planned = plan && new Map(plan.map(h => [h.id,h.kind]));
  const archived = past ? (save.archivedTasks ?? []).filter((h): h is HabitItem => 'kind' in h) : [];
  const rows = [];
  for (const habit of [...save.habits, ...archived]) {
    const done = habit.doneDates.includes(date);
    const slip = habit.slips.includes(date);
    const skipped = habit.skippedDates?.includes(date);
    const scheduled = planned ? planned.has(habit.id) : !archived.includes(habit) && isHabitDue(habit,date);
    if (!scheduled && !done && !slip && !skipped) continue;
    const kind = planned?.get(habit.id) ?? habit.kind;
    const status = done ? 'done' : slip ? 'slip' : skipped ? 'skipped' : !past ? 'planned'
      : kind === 'bad' ? 'clean' : 'open';
    rows.push({habit,status,complete:status==='done'||status==='clean'} as const);
  }
  return rows;
}

export function habitProgress(save:HeroSave, date:string, today:string) {
  if (date > today) return;
  if (date === today) return "today";
  const rows=habitDay(save,date,today);
  if (!rows.length) return;
  const count=rows.filter(row=>row.complete).length;
  return count===rows.length ? 'full' : count ? 'partial' : 'none';
}
