import { playSfx } from '../engine/sound';
import { JournalLandscape } from './JournalLandscape';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronDown, ChevronLeft, ChevronRight, Hourglass, SquareCheck } from 'lucide-react';
import { FilledIcon } from "./FilledIcon";
import { CompanionMotionSheet } from "./CompanionMotionSheet";
import { ensureDailyRecord, journalEntries, shiftDate, today } from '../engine/game';
import type { HeroSave } from '../types/arcana';
import './journal.css';

type Props = { save: HeroSave; back: () => void; update: (fn:(draft:HeroSave)=>void)=>void };

const prompts = [
  ['What small victory would you tell Merlin about tonight?', 'Von welchem kleinen Sieg würdest du Merlin heute Abend erzählen?'],
  ['When did you feel most like yourself today?', 'Wann hast du dich heute ganz wie du selbst gefühlt?'],
  ['What would you leave behind at the campfire?', 'Was möchtest du am Lagerfeuer zurücklassen?'],
  ['Who made your path a little easier today?', 'Wer hat dir heute den Weg etwas leichter gemacht?'],
  ['Which moment would you like to live through twice?', 'Welchen Moment würdest du gern noch einmal erleben?'],
  ['What took more courage than anyone noticed?', 'Was hat mehr Mut gekostet, als andere bemerkt haben?'],
  ['Where did you find a moment of quiet?', 'Wo hast du einen Moment Ruhe gefunden?'],
  ['What could you make easier for yourself tomorrow?', 'Was könntest du dir morgen leichter machen?'],
  ['What surprised you about yourself today?', 'Womit hast du dich heute selbst überrascht?'],
  ['Which thought kept coming back to you?', 'Welcher Gedanke ist heute immer wieder aufgetaucht?'],
];
const faces = [
  ['#c7a9e2','Very bad','Sehr schlecht','M14 34Q24 21 34 34'],
  ['#9cbbe1','Bad','Schlecht','M15 33Q24 25 33 33'],
  ['#a8cec9','Okay','Okay','M16 31H32'],
  ['#c2d994','Good','Gut','M14 28Q24 40 34 28'],
  ['#f7cf78','Very good','Sehr gut','M13 27H35C33 41 15 41 13 27Z'],
] as const;

function MoodFace({i}:{i:number}) {
  const [color,,,mouth] = faces[i];
  return (
    <svg viewBox="0 0 48 48" aria-hidden fill="#302633">
      <circle cx="24" cy="24" r="23" fill={color}/>
      <path opacity=".14" d="M38 6A23 23 0 0 1 6 38A23 23 0 0 0 38 6"/>
      {i===4 ? <path d="M12 20q4-8 8 0m8 0q4-8 8 0" fill="none" stroke="#302633" strokeWidth="3.6" strokeLinecap="round"/> :
        <><ellipse cx="16" cy="20" rx="2.6" ry="3.4"/><ellipse cx="32" cy="20" rx="2.6" ry="3.4"/></>}
      {i===0 && <path d="M11 13l8-3m10 0 8 3" stroke="#302633" strokeWidth="3" strokeLinecap="round"/>}
      <path d={mouth} fill={i===4?'#302633':'none'} stroke="#302633" strokeWidth="3.3" strokeLinecap="round" strokeLinejoin="round"/>
      {i===4 && <path d="M18 34Q24 29 30 34Q24 39 18 34" fill="#ed9276"/>}
    </svg>
  );
}

function MoodScale({de, value, select, change, write, compact}: {compact:boolean; change:()=>void; write:()=>void; de:boolean; value?:number; select:(n:number)=>void}) {
  const label = de ? 2 : 1;
  return <div className="journal-moods" role="group" aria-label={de?'Stimmung':'Mood'} data-compact={compact}>
    <div>{faces.map(([,en,german],i) =>
      <button key={en} aria-label={de ? german : en} aria-pressed={value === i} disabled={compact && value !== i} onClick={()=>compact ? write() : select(i)}>
        <MoodFace i={i}/>
      </button>)}</div>
    {compact && value !== undefined && <section>
      <button onClick={write}><strong>{faces[value][label]}</strong>{de?'Gefühle notieren':'Add what you felt'}</button>
      <button onClick={change}>{de?'Ändern':'Change'}</button>
    </section>}
    <small>{faces[0][label]}<span>{faces[4][label]}</span></small>
  </div>;
}

function dayNote(save:HeroSave, day:string) {
  const reflection = save.campPlanning?.reflections?.[day];
  return save.dailyHistory[day]?.note ?? (reflection ? [reflection.wentWell, reflection.improve, reflection.tomorrow].filter(Boolean).join(' ') : '');
}

