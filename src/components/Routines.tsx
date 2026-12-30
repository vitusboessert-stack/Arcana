import { useState } from 'react';
import { showTodoCheck } from '../engine/todoSchedule';
import { today, isHabitDue } from '../engine/game';
import type { HeroSave } from '../types/arcana';
import { CompanionMotionSheet } from './CompanionMotionSheet';
import { useView } from './viewMemory';
type Update = (fn: (s: HeroSave) => void) => void;
type Task = HeroSave['habits'][number] | HeroSave['todos'][number];
type Routine = NonNullable<HeroSave['routines']>[number];
export function Routines({
  children,
  save,
  update,
  complete,
  open,
}: {
  children: React.ReactNode;
  save: HeroSave;
  update: Update;
  complete: (t: Task) => void;
  open: (t: Task) => void;
}) {
  const de = save.language === 'de',
    day = today();
  const [id, select] = useView('routine', '');
  const [running, start] = useView('running', '');
  const [draft, edit] = useState<Routine>();
  const lists = save.routines ?? [],
    current = lists.find((r) => r.id === id);
  const tasks = new Map<string, Task>(
    current||draft?[...save.habits.filter((h) => h.kind === 'good'), ...save.todos].map((t) => [t.id, t]):[],
  );
  const steps = (current?.ids ?? []).flatMap((key) => {
    const t = tasks.get(key);
    return t &&
      ('kind' in t
        ? isHabitDue(t, day)
        : !t.skippedDates?.includes(day) && (!t.repeat || t.dueDate <= day || showTodoCheck(t, day)))
      ? [t]
      : [];
  });
  const done = (t: Task) => ('kind' in t ? t.doneDates.includes(day) : showTodoCheck(t, day));
  const next = steps.find((t) => !done(t));
  const choose = (key: string) => {
    select(key);
    start('');
  };
  const apply = (remove = false) => {
    if (!draft) return;
    const key = draft.id || crypto.randomUUID();
    update((s) => {
      s.routines = (s.routines ?? []).filter((r) => r.id !== key);
      if (!remove) s.routines.push({ ...draft, id: key, name: draft.name.trim() });
    });
    edit(undefined);
    choose(remove ? '' : key);
  };
  return (
    <>
      <div className="arc-pills">
        {lists.length > 0 && (
          <button aria-pressed={!current} onClick={() => choose('')}>
            {de ? 'Alle' : 'All'}
          </button>
        )}
        {lists.map((r) => (
          <button key={r.id} aria-pressed={id === r.id} onClick={() => choose(r.id)}>
            {r.name}
          </button>
        ))}
        <button onClick={() => edit({ id: '', name: '', ids: [] })}>＋ {de ? 'Liste' : 'List'}</button>
      </div>
      {current && (
        <section className="arc-box">
          <div className="flex justify-between items-center">
            <strong>
              {current.name} · {steps.filter(done).length}/{steps.length}
            </strong>
            <button onClick={() => edit(current)}>{de ? 'Bearbeiten' : 'Edit'}</button>
          </div>
          {steps.map((t) => (
            <div key={t.id} className="arc-link" data-next={t === next}>
              <button className="flex-1 text-left" onClick={() => open(t)}>
                {t.title}
              </button>
              <button
                aria-label={(de ? 'Abschließen: ' : 'Complete: ') + t.title}
                disabled={done(t) || !!(running === id && t !== next)}
                onClick={() => complete(t)}
              >
                {done(t) ? '✓' : '○'}
              </button>
            </div>
          ))}
          {next ? (
            <button className="arc-action" onClick={() => (running === id ? complete(next) : start(id))}>
              {running === id ? '✓ ' + next.title : de ? 'Routine starten' : 'Start routine'}
            </button>
          ) : (
            <p>
              {!steps.length
                ? de
                  ? 'Heute nichts geplant'
                  : 'Nothing scheduled today'
                : de
                  ? 'Liste geschafft!'
                  : 'List complete!'}
            </p>
          )}
        </section>
      )}
      {draft && (
        <CompanionMotionSheet
          className="companion-sheet"
          label={de ? 'Liste' : 'List'}
          onClose={() => edit(undefined)}
        >
          {() => (
            <div className="companion-sheet-body">
              <div className="flex justify-between">
                <strong>{de ? 'Liste' : 'List'}</strong>
                <button onClick={() => edit(undefined)}>{de ? 'Abbrechen' : 'Cancel'}</button>
              </div>
              <input
                className="arc-box"
                maxLength={48}
                placeholder={de ? 'Name der Liste' : 'List name'}
                value={draft.name}
                onChange={(e) => edit({ ...draft, name: e.target.value })}
              />
              <p>
                {de
                  ? 'Wähle Habits und To-dos in der gewünschten Reihenfolge.'
                  : 'Choose habits and to-dos in order.'}
              </p>
              {[...tasks.values()].map((t) => {
                const n = draft.ids.indexOf(t.id);
                return (
                  <button
                    className="arc-link"
                    key={t.id}
                    aria-pressed={n >= 0}
                    onClick={() =>
                      edit({
                        ...draft,
                        ids: n < 0 ? [...draft.ids, t.id] : draft.ids.filter((i) => i !== t.id),
                      })
                    }
                  >
                    {t.title}
                    <b>{n < 0 ? '+' : n + 1}</b>
                  </button>
                );
              })}
              <button
                className="arc-action"
                disabled={!draft.name.trim() || !draft.ids.length}
                onClick={() => apply()}
              >
                {de ? 'Speichern' : 'Save'}
              </button>
              {draft.id && (
                <button onClick={() => apply(true)}>{de ? 'Nur Liste löschen' : 'Delete list only'}</button>
              )}
            </div>
          )}
        </CompanionMotionSheet>
      )}
      {!current && children}
    </>
  );
}
export function SlipNote({
  save,
  id,
  day,
  lost,
  update,
  close,
}: {
  save: HeroSave;
  id: string;
  day: string;
  lost: number;
  update: Update;
  close: () => void;
}) {
  const de = save.language === 'de';
  const [cause, set] = useState(-1),
    [note, write] = useState('');
  const h = save.habits.find((h) => h.id === id);
  const reasons = de
    ? ['Stress', 'Langeweile', 'Müdigkeit', 'Soziale Situation', 'Gewohnheit']
    : ['Stress', 'Boredom', 'Fatigue', 'Social situation', 'Habit'];
  const title = de ? 'Was war heute schwierig?' : 'What made it difficult today?';
  const history = Object.values(h?.slipNotes ?? {}).filter((n) => n.cause >= 0);
  const counts = reasons.map((_, i) => history.filter((n) => n.cause === i).length);
  const top = counts.indexOf(Math.max(...counts));
  return (
    <CompanionMotionSheet className="companion-sheet" label={title} onClose={close}>
      {() => (
        <div className="companion-sheet-body">
          <h2>{title}</h2>
          <p>
            {h?.title} ·{' '}
            {de ? 'Dein bisheriger Fortschritt bleibt sichtbar.' : 'Your past progress is still here.'}
          </p>
          <small>{de?'Serie zurückgesetzt · Boss gestärkt':'Streak reset · Boss strengthened'}{lost>0?' · −'+lost+(de?' Rang-XP':' rank XP'):''}</small>
          {history.length >= 4 && counts[top] >= 3 && (
            <small>
              {reasons[top]} · {counts[top]}/{history.length}{' '}
              {de ? 'bisherige Angaben' : 'previous responses'}
            </small>
          )}
          <div className="arc-pills wrap">
            {reasons.map((r, i) => (
              <button key={r} aria-pressed={cause === i} onClick={() => set(cause === i ? -1 : i)}>
                {r}
              </button>
            ))}
          </div>
          <textarea
            maxLength={500}
            className="arc-box"
            placeholder={de ? 'Eigene Notiz' : 'Your note'}
            value={note}
            onChange={(e) => write(e.target.value)}
          />
          <button
            className="arc-action"
            disabled={cause < 0 && !note.trim()}
            onClick={() => {
              update((s) => {
                const t = s.habits.find((x) => x.id === id);
                if (t?.slips.includes(day)) (t.slipNotes ??= {})[day] = { cause, note: note.trim() };
              });
              close();
            }}
          >
            {de ? 'Speichern' : 'Save'}
          </button>
          <button onClick={close}>{de ? 'Überspringen' : 'Skip'}</button>
        </div>
      )}
    </CompanionMotionSheet>
  );
}
