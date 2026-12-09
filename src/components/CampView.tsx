import { getDomainLabel } from '../i18n/translations';
import { useEffect, useRef, useState } from 'react';
import { BookOpen, Check, ChevronRight, Map, Moon, Music2, Pause, Pencil, Play, Plus, Settings, Swords, Target, Trophy, X, type LucideIcon } from 'lucide-react';
import { campQuestConflicts, campQuestKey, parseCampQuests, type CampQuest } from '../engine/camp';
import { getCurrentBossDef, getCurrentBossMaxHp, isHabitDue, today } from '../engine/game';
import { LIFE_DOMAINS, WORLD_REGIONS, type CampReflection, type HeroSave, type RealmSection, type TodoItem } from '../types/arcana';
import { HeroAvatar } from './PixelSprite';
import { MerlinDialogue } from './MerlinDialogue';
import { sceneUrl } from './sceneArt';
import { displayBossName } from './RaidBossCard';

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

function CampAction({ icon: Icon, label, onClick }: { icon: LucideIcon; label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick}
      className="flex min-h-24 flex-col items-center justify-center gap-2 rounded-2xl border border-white/10 bg-[#211d28] px-2 py-3 text-center text-sm font-semibold text-[#f4edf8] hover:bg-[#2c2535]">
      <Icon className="h-6 w-6 text-[#cfb5ed]" strokeWidth={1.7} aria-hidden="true" />
      {label}
    </button>
  );
}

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
  const planningCard = useRef<HTMLDivElement>(null);
  const reflectionDialog = useRef<HTMLDialogElement>(null);
  const journalDialog = useRef<HTMLDialogElement>(null);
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
  const record = save.dailyHistory?.[date];
  const checkedHabits = habits.filter((habit) =>
    habit.doneDates.includes(date) || (record?.resolved && habit.kind === 'bad' && !habit.slips.includes(date))
  ).length;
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
  const tasksDone = checkedHabits + todosDone;
  const bossHpPercent = Math.min(100, Math.max(0, Math.round(save.bossHp / Math.max(1, getCurrentBossMaxHp(save)) * 100)));
  const journey = [
    [de ? 'Gewohnheiten' : 'Habits', `${checkedHabits}/${habits.length}`],
    ['To-Dos', `${todosDone}/${todosPlanned}`],
    ['Focus', `${focusMinutes} min`],
  ];
  const journal = Object.entries(save.campPlanning?.reflections ?? {}).sort(([a], [b]) => b.localeCompare(a));
  const updateQuest = (id: number, patch: Partial<CampQuest>) =>
    setQuests((items) => items?.map((item) => item.id === id ? { ...item, ...patch } : item) ?? null);
  const openPlanning = () => {
    setPlanning(true);
    setQuests(null);
    setFeedback('');
    requestAnimationFrame(() => planningCard.current?.scrollIntoView({ block: 'nearest' }));
  };
  const continueJourney = () => {
    if (next) onTask(next);
    else if (checkedHabits < habits.length) onHabits();
    else onOpenRealm('World Map');
  };

  return (
    <section className="space-y-4 pb-4" aria-label="Camp">
      <div className="camp-hero relative overflow-hidden rounded-2xl bg-[#16131f]">
        <div className={`camp-landscape camp-${dayPhase} camp-region-${region.mapId}`}>
          <img src={sceneUrl(SCENES[region.mapId])} alt="" className="pixel-svg absolute inset-0 h-full w-full object-cover" />
          <svg viewBox="0 0 180 65" preserveAspectRatio="xMidYMax meet" className="absolute inset-x-0 bottom-0 h-full w-full" shapeRendering="crispEdges" aria-hidden="true">
            {region.mapId === 'map-1' && (
              <g aria-hidden="true">
                <path d="M138 57V27h5v-6h7v-4h14v4h7v6h6v30h-9V31h-5v-6h-12v6h-5v26z" fill="#222138" />
                <path d="M139 32h6v-5h6v-5h13v-3h-14v4h-7v6h-4zM168 31h4v23h-4z" fill="#565172" />
                <path d="M0 57V12H8v13h3v-6h4v-5h7v-4h8V7h9v4h-8v4h-8v5h-6v8h-4v17h-3v12z" fill="#322533" />
                <path d="M8 51V30h3v-8h5v-6h8v-3h10v2h-9v4h-7v5h-4v7h-3v20z" fill="#906044" />
                <path d="M0 6h12V4h11V2h16v3h15v3H43v4H31v3H17v4H5v-5H0zM173 7h7v12h-8v-5h-8v-3h-9V8h18z" fill="#242a3e" />
                <path d="M21 19h1v7h-1zm14-5h1v7h-1z" fill="#9f7243" />
                <path d="M19 26h5v6h-5zm14-5h5v7h-5z" fill="#b47546" />
                <path d="M20 27h3v4h-3zm14-5h3v5h-3z" fill="#ffce80" />
              </g>
            )}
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
        <div className="camp-greeting relative px-4 pb-4 pt-2 text-center">
          <h1 className="break-words text-xl font-semibold text-white sm:text-2xl">{de ? `Willkommen, ${save.name}` : `Welcome, ${save.name}`}</h1>
          <p className="camp-region-label mt-2 inline-flex max-w-full items-center gap-2 border border-[#765b91]/60 bg-[#2b2138] px-5 py-1 text-xs font-semibold text-[#efe5f7]"><span aria-hidden="true">◆</span>{region.name}<span aria-hidden="true">◆</span></p>
        </div>
      </div>

      {planning && (
        <div ref={planningCard} className="scroll-mt-24">
          <MerlinDialogue title={de ? 'Merlins Tagesbriefing' : "Merlin's Daily Briefing"}
            text={de ? `Ein neuer Tag wartet, ${save.name}. Was möchtest du heute erreichen?` : `A new day awaits, ${save.name}. What do you wish to accomplish today?`} />
          {quests === null ? (
            <form className="mt-4 space-y-3" onSubmit={(event) => {
              event.preventDefault();
              const parsed = parseCampQuests(text);
              if (!parsed.length) { setFeedback(de ? 'Schreib mindestens eine Aufgabe auf.' : 'Write at least one task.'); return; }
              setQuests(parsed);
              setFeedback('');
            }}>
              <label className="block min-w-0 text-base font-semibold text-white">
                <span className="flex items-center gap-2"><Pencil size={18} className="text-[#e7b864]" aria-hidden="true" />{de ? 'Aufgaben sammeln' : 'Daily Quest Dump'}</span>
                <textarea className={`${FIELD} mt-2 border-[#665174]/60 bg-[#201b28]`} rows={3} maxLength={3000} value={text}
                  onChange={(event) => { setText(event.target.value); onDraft(date, event.target.value); }}
                  placeholder={de ? '• Rechnung bezahlen morgen !A\n• 10 Seiten lesen #Knowledge' : '• Pay invoice tomorrow !A\n• Read 10 pages #Knowledge'} />
              </label>
              <div className="flex flex-wrap gap-2">
                <button type="submit" className={PRIMARY}><Plus size={15} className="mr-1 inline" aria-hidden="true" />{de ? 'Aufgaben vorbereiten' : 'Prepare My Quests'}</button>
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
      )}
      {feedback && <p role="status" className="text-sm text-[#e5ca9f]">{feedback}</p>}

      <div className={PANEL}>
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-white">{de ? 'Heute' : 'Today'}</h2>
          <span className="font-mono-num text-sm font-semibold text-[#e5d8ee]">{tasksDone} / {tasksTotal}</span>
        </div>
        <progress aria-label={de ? 'Tagesfortschritt' : 'Daily progress'} className="camp-progress mt-2.5 block h-2 w-full" max={tasksTotal || 1} value={tasksDone} />
      </div>

      <button type="button" onClick={() => onOpenRealm('Boss')} className={`${PANEL} flex min-h-[72px] w-full items-center gap-3.5 text-left hover:bg-[#231e2b]`}>
        <Swords size={24} className="shrink-0 text-[#f29287]" strokeWidth={1.7} aria-hidden="true" />
        <span className="min-w-0 flex-1">
          <span className="block break-words text-sm font-bold text-white">{displayBossName(boss.name)}</span>
          <span className="mt-0.5 block text-xs text-[#bdb0c9]">{de ? 'Aktueller Boss' : 'Current Boss'} · {bossHpPercent}% HP</span>
        </span>
        <ChevronRight size={17} className="shrink-0 text-[#cbbad9]" aria-hidden="true" />
      </button>

      <button type="button" onClick={continueJourney} className={`${PRIMARY} min-h-11 w-full`}>
        <Play size={16} className="mr-2 inline fill-current" aria-hidden="true" />
        {de ? 'Reise fortsetzen' : 'Continue Journey'}
      </button>

      <div className="grid grid-cols-2 gap-2.5">
        <CampAction icon={Pencil} label={de ? 'Aufgaben sammeln' : 'Quest Dump'} onClick={openPlanning} />
        <CampAction icon={Target} label={de ? 'Fokus starten' : 'Start Focus'} onClick={() => onFocus(next)} />
        <CampAction icon={Moon} label={de ? 'Abendreflexion' : 'Evening Reflection'} onClick={() => reflectionDialog.current?.showModal()} />
        <CampAction icon={BookOpen} label={de ? 'Lagerjournal' : 'Camp Journal'} onClick={() => journalDialog.current?.showModal()} />
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        <button type="button" onClick={() => onOpenRealm('World Map')} className={SECONDARY}><Map size={14} className="mr-1 inline" aria-hidden="true" />{de ? 'Weltkarte' : 'World Map'}</button>
        <button type="button" onClick={() => onOpenRealm('Achievements')} className={SECONDARY}><Trophy size={14} className="mr-1 inline text-[#e7b45b]" aria-hidden="true" />{de ? 'Meilensteine' : 'Milestones'}</button>
        <button type="button" onClick={onAmbience} aria-pressed={Boolean(save.ambientEnabled)} className={SECONDARY}>
          {save.ambientEnabled ? <Pause size={14} className="mr-1 inline" aria-hidden="true" /> : <Music2 size={14} className="mr-1 inline" aria-hidden="true" />}
          {de ? 'Lagerklänge' : 'Camp Ambience'}
        </button>
      </div>

      <dialog ref={reflectionDialog} aria-labelledby="camp-reflection-heading" className="camp-dialog">
        <header className="flex items-center justify-between gap-3">
          <h2 id="camp-reflection-heading" className="font-semibold text-white">{de ? 'Abendreflexion' : 'Evening Reflection'}</h2>
          <form method="dialog"><button type="submit" aria-label={de ? 'Schließen' : 'Close'} className={SECONDARY}><X size={16} aria-hidden="true" /></button></form>
        </header>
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
            <button type="button" className={SECONDARY} onClick={() => { onReflection(date, reflection); setFeedback(de ? 'Reflexion gespeichert' : 'Reflection saved'); reflectionDialog.current?.close(); }}><Check size={14} className="mr-1 inline" />{de ? 'Speichern' : 'Save reflection'}</button>
            <button type="button" className={PRIMARY} disabled={record?.resolved} onClick={() => { reflectionDialog.current?.close(); onStrike(); }}>
              {record?.resolved ? (de ? 'Tag ausgewertet' : 'Day resolved') : (de ? 'Tag beenden & Boss angreifen' : 'End Day & Strike Boss')}
            </button>
          </div>
        </div>
      </dialog>

      <dialog ref={journalDialog} aria-labelledby="camp-journal-heading" className="camp-dialog">
        <header className="flex items-center justify-between gap-3">
          <h2 id="camp-journal-heading" className="font-semibold text-white">{de ? 'Lagerjournal' : 'Camp Journal'}</h2>
          <form method="dialog"><button type="submit" aria-label={de ? 'Schließen' : 'Close'} className={SECONDARY}><X size={16} aria-hidden="true" /></button></form>
        </header>
        {journal.length ? journal.map(([day, entry]) => (
          <article key={day} className="mt-3 border-t border-white/10 pt-2 text-xs text-[#dacde6]">
            <h3 className="font-bold text-white">{day}</h3>
            {[entry.wentWell, entry.improve, entry.tomorrow].filter(Boolean).map((value, index) => <p key={index} className="mt-1 whitespace-pre-wrap break-words">{value}</p>)}
          </article>
        )) : <p className="mt-2 text-xs text-[#b8adc6]">{de ? 'Hier erscheinen deine Reflexionen.' : 'Your reflections will appear here.'}</p>}
      </dialog>
    </section>
  );
}
