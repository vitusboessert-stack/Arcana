import { ITEMS, type HeroSave, type TaskExtras, type TaskStakeChoice } from '../types/arcana';

export function availableStakeItems(save: HeroSave) {
  const equipped = new Set([...Object.values(save.equipped), ...Object.values(save.costume)]);
  return ITEMS.filter(item => save.owned.includes(item.id) && !equipped.has(item.id));
}

export function reserveTaskStake(save: HeroSave, task: TaskExtras, choice: TaskStakeChoice, day: string) {
  if (choice.kind === 'gold') {
    if (!Number.isSafeInteger(choice.amount) || choice.amount < 1 || choice.amount > save.gold) return false;
    save.gold -= choice.amount;
  } else {
    if (!availableStakeItems(save).some(item => item.id === choice.itemId)) return false;
    const index = save.owned.indexOf(choice.itemId);
    save.owned.splice(index, 1);
  }
  task.stake = { ...choice, day };
  return true;
}

export function settleTaskStake(save: HeroSave, task: TaskExtras, success: boolean) {
  const stake = task.stake;
  if (!stake) return;
  if (success) {
    if (stake.kind === 'gold') save.gold += stake.amount;
    else if (!save.owned.includes(stake.itemId)) save.owned.push(stake.itemId);
  }
  delete task.stake;
  return stake;
}

export function hydrateTaskExtras(source: Partial<TaskExtras>): TaskExtras {
  const stake = source.stake;
  const day = stake?.day;
  const validDay = typeof day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(day);
  const validStake = stake && validDay && (stake.kind === 'gold'
    ? Number.isSafeInteger(stake.amount) && stake.amount > 0
    : stake.kind === 'item' && ITEMS.some(item => item.id === stake.itemId));
  return {
    icon:typeof source.icon==='string'?source.icon:undefined,
    addedOn: typeof source.addedOn === 'string' ? source.addedOn : undefined,
    completedOn: typeof source.completedOn === 'string' ? source.completedOn : undefined,
    snoozedOn: typeof source.snoozedOn === 'string' ? source.snoozedOn : undefined,
    skippedDates: Array.isArray(source.skippedDates) ? source.skippedDates.filter(d => typeof d === 'string') : undefined,
    description: typeof source.description === 'string' ? source.description.slice(0, 240) : undefined,
    steps: Array.isArray(source.steps) ? source.steps.slice(0, 12).flatMap(step =>
      typeof step?.title === 'string' && step.title.trim() ? [{
        title: step.title.trim().slice(0, 70),
        checkedOn: typeof step.checkedOn === 'string' ? step.checkedOn : undefined,
      }] : []) : undefined,
    stake: validStake ? stake : undefined,
  };
}
