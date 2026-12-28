import { DialogueCopy, MerlinBubble } from './MerlinDialogue';
import { useState, useRef } from 'react';
import {
  campQuestConflicts,
  campQuestKey,
  campRecap,
  importCampQuests,
  parseCampQuests,
} from '../engine/camp';
import { isHabitDue } from '../engine/game';
import { getDomainLabel } from '../i18n/translations';
import { LIFE_DOMAINS, type HeroSave, type LifeDomain } from '../types/arcana';
import { CompanionMotionSheet } from './CompanionMotionSheet';
import { FilledIcon, type FilledIconName } from './FilledIcon';
import './ritual.css';

export const duration = (m: number) =>
  [m >= 60 ? Math.floor(m / 60) + ' h' : '', m % 60 ? (m % 60) + ' min' : ''].filter(Boolean).join(' ') || '0 min';
type Props = {
  save: HeroSave;
  date: string;
  evening: boolean;
  invite: boolean;
  update: (fn: (s: HeroSave) => void) => void;
  close: () => void;
  strike: () => void;
};
export function CampRitual({ save, date, evening, invite, update, close, strike }: Props) {
  const de = save.language === 'de';
  const [hour] = useState(() => new Date().getHours());
  const greeting = hour < 5 ? ['Noch wach?', 'Still awake?']
    : hour < 12 ? ['Guten Morgen!', 'Good morning!']
    : hour < 18 ? ['Guten Tag!', 'Good afternoon!'] : ['Guten Abend!', 'Good evening!'];
  const camp = save.campPlanning;
  const plan = camp?.plan?.date === date ? camp.plan : null;
  const rec = save.dailyHistory[date];
  const recap = camp?.evening?.date === date ? camp.evening : campRecap(save, date);
  const [minutes, setMinutes] = useState(plan?.minutes ?? 120);
  const [domain, setDomain] = useState<LifeDomain>(plan?.domain ?? 'Knowledge');
  const [input, setInput] = useState(camp?.dump?.date === date ? camp.dump.text : '');
  const [tasks, setTasks] = useState(() =>
    save.todos
      .filter((t) => !t.done && (!t.dueDate || t.dueDate <= date))
      .map((t) => ({
        id: t.id,
        title: t.title,
        priority: plan ? plan.priorities.includes(t.id) : !!t.pinnedToBoard,
      }))
      .sort(
        (a, b) =>
          Number(b.priority) - Number(a.priority) ||
          (plan?.priorities.indexOf(a.id) ?? 0) - (plan?.priorities.indexOf(b.id) ?? 0),
      ),
  );
  const [editing, setEditing] = useState(Boolean(input));
  const [note, setNote] = useState(camp?.reflections?.[date]?.wentWell ?? '');
  const [error, setError] = useState('');
  const [additions, setAdditions] = useState<ReturnType<typeof parseCampQuests>>([]);
  function parse() {
    const keys = campQuestConflicts(save);
    for (const t of tasks) keys.add(campQuestKey(t.title));
    return parseCampQuests(input)
      .filter((t) => {
        const k = campQuestKey(t.title);
        if (keys.has(k)) return false;
        keys.add(k);
        return true;
      })
      .map((t, i) => ({ ...t, id: additions.length + i, dueDate: t.dueDate || date }));
  }
  function add() {
    const more = parse();
    if (!more.length) {
      setError(de ? 'Bitte eine neue Aufgabe eingeben.' : 'Enter a new, unique task.');
      return;
    }
    setAdditions([...additions, ...more]);
    setTasks([
      ...tasks,
      ...more.map((t) => ({ id: 'new:' + t.id, title: t.title, priority: t.dueDate <= date })),
    ]);
    setInput('');
    setEditing(false);
    setError('');
  }
  function finish(begin: boolean) {
    update((s) => {
      const daily = (s.campPlanning ??= {});
      if (evening) {
        daily.reflectionShownDate = date;
        if (note.trim() || daily.reflections?.[date])
          (daily.reflections ??= {})[date] = {
            improve: daily.reflections?.[date]?.improve ?? '',
            tomorrow: daily.reflections?.[date]?.tomorrow ?? '',
            wentWell: note,
          };
        if (daily.evening?.date === date) {
          daily.evening.dismissed = true;
          if (begin) daily.evening.rested = true;
        }
      } else if (begin) {
        const extra = parse();
        importCampQuests(s, [...additions, ...extra].reverse());
        const ids = [...tasks.filter((t) => t.priority), ...extra.filter((t) => t.dueDate <= date)]
          .map((t) =>
            typeof t.id === 'string' && !t.id.startsWith('new:')
              ? t.id
              : s.todos.find((x) => campQuestKey(x.title) === campQuestKey(t.title))?.id,
          )
          .filter((id): id is string => !!id);
        const completedIds = (plan?.priorities ?? []).filter((id) =>
          s.todos.some((t) => t.id === id && t.done),
        );
        daily.plan = { date, domain, minutes, priorities: [...completedIds, ...ids] };
        delete daily.dump;
        if (invite) daily.merlinVisitDate = date;
      } else
        daily.dump = {
          date,
          text: [
            ...additions.map((t) => t.title + ' !' + t.priority + ' #' + t.domain + ' ' + t.dueDate),
            input,
          ]
            .filter(Boolean)
            .join('\n'),
        };
    });
    close();
    if (evening && begin && !rec?.resolved) strike();
  }
  const stats: [FilledIconName, string | number, string][] = evening
    ? [
        ['todos', recap.completed + ' / ' + recap.total, de ? 'Erledigt' : 'Completed'],
        ['focus', duration(rec?.focusMinutes ?? 0), de ? 'Fokus' : 'Focused'],
        [
          'trophy',
          '+' + (rec?.xpEarned ?? 0).toLocaleString(de ? 'de-DE' : 'en-US'),
          de ? 'Erhaltene XP' : 'XP Gained',
        ],
      ]
    : [
        ['quest', save.habits.filter((h) => isHabitDue(h, date)).length, de ? 'Routinen' : 'Habits'],
        ['todos', tasks.length, de ? 'Aufgaben' : 'Tasks'],
        ['focus', duration(minutes), de ? 'Fokusziel' : 'Focus Goal'],
      ];
  const submitting = useRef(false);
  const choices = JSON.stringify([minutes,domain,tasks.map(t=>[t.id,t.priority])]);
  const original = useRef(choices);
  return (
    <CompanionMotionSheet
      className="companion-sheet camp-ritual"
      canDismiss={() => submitting.current || evening || choices === original.current ||
        confirm(de ? 'Änderungen am Tagesplan verwerfen?' : 'Discard changes to the daily plan?')}
      label={evening ? (de ? 'Abendreflexion' : 'Evening reflection') : (de ? 'Tagesplanung' : 'Daily briefing')}
      onClose={() => finish(submitting.current)}
    >
      {(dismiss) => (
        <div className={evening ? 'ritual-content' : 'ritual-content morning'}>
          <div className="sheet-tools">
          <div className="ritual-grip"/>
          <button
            data-sheet-autofocus
            data-sheet-close aria-label={de ? 'Schließen' : 'Close'}
            onClick={() => dismiss()}
          />
          </div>
          <header>
            <MerlinBubble translucent>
              <DialogueCopy text={greeting[de ? 0 : 1] + ' ' + (evening
                ? de
                  ? 'Der Tag klingt aus. Was ist dir heute gut gelungen? Halte einen kleinen Erfolg fest und überlege, was du morgen anders machen möchtest.'
                  : 'The day is drawing to a close. What went well today? Take a moment to remember one small win and decide what you’d like to try tomorrow.'
                : de
                  ? 'Was möchtest du heute schaffen? Wähle zuerst eine wichtige Aufgabe und plane etwas Zeit ein, in der du dich ganz darauf konzentrierst.'
                  : 'What would you like to accomplish today? Pick one important quest and set aside a little time to give it your full attention.')} />
            </MerlinBubble>
          </header>
          <div className="ritual-stats">
            {stats.map(([name, value, label]) => (
              <div key={name}>
                <b>
                  <FilledIcon name={name} />
                  {value}
                </b>
                {label}
              </div>
            ))}
          </div>
          {evening ? (
            <>
              <h3>
                <FilledIcon name="feather" />
                {de ? 'Heutige Prioritäten' : 'Today’s Priorities'}
              </h3>
              <div className="ritual-list">
                {recap.tasks.length ? (
                  recap.tasks.map((t, i) => (
                    <div key={i}>
                      <i className={t.done ? 'marked' : ''}>
                        {t.done && <FilledIcon name="check" size={15} />}
                      </i>
                      {t.done ? <s>{t.title}</s> : t.title}
                    </div>
                  ))
                ) : (
                  <p>{de ? 'Keine Prioritäten festgelegt.' : 'No priorities set.'}</p>
                )}
              </div>
              <h3>
                <FilledIcon name="journal" />
                {de ? 'Reflexion' : 'Reflection'}
              </h3>
              <textarea
                rows={3}
                maxLength={1200}
                aria-label="Reflection"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={
                  de
                    ? 'Was lief gut? Was möchtest du morgen besser machen?'
                    : 'What went well today?\nWhat can you do better tomorrow?'
                }
              />
            </>
          ) : (
            <section className="ritual-plan" aria-labelledby="plan-title">
              <div className="plan-heading">
                <FilledIcon name="sun" size={22} />
                <div>
                  <h3 id="plan-title">{de ? 'Plane deinen Tag' : 'Plan Your Day'}</h3>
                  <p>{tasks.length
                    ? de ? 'Markiere Prioritäten und verschiebe sie mit ≡ nach oben.' : 'Select priorities and tap ≡ to move them up.'
                    : de ? 'Füge eine Aufgabe hinzu, um deinen Fokus zu setzen.' : 'Add a quest to set your focus.'}</p>
                </div>
                <button type="button" aria-expanded={editing} aria-controls="plan-quests"
                  aria-label={editing ? (de ? 'Eingabe schließen' : 'Close input') : (de ? 'Aufgabe hinzufügen' : 'Add a quest')}
                  onClick={() => { setEditing(!editing); setError(''); }}>
                  <FilledIcon name="plus" size={18} />
                </button>
              </div>
              <div id="plan-quests" className="ritual-list">
                {editing && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    add();
                  }}
                >
                  <FilledIcon name="edit" size={17} />
                  <input autoFocus
                    placeholder={de ? 'Aufgabe hinzufügen …' : 'Add a quest…'}
                    value={input}
                    onChange={(e) => {
                      setInput(e.target.value);
                      setError('');
                    }}
                  />
                  <button aria-label="Add" type="submit">
                    <FilledIcon name="plus" size={16} />
                  </button>
                </form>)}
                {tasks.map((t, i) => (
                  <div key={t.id}>
                    <button
                      aria-pressed={t.priority}
                      onClick={() =>
                        setTasks(tasks.map((a) => (a === t ? { ...a, priority: !a.priority } : a)))
                      }
                    >
                      <i className={t.priority ? 'marked' : ''}>
                        {t.priority && <FilledIcon name="check" size={15} />}
                      </i>
                      {t.title}
                    </button>
                    <button
                      aria-label={de ? 'Nach oben' : 'Move up'}
                      disabled={!i}
                      onClick={() => {
                        const a = [...tasks];
                        a.splice(i, 1);
                        a.splice(i - 1, 0, t);
                        setTasks(a);
                      }}
                    >
                      ≡
                    </button>
                  </div>
                ))}
              </div>
              {error && <p role="alert">{error}</p>}
              <div className="ritual-goal">
                <h3>
                  <FilledIcon name="focus" />
                  {de ? 'Fokusziel' : 'Focus Goal'}
                </h3>
                <select
                  aria-label="Area"
                  value={domain}
                  onChange={(e) => setDomain(e.target.value as LifeDomain)}
                >
                  {LIFE_DOMAINS.map((a) => (
                    <option key={a} value={a}>
                      {getDomainLabel(a, save.language)}
                    </option>
                  ))}
                </select>
                <select aria-label={de?'Minuten':'Minutes'} value={minutes} onChange={(e) => setMinutes(+e.target.value)}>
                  {[15, 25, 30, 45, 60, 90, 120, 150, 180, 240, 300, 360, 480].map((m) => (
                    <option key={m} value={m}>
                      {duration(m)}
                    </option>
                  ))}
                </select>
              </div>
            </section>
          )}
          <button
            className="ritual-primary"
            onClick={() => {
              if (!evening && input.trim() && !parse().length) {
                setEditing(true);
                add();
                return;
              }
              submitting.current = true;
              dismiss();
            }}
          >
            <FilledIcon name={evening ? 'moon' : 'play'} size={17} />
            {evening
              ? rec?.resolved
                ? de
                  ? 'Im Camp ausruhen'
                  : 'Rest at camp'
                : !save.encounter?.started
                  ? (de ? 'Tag beenden' : 'End Day')
                  : de
                  ? 'Tag beenden & Boss angreifen'
                  : 'End Day & Strike Boss'
              : de
                ? 'Reise beginnen'
                : 'Begin your journey'}
          </button>
          {!evening && (
            <button className="ritual-skip" onClick={() => dismiss()}>
              {de ? 'Vorerst überspringen' : 'Skip for now'}
            </button>
          )}
        </div>
      )}
    </CompanionMotionSheet>
  );
}
