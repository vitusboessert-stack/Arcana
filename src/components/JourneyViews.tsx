import { useState } from 'react';
import { ChevronLeft, MapPin, Pause, Play, Square } from 'lucide-react';
import { WORLD_MAPS, type HeroSave, type RealmSection } from '../types/arcana';
import { getActivePet, isHabitDue, today, xpNeeded } from '../engine/game';
import { HeroAvatar, PetSprite } from './PixelSprite';
import { sceneUrl } from './sceneArt';

const regionalArt = [
  'regional-eldoria', 'regional-frostfang', 'regional-aetherium', 'regional-ashen', 'regional-moonveil',
  'regional-sunken-isles', 'regional-hollowreach', 'regional-golden-expanse', 'regional-emerald-wilds', 'regional-last-sanctuary',
];
const focusLandscapes = [
  { minutes: 0, art: 'focus-moss', en: 'Mossbound Depths', de: 'Moosgebundene Tiefen' },
  { minutes: 60, art: 'focus-frost', en: 'Moonlit Vault', de: 'Mondlichtgewölbe' },
  { minutes: 180, art: 'focus-ember', en: 'Ember Halls', de: 'Gluthallen' },
  { minutes: 600, art: 'focus-astral', en: 'Starless Keep', de: 'Sternenlose Feste' },
  { minutes: 1200, art: 'regional-last-sanctuary', en: 'Astral Depths', de: 'Astrale Tiefen' },
];

function Travellers({ save, position }: { save: HeroSave; position?: { left: string; top: string } }) {
  const pet = getActivePet(save);
  return <div className="journey-travellers" style={position}>
    <HeroAvatar avatar={save.avatar} className={save.className} equipped={save.equipped} costume={save.costume}
      costumeMode={save.costumeMode} includeBackground={false} plainPortrait fullBody blink classNameWrapper="journey-hero" />
    {pet && <PetSprite pet={pet} className="journey-pet" />}
  </div>;
}

export function RegionalMap({ save, onBack }: { save: HeroSave; onBack: () => void }) {
  const de = save.language === 'de';
  const [visit, setVisit] = useState('');
  const available = WORLD_MAPS.filter((region) => region.unlockReqLevel <= save.level);
  const current = available.at(-1) ?? WORLD_MAPS[0];
  const region = available.find(({ id }) => id === visit) ?? current;
  const index = WORLD_MAPS.indexOf(region);
  const next = WORLD_MAPS[WORLD_MAPS.indexOf(current) + 1];
  const fraction = Math.min(1, (save.level - current.unlockReqLevel + save.xp / xpNeeded(save.level))
    / Math.max(1, (next?.unlockReqLevel ?? current.unlockReqLevel + 10) - current.unlockReqLevel));
  const progress = region === current ? fraction : 1;
  return <section className="regional-view">
    <header className="page-top-bar journey-header">
      <button type="button" className="ui-icon-control ui-touch" aria-label={de ? 'Zurück' : 'Back'} onClick={onBack}><ChevronLeft /></button>
      <h1>{de ? region.nameDe : region.name}</h1>
    </header>
    <div key={region.id} className="journey-landscape regional-landscape">
      <img src={sceneUrl(regionalArt[index])} alt="" draggable={false} />
      <Travellers save={save} position={{ left: `${43 + progress * 35 + Math.sin(progress * Math.PI * 3) * 7}%`, top: `${85 - progress * 37}%` }} />
      <div className="journey-landscape-caption"><MapPin size={16} />{de ? region.subtitleDe : region.subtitle}</div>
    </div>
    {available.length > 1 && <label className="journey-region-select">
      {de ? 'Region besuchen' : 'Visit a region'}
      <select value={region.id} onChange={(event) => setVisit(event.target.value === current.id ? '' : event.target.value)}>
        {[...available].reverse().map((entry) => <option key={entry.id} value={entry.id}>
          {de ? entry.nameDe : entry.name}{entry === current ? (de ? ' · Aktuell' : ' · Current') : ''}
        </option>)}
      </select>
    </label>}
    {next && <p className="journey-muted">{de ? 'Nächste Region ab Stufe' : 'Next region at level'} {next.unlockReqLevel}</p>}
  </section>;
}

