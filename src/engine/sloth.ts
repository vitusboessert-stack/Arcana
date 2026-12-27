import type { HeroSave } from '../types/arcana';
import { isHabitDue, shiftDate, today } from './game';

export function slothPlan(save: HeroSave, day = today()) {
  const last = save.slothDay;
  const next = last && shiftDate(last.date,3);
  const habits = save.habits.filter(h=>h.kind==='good' && isHabitDue(h,day) && !h.doneDates.includes(day));
  return { habits, next, available: !next || day >= next };
}

export function startSlothDay(save: HeroSave, input: Record<string,string>, day = today()) {
  const {habits,available} = slothPlan(save,day);
  if (!available || !habits.length) return false;
  const steps: Record<string,string> = {};
  for (const h of habits) {
    const step = input[h.id]?.trim();
    if (!step || step.length>100 || step.toLowerCase()===h.title.trim().toLowerCase()) return false;
    steps[h.id] = step;
  }
  save.slothDay = {date:day,steps,active:true};
  return true;
}
