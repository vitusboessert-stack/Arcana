import { getDomainLabel } from '../i18n/translations';
import { useEffect, useState } from 'react';
import { BookOpen, Check, Compass, ListChecks, Map, Music2, Pause, Play, Settings, Swords, Trophy } from 'lucide-react';
import { campQuestConflicts, campQuestKey, parseCampQuests, type CampQuest } from '../engine/camp';
import { getCurrentBossDef, isHabitDue, today } from '../engine/game';
import { LIFE_DOMAINS, WORLD_REGIONS, type CampReflection, type HeroSave, type RealmSection, type TodoItem } from '../types/arcana';
import { HeroAvatar } from './PixelSprite';
import { MerlinDialogue } from './MerlinDialogue';
import { sceneUrl } from './sceneArt';

const SCENES = {
  'map-1': 'whispering-woods',
  'map-2': 'the-last-sanctuary',
  'map-3': 'silver-citadel',
  'map-4': 'campaign-ashen-marches',
  'map-5': 'moonlit-ruins',
} as const;

const GROUND = {
  'map-1': '#262c24',
  'map-2': '#777f9b',
  'map-3': '#3f305a',
  'map-4': '#51302c',
  'map-5': '#303652',
} as const;

const PANEL = 'rounded-2xl border border-white/10 bg-[#18171e] p-4';
const PRIMARY = 'min-h-10 rounded-full bg-[#f5f5f7] px-4 py-2 text-sm font-bold text-[#15131a] disabled:opacity-40';
const SECONDARY = 'min-h-10 rounded-full border border-white/12 bg-[#24212c] px-3 py-2 text-xs font-semibold text-[#eae3f5]';
const FIELD = 'w-full min-w-0 rounded-xl border border-white/12 bg-[#121118] p-2.5 text-sm text-[#f3eef8]';

interface CampProps {
  save: HeroSave;
  onSeen: (date: string) => void;
  onDraft: (date: string, text: string) => void;
  onImport: (date: string, quests: CampQuest[]) => number;
  onReflection: (date: string, reflection: CampReflection) => void;
  onOpenRealm: (section: RealmSection) => void;
  onHabits: () => void;
  onFocus: (task?: TodoItem) => void;
  onTask: (task: TodoItem) => void;
  onStrike: () => void;
  onAmbience: () => void;
}

export function CampView(props: CampProps) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const refresh = () => setNow(new Date());
    const timer = window.setInterval(refresh, 15000);
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);
  const date = today();
  return <CampDay key={date} {...props} date={date} hour={now.getHours()} />;
}