export function SimpleFocus({ save, now, onStart, onPause, onCancel, result }: {
  save: HeroSave; now: number; onStart: (minutes: number) => void; onPause: () => void; onCancel: () => void;
  result: { xp: number; gold: number } | null;
}) {
  const [duration, setDuration] = useState(25);
  const de = save.language === 'de';
  const active = save.focus.active;
  const landscape = focusLandscapes.filter((scene) => save.focus.totalMinutes >= scene.minutes).at(-1) ?? focusLandscapes[0];
  const next = focusLandscapes.find((scene) => scene.minutes > save.focus.totalMinutes);
  const total = (active?.durationMin ?? duration) * 60;
  const elapsed = active ? Math.max(0, Math.floor(((active.pausedAt ?? now) - active.startedAt) / 1000)) : 0;
  const remaining = Math.max(0, total - elapsed);
  const clock = `${String(Math.floor(remaining / 60)).padStart(2, '0')}:${String(remaining % 60).padStart(2, '0')}`;
  return <section className="simple-focus" aria-label="Focus Dungeon">
    <div key={active ? 'inside' : 'portal'} className="journey-landscape focus-landscape" data-entered={Boolean(active)}>
      <img src={sceneUrl(active ? landscape.art : 'specialization-crypt')} alt="" draggable={false} />
      {!active && <div className="focus-portal" aria-hidden="true" />}
      <Travellers save={save} />
      <div className="journey-landscape-caption">{active ? (de ? landscape.de : landscape.en) : (de ? 'Dungeon-Vorraum' : 'Dungeon antechamber')}</div>
    </div>
    <div className="focus-clock">
      <strong role="timer" aria-label={de ? 'Verbleibende Fokuszeit' : 'Focus time remaining'}>{clock}</strong>
      {active ? <progress value={Math.min(elapsed,total)} max={total} aria-label={de ? 'Fokusfortschritt' : 'Focus progress'} /> :
        <label>{de ? 'Dauer' : 'Duration'} <select value={duration} onChange={(event) => setDuration(Number(event.target.value))}>
          {[5, 15, 25, 45, 60, 90, 120].map((minutes) => <option key={minutes} value={minutes}>{minutes} min</option>)}
        </select></label>}
      <div className="journey-actions">
        {active ? <>
          <button type="button" onClick={onPause}>{active.pausedAt ? <Play size={16} /> : <Pause size={16} />}
            {active.pausedAt ? (de ? 'Fortsetzen' : 'Resume') : (de ? 'Pause' : 'Pause')}</button>
          <button type="button" onClick={onCancel}><Square size={14} />{de ? 'Abbrechen' : 'Cancel'}</button>
        </> : <button type="button" onClick={() => onStart(duration)}><Play size={16} />{de ? 'Fokus starten' : 'Start focus'}</button>}
      </div>
      {result && !active && <p role="status">+{result.xp} XP · +{result.gold} Gold</p>}
      <small className="journey-muted">{save.focus.totalMinutes} {de ? 'Fokusminuten im Dungeon' : 'dungeon focus minutes'}
        {!active && next && <> · {de ? next.de : next.en} {de ? 'ab' : 'at'} {next.minutes} min</>}
      </small>
    </div>
  </section>;
}

export function DailyCamp({ save, onOpen, onTasks }: {
  save: HeroSave; onOpen: (section: RealmSection) => void; onTasks: (tab: 'habits' | 'todos') => void;
}) {
  const de = save.language === 'de';
  const date = today();
  const habits = save.habits.filter((habit) => habit.kind === 'good' && isHabitDue(habit, date));
  const todos = save.todos.filter((task) => task.dueDate === date || (!task.done && task.dueDate && task.dueDate < date));
  const next = [
    ...todos.filter((task) => !task.done).map((task) => ({ ...task, tab: 'todos' as const })),
    ...habits.filter((task) => !task.doneDates.includes(date)).map((task) => ({ ...task, tab: 'habits' as const })),
  ].sort((a, b) => (a.priority ?? 'B').localeCompare(b.priority ?? 'B'))[0];
  const region = WORLD_MAPS.filter((entry) => entry.unlockReqLevel <= save.level).at(-1) ?? WORLD_MAPS[0];
  const campArt = ['camp-eldoria', 'camp-frostfang', 'camp-aetherium', 'camp-ashen', 'camp-moonveil'];
  return <section className="daily-camp" aria-label="Camp">
    <div className="journey-landscape daily-camp-landscape">
      <img src={sceneUrl(campArt[WORLD_MAPS.indexOf(region) % campArt.length])} alt="" draggable={false} />
      <Travellers save={save} position={{ left: '49%', top: '81%' }} />
      {getActivePet(save) && <button className="camp-companion-link" type="button" onClick={() => onOpen('Pets')}
        aria-label={de ? 'Gefährten' : 'Companions'} />}
    </div>
    <div className="daily-camp-overview">
      <div className="daily-camp-line"><strong>{save.name}</strong><span>{de ? 'Stufe' : 'Level'} {save.level}</span></div>
      <progress value={save.xp} max={xpNeeded(save.level)} aria-label="XP" />
      <small className="journey-muted">{save.xp} / {xpNeeded(save.level)} XP</small>
      <h2>{de ? 'Heute' : 'Today'}</h2>
      <div className="journey-actions">
        <button type="button" onClick={() => onTasks('habits')}>Habits · {habits.filter((habit) => habit.doneDates.includes(date)).length}/{habits.length}</button>
        <button type="button" onClick={() => onTasks('todos')}>To-Dos · {todos.filter((task) => task.done).length}/{todos.length}</button>
      </div>
      {next ? <button className="daily-camp-next" type="button" onClick={() => onTasks(next.tab)}>
        <small>{de ? 'Als Nächstes' : 'Up next'}</small><strong>{next.title}</strong>
      </button> : <p>{de ? 'Heute steht nichts mehr an.' : 'You’re caught up for today.'}</p>}
      {next && <p className="journey-muted">Merlin · {de ? 'Ein kleiner erster Schritt reicht.' : 'Start with one small step.'}</p>}
    </div>
  </section>;
}
