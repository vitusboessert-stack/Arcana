import { shiftDate } from './game';
import { habitStatus } from './habitHistory';
import type { HeroSave } from '../types/arcana';

// Count one opportunity per interruption. Ignore unscheduled and skipped days.
export function recovery(save: HeroSave, end: string) {
  let attempts = 0,
    returns = 0;
  const days = Array.from({ length: 84 }, (_, i) => shiftDate(end, i - 84));
  for (const h of save.habits) {
    let missed = false,
      awaiting = false;
    for (const date of days) {
      const state = habitStatus(save, h, date, end);
      if (state !== 'active' && state !== 'miss' && state !== 'slip') continue;
      if (awaiting) {
        attempts++;
        if (state === 'active') returns++;
      }
      awaiting = !missed && state !== 'active';
      missed = state !== 'active';
    }
  }
  if (attempts < 3) return '';
  const percent = Math.round((100 * returns) / attempts);
  return save.language === 'de'
    ? 'In den letzten 12 Wochen: Nach ' +
        returns +
        ' von ' +
        attempts +
        ' Unterbrechungen (' +
        percent +
        ' %) hast du beim nächsten geplanten Termin wieder angefangen.'
    : 'Over the last 12 weeks, after ' +
        returns +
        ' of ' +
        attempts +
        ' breaks (' +
        percent +
        '%), you came back on the next scheduled day.';
}

export function sunday(day: string) {
  return shiftDate(day, -new Date(day + 'T12:00:00').getDay());
}
export function deliver(save: HeroSave, date: string) {
  const day = sunday(date);
  if (save.letters?.some((l) => l.day === day)) return;
  // The Sunday letter covers seven closed days, never a partial Sunday.
  const week = (offset: number) =>
    Array.from({ length: 7 }, (_, i) => {
      const key = shiftDate(day, i - 7 - offset);
      const row = save.dailyHistory[key];
      return {
        key,
        count: row?.completedTasks ?? 0,
        focus: row?.focusMinutes ?? 0,
        known: typeof row?.completedTasks === 'number' || typeof row?.focusMinutes === 'number',
      };
    });
  const days = week(0),
    prior = week(7);
  if (!days.some((d) => d.known)) return;
  const de = save.language === 'de';
  const total = (rows: typeof days) => rows.reduce((n, d) => n + d.count, 0);
  const diff = total(days) - total(prior);
  const minutes = days.reduce((n, d) => n + d.focus, 0);
  const best = days.reduce((a, b) =>
    a.count > b.count || (a.count === b.count && a.focus > b.focus) ? a : b,
  );
  const label = new Date(best.key + 'T12:00:00').toLocaleDateString(de ? 'de' : 'en', { weekday: 'long' });
  const active = days.filter((d) => d.count || d.focus).length;
  const lastFocus = prior.reduce((n, d) => n + d.focus, 0);
  const gain = days.every((d) => d.known) && prior.every((d) => d.known) && minutes > lastFocus;
  const lines = [
    de ? 'Liebe Grüße, ' + save.name + '!' : 'Hello, ' + save.name + '!',
    prior.every((d) => d.known) && days.every((d) => d.known) && diff > 0
      ? de
        ? diff + ' Abschlüsse mehr als in der Vorwoche.'
        : diff + ' more completions than last week.'
      : gain
        ? de
          ? minutes - lastFocus + ' Fokusminuten mehr als in der Vorwoche.'
          : minutes - lastFocus + ' more focus minutes than last week.'
        : de
          ? total(days) + ' Abschlüsse in den letzten sieben Tagen.'
          : total(days) + ' completions in the past seven days.',
    de
      ? active + ' aktive Tage und ' + minutes + ' Fokusminuten.'
      : active + ' active days and ' + minutes + ' minutes of focus.',
    active
      ? de
        ? 'Dein stärkster Tag nach Abschlüssen war ' +
          label +
          ' (' +
          best.count +
          ' erledigt, ' +
          best.focus +
          ' Min. Fokus).'
        : label + ' stood out with ' + best.count + ' completions and ' + best.focus + ' minutes of focus.'
      : de
        ? 'Diese Woche war ruhig.'
        : 'It was a quiet week.',
    active < 4
      ? de
        ? 'Wähle für morgen eine einzige kleine Aufgabe als Einstieg.'
        : 'Pick just one small task to start tomorrow.'
      : de
        ? 'Reserviere dir nächsten ' + label + ' zehn Minuten für dein wichtigstes Ziel.'
        : 'Set aside ten minutes for your main goal next ' + label + '.',
    'Merlin',
  ];
  (save.letters ??= []).unshift({ day, lines, read: false });
}
