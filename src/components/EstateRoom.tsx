import { useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { ArrowDownToLine, BookOpen, Move, RotateCw, X } from 'lucide-react';
import type { EstatePlaceId, HeroSave } from '../types/arcana';
import {
  estateCozy, estateEffect, estateGrid, estateInventory, estateLayout, estateLevel, estateMastery,
  type EstateEdit, type EstateSprite,
} from '../engine/estate';
import { getDiscountedCost } from '../engine/game';
import { HeroAvatar } from './PixelSprite';
import { RewardValue } from './RewardIcons';

import cottageRoom from '../assets/scenes/estate-room-cottage.webp';
import libraryRoom from '../assets/scenes/estate-room-library.webp';
import greenhouseRoom from '../assets/scenes/estate-room-greenhouse.webp';
import trainingRoom from '../assets/scenes/estate-room-training.webp';
import sanctuaryRoom from '../assets/scenes/estate-room-sanctuary.webp';
import furnitureAtlas from '../assets/scenes/estate-furniture.webp';

const ROOMS = {
  living: { targets: ['fire'], art: cottageRoom, floor: [12, 35, 78, 51], light: '#e2a264', activity: ['Rest by the hearth', 'Am Kamin ausruhen'] },
  library: { targets: ['desk', 'chair'], art: libraryRoom, floor: [12, 36, 76, 51], light: '#c4a6f1', activity: ['Read a book', 'Ein Buch lesen'] },
  garden: { targets: ['vegetables', 'plant'], art: greenhouseRoom, floor: [11, 33, 78, 53], light: '#a1d1bc', activity: ['Water the plants', 'Pflanzen gießen'] },
  training: { targets: ['dummy', 'target'], art: trainingRoom, floor: [10, 28, 80, 46], light: '#d8a46e', activity: ['Practice at the target', 'Am Ziel trainieren'] },
  basement: { targets: ['crystal'], art: sanctuaryRoom, floor: [12, 40, 76, 41], light: '#d0a6ff', activity: ['Meditate', 'Meditieren'] },
} as const;

const FURNITURE_FRAMES: Partial<Record<EstateSprite, number>> = {
  bed: 0, fire: 1, desk: 2, rug: 3, shelf: 4, chair: 5, orb: 6, chest: 7,
  plant: 8, vegetables: 9, fountain: 10, dummy: 12, target: 13, rack: 14, crystal: 15,
};

const FURNITURE_ART: Partial<Record<EstateSprite, ReactNode>> = {
  painting: <><path fill="#bb865a" d="M4 7h24v18H4z"/><path fill="#646185" d="M7 10h18v12H7z"/><path fill="#46634e" d="M7 22l8-8 7 6 3-2v4z"/></>,
  banner: <><path fill="#ac7656" d="M5 5h22v3H5z"/><path fill="#885176" d="M8 8h16v17l-8 4-8-4z"/><path fill="#e3ae71" d="M15 11h2v12h-2zm-4 4h10v2h-10z"/></>,
  rune: <><path fill="#7e6a90" d="M5 8h22v17H5z"/><path fill="#ce9df8" d="M16 10l7 6-7 6-7-6zm0 4l-3 2 3 2 3-2z" fillRule="evenodd"/></>,
  book: <><path fill="#79508e" d="M6 7h20v20H6z"/><path fill="#e5c290" d="M9 8h15v16H9z"/><path fill="#a37b65" d="M12 12h9v2h-9zm0 5h9v2h-9z"/></>,
  trophy: <><path fill="#d5aa60" d="M9 6h14v9l-5 4v5h5v4H9v-4h5v-5l-5-4z"/><path fill="#f6db94" d="M11 8h7v5h-7z"/></>,
  lantern: <><path fill="#3c2935" d="M10 9h12v17H10zM13 5h6v4h-6z"/><path fill="#df953c" d="M12 11h8v12h-8z"/><path fill="#ffda79" d="M14 13h4v8h-4z"/></>,
};

function FurnitureSprite({ kind, id, growth = 0 }: { kind: EstateSprite; id: string; growth?: number }) {
  const frame = id === 'estate-potting' ? 11 : FURNITURE_FRAMES[kind];
  return <svg viewBox={frame === undefined ? "0 0 32 32" : "1 1 30 30"} shapeRendering="crispEdges" aria-hidden="true">
    {frame === undefined ? FURNITURE_ART[kind] : (
      <svg width="32" height="32" overflow="hidden">
        <image href={furnitureAtlas} width="128" height="128"
          x={-(frame % 4) * 32} y={-Math.floor(frame / 4) * 32} />
      </svg>
    )}
    {(kind === 'plant' || kind === 'vegetables') && growth >= 4 &&
      <path fill={growth >= 8 ? '#e5a5d7' : '#bad68a'} d="M10 7h4v4h-4zm9-4h4v4h-4z"/>}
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
  const style = ROOMS[place];
  const [floorX, floorY, floorWidth, floorHeight] = style.floor;
  const selected = inventory.find((item) => item.id === selection);
  const idleTarget = style.targets.flatMap((sprite) =>
    layout.filter(({ id }) => inventory.find((item) => item.id === id)?.sprite === sprite),
  )[0]?.id;
  const activeId = activity ?? idleTarget;
  const active = layout.find((item) => item.id === activeId);
  const activeItem = inventory.find((item) => item.id === activeId);
  const isPlant = activeItem?.sprite === 'plant' || activeItem?.sprite === 'vegetables';
  const activePlant = isPlant && activeItem ? save.home.estate?.plants[activeItem.id] : undefined;
  const sleeping = place === 'living' && activeItem?.sprite === 'bed';
  const actions = sleeping ? (de ? 'Schlafen' : 'Sleep')
    : activeItem?.sprite === 'chair' ? (de ? 'Sitzen' : 'Sit')
    : activeItem?.sprite === 'desk' && place === 'library' ? (de ? 'Am Schreibtisch lernen' : 'Study at the desk')
    : activeItem?.sprite === 'fire' && place === 'living' ? (de ? 'Am Kamin sitzen' : 'Sit by the hearth')
    : de ? style.activity[1] : style.activity[0];
  const centerX = (columns - 1) / 2;
  const centerY = (rows - 1) / 2;
  const targetInUse = !editing && active && activeItem && style.targets.some((sprite) => sprite === activeItem.sprite);
  const inward = active && active.x > centerX ? -1 : 1;
  const nearby: number[][] = targetInUse ? [
    [active.x + inward, active.y + .2], [active.x - inward, active.y + .2],
    [active.x, active.y + 1.5], [active.x, active.y - 1.5],
  ] : [];
  const openFloor = Array.from({ length: columns * rows }, (_, index) => [index % columns, Math.floor(index / columns)])
    .sort(([ax, ay], [bx, by]) => Math.hypot(ax - centerX, ay - centerY) - Math.hypot(bx - centerX, by - centerY));
  const candidates = place === 'garden'
    ? [[centerX, active?.y ?? centerY], ...openFloor.map(([, y]) => [centerX, y])]
    : [...nearby, [centerX, centerY], ...openFloor];
  const [heroX, heroY] = candidates.find(([x, y]) =>
    x >= 0 && x <= columns - 1 && y >= 0 && y <= rows - 1 &&
    layout.every((item) => inventory.find(({ id }) => id === item.id)?.sprite === 'rug' ||
      Math.abs(item.x - x) >= .9 || Math.abs(item.y - y) >= 1.15),
  ) ?? [centerX, rows + .1];
  const striking = place === 'training' && Boolean(targetInUse && Math.abs(active.x - heroX) <= 1.1 && Math.abs(active.y - heroY) < .5);
  const facing = active && active.x < heroX ? -1 : 1;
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
      {!editing && <button type="button" onClick={() => setActivity(activity ? null : idleTarget ?? 'idle')}>
        {de ? style.activity[1] : style.activity[0]}
      </button>}
    </div>
    <div className="estate-room-stage" ref={stage} data-place={place} data-editing={editing} style={{
      '--room-columns': columns, '--room-rows': rows, '--room-light': style.light,
    } as CSSProperties}>
      <img className="estate-room-structure" src={style.art} alt="" draggable={false} />
      <div className="estate-room-floor"
        style={{ left: `${floorX}%`, top: `${floorY}%`, width: `${floorWidth}%`, height: `${floorHeight}%` }}>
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
          return <button className="estate-room-object" key={id} type="button" style={{ ...cellStyle(x, y), zIndex: item.sprite === 'rug' ? 0 : y + 1 }}
            data-hit={striking && id === activeId} disabled={editing} aria-label={de ? item.de : item.en} aria-pressed={activity === id}
            onClick={() => setActivity(activity === id ? null : id)}>
            <span style={{ transform: `rotate(${rotation}deg)` }}>
              <FurnitureSprite id={item.id} kind={item.sprite} growth={save.home.estate?.plants[id]?.growth} />
            </span>
          </button>;
        })}
        <div className="estate-room-hero" style={{ ...cellStyle(heroX, heroY), zIndex: Math.floor(heroY) + 2, '--room-facing': facing } as CSSProperties}
          data-active={!editing && (Boolean(activity) || place === 'garden' || place === 'basement')}
          data-striking={striking} data-facing={facing < 0 ? 'left' : 'right'} data-sleeping={sleeping}>
          <HeroAvatar avatar={save.avatar} className={save.className} equipped={save.equipped} costume={save.costume}
            costumeMode={save.costumeMode} includeBackground={false} plainPortrait blink hideWeapon={place !== 'training'}
            seated={place === 'living' || place === 'library' || place === 'basement'}
            campActivity={place === 'library' ? 'read' : place === 'living' ? 'fire' : undefined}
            classNameWrapper="h-full w-full" />
          {place === 'garden' && targetInUse && <svg className="estate-room-watering-can" viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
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
    {place === 'garden' && activeItem && isPlant && <div className="estate-room-plant">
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
          <FurnitureSprite id={item.id} kind={item.sprite} /><span>{de ? item.de : item.en}</span>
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
