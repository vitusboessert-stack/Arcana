import {useView} from './viewMemory';
import type { HeroSave, HabitItem } from '../types/arcana';
import type { habitRecord } from '../engine/habitHistory';
import { FilledIcon } from './FilledIcon';
import './habitReport.css';

type RecordData = ReturnType<typeof habitRecord>;
type Days = RecordData['days'];
function rate(days: Days) {
  const due = days.filter((d) => ['active', 'miss', 'slip'].includes(d.state));
  return due.length
    ? Math.round((100 * due.filter((d) => d.state === 'active').length) / due.length) + '%'
    : '—';
}

export function HabitReport({
  habit,
  record,
  save,
  end,
  back,
}: {
  habit: HabitItem;
  record: RecordData;
  save: HeroSave;
  end: string;
  back: () => void;
}) {
  const [history, setHistory] = useView('report.setHistory.'+habit.id,false);
  const [filter, setFilter] = useView('report.setFilter.'+habit.id,'all');
  const [limit, setLimit] = useView('report.setLimit.'+habit.id,6);
  const [month, setMonth] = useView('report.setMonth.'+habit.id,end.slice(0, 7));
  const de = save.language === 'de',
    locale = de ? 'de-DE' : 'en-US',
    bad = habit.kind === 'bad';
  const t = (en: string, ger: string) => (de ? ger : en);
  const labels = {
    active: bad ? t('Clean', 'Ohne Rückfall') : t('Done', 'Erledigt'),
    miss: t('Missed', 'Verpasst'),
    slip: t('Slip', 'Rückfall'),
    skip: t('Skipped', 'Übersprungen'),
    open: t('Pending', 'Offen'),
    snooze: t('Snoozed', 'Verschoben'),
    off: t('Not scheduled', 'Nicht geplant'),
  };
  const { days, current, best, success, failed } = record;
  const recent = days.slice(-7).filter((d) => d.state === 'active').length;
  const events = days
    .filter((d) => !['off', 'open'].includes(d.state) && (filter === 'all' || filter === d.state))
    .reverse();
  const first = new Date(month + '-01T12:00:00');
  const year = first.getFullYear(),
    index = first.getMonth();
  const offset = (first.getDay() + 6) % 7;
  const length = new Date(year, index + 1, 0).getDate();
  const move = (by: number) =>
    setMonth(new Date(Date.UTC(year, index + by, 1)).toISOString().slice(0, 7));
  const states = new Map(days.map((d) => [d.date, d.state]));
  const failure = bad ? 'slip' : 'miss';
  const past = days.slice(0, -1);
  return (
    <div className="habit-report-sheet">
      <div className="td-handle" />
      <header>
        <button aria-label={t('Back', 'Zurück')} onClick={back}>
          <FilledIcon name="arrowRight" className="rotate-180" />
        </button>
        <h2>{habit.title}</h2>
      </header>
      <nav>
        {[t('Analytics', 'Statistik'), t('History', 'Verlauf')].map((name, i) => (
          <button key={name} aria-pressed={history === !!i} onClick={() => setHistory(!!i)}>
            {name}
          </button>
        ))}
      </nav>
      {history ? (
        <>
          <div className="hr-filters">
            {(['all', 'active', failure, 'skip'] as const).map((key) => (
              <button
                key={key}
                aria-pressed={filter === key}
                onClick={() => {
                  setFilter(key);
                  setLimit(6);
                }}
              >
                {key === 'all' ? t('All', 'Alle') : labels[key]}
              </button>
            ))}
          </div>
          {events.slice(0, limit).map(({ date, state }) => {
            const at =
              state === 'active' && !bad
                ? save.dailyHistory[date]?.entries?.find((e) => e.title === habit.title && !e.minutes)
                    ?.at
                : undefined;
            return (
              <div key={date} className="hr-event">
                <i data-state={state} />
                <span>{labels[state]}{habit.slipNotes?.[date]&&<small className="block break-words">{[(save.language==='de'?['Stress','Langeweile','Müdigkeit','Soziale Situation','Gewohnheit']:['Stress','Boredom','Fatigue','Social situation','Habit'])[habit.slipNotes[date].cause],habit.slipNotes[date].note].filter(Boolean).join(' · ')}</small>}</span>
                <time>
                  {new Date(date + 'T12:00:00').toLocaleDateString(locale, {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}{' '}
                  {at && new Date(at).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })}
                </time>
              </div>
            );
          })}
          {!events.length && <p>{t('No entries yet', 'Noch keine Einträge')}</p>}
          {events.length > limit && (
            <button className="hr-more" onClick={() => setLimit(limit + 12)}>
              {t('Load older', 'Ältere laden')}
            </button>
          )}
        </>
      ) : (
        <>
          <h2>
            {recent} {t('of the last 7 days', 'der letzten 7 Tage')}
          </h2>
          <p>
            {success} {t('since you started', 'seit Beginn')} · {t('Best streak', 'Beste Serie')} {best}
          </p>
          <h3>
            {t('Record', 'Bilanz')}
            <small>{t('All time', 'Gesamt')}</small>
          </h3>
          <section>
            <b>{rate(days)}</b> {success} / {success + failed} {t('days', 'Tage')}
            <div className="hr-bar">
              <div style={{ width: success ? rate(days) : 0 }} />
            </div>
            <div className="hr-key">
              <i data-state="active" />
              {labels.active} {success}
              <i data-state={failure} />
              {labels[failure]} {failed}
            </div>
            <div className="hr-streak">
              <div>
                {t('Current streak', 'Aktuelle Serie')}
                <strong>{current}</strong>
              </div>
              <div>
                {t('Best streak', 'Beste Serie')}
                <strong>{best}</strong>
              </div>
            </div>
          </section>
          <h3>
            {first.toLocaleDateString(locale, { month: 'long', year: 'numeric' })}
            <button
              disabled={month <= habit.createdDate.slice(0, 7)}
              aria-label={t('Previous month', 'Vormonat')}
              onClick={() => move(-1)}
            >
              <FilledIcon name="chevron" size={16} />
            </button>
            <button
              disabled={month >= end.slice(0, 7)}
              aria-label={t('Next month', 'Folgemonat')}
              onClick={() => move(1)}
            >
              <FilledIcon name="chevron" size={16} className="rotate-180" />
            </button>
          </h3>
          <div className="hr-calendar">
            {Array.from({ length }, (_, i) => {
              const date = month + '-' + String(i + 1).padStart(2, '0');
              const state = date > end ? 'open' : (states.get(date) ?? 'off');
              return (
                <span
                  key={date}
                  style={i === 0 ? { gridColumnStart: offset + 1 } : undefined}
                  data-state={state}
                  aria-label={date + ' ' + labels[state]}
                >
                  {i + 1}
                </span>
              );
            })}
          </div>
          <div className="hr-key">
            {(['active', failure, 'skip', 'snooze', 'open'] as const).map((k) => (
              <span key={k}>
                <i data-state={k} />
                {labels[k]}
              </span>
            ))}
          </div>
          {[14, 28].map((n) => (
            <div key={n}>
              <h3>
                {n === 14 ? t('Rhythm', 'Rhythmus') : t('Trend', 'Trend')}
                {past.length < n && (
                  <small>
                    {t('in', 'in')} {n - past.length} {t('days', 'Tagen')}
                  </small>
                )}
              </h3>
              {past.length < n ? (
                <p>
                  {n === 14
                    ? t(
                        'Success by weekday after two weeks.',
                        'Erfolgsquote nach Wochentag nach zwei Wochen.',
                      )
                    : t(
                        'Weekly success over four weeks.',
                        'Wöchentliche Erfolgsquote über vier Wochen.',
                      )}
                </p>
              ) : (
                <div className="hr-rates">
                  {Array.from({ length: n === 14 ? 7 : 4 }, (_, i) => {
                    const subset =
                      n === 14
                        ? past.filter((d) => new Date(d.date + 'T12:00:00').getDay() === (i + 1) % 7)
                        : past.slice(-28).slice(i * 7, i * 7 + 7);
                    return (
                      <span key={i}>
                        {n === 14
                          ? new Date(2024, 0, i + 1).toLocaleDateString(locale, { weekday: 'narrow' })
                          : subset[0].date.slice(5)}
                        <strong>{rate(subset)}</strong>
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </>
      )}
    </div>
  );
}
