import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, CalendarDays, ChevronDown, ChevronLeft, ChevronRight, Hourglass, SquareCheck } from 'lucide-react';
import { FilledIcon } from "./FilledIcon";
import { journalEntries, shiftDate, today } from '../engine/game';
import type { HeroSave } from '../types/arcana';
import './journal.css';

type Props = { save: HeroSave; back: () => void; onNote: (date: string, note: string) => void };

export function AdventurerJournal({ save, back, onNote }: Props) {
  const [date, setDate] = useState(() => today());
  const [from, setFrom] = useState('');
  const paper = useRef<HTMLDivElement>(null);
  const offsets = useRef([0,0]);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const de = save.language === 'de';
  const locale = de ? 'de-DE' : 'en-GB';
  const now = today();
  const next = from < date;
  // Unblock navigation if the OS interrupts a page turn or disables animations.
  useEffect(() => {
    if (!from) return;
    const timer = window.setTimeout(() => setFrom(''), 900);
    return () => window.clearTimeout(timer);
  }, [from]);

  function turn(to: string) {
    if (from || !to || to === date || to > now || to < '0001-01-01') return;
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      offsets.current = ['ol','textarea'].map(selector => paper.current?.querySelector(selector)?.scrollTop ?? 0);
      setFrom(date);
    }
    setDate(to);
  }
  function sheet(day: string, copy = false) {
    const stats = save.dailyHistory[day];
    const rows = journalEntries(save, day);
    const count = Math.max(stats?.completedTasks || 0, rows.filter(r => !r.minutes).length);
    const reflection = save.campPlanning?.reflections?.[day];
    const note = stats?.note ?? (reflection ? [reflection.wentWell, reflection.improve, reflection.tomorrow].filter(Boolean).join(' ') : '');
    const stamp = new Date(day + 'T12:00:00');
    return <div className="journal-sheet" ref={copy ? el => {
      if (el) el.querySelectorAll('ol,textarea').forEach((node,i) => { node.scrollTop = offsets.current[i]; });
    } : undefined} key={day} inert={copy || !!from}>
      <h1>{de ? 'Abenteuertagebuch' : 'Adventurer Journal'}</h1>
      <div className="journal-star" aria-hidden><FilledIcon name="crystal" size={14} /></div>
      <div className="journal-date">
        <button aria-label={de ? 'Vortag' : 'Previous day'} onClick={() => turn(shiftDate(day,-1))}><ChevronLeft /></button>
        <label><CalendarDays />{stamp.toLocaleDateString(locale, { weekday:'short', day:'numeric', month:'short', year: day.slice(0,4) === now.slice(0,4) ? undefined : 'numeric' })}<ChevronDown />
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
      <label className="journal-note"><FilledIcon name="feather" /><strong>{de ? 'Notizen' : 'Notes'}</strong>
        <textarea rows={2} maxLength={2000} value={note} onChange={e => onNote(day,e.target.value)} placeholder={de ? 'Notiz schreiben …' : 'Write a note…'} />
      </label>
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
      <div ref={paper} className="journal-paper">
        {sheet(date)}
        {from && <div aria-hidden className="journal-turn" data-back={!next}
          onAnimationEnd={e => { if (e.animationName === 'sweep') setFrom(''); }}>
          <div className="journal-old">{sheet(from,true)}</div>
          <div className="journal-curl" />
        </div>}
      </div>
    </div>
  </section>;
}