function CampDay({ save, date, hour, onSeen, onDraft, onImport, onReflection, onOpenRealm, onHabits, onFocus, onTask, onStrike, onAmbience }: CampProps & { date: string; hour: number }) {
  const de = save.language === 'de';
  const [planning, setPlanning] = useState(save.campPlanning?.briefingDate !== date);
  const [text, setText] = useState(save.campPlanning?.dump?.date === date ? save.campPlanning.dump.text : '');
  const [quests, setQuests] = useState<CampQuest[] | null>(null);
  const [feedback, setFeedback] = useState('');
  const [reflection, setReflection] = useState<CampReflection>(save.campPlanning?.reflections?.[date] ?? { wentWell: '', improve: '', tomorrow: '' });
  useEffect(() => {
    if (save.campPlanning?.briefingDate !== date) onSeen(date);
  }, [date, save.campPlanning?.briefingDate, onSeen]);

  const region = WORLD_REGIONS.find((item) => item.id === save.world.currentRegionId) ?? WORLD_REGIONS[0];
  const boss = getCurrentBossDef(save);
  const pet = save.pets.find((item) => item.id === save.activePetId) ?? null;
  const habits = save.habits.filter((habit) => isHabitDue(habit, date));
  const checkedHabits = habits.filter((habit) => habit.doneDates.includes(date)).length;
  const record = save.dailyHistory?.[date];
  const pending = save.todos.filter((task) => !task.done);
  const todosDone = record?.todosCompleted ?? save.todos.filter((task) => task.done).length;
  const todosPlanned = todosDone + pending.length;
  const focusMinutes = record?.focusMinutes ?? 0;
  const next = [...pending].sort((a, b) => {
    const overdue = (task: TodoItem) => Number(Boolean(task.dueDate && task.dueDate < date));
    return overdue(b) - overdue(a) || (a.priority ?? 'B').localeCompare(b.priority ?? 'B')
      || (a.dueDate || '9999').localeCompare(b.dueDate || '9999');
  })[0];
  const dayPhase = hour < 6 || hour >= 21 ? 'night' : hour < 11 ? 'morning' : hour < 17 ? 'day' : 'evening';
  const conflicts = campQuestConflicts(save);
  const available = (quests ?? []).filter(({ title }) => {
    const key = campQuestKey(title);
    if (!key || conflicts.has(key)) return false;
    conflicts.add(key);
    return true;
  });
  const availableIds = new Set(available.map(({ id }) => id));
  const tasksTotal = habits.length + todosPlanned;
  const journey = [
    [de ? 'Gewohnheiten' : 'Habits', `${checkedHabits}/${habits.length}`],
    ['To-Dos', `${todosDone}/${todosPlanned}`],
    ['Focus', `${focusMinutes} min`],
  ];
  const journal = Object.entries(save.campPlanning?.reflections ?? {}).sort(([a], [b]) => b.localeCompare(a));
  const updateQuest = (id: number, patch: Partial<CampQuest>) =>
    setQuests((items) => items?.map((item) => item.id === id ? { ...item, ...patch } : item) ?? null);
  const openPlanning = () => { setPlanning(true); setQuests(null); setFeedback(''); };

  return (
    <section className="space-y-4 pb-4" aria-label="Camp">
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#181524]">
        <div className={`camp-landscape camp-${dayPhase} camp-region-${region.mapId}`}>
          <img src={sceneUrl(SCENES[region.mapId])} alt="" className="pixel-svg absolute inset-0 h-full w-full object-cover" />
          <svg viewBox="0 0 180 65" preserveAspectRatio="xMidYMax meet" className="absolute inset-x-0 bottom-0 h-[78%] w-full" shapeRendering="crispEdges" aria-hidden="true">
            <path d="M0 58h30v-3h39v3h46v-3h35v3h30v7H0z" fill={GROUND[region.mapId]} />
            {region.mapId === 'map-2' && (
              <path d="M7 56h18v2H7zm29-2h18v2H36zm108 0h15v2h-15zM12 16h2v2h-2zm58-8h2v2h-2zm18 23h2v2h-2zm52-16h2v2h-2zm23 22h2v2h-2z" fill="#b9c9e8" />
            )}
            {region.mapId === 'map-4' && <path d="M9 33h2v2H9zm49-25h2v2h-2zm44 22h2v2h-2zm42-15h2v2h-2zm17 19h2v2h-2z" fill="#e58b50" />}

            <path d="M9 55L39 13h8l30 42z" fill="#483345" />
            <path d="M13 54L42 15l4 4 25 35z" fill="#b48158" />
            <path d="M42 15l6 5 24 34H50z" fill="#e1ae71" />
            <path d="M38 54l7-21 8 21z" fill="#392331" />
            <path d="M8 56h69v2H8zm33-46h2v5h-2z" fill="#272030" />
            <path d="M116 55h5v-2h10v2h5v3h-20z" fill="#6a4240" />
            <g className="camp-fire">
              <path d="M124 38h3v5h3v4h3v6h-3v3h-9v-3h-3v-6h3v-4h3z" fill="#ec6d43" />
              <path d="M125 44h3v5h2v5h-8v-4h3z" fill="#ffd47f" />
            </g>
          </svg>
          <div className="absolute bottom-1 left-[44%] h-[72%] w-[28%] max-w-36">
            <HeroAvatar avatar={save.avatar} className={save.className} equipped={save.equipped} costume={save.costume}
              costumeMode={save.costumeMode} activeCosmetics={save.activeCosmetics} activePet={pet} includeBackground={false}
              plainPortrait classNameWrapper="h-full w-full" />
          </div>
          <button type="button" aria-label={de ? 'Einstellungen' : 'Settings'} onClick={() => onOpenRealm('Settings')}
            className="absolute right-3 top-3 hidden lg:grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-[#16131d]/90 text-white"><Settings size={17} /></button>
        </div>
        <div className="px-4 py-3 text-center">
          <h1 className="text-xl font-semibold text-white">{de ? `Willkommen, ${save.name}` : `Welcome, ${save.name}`}</h1>
          <p className="text-xs text-[#b8adc6]">{region.name}</p>
        </div>
      </div>

      {planning ? (
        <div className={PANEL}>
          <MerlinDialogue lang={de ? 'de' : 'en'} title={de ? 'Merlins Tagesbriefing' : "Merlin's Daily Briefing"}
            text={de ? `Ein neuer Tag wartet, ${save.name}. Was möchtest du heute erreichen?` : `A new day awaits, ${save.name}. What do you wish to accomplish today?`} />
          {quests === null ? (
            <form className="mt-3 space-y-3" onSubmit={(event) => {
              event.preventDefault();
              const parsed = parseCampQuests(text);
              if (!parsed.length) { setFeedback(de ? 'Schreib mindestens eine Aufgabe auf.' : 'Write at least one task.'); return; }
              setQuests(parsed);
              setFeedback('');
            }}>
              <label className="block text-sm font-semibold text-white">
                {de ? 'Aufgaben sammeln' : 'Daily Quest Dump'}
                <textarea className={`${FIELD} mt-1.5`} rows={4} maxLength={3000} value={text}
                  onChange={(event) => { setText(event.target.value); onDraft(date, event.target.value); }}
                  placeholder={de ? '• Rechnung bezahlen morgen !A\n• 10 Seiten lesen #Knowledge' : '• Pay invoice tomorrow !A\n• Read 10 pages #Knowledge'} />
              </label>
              <div className="flex flex-wrap gap-2">
                <button type="submit" className={PRIMARY}>{de ? 'Aufgaben vorbereiten' : 'Prepare My Quests'}</button>
                <button type="button" className={SECONDARY} onClick={() => setPlanning(false)}>{de ? 'Vorerst überspringen' : 'Skip for now'}</button>
              </div>
            </form>
          ) : (
            <div className="mt-3 space-y-3">
              {quests.map((quest) => (
                <fieldset key={quest.id} className="space-y-2 border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2">
                    <input className={FIELD} aria-label={de ? 'Aufgabe' : 'Quest title'} maxLength={90} value={quest.title} onChange={(event) => updateQuest(quest.id, { title: event.target.value })} />
                    <button type="button" className={SECONDARY} aria-label={de ? 'Aufgabe entfernen' : 'Remove quest'} onClick={() => setQuests(quests.filter(({ id }) => id !== quest.id))}>×</button>
                  </div>
                  <div className="grid grid-cols-[1fr_auto] gap-2">
                    <select className={FIELD} aria-label={de ? 'Kategorie' : 'Category'} value={quest.domain} onChange={(event) => updateQuest(quest.id, { domain: event.target.value as CampQuest['domain'] })}>
                      {LIFE_DOMAINS.map((item) => <option key={item} value={item}>{getDomainLabel(item, save.language)}</option>)}
                    </select>
                    <select className={FIELD} aria-label={de ? 'Priorität' : 'Priority'} value={quest.priority} onChange={(event) => updateQuest(quest.id, { priority: event.target.value as CampQuest['priority'] })}>
                      {['A', 'B', 'C'].map((item) => <option key={item}>{item}</option>)}
                    </select>
                    <input className={FIELD} aria-label={de ? 'Frist' : 'Deadline'} type="date" value={quest.dueDate} onChange={(event) => updateQuest(quest.id, { dueDate: event.target.value })} />
                  </div>
                  {!availableIds.has(quest.id) && <p className="text-xs text-[#efc589]">{de ? 'Leer oder bereits vorhanden' : 'Empty or already on your list'}</p>}
                </fieldset>
              ))}
              <div className="flex flex-wrap gap-2">
                <button type="button" className={PRIMARY} disabled={!available.length} onClick={() => {
                  const count = onImport(date, available);
                  setFeedback(de ? `${count} Aufgaben hinzugefügt` : `${count} quests added`);
                  setText(''); setQuests(null); setPlanning(false);
                }}>{de ? 'In To-Dos übernehmen' : 'Import into To-Dos'} · {available.length}</button>
                <button type="button" className={SECONDARY} onClick={() => setQuests(null)}>{de ? 'Zurück' : 'Back'}</button>
                <button type="button" className={SECONDARY} onClick={() => setPlanning(false)}>{de ? 'Vorerst überspringen' : 'Skip for now'}</button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <>
          <div className={PANEL}>
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-semibold text-white">{de ? 'Heute unterwegs' : "Today's Journey"}</h2>
              <button type="button" className={SECONDARY} onClick={openPlanning}>{de ? 'Aufgaben sammeln' : 'Quest Dump'}</button>
            </div>
            <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
              {journey.map(([label, amount]) => <div key={label} className="rounded-xl bg-[#211e2a] px-1 py-2">
                <dt className="text-[11px] text-[#c5b9d1]">{label}</dt><dd className="font-bold text-white">{amount}</dd>
              </div>)}
            </dl>
            <progress aria-label={de ? 'Tagesfortschritt' : 'Daily progress'} className="camp-progress mt-3 block h-1.5 w-full" max={tasksTotal || 1} value={checkedHabits + todosDone} />
          </div>
          {next && <div className={PANEL}>
            <h2 className="font-semibold text-white">{de ? 'Nächste Quest' : 'Next Quest'}</h2>
            <p className="mt-1 break-words text-sm text-[#e4d9ef]">{next.title}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" className={SECONDARY} onClick={() => onTask(next)}>{de ? 'Aufgabe öffnen' : 'Open task'}</button>
              <button type="button" className={SECONDARY} onClick={() => onFocus(next)}>{de ? 'Fokus starten' : 'Start focus'}</button>
            </div>
          </div>}
          {!next && habits.some((habit) => !habit.doneDates.includes(date)) && (
            <div className={PANEL}>
              <h2 className="font-semibold text-white">{de ? 'Nächste Quest' : 'Next Quest'}</h2>
              <p className="mt-1 break-words text-sm text-[#e4d9ef]">{habits.find((habit) => !habit.doneDates.includes(date))?.title}</p>
              <button type="button" className={`${SECONDARY} mt-3`} onClick={onHabits}>{de ? 'Gewohnheiten öffnen' : 'Open Habits'}</button>
            </div>
          )}
        </>
      )}
      {feedback && <p role="status" className="text-sm text-[#e5ca9f]">{feedback}</p>}

      <div className={PANEL}>
        <h2 className="font-semibold text-white">{de ? 'Aktuelle Expedition' : 'Current Expedition'}</h2>
        <p className="mt-1 text-sm text-[#c8bdd4]">{boss.name}</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button type="button" onClick={() => onOpenRealm('World Map')} className={SECONDARY}><Map size={15} className="mr-1 inline" />{de ? 'Weltkarte' : 'World Map'}</button>
          <button type="button" onClick={() => onOpenRealm('Boss')} className={SECONDARY}><Swords size={15} className="mr-1 inline" />Boss</button>
        </div>
      </div>
      <button type="button" onClick={() => onOpenRealm('Achievements')} className={`${PANEL} flex w-full items-center gap-3 text-left text-sm text-white`}>
        <Trophy size={18} className="text-[#e7b45b]" />
        <span className="flex-1 font-semibold">{de ? 'Meilensteine' : 'Milestones'}</span>
        <span className="text-[#c8bdd4]">{save.bossWins} {de ? 'Boss-Siege' : 'boss wins'}</span>
      </button>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={onHabits} className={SECONDARY}><ListChecks size={15} className="mr-1 inline" />{de ? 'Gewohnheiten' : 'Habits'}</button>
        <button type="button" onClick={() => onFocus()} className={SECONDARY}><Compass size={15} className="mr-1 inline" />Focus</button>
      </div>
      <button type="button" onClick={onAmbience} aria-pressed={Boolean(save.ambientEnabled)} className={`${PANEL} flex w-full items-center gap-3 text-sm text-white`}>
        <Music2 size={17} className="text-[#bda2f2]" /> <span className="flex-1 text-left">{de ? 'Lagerklänge' : 'Camp Ambience'}</span>
        {save.ambientEnabled ? <Pause size={17} /> : <Play size={17} />}
      </button>

      <details className={PANEL}>
        <summary className="cursor-pointer font-semibold text-white">{de ? 'Abendreflexion' : 'Evening Reflection'}</summary>
        <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-[#ddd1e9]">
          {[...journey, ['XP', record?.xpEarned ?? 0], [de ? 'Gold verdient' : 'Gold earned', record?.goldEarned ?? 0], [de ? 'Boss-Schaden bereit' : 'Queued Boss Damage', save.damageQueued]].map(([label, value]) =>
            <p key={label} className="rounded-lg bg-[#221e2a] p-2">{label} <strong className="block text-white">{value}</strong></p>)}
        </div>
        <div className="mt-3 space-y-2">
          {([
            ['wentWell', de ? 'Was lief gut?' : 'What went well?'],
            ['improve', de ? 'Was kannst du verbessern?' : 'What could you improve?'],
            ['tomorrow', de ? 'Was hat morgen Priorität?' : "What is tomorrow's main priority?"],
          ] as const).map(([field, label]) => <label key={field} className="block text-xs text-[#cabcda]">{label}
            <textarea className={`${FIELD} mt-1`} maxLength={400} rows={2} value={reflection[field]} onChange={(event) => setReflection({ ...reflection, [field]: event.target.value })} />
          </label>)}
          <div className="flex flex-wrap gap-2">
            <button type="button" className={SECONDARY} onClick={() => { onReflection(date, reflection); setFeedback(de ? 'Reflexion gespeichert' : 'Reflection saved'); }}><Check size={14} className="mr-1 inline" />{de ? 'Speichern' : 'Save reflection'}</button>
            <button type="button" className={PRIMARY} disabled={record?.resolved} onClick={onStrike}>
              {record?.resolved ? (de ? 'Tag ausgewertet' : 'Day resolved') : (de ? 'Tag beenden & Boss angreifen' : 'End Day & Strike Boss')}
            </button>
          </div>
        </div>
      </details>

      <details className={PANEL}>
        <summary className="cursor-pointer font-semibold text-white"><BookOpen size={16} className="mr-2 inline text-[#bda2f2]" />{de ? 'Lagerjournal' : 'Camp Journal'}</summary>
        {journal.length ? journal.map(([day, entry]) => (
          <article key={day} className="mt-3 border-t border-white/10 pt-2 text-xs text-[#dacde6]">
            <h3 className="font-bold text-white">{day}</h3>
            {[entry.wentWell, entry.improve, entry.tomorrow].filter(Boolean).map((value, index) => <p key={index} className="mt-1 whitespace-pre-wrap break-words">{value}</p>)}
          </article>
        )) : <p className="mt-2 text-xs text-[#b8adc6]">{de ? 'Hier erscheinen deine Reflexionen.' : 'Your reflections will appear here.'}</p>}
      </details>
    </section>
  );
}
