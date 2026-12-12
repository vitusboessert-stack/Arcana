import { useId, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { ArrowDownToLine, BookOpen, Move, RotateCw, X } from 'lucide-react';
import type { EstatePlaceId, HeroSave } from '../types/arcana';
import {
  estateCozy, estateEffect, estateGrid, estateInventory, estateLayout, estateLevel, estateMastery,
  type EstateEdit, type EstateSprite,
} from '../engine/estate';
import { getDiscountedCost } from '../engine/game';
import { HeroAvatar } from './PixelSprite';
import { RewardValue } from './RewardIcons';

import cottageWall from '../assets/scenes/estate-wall-cottage.webp';
import libraryWall from '../assets/scenes/estate-wall-library.webp';
import greenhouseWall from '../assets/scenes/estate-wall-greenhouse.webp';
import trainingWall from '../assets/scenes/estate-wall-training.webp';
import sanctuaryWall from '../assets/scenes/estate-wall-sanctuary.webp';

const ROOM_WALLS: Record<EstatePlaceId, string> = {
  living: cottageWall, library: libraryWall, garden: greenhouseWall, training: trainingWall, basement: sanctuaryWall,
};

const ROOM_STYLE = {
  living: { floor: '#6f4939', grout: '#3e2930', wall: '#543539', light: '#e2a264', activity: ['Rest by the hearth', 'Am Kamin ausruhen'] },
  library: { floor: '#53404b', grout: '#35272e', wall: '#3f3048', light: '#c4a6f1', activity: ['Read a book', 'Ein Buch lesen'] },
  garden: { floor: '#53644b', grout: '#314f40', wall: '#294f4e', light: '#a1d1bc', activity: ['Water the plants', 'Pflanzen gießen'] },
  training: { floor: '#826146', grout: '#563f34', wall: '#59483e', light: '#d8a46e', activity: ['Practice at the target', 'Am Ziel trainieren'] },
  basement: { floor: '#554561', grout: '#30283e', wall: '#403253', light: '#d0a6ff', activity: ['Meditate', 'Meditieren'] },
} as const;

const FURNITURE_ART: Record<EstateSprite, ReactNode> = {
  bed: <><path fill="#9d6049" d="M5 5h22v24H5z"/><path fill="#f3d9b8" d="M7 6h18v8H7z"/><path fill="#8d434f" d="M7 14h18v12H7z"/><path fill="#be6975" d="M8 16h16v3H8z"/></>,
  fire: <><path fill="#6d5252" d="M4 5h24v23H4z"/><path fill="#2b2026" d="M8 11h16v13H8z"/><path fill="#f5944a" d="M12 22v-6h3v-4h3v5h3v5z"/><path fill="#fdd57d" d="M15 22v-4h4v4z"/></>,
  rug: <><path fill="#a96c5a" d="M3 7h26v19H3z"/><path fill="#723348" d="M6 9h20v15H6z"/><path fill="#dba875" d="M16 11l6 5-6 6-6-6z"/></>,
  chest: <><path fill="#a76444" d="M4 10h24v17H4z"/><path fill="#623942" d="M4 17h24v3H4z"/><path fill="#e2b474" d="M14 15h4v8h-4z"/></>,
  painting: <><path fill="#bb865a" d="M4 7h24v18H4z"/><path fill="#646185" d="M7 10h18v12H7z"/><path fill="#46634e" d="M7 22l8-8 7 6 3-2v4z"/></>,
  chair: <><path fill="#a36d62" d="M7 6h18v19H7z"/><path fill="#743d58" d="M10 8h12v10H10z"/><path fill="#bd7078" d="M10 19h12v5H10z"/></>,
  desk: <><path fill="#a66d50" d="M3 9h26v15H3z"/><path fill="#654334" d="M5 24h4v5H5zm18 0h4v5h-4z"/><path fill="#efcf9b" d="M10 12h13v7H10z"/><path fill="#a17166" d="M16 12h1v7h-1z"/></>,
  orb: <><path fill="#be945c" d="M9 10h14v13H9zM8 25h16v3H8z"/><path fill="#6d80a0" d="M11 8h10v13H11z"/><path fill="#b9c68a" d="M11 11h7v4h3v3h-5v-2h-5z"/></>,
  shelf: <><path fill="#95604d" d="M4 4h24v24H4z"/><path fill="#3a2a3b" d="M7 7h18v7H7zm0 10h18v8H7z"/><path fill="#c17d79" d="M8 9h4v5H8zm11 8h5v8h-5z"/><path fill="#94a395" d="M13 8h5v6h-5zm-4 12h5v5H9z"/><path fill="#d8ab64" d="M20 9h4v5h-4zm-5 9h3v7h-3z"/></>,
  plant: <><path fill="#a56c59" d="M8 19h16l-3 9H11z"/><path fill="#559764" d="M15 7h3v13h-3zM8 11h7v5H8zm10-2h7v5h-7z"/><path fill="#a8d580" d="M13 5h7v4h-7z"/></>,
  fountain: <><path fill="#918092" d="M5 14h22v11H5z"/><path fill="#72b4bb" d="M8 16h16v6H8z"/><path fill="#b2d8d1" d="M14 8h4v7h-4z"/></>,
  dummy: <><path fill="#ac704b" d="M13 5h6v6h-6zM7 13h18v5H7zm6 5h6v7h-6z"/><path fill="#714732" d="M15 25h2v4h-2zM9 28h14v2H9z"/></>,
  target: <><path fill="#ad694a" d="M7 25h3v5H7zm15 0h3v5h-3z"/><path fill="#b95d57" d="M9 5h14v3h3v14h-3v3H9v-3H6V8h3z"/><path fill="#f1c496" d="M12 9h8v3h3v6h-3v3h-8v-3H9v-6h3z"/><path fill="#b95d57" d="M14 13h4v5h-4z"/></>,
  rack: <><path fill="#a26e4c" d="M5 15h22v4H5zm2 4h3v10H7zm15 0h3v10h-3z"/><path fill="#bac3cb" d="M11 5h2v11h-2zm8 2h2v9h-2z"/></>,
  banner: <><path fill="#ac7656" d="M5 5h22v3H5z"/><path fill="#885176" d="M8 8h16v17l-8 4-8-4z"/><path fill="#e3ae71" d="M15 11h2v12h-2zm-4 4h10v2H11z"/></>,
  crystal: <><path fill="#786384" d="M5 24h22v5H5z"/><path fill="#9b62dd" d="M16 2l8 9v9l-8 6-8-6v-9z"/><path fill="#d8a0ff" d="M16 4l4 9-4 10-4-10z"/></>,
  rune: <><path fill="#7e6a90" d="M5 8h22v17H5z"/><path fill="#ce9df8" d="M16 10l7 6-7 6-7-6zm0 4l-3 2 3 2 3-2z" fillRule="evenodd"/></>,
  book: <><path fill="#79508e" d="M6 7h20v20H6z"/><path fill="#e5c290" d="M9 8h15v16H9z"/><path fill="#a37b65" d="M12 12h9v2h-9zm0 5h9v2h-9z"/></>,
  trophy: <><path fill="#d5aa60" d="M9 6h14v9l-5 4v5h5v4H9v-4h5v-5l-5-4z"/><path fill="#f6db94" d="M11 8h7v5h-7z"/></>,
};

function FurnitureSprite({ kind, growth = 0 }: { kind: EstateSprite; growth?: number }) {
  return <svg viewBox="0 0 32 32" shapeRendering="crispEdges" aria-hidden="true">
    <path d="M4 26h24v4H4z" fill="#17121f" opacity=".54"/>
    {FURNITURE_ART[kind]}
    {kind === 'plant' && growth >= 4 && <path fill={growth >= 8 ? '#e5a5d7' : '#bad68a'} d="M10 7h4v4h-4zm9-4h4v4h-4z"/>}
  </svg>;
}

type RoomProps = {
  save: HeroSave;
  place: EstatePlaceId;
  onEdit: (edit: EstateEdit) => boolean;
  onBuy: (id: string) => void;
};

export function EstateRoom({ save, place, onEdit, onBuy }: RoomProps) {
  const de = save.language === 'de';
  const [editing, setEditing] = useState(false);
  const [selection, setSelection] = useState('');
  const [activity, setActivity] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [showBooks, setShowBooks] = useState(false);
  const [result, setResult] = useState('');
  const stage = useRef<HTMLDivElement>(null);
  const inventorySection = useRef<HTMLDivElement>(null);
  const level = estateLevel(save, place);
  const mastery = estateMastery(save, place);
  const inventory = estateInventory(save, place);
  const layout = estateLayout(save, place);
  const { columns, rows, capacity } = estateGrid(level);
  const style = ROOM_STYLE[place];
  const patternId = useId();
  const selected = inventory.find((item) => item.id === selection);
  const idleTarget = layout[0]?.id;
  const activeId = activity ?? idleTarget;
  const active = layout.find((item) => item.id === activeId);
  const activeItem = inventory.find((item) => item.id === activeId);
  const activePlant = activeItem?.sprite === 'plant' ? save.home.estate?.plants[activeItem.id] : undefined;
  const sleeping = place === 'living' && activeItem?.sprite === 'bed';
  const actions = sleeping ? (de ? 'Schlafen' : 'Sleep')
    : activeItem?.sprite === 'chair' ? (de ? 'Sitzen' : 'Sit')
    : activeItem?.sprite === 'desk' && place === 'library' ? (de ? 'Am Schreibtisch lernen' : 'Study at the desk')
    : activeItem?.sprite === 'fire' && place === 'living' ? (de ? 'Am Kamin sitzen' : 'Sit by the hearth')
    : de ? style.activity[1] : style.activity[0];
  const heroX = active ? active.x : Math.floor(columns / 2);
  const heroY = active ? Math.min(rows - 1, active.y + 1) : rows - 2;
  const cellStyle = (x: number, y: number) => ({ left: `${100 * x / columns}%`, top: `${100 * y / rows}%` });

  return <div className="estate-room">
    <div className="estate-room-tools">
      <button type="button" aria-pressed={editing} onClick={() => { setEditing(!editing); setResult(''); }}>
        <Move size={16} />{editing ? (de ? 'Fertig' : 'Done') : (de ? 'Einrichten' : 'Furnish')}
      </button>
      {place === 'library' && <button type="button" aria-expanded={showBooks} onClick={() => setShowBooks(!showBooks)}>
        <BookOpen size={16}/>{de ? 'Büchersammlung' : 'Book collection'}
      </button>}
      {editing && <button type="button" onClick={() => inventorySection.current?.scrollIntoView({ block: 'start' })}>
        {de ? 'Inventar' : 'Inventory'}
      </button>}
      {editing && layout.some((item) => item.id === selection) && <>
        <button type="button" onClick={() => onEdit({ kind: 'rotate', place, id: selection })}><RotateCw size={16} />{de ? 'Drehen' : 'Rotate'}</button>
        <button type="button" onClick={() => onEdit({ kind: 'remove', place, id: selection })}><X size={16} />{de ? 'Einlagern' : 'Store'}</button>
      </>}
      {!editing && <button type="button" onClick={() => setActivity(activity ? null : layout[0]?.id ?? 'idle')}>
        {de ? style.activity[1] : style.activity[0]}
      </button>}
    </div>
    <div className="estate-room-stage" ref={stage} data-place={place} data-editing={editing} style={{
      '--room-columns': columns, '--room-rows': rows, '--room-light': style.light,
    } as CSSProperties}>
      <svg className="estate-room-structure" viewBox="0 0 192 208" preserveAspectRatio="none" shapeRendering="crispEdges" aria-hidden="true">
        <defs>
          <pattern id={patternId} width={place === 'garden' ? 16 : 24} height="12" patternUnits="userSpaceOnUse">
            <rect width="24" height="12" fill={style.floor}/>
            <path d="M0 11h24v1H0zM1 0h1v11H1z" fill={style.grout} opacity=".7"/>
            <path d="M4 3h7v1H4zm11 5h5v1h-5z" fill="#e0b087" opacity={level >= 4 ? '.21' : '.13'}/>
          </pattern>
        </defs>
        <rect width="192" height="208" fill="#191525"/>
        <path d="M5 7h182v47H5zM5 54h8v145H5zm174 0h8v145h-8z" fill={style.wall}/>
        <path d="M10 7h172v4H10zm0 39h172v8H10zM5 198h182v6H5z" fill={style.grout}/>
        <rect x="13" y="54" width="166" height="144" fill={`url(#${patternId})`}/>
        <path fill="#17121d" opacity=".27" d="M13 54h166v6H13zm0 6h4v134h-4zm162 0h4v134h-4zM13 194h166v4H13z"/>
        <path fill={style.light} opacity=".11" d="M17 61h158v1H17zM17 186h158v1H17z"/>
        {Array.from({ length: 42 }, (_, index) => {
          const x = 19 + (index * 47) % 150;
          const y = 63 + (index * 31) % 126;
          return <rect key={index} x={x} y={y} width={index % 4 === 0 ? 5 : 2}
            height="1" fill={index % 2 ? style.light : style.grout} opacity={index % 2 ? '.23' : '.4'}/>;
        })}
        {[0, 1, 2, 3].map((wall) => <path key={wall} fill={style.grout} opacity=".54" d={`M8 ${16 + wall * 8}h176v1H8z`}/>)}
        {(level >= 4 ? [20, 52, 83, 114, 147] : [24, 83, 142]).map((x) => <g key={x}>
          <path d={`M${x} 39V23h3v-5h5v-4h9v4h5v5h3v16z`} fill="#20192c"/>
          <path d={`M${x + 3} 36V24h5v-6h9v6h5v12z`} fill={style.light} opacity={place === 'garden' ? '.7' : '.43'}/>
          <path d={`M${x + 11} 20h3v16h-3zm-8 8h19v2h-19z`} fill={style.wall}/>
        </g>)}
        {place === 'garden' && <g aria-hidden="true">
          <path fill="#508281" d="M5 8h182v6H5zm0 38h182v3H5zM5 54h5v142H5zm177 0h5v142h-5z"/>
          <path stroke="#a2c6ad" opacity=".55" fill="none" d="M15 44l33-32m1 32l33-32m26 32l33-32m0 32l33-32"/>
          <path fill="#9ea38c" opacity=".45" d="M87 54h18v144H87z"/>
        </g>}
        {place === 'training' && <g aria-hidden="true">
          <path fill="#334131" d="M0 0h192v12H0zm0 193h192v15H0zM0 10h7v187H0zm185 0h7v187h-7z"/>
          <path fill="#b57f50" d="M7 39h178v4H7zm0 9h178v4H7zm5-13h4v22h-4zm36 0h4v22h-4zm40 0h4v22h-4zm45 0h4v22h-4zm42 0h4v22h-4z"/>
          <path fill="#873e57" d="M19 11h13v22l-6 4-7-4zm141 0h13v22l-6 4-7-4z"/>
          <path fill="#caa06b" opacity=".3" d="M28 117h25v2H28zm104 24h18v2h-18zm-63-51h18v2H69zm42 83h18v2h-18z"/>
        </g>}
        {place === 'basement' && <g aria-hidden="true">
          <path fill="#887197" d="M19 15h13v36H19zm141 0h13v36h-13z"/>
          <path stroke="#b48beb" opacity=".43" fill="none" d="M81 128h30l14 14v20l-14 14H81l-14-14v-20zm15 12l11 12-11 13-11-13z"/>
          <path fill="#a468b3" d="M52 20h8v17h-8zm80 0h8v17h-8z"/>
        </g>}
        {place === 'living' && <path fill="#88604b" d="M15 12h160v3H15zm0 30h160v3H15zM13 16h4v25h-4zm162 0h4v25h-4z"/>}
        {place === 'library' && <g aria-hidden="true">
          <path fill="#90675f" d="M14 15h38v25H14zm126 0h38v25h-38z"/>
          <path fill="#34273b" d="M16 17h34v9H16zm0 13h34v8H16zm126-13h34v9h-34zm0 13h34v8h-34z"/>
          <path fill="#be9069" d="M18 19h4v7h-4zm12-1h5v8h-5zm10 12h5v8h-5zm108-11h4v7h-4zm10-1h5v8h-5zm7 12h6v8h-6z"/>
          <path fill="#775472" d="M79 57h34v4H79zm0 134h34v4H79z"/>
        </g>}
        <image href={ROOM_WALLS[place]} x="7" y="8" width="178" height="38" preserveAspectRatio="none" />
        {level >= 4 && <path d="M7 8h178v1H7zm0 37h178v1H7z" fill={style.light} opacity=".7" />}
        {level >= 7 && <path d="M9 57h4v137H9zm170 0h4v137h-4zM14 54h164v3H14z" fill={style.light} opacity=".6"/>}
        <path d="M80 195h32v10H80zm-5 9h42v3H75z" fill={style.light} opacity=".5"/>
      </svg>
      <div className="estate-room-floor">
        {editing && Array.from({ length: columns * rows }, (_, index) => {
          const x = index % columns;
          const y = Math.floor(index / columns);
          const occupant = layout.find((item) => item.x === x && item.y === y);
          return <button type="button" className="estate-room-cell" key={index} style={cellStyle(x, y)}
            aria-label={occupant ? (de ? inventory.find((item) => item.id === occupant.id)?.de : inventory.find((item) => item.id === occupant.id)?.en) : `${x + 1}, ${y + 1}`}
            data-selected={Boolean(occupant && occupant.id === selection)}
            onClick={() => {
              if (occupant) setSelection(occupant.id);
              else if (selected?.owned && !onEdit({ kind: 'place', place, id: selected.id, x, y })) {
                setResult(de ? 'Kein freier Platz für dieses Möbelstück.' : 'This furniture cannot be placed here.');
              } else setResult('');
            }} />;
        })}
        {layout.map(({ id, x, y, rotation }) => {
          const item = inventory.find((entry) => entry.id === id);
          if (!item) return null;
          return <button className="estate-room-object" key={id} type="button" style={cellStyle(x, y)}
            disabled={editing} aria-label={de ? item.de : item.en} aria-pressed={activity === id}
            onClick={() => setActivity(activity === id ? null : id)}>
            <span style={{ transform: `rotate(${rotation}deg)` }}>
              <FurnitureSprite kind={item.sprite} growth={save.home.estate?.plants[id]?.growth} />
            </span>
          </button>;
        })}
        <div className="estate-room-hero" style={cellStyle(heroX, heroY)} data-active={Boolean(activity) || (!editing && (place === 'training' || place === 'garden' || place === 'basement'))} data-sleeping={sleeping}>
          <HeroAvatar avatar={save.avatar} className={save.className} equipped={save.equipped} costume={save.costume}
            costumeMode={save.costumeMode} includeBackground={false} plainPortrait blink hideWeapon={place !== 'training'}
            seated={place === 'living' || place === 'library' || place === 'basement'}
            campActivity={place === 'library' ? 'read' : place === 'living' ? 'fire' : undefined}
            classNameWrapper="h-full w-full" />
          {place === 'garden' && <svg className="estate-room-watering-can" viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
            <path fill="#8fafbd" d="M4 5h2V3h5v2h2v3h3v2h-4v3H4V9H1V6h3zm1 1H3v2h2z" fillRule="evenodd"/>
            <path fill="#d0dedb" d="M6 6h5v1H6z"/>
          </svg>}
          <span aria-hidden="true" className="estate-room-activity-pixels" />
        </div>
      </div>
    </div>

    <div className="estate-room-levels">
      <span>{de ? 'Gebäude' : 'Building'} <strong>Lv. {level}</strong></span>
      <span>Cozy <strong>{estateCozy(save, place)}</strong></span>
      <span>Mastery <strong>{mastery}</strong></span>
      <p>{estateEffect(place, level, de)}</p>
    </div>
    {!editing && activity && <p className="estate-room-feedback" role="status">{actions}</p>}
    {place === 'garden' && activeItem?.sprite === 'plant' && <div className="estate-room-plant">
      <label>{de ? 'Habit verknüpfen' : 'Link a habit'}
        <select value={activePlant?.habitId ?? ''} onChange={(event) => onEdit({ kind: 'link', id: activeItem.id, habitId: event.target.value })}>
          <option value="">{de ? 'Keine' : 'None'}</option>
          {save.habits.filter((habit) => habit.kind === 'good').map((habit) => <option key={habit.id} value={habit.id}>{habit.title}</option>)}
        </select>
      </label>
      <span>{de ? 'Wachstum' : 'Growth'} {activePlant?.growth ?? 0}/12</span>
      {(activePlant?.growth ?? 0) >= 12 && <button type="button" onClick={() => onEdit({ kind: 'harvest', id: activeItem.id })}>{de ? 'Ernten' : 'Harvest'}</button>}
    </div>}
    {editing && <div className="estate-room-inventory" ref={inventorySection}>
      <header><h2>{de ? 'Einrichtung' : 'Furniture'}</h2><span>{layout.length}/{capacity}</span></header>
      <p>{de ? 'Möbel auswählen und ein freies Feld antippen.' : 'Select furniture, then tap an empty tile.'}</p>
      <div className="estate-room-items">
        {inventory.map((item) => <button type="button" key={item.id} aria-pressed={selection === item.id} onClick={() => {
          setSelection(item.id);
          setResult('');
          if (item.owned) stage.current?.scrollIntoView({ block: 'start' });
        }}>
          <FurnitureSprite kind={item.sprite} /><span>{de ? item.de : item.en}</span>
          {!item.owned && <small>{item.id === 'estate-relic' ? (de ? 'Expedition' : 'Expedition') : mastery < item.mastery ? `Mastery ${item.mastery}` : <RewardValue kind="gold" value={getDiscountedCost(save, item.cost)} />}</small>}
        </button>)}
      </div>
      {selected && <div className="estate-room-tools">
        {!selected.owned && selected.cost > 0 && <button type="button" disabled={mastery < selected.mastery || save.gold < getDiscountedCost(save, selected.cost)}
          onClick={() => onBuy(selected.id)}><ArrowDownToLine size={16} />{de ? 'Kaufen' : 'Buy'}</button>}
      </div>}
      {result && <p role="status">{result}</p>}
    </div>}
    {showBooks && <div className="estate-room-inventory">
      <h2>{de ? 'Gelesene Bücher' : 'Books read'}</h2>
      <form className="estate-room-book-form" onSubmit={(event) => {
        event.preventDefault();
        if (onEdit({ kind: 'book', title, author })) { setTitle(''); setAuthor(''); setResult(''); }
        else setResult(de ? 'Dieses Buch ist bereits eingetragen.' : 'This book is already in your collection.');
      }}>
        <input aria-label={de ? 'Titel' : 'Title'} placeholder={de ? 'Titel' : 'Title'} required maxLength={100} value={title} onChange={(event) => setTitle(event.target.value)} />
        <input aria-label={de ? 'Autor' : 'Author'} placeholder={de ? 'Autor (optional)' : 'Author (optional)'} maxLength={80} value={author} onChange={(event) => setAuthor(event.target.value)} />
        <button type="submit">{de ? 'Eintragen' : 'Add book'}</button>
      </form>
      {save.home.estate?.books.length ? <ul>{save.home.estate.books.map((book) => <li key={book.id}>{book.title}{book.author && ` · ${book.author}`}</li>)}</ul> : null}
      {result && !editing && <p role="status">{result}</p>}
    </div>}
  </div>;
}
