import { useState } from 'react';
import type { HeroSave } from '../types/arcana';
import { CompanionMotionSheet } from './CompanionMotionSheet';
type Update = (fn: (s: HeroSave) => void) => void;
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