export function AdventurerJournal({ save, back, update }: Props) {
  const [date, setDate] = useState(() => today());
  const [from, setFrom] = useState('');
  const paper = useRef<HTMLDivElement>(null);
  const offsets = useRef(0);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const de = save.language === 'de';
  const locale = de ? 'de-DE' : 'en-GB';
  const now = today();
  const [changing, setChanging] = useState(false);
  const [editing, setEditing] = useState(false);
  // On iOS the keyboard shrinks the visual viewport without resizing the dialog.
  useEffect(() => {
    const viewport = window.visualViewport;
    const editor = document.querySelector<HTMLDialogElement>('dialog.journal-editor');
    if (!editing || !viewport || !editor) return;
    const fitEditor = () => {
      // Preserve the header's position and dimensions as the keyboard slides in.
      if (viewport.scale !== 1) return;
      editor.style.setProperty('--visible-height', viewport.height + 'px');
      editor.dataset.keyboard = String(viewport.height < window.innerHeight * .84);
      editor.style.bottom = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop) + 'px';
    };
    fitEditor();
    viewport.addEventListener('resize', fitEditor);
    viewport.addEventListener('scroll', fitEditor);
    return () => {
      viewport.removeEventListener('resize', fitEditor);
      viewport.removeEventListener('scroll', fitEditor);
    };
  }, [editing]);
  const record = save.dailyHistory[date];
  const compact = record?.journalMood !== undefined && !changing;
  const prompt = record?.journalPrompt ?? Math.abs(Date.parse(date) / 86400000) % prompts.length;
  const monday = (key:string) => shiftDate(key, -((new Date(key+'T12:00:00').getDay()+6)%7));
  const week = monday(date);
  const next = from < date;
  // Unblock navigation if the OS interrupts a page turn or disables animations.
  useEffect(() => {
    if (!from) return;
    const timer = window.setTimeout(() => setFrom(''), 900);
    return () => window.clearTimeout(timer);
  }, [from]);

  function turn(to: string) {
    if (from || !to || to === date || to > now || to < '0001-01-01') return;
    playSfx('page-turn', save.soundEnabled);
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      offsets.current = paper.current?.querySelector('ol')?.scrollTop ?? 0;
      setFrom(date);
    }
    setChanging(false);
    setDate(to);
  }
  function sheet(day: string, copy = false) {
    const stats = save.dailyHistory[day];
    const rows = journalEntries(save, day);
    const count = Math.max(stats?.completedTasks || 0, rows.filter(r => !r.minutes).length);
    const note = dayNote(save, day);
    const stamp = new Date(day + 'T12:00:00');
    return <div className="journal-sheet" ref={copy ? el => {
      const list = el?.querySelector('ol');
      if (list) list.scrollTop = offsets.current;
    } : undefined} key={day} inert={copy || !!from}>
      <h1>{de ? 'Abenteuertagebuch' : 'Adventurer Journal'}</h1>
      <div className="journal-star" aria-hidden><FilledIcon name="crystal" size={14} /></div>
      <div className="journal-date">
        <button aria-label={de ? 'Vortag' : 'Previous day'} onClick={() => turn(shiftDate(day,-1))}><ChevronLeft /></button>
        <label>{stamp.toLocaleDateString(locale, { weekday:'short', day:'numeric', month:'short', year: day.slice(0,4) === now.slice(0,4) ? undefined : 'numeric' })}<ChevronDown />
          <input type="date" aria-label={de ? 'Datum' : 'Date'} value={day} max={now}
            onClick={e => { if (e.nativeEvent.isTrusted && e.currentTarget.showPicker) { try { e.currentTarget.showPicker(); } catch { /* Use the native date control in embedded browsers. */ } } }}
            onChange={e => turn(e.target.value)} />
        </label>
        <button aria-label={de ? 'Nächster Tag' : 'Next day'} disabled={day >= now} onClick={() => turn(shiftDate(day,1))}><ChevronRight /></button>
      </div>
      <div className="journal-summary"><strong>{day === now ? de ? 'Heute' : 'Today' : stamp.toLocaleDateString(locale,{weekday:'short'})}</strong>
        <span>{count} {de ? count === 1 ? 'Aufgabe' : 'Aufgaben' : count === 1 ? 'Task' : 'Tasks'} · {stats?.xpEarned || 0} XP · {stats?.goldEarned || 0} Gold</span>
      </div>
      <ol>
        {rows.map((row,i) => <li key={i}>
          {row.minutes ? <Hourglass /> : <SquareCheck />}
          <span>{row.minutes ? (de ? 'Fokus' : 'Focus') + ' · ' + row.minutes + ' min' + (row.title ? ' – ' + row.title : '') : row.title}</span>
          {row.at && <time dateTime={row.at}>{new Date(row.at).toLocaleTimeString(locale,{hour:'2-digit',minute:'2-digit',hour12:false})}</time>}
        </li>)}
        {!rows.length && <li>{de ? 'Keine Einträge für diesen Tag.' : 'No entries for this day.'}</li>}
      </ol>
      <button className="journal-note-link" onClick={()=>setEditing(true)}><FilledIcon name="feather" /><strong>{de ? 'Notizen' : 'Notes'}</strong>
        <span>{note || (de ? 'Notiz schreiben …' : 'Write a note…')}</span>
      </button>
    </div>;
  }
  return <section className="journal-view">
    <div className="journal-book" onTouchStart={e => {
      const t = e.touches[0];
      touch.current = (e.target as HTMLElement).closest('textarea,input') ? null : { x:t.clientX, y:t.clientY };
    }} onTouchEnd={e => {
      if (!touch.current) return;
      const t = e.changedTouches[0], dx = t.clientX - touch.current.x;
      if (Math.abs(dx) > Math.max(45, Math.abs(t.clientY - touch.current.y)*1.6)) turn(shiftDate(date,dx < 0 ? 1 : -1));
      touch.current = null;
    }}>
      <button className="journal-back" aria-label={de ? 'Zurück' : 'Back'} onClick={back}><ArrowLeft /></button>
      <header className="journal-hero" data-compact={compact}>
        <JournalLandscape mood={record?.journalMood}/>
        <h2 id="journal-question">{date === now ? (de ? 'Wie war dein Tag?' : 'How was your day?') :
          new Date(date+'T12:00:00').toLocaleDateString(locale,{weekday:'long', month:'long',day:'numeric'})}</h2>
      </header>
      <MoodScale de={de} value={record?.journalMood} compact={compact}
        write={()=>setEditing(true)} change={()=>setChanging(true)}
        select={n=>{setChanging(false); update(d=>{ensureDailyRecord(d,date).journalMood=n;});}}/>
      <div className="journal-cover">
      <div ref={paper} className="journal-paper">
        {sheet(date)}
        {from && <div aria-hidden className="journal-turn" data-back={!next}
          onAnimationEnd={e => { if (e.animationName === 'sweep') setFrom(''); }}>
          <div className="journal-old">{sheet(from,true)}</div>
          <div className="journal-curl" />
        </div>}
      </div>
      </div>
      <section className="journal-week">
        <h2>{week === monday(now) ? (de?'Diese Woche':'This week') :
          new Date(week+'T12:00:00').toLocaleDateString(locale,{day:'numeric',month:'long'})}</h2>
        <div>{Array.from({length:7},(_,i)=>{
          const key = shiftDate(week,i);
          const stamp = new Date(key+'T12:00:00');
          const mood = save.dailyHistory[key]?.journalMood;
          const logged = mood !== undefined && faces[mood] !== undefined;
          return <button key={key} disabled={key>now} onClick={()=>turn(key)}
            aria-label={stamp.toLocaleDateString(locale,{dateStyle:'full'}) + (logged ? ', '+faces[mood][de?2:1] : '')}
            aria-pressed={date===key} aria-current={key===now?'date':undefined}>
            <span>
              {logged && <JournalLandscape mood={mood} miniature/>}
              <b>{stamp.getDate()}</b>
              {logged && <MoodFace i={mood}/>}
            </span>
            {stamp.toLocaleDateString(locale,{weekday:'narrow'})}
          </button>;
        })}</div>
      </section>
    </div>
    {editing && <CompanionMotionSheet className="journal-editor" label={de?'Notizen':'Notes'} onClose={()=>setEditing(false)}>
      {dismiss=><>
        <header>
          <JournalLandscape mood={record?.journalMood}/>
          <button data-sheet-close aria-label={de?'Schließen':'Close'} onClick={()=>dismiss()}/>
          <time>{new Date(date+'T12:00:00').toLocaleDateString(locale,{weekday:'long',day:'numeric',month:'long'})}</time>
          <small>{de?'Frage des Tages':'Prompt of the day'}</small>
          <h2>{prompts[prompt][de?1:0]}</h2>
        </header>
        <textarea aria-label={de?'Notiz':'Note'} maxLength={2000} value={dayNote(save,date)}
          placeholder={de?'Was geht dir durch den Kopf?':'What’s on your mind?'}
          onChange={e=>{const text=e.currentTarget.value; update(d=>{ensureDailyRecord(d,date).note=text;});}}/>
        <footer>
          <button onClick={()=>update(d=>{ensureDailyRecord(d,date).journalPrompt=(prompt+1)%prompts.length;})}>
            ↻ {de?'Andere Frage':'Another prompt'}
          </button>
          <button onClick={()=>dismiss()}>{de?'Speichern':'Save'}</button>
        </footer>
      </>}
    </CompanionMotionSheet>}
  </section>;
}
