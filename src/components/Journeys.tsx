import {useView} from './viewMemory';
import { useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, Map, MoreHorizontal, List, Trash2 } from 'lucide-react';
import { LIFE_DOMAINS, type HeroSave } from '../types/arcana';
import { uid } from '../engine/game';
import { honors, updateHonor, type Journey } from '../engine/journeys';
import { getDomainLabel } from '../i18n/translations';
import { FilledIcon } from './FilledIcon';
import academy from '../assets/journeys/area-0.webp';
import tent from '../assets/journeys/area-1.webp';
import books from '../assets/journeys/area-2.webp';
import shrine from '../assets/journeys/area-3.webp';
import './journeys.css';

const art = (q: Journey) =>
  /book|bücher|lesen|read/i.test(q.title)
    ? books
    : { Knowledge: academy, Strength: shrine, Discipline: tent, Mindfulness: books }[q.area];
const complete = (q: Journey) => q.steps.every((s) => s.done);
function Progress({ quest }: { quest: Journey }) {
  const percent = Math.round((100 * quest.steps.filter((s) => s.done).length) / quest.steps.length);
  return (
    <div className="j-meter">
      <div>
        <i style={{ width: percent + '%' }} />
      </div>
      {percent}%
    </div>
  );
}
const points = [
  [12, 86],
  [34, 78],
  [71, 71],
  [37, 60],
  [57, 53],
  [81, 46],
  [58, 39],
  [78, 33],
];
export function Journeys({
  save,
  update,
  back,
}: {
  save: HeroSave;
  update: (fn: (s: HeroSave) => void) => void;
  back: () => void;
}) {
  const de = save.language === 'de';
  const [filter, setFilter] = useView('journeyFilter',save.journeys?.length && save.journeys.every(complete) ? 1 : 0);
  const [selected, select] = useState('');
  const [path, setPath] = useState(false);
  const [draft, edit] = useState<Journey>();
  const [page, setPage] = useState(0);
  const quests = save.journeys ?? [];
  const q = quests.find((item) => item.id === selected);
  const entries = quests.filter((item) => filter === 2 || complete(item) === (filter === 1));
  const summary = (item: Journey) =>
    item.steps.filter((s) => s.done).length +
    ' / ' +
    item.steps.length +
    (de ? ' Meilensteine' : ' milestones');
  const goBack = () => {
    if (draft) edit(undefined);
    else if (path) setPath(false);
    else if (q) {
      if (filter !== 2) setFilter(complete(q) ? 1 : 0);
      select('');
    } else back();
  };
  const backButton = (
    <button aria-label={de ? 'Zurück' : 'Back'} onClick={goBack}>
      <ArrowLeft />
    </button>
  );
  const links = [
    ...save.habits.filter((h) => h.kind === 'good').map((h) => ['habit:' + h.id, h.title]),
    ...save.todos.filter((t) => !t.done).map((t) => ['todo:' + t.id, t.title]),
  ];
  if (draft) {
    const valid = draft.title.trim() && draft.steps.length && draft.steps.every((s) => s.title.trim());
    return (
      <section className="journeys j-editor">
        <header>
          {backButton}
          <h1>{de ? 'Reiseziel' : 'Journey'}</h1>
        </header>
        <label>
          {de ? 'Ziel' : 'Goal'}
          <input
            maxLength={80}
            value={draft.title}
            onChange={(e) => edit({ ...draft, title: e.target.value })}
          />
        </label>
        <label>
          {de ? 'Beschreibung' : 'Description'}
          <input
            maxLength={180}
            value={draft.description}
            onChange={(e) => edit({ ...draft, description: e.target.value })}
          />
        </label>
        <label>
          {de ? 'Bereich' : 'Area'}
          <select
            disabled={!!q}
            value={draft.area}
            onChange={(e) => edit({ ...draft, area: e.target.value as Journey['area'] })}
          >
            {LIFE_DOMAINS.map((a) => (
              <option value={a} key={a}>
                {getDomainLabel(a, save.language)}
              </option>
            ))}
          </select>
        </label>
        <p>
          {de ? 'Exklusiver Titel' : 'Exclusive title'} · {honors[draft.area]}
        </p>
        <h2>{de ? 'Meilensteine' : 'Milestones'}</h2>
        <p>
          {de
            ? 'Ein verknüpfter Abschluss zählt jeweils für den nächsten passenden Schritt.'
            : 'Each linked completion checks off the next matching step.'}
        </p>
        {draft.steps.map((s, i) => {
          const patch = (v: Partial<typeof s>) =>
            edit({ ...draft, steps: draft.steps.map((step, n) => (n === i ? { ...step, ...v } : step)) });
          return (
            <div className="j-step-edit" key={i}>
              <input
                aria-label={'Milestone ' + (i + 1)}
                placeholder={(de ? 'Schritt ' : 'Step ') + (i + 1)}
                value={s.title}
                maxLength={96}
                onChange={(e) => patch({ title: e.target.value })}
              />
              <button
                aria-label={de ? 'Entfernen' : 'Remove'}
                onClick={() => edit({ ...draft, steps: draft.steps.filter((_, n) => n !== i) })}
              >
                <Trash2 size={17} />
              </button>
              <select
                aria-label={de ? 'Verknüpfung' : 'Link'}
                value={s.link ?? ''}
                onChange={(e) =>
                  patch({ link: e.target.value, title: s.title || e.target.selectedOptions[0].text })
                }
              >
                <option value="">{de ? 'Manuell' : 'Manual'}</option>
                {s.link && !links.some(([id]) => id === s.link) && (
                  <option value={s.link}>
                    {de ? 'Abgeschlossen oder entfernt' : 'Completed or removed'}
                  </option>
                )}
                {links.map(([id, name]) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
          );
        })}
        <button
          className="j-add"
          onClick={() => edit({ ...draft, steps: [...draft.steps, { title: '', done: false }] })}
        >
          + {de ? 'Meilenstein' : 'Add milestone'}
        </button>
        <button
          disabled={!valid}
          className="j-primary"
          onClick={() => {
            update((s) => {
              const all = (s.journeys ??= []);
              const idx = all.findIndex((x) => x.id === draft.id);
              all[idx < 0 ? all.length : idx] = draft;
              updateHonor(s, draft);
            });
            select(draft.id);
            edit(undefined);
            setFilter(complete(draft) ? 1 : 0);
          }}
        >
          {de ? 'Speichern' : 'Save journey'}
        </button>
        {q && (
          <button
            className="j-delete"
            onClick={() => {
              if (window.confirm(de ? 'Ziel löschen?' : 'Delete journey?')) {
                update((s) => {
                  s.journeys = s.journeys?.filter((x) => x.id !== q.id);
                });
                edit(undefined);
                select('');
              }
            }}
          >
            {de ? 'Ziel löschen' : 'Delete journey'}
          </button>
        )}
      </section>
    );
  }
  const toggle = (i: number) =>
    update((s) => {
      const quest = s.journeys!.find((x) => x.id === selected)!;
      quest.steps[i].done = !quest.steps[i].done;
      updateHonor(s, quest);
    });
  const openMap = () => {
    const next = q ? q.steps.findIndex((s) => !s.done) : quests.findIndex((item) => !complete(item));
    setPage(Math.floor(Math.max(0, next) / points.length));
    setPath(true);
  };
  if (path) {
    const nodes = q ? q.steps : quests;
    const start = page * points.length;
    const current = nodes.findIndex((n) => ('steps' in n ? !complete(n) : !n.done));
    return (
      <section className="journeys j-path">
        <header>
          {backButton}
          <h1>{q ? q.title : 'Journeys'}</h1>
          <button onClick={() => setPath(false)} aria-label="List">
            <List />
          </button>
        </header>
        {nodes.slice(start, start + points.length).map((node, i) => {
          const n = i + start,
            done = 'steps' in node ? complete(node) : node.done;
          const [x, y] = points[i];
          return (
            <button
              key={n}
              style={{ left: x + '%', top: y + '%' }}
              className={
                'j-stop ' + (x > 52 ? 'west ' : '') + (done ? 'done' : current === n ? 'current' : '')
              }
              aria-pressed={done}
              onClick={() => {
                if ('steps' in node) {
                  select(node.id);
                  setPath(false);
                } else if (done || current === n) toggle(n);
              }}
            >
              <b>
                {done ? (
                  <FilledIcon name="check" size={16} />
                ) : (
                  current !== n && <FilledIcon name="lock" size={13} />
                )}
              </b>
              <span>{node.title}</span>
            </button>
          );
        })}
        {nodes.length > points.length && (
          <footer>
            <button aria-label={de ? "Vorherige Seite" : "Previous page"} disabled={!page} onClick={() => setPage(page - 1)}>
              <ChevronLeft className="mx-auto" size={20} strokeWidth={2.75} aria-hidden="true" />
            </button>
            {page + 1} / {Math.ceil(nodes.length / points.length)}
            <button aria-label={de ? "Nächste Seite" : "Next page"} disabled={start + points.length >= nodes.length} onClick={() => setPage(page + 1)}>
              <ChevronRight className="mx-auto" size={20} strokeWidth={2.75} aria-hidden="true" />
            </button>
          </footer>
        )}
      </section>
    );
  }
  const create = () =>
    edit({ id: uid(), title: '', description: '', area: 'Knowledge', steps: [{ title: '', done: false }] });
  const mapButton = (
    <button aria-label={de ? 'Pfad' : 'Path'} onClick={openMap}>
      <Map size={20} />
    </button>
  );
  if (q)
    return (
      <section className="journeys j-detail">
        <div
          className="j-hero"
          style={{ backgroundImage: 'linear-gradient(transparent 72%, #0d0d0f),url(' + art(q) + ')' }}
        >
          <header>
            {backButton}
            {mapButton}
            <button aria-label="Edit" onClick={() => edit(q)}>
              <MoreHorizontal />
            </button>
          </header>
        </div>
        <FilledIcon name="journal" size={35} />
        <h1>{q.title}</h1>
        <p>{q.description}</p>
        <div className="j-count">
          {summary(q)}
          <Progress quest={q} />
        </div>
        <div className="j-steps">
          {q.steps.map((s, i) => (
            <button key={i} aria-pressed={s.done} onClick={() => toggle(i)}>
              <b>{s.done && <FilledIcon name="check" size={15} />}</b>
              {s.title}
            </button>
          ))}
        </div>
        <div className="j-prize">
          <FilledIcon name={complete(q) ? 'trophy' : 'lock'} />
          {complete(q)
            ? de
              ? 'Freigeschaltet'
              : 'Unlocked'
            : de
              ? 'Titel bei Abschluss'
              : 'Completion title'}{' '}
          · {honors[q.area]}
        </div>
      </section>
    );
  return (
    <section className="journeys">
      <header>
        {backButton}
        <h1>Journeys</h1>
        {quests.length > 0 && mapButton}
        <button className="j-new" aria-label="New journey" onClick={create}>
          <FilledIcon name="plus" />
        </button>
      </header>
      <p>{de ? 'Deine langfristigen Ziele.' : 'Long-term goals for your real life.'}</p>
      <div className="j-tabs">
        {(de ? ['Aktiv', 'Erledigt', 'Alle'] : ['Active', 'Completed', 'All']).map((name, i) => (
          <button key={name} aria-pressed={i === filter} onClick={() => setFilter(i)}>
            {name}
          </button>
        ))}
      </div>
      {!entries.length && (
        <div className="j-empty">
          <h2>
            {!quests.length
              ? de
                ? 'Wohin führt deine Reise?'
                : 'Where will you go?'
              : de
                ? 'Keine Ziele in dieser Ansicht'
                : 'No journeys in this view'}
          </h2>
          {!quests.length && (
            <button className="j-primary" onClick={create}>
              {de ? 'Erstes Ziel anlegen' : 'Create your first journey'}
            </button>
          )}
        </div>
      )}
      {entries.map((item) => (
        <button key={item.id} className="j-card" onClick={() => select(item.id)}>
          <img alt="" src={art(item)} />
          <div>
            <h2>{item.title}</h2>
            <p>{summary(item)}</p>
            <Progress quest={item} />
          </div>
        </button>
      ))}
      {!!save.journeyHonors?.length && (
        <label>
          {de ? 'Profiltitel' : 'Profile title'}
          <select
            value={save.journeyTitle ?? ''}
            onChange={(e) =>
              update((s) => {
                s.journeyTitle = (e.target.value || undefined) as HeroSave['journeyTitle'];
              })
            }
          >
            <option value="">{de ? 'Keiner' : 'None'}</option>
            {save.journeyHonors.map((a) => (
              <option key={a} value={a}>
                {honors[a]}
              </option>
            ))}
          </select>
        </label>
      )}
    </section>
  );
}
