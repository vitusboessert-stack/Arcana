import { computeAnalytics, shiftDate, today } from '../engine/game';
import type { HeroSave } from '../types/arcana';
import { MerlinBubble } from './MerlinDialogue';

export function weekdayInsight(save: HeroSave) {
  const de = save.language === 'de';
  const end = shiftDate(today(), -1);
  const history = computeAnalytics(save, 'month', end, 84).dailyCompletions;
  const first = history.findIndex(day => day.count > 0 || save.dailyHistory?.[day.date]);
  // Compare equal numbers of each weekday and exclude today while it is unfinished.
  const weeks = first < 0 ? 0 : Math.floor((history.length - first) / 7);
  const start = de ? 'Schließe in deiner ersten Woche Habits oder Aufgaben ab. Dann zeige ich dir, wann du am aktivsten bist.'
    : 'Check off habits or tasks for a week and I’ll show you which days work best for you.';
  if (!weeks) return start;
  const counts = Array<number>(7).fill(0);
  for (const day of history.slice(-weeks * 7)) {
    if (day.count) counts[new Date(day.date + 'T12:00:00').getDay()]++;
  }
  const best = Math.max(...counts), low = Math.min(...counts);
  if (!best) return start;
  if (best === low) return de ? 'Du bist an allen Wochentagen gleich aktiv. Behalte deinen Rhythmus bei!'
    : 'You’re equally active across all seven days. Keep that rhythm going!';
  const names = (value: number) => new Intl.ListFormat(de ? 'de' : 'en').format(counts.flatMap((count, day) =>
    count === value ? [new Date(2023, 0, 1 + day).toLocaleDateString(de ? 'de' : 'en', { weekday: 'long' })] : []));
  return de
    ? `Am aktivsten bist du an diesen Tagen: ${names(best)} (je ${best} von ${weeks} Wochen). Achte auf ${names(low)}. Starte dann mit einer kleinen Aufgabe.`
    : `You’re most active on ${names(best)} (${best} of the last ${weeks} ${weeks === 1 ? 'week' : 'weeks'}). Watch out for ${names(low)}. Try one small task on those days.`;
}

export function WeekdayInsight({ save }: { save: HeroSave }) {
  return <div className="weekday-insight"><MerlinBubble><p>{weekdayInsight(save)}</p></MerlinBubble></div>;
}
