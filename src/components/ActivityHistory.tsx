import { StreakFlame } from './StreakFlame';
import { useState } from 'react';
import { Check, Hourglass, X } from 'lucide-react';
import { computeAnalytics, inferDomain, journalEntries, today } from '../engine/game';
import type { HeroSave } from '../types/arcana';
import { CompanionMotionSheet } from './CompanionMotionSheet';
import { HabitArt } from './HabitArt';
import { RewardIcon } from './RewardIcons';
import { WeekdayInsight } from './WeekdayInsight';

type Day = { date: string; count: number };

export function ActivityHistory({ save }: { save: HeroSave }) {
  const [selected, select] = useState<Day | null>(null);
  const de = save.language === 'de';
  const end = today();
  const days = computeAnalytics(save, 'month', end, 84).dailyCompletions;
  const peak = Math.max(1, ...days.map((d) => d.count));
  let current = 0,
    longest = 0;
  for (const { date, count } of days) {
    if (count) current++;
    else if (date !== end) current = 0;
    longest = Math.max(current, longest);
  }
  return (
    <section className="activity-history">
      <header>
        <h2>{de ? 'Aktivitätsverlauf' : 'Activity history'}</h2>
        {de ? 'Letzte 12 Wochen' : 'Last 12 weeks'}
      </header>
      <div className="activity-grid">
        {days.map((day) => (
          <button
            type="button"
            key={day.date}
            data-level={Math.ceil((4 * day.count) / peak)}
            aria-current={day.date === end ? 'date' : undefined}
            aria-label={day.date + ' · ' + day.count + (de ? ' erledigt' : ' done')}
            onClick={() => select(day)}
          />
        ))}
      </div>
      <footer>
        <span>
          {de ? 'Weniger' : 'Less'}
          {[0, 1, 2, 3, 4].map((i) => (
            <i key={i} data-level={i} />
          ))}
          {de ? 'Mehr' : 'More'}
        </span>
        <span>
          <StreakFlame size={14} />
          {de ? `Aktuell ${current} · Rekord ${longest}` : `Current ${current} · Longest ${longest}`}
        </span>
      </footer>
      <WeekdayInsight save={save} />
      {selected && <ActivityDay save={save} day={selected} close={() => select(null)} />}
    </section>
  );
}

function ActivityDay({
  save,
  day: { date, count },
  close,
}: {
  save: HeroSave;
  day: Day;
  close: () => void;
}) {
  const de = save.language === 'de';
  const locale = de ? 'de-DE' : 'en-US';
  const stats = save.dailyHistory[date];
  const entries = journalEntries(save, date).filter((e) => !e.minutes);
  const focus =
    stats?.focusMinutes ??
    save.focus.history.filter((f) => f.date === date).reduce((n, f) => n + f.minutes, 0);
  const title = new Date(date + 'T12:00:00').toLocaleDateString(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  return (
    <CompanionMotionSheet
      dragToClose
      className="companion-sheet activity-day"
      label={title}
      onClose={close}
    >
      {(dismiss) => (
        <div className="companion-sheet-body">
          <header className="companion-heading">
            <h2>{title}</h2>
            <button
              type="button"
              className="pet-sheet-close"
              data-sheet-close
              aria-label={de ? 'Schließen' : 'Close'}
              onClick={() => dismiss()}
            >
              <X size={18} />
            </button>
          </header>
          <div className="activity-totals">
            <span>
              <Check size={14} />
              {count} {de ? 'erledigt' : 'done'}
            </span>
            <span>
              <RewardIcon kind="xp" title="XP" />
              {stats?.xpEarned ?? 0} XP
            </span>
            <span>
              <Hourglass size={14} />
              {focus} min
            </span>
            <span>
              <RewardIcon kind="gold" title="Gold" />
              {stats?.goldEarned ?? 0}
            </span>
          </div>
          <h3>{de ? 'Erledigt' : 'Completed'}</h3>
          <ul>
            {entries.map(({ title, at }, i) => (
              <li key={i}>
                <HabitArt
                  title={title}
                  domain={save.habits.find((h) => h.title === title)?.domain ?? inferDomain(title)}
                />
                <strong>{title}</strong>
                {at && (
                  <time dateTime={at}>
                    {new Date(at).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })}
                  </time>
                )}
              </li>
            ))}
            {count > entries.length && (
              <li>
                {de ? 'Weitere Abschlüsse ohne Details' : 'Additional completions without details'} ·{' '}
                {count - entries.length}
              </li>
            )}
            {!entries.length && !count && (
              <li>{de ? 'Keine Abschlüsse an diesem Tag.' : 'No completions on this day.'}</li>
            )}
          </ul>
        </div>
      )}
    </CompanionMotionSheet>
  );
}
