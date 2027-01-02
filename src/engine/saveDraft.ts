import type { DailyStatsRecord, HeroSave } from '../types/arcana';

type History = HeroSave['dailyHistory'];

// Only committed, immutable data may be reused. Weak keys let discarded saves
// and their serialized fragments disappear together, including after undo.
const days = new WeakMap<DailyStatsRecord, string>();
const histories = new WeakMap<History, string>();
const drafts = new WeakSet<HeroSave>();

function freezeTree(value: unknown) {
  if (!value || typeof value !== 'object') return;
  for (const child of Object.values(value)) freezeTree(child);
  Object.freeze(value);
}

function serializeDay(record: DailyStatsRecord, immutable: boolean) {
  const cached = days.get(record);
  if (cached !== undefined) return cached;
  const json = JSON.stringify(record);
  if (immutable && record && typeof record === 'object') {
    freezeTree(record);
    days.set(record, json);
  }
  return json;
}

export function storedDay(save: HeroSave, record: DailyStatsRecord) {
  return serializeDay(record, drafts.has(save));
}

function historyJSON(history: History) {
  const cached = histories.get(history);
  if (cached !== undefined) return cached;
  const parts: string[] = [];
  for (const date of Object.keys(history)) {
    const record = history[date];
    if (record === undefined) continue;
    const json = serializeDay(record, true);
    parts.push(JSON.stringify(date) + ':' + json);
  }
  const json = '{' + parts.join(',') + '}';
  Object.freeze(history);
  histories.set(history, json);
  return json;
}

// App transactions share the history until the first write. Other fields
// remain isolated for the existing mutable game actions.
export function draftSave(source: HeroSave): HeroSave {
  const { dailyHistory, habits, ...rest } = source;
  historyJSON(dailyHistory);
  // Date strings are immutable. Copy the long arrays without encoding and
  // parsing every historical check-off, while still isolating all nested extras.
  const draft: HeroSave = JSON.parse(JSON.stringify({
    ...rest, habits: habits.map(({doneDates, ...habit}) => habit),
  }));
  draft.habits.forEach((habit, index) => {
    habit.doneDates = habits[index].doneDates.slice();
  });
  draft.dailyHistory = dailyHistory;
  drafts.add(draft);
  return draft;
}

export function prepareDayWrite(save: HeroSave, date: string) {
  if (histories.has(save.dailyHistory)) save.dailyHistory = { ...save.dailyHistory };
  const record = save.dailyHistory[date];
  const cached = days.get(record);
  if (cached !== undefined) save.dailyHistory[date] = JSON.parse(cached);
}

export function serializeSave(save: HeroSave): string {
  // Standalone engine callers may continue mutating their own objects.
  if (!drafts.has(save)) return JSON.stringify(save);
  const { dailyHistory, ...rest } = save;
  // Keep the existing single JSON object for primary storage and recovery.
  const body = JSON.stringify(rest);
  return body.slice(0, -1) + ',"dailyHistory":' + historyJSON(dailyHistory) + '}';
}
