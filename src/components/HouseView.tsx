import { FinishLayers, HouseEffects } from './HouseArt';
import { getActivePet } from '../engine/game';
import { SeatedTraveller, SleepingPet } from './FocusScene';
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, Check, ChevronRight, Plus } from 'lucide-react';
import type { HeroSave, RealmSection } from '../types/arcana';
import { FilledIcon } from './FilledIcon';
import { DialogueCopy, MerlinBubble } from './MerlinDialogue';
// Keep the room and its occupants in the same cached app version.
import hearth from '../assets/hearth.webp?inline';
import './house.css';

const styles = {
  furniture: ['Furniture','Möbel','M2 10Q2 7 6 9V14H18V9Q22 7 22 10V19H20V22H17V19H7V22H4V19H2ZM5 7V5Q5 2 8 2H16Q19 2 19 5V7H16V12H8V7Z'],
  decor: ['Decorations','Deko','M2 3H22V21H2ZM5 6V17L10 11L13 14L16 10L19 15V6ZM11 9A2 2 0 1 1 7 9A2 2 0 1 1 11 9'],
  wall: ['Walls','Wände','M2 3H9V8H2ZM11 3H22V8H11ZM2 10H14V15H2ZM16 10H22V15H16ZM2 17H9V22H2ZM11 17H22V22H11Z'],
  floor: ['Floor','Boden','M2 10L10 2H17L2 17ZM2 20L20 2H22V7L7 22H2ZM10 22L22 10V17L17 22Z'],
} as const;
const palettes = {
  furniture: [['Oak','Eiche',''],['Walnut','Nussbaum','#411c21'],['Ash','Esche','#b6a1a8']],
  decor: [['Royal','Königlich',''],['Forest','Wald','#21765d'],['Ruby','Rubin','#b12446']],
  wall: [['Clay','Ton',''],['Sage','Salbei','#579b87'],['Dusk','Dämmerung','#6664bc']],
  floor: [['Violet','Violett',''],['Ocean','Ozean','#1d6f99'],['Wine','Weinrot','#b42b39']],
  vase: [['Amethyst','Amethyst',''],['Jade','Jade','#269370'],['Terracotta','Terrakotta','#be5936']],
  shelf: [['Books','Bücher'],['Potions','Tränke'],['Treasures','Schätze']],
  light: [['Firelight','Feuerlicht'],['Moonlight','Mondlicht'],['Honey','Honig']],
} as const;
const points = [['vase',7,73],['shelf',66,40],['decor',45,39],['furniture',58,64],['light',88,58],['floor',50,89]] as const;
const categories = Object.keys(styles) as (keyof typeof styles)[];

export function HouseView({save, update, close, open, children}: {
  save: HeroSave; update: (fn: (s: HeroSave) => void) => void;
  close: () => void; open: (section: RealmSection) => void; children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [panel, show] = useState<keyof typeof palettes | 'upgrade'>();
  const de = save.language === 'de';
  const locale = de ? 1 : 0;
  const pet = getActivePet(save);
  const finishes = save.home.finishes ?? {};
  const title = de ? 'Haus' : 'House';
  const upgrade = de ? 'Haus ausbauen' : 'Upgrade House';
  const light = de ? 'Stil & Atmosphäre' : 'Style & Ambience';
  const titles = {
    upgrade, light, decor: de ? 'Wandbanner' : 'Banner', furniture: de ? 'Tisch' : 'Table',
    floor: de ? 'Teppich' : 'Rug', wall: styles.wall[locale], vase: 'Vase', shelf: de ? 'Regal' : 'Shelf',
  };
  const color = (key: keyof typeof styles | 'vase') => palettes[key][finishes[key] ?? 0]?.[2] ?? '';
  const back = () => panel ? show(undefined) : close();
  useLayoutEffect(() => {
    const el = dialog.current!;
    if (!el.open) el.showModal();
    return () => el.close();
  }, []);
  return <dialog ref={dialog} className="house-view" aria-label={title}
    onCancel={event => {event.preventDefault(); back();}}>
    <div className="house-interior">
      <div className="house-scene">
        <div className="house-art">
          <img width={1254} height={1254} src={hearth} alt="" />
          <FinishLayers colors={{furniture:color('furniture'), decor:color('decor'), wall:color('wall'), floor:color('floor'), vase:color('vase')}} />
          <HouseEffects finishes={finishes}/>
          <svg className="house-occupants" viewBox="0 0 380 380" preserveAspectRatio="none" aria-hidden="true">
            <g transform="translate(29 -45) scale(1.11)"><SeatedTraveller save={save} studying /></g>
            {pet && <g transform="translate(95 -24)"><SleepingPet pet={pet} /></g>}
          </svg>
        </div>
        <header>
          <button aria-label={de ? 'Zurück' : 'Back'} onClick={back}><ArrowLeft size={18}/></button>
          <h1>{title}</h1>
          <button aria-label={de ? 'Ausrüstung' : 'Equipment'} onClick={() => open('Equipment')}><FilledIcon name="chest" size={16}/></button>
          <button aria-label={de ? 'Einstellungen' : 'Settings'} onClick={() => open('Settings')}><FilledIcon name="realm" size={16}/></button>
        </header>
        {points.map(([key,x,y]) => <button key={x} className="house-point" style={{left:x+'%',top:y+'%'}}
          aria-label={titles[key]} aria-pressed={panel===key} onClick={() => show(key)}>
          <Plus size={19} strokeWidth={3}/>
        </button>)}
      </div>
      <section className="house-panel">
        {!panel ? <>
          <MerlinBubble>
            <small>{de ? 'Dein Haus' : 'Your house'}</small>
            <h2>{de ? 'Mach es dir gemütlich' : 'Make It Your Home'}</h2>
            <DialogueCopy text={de ? 'Tippe auf ein Plus, um dein Haus zu gestalten, oder baue deine Räume aus.' : 'Tap a plus to change the look of your home, or upgrade your rooms.'} />
          </MerlinBubble>
          <div className="house-grid">{categories.map(key => <button key={key} onClick={() => show(key)}>
            <svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path fillRule="evenodd" d={styles[key][2]}/></svg>
            {styles[key][locale]}
          </button>)}</div>
          <button className="house-row" onClick={() => show('upgrade')}>
            <FilledIcon name="camp"/><span><strong>{upgrade}</strong>{de ? 'Verbessere deine Räume' : 'Expand and improve your rooms'}</span><ChevronRight/>
          </button>
          <button className="house-row" onClick={() => show('light')}>
            <FilledIcon name="brush"/><span><strong>{light}</strong>{de ? 'Ändere die Lichtstimmung' : 'Adjust the lighting and mood'}</span><ChevronRight/>
          </button>
        </> : <div className="v-body" key={panel}>
          <header><h2>{titles[panel]}</h2>
            {panel === 'upgrade' && <span>{save.gold} Gold</span>}
          </header>
          {panel === 'upgrade' ? children : palettes[panel].map((option,index) =>
            <button key={index} className="house-option" aria-pressed={(finishes[panel] ?? 0) === index}
              onClick={() => update(s => {s.home.finishes = {...s.home.finishes, [panel]:index};})}>
              {option[locale]}{(finishes[panel] ?? 0) === index && <Check size={18}/>}
            </button>)}
          <button className="v-action" onClick={back}>{de ? 'Fertig' : 'Done'}</button>
        </div>}
      </section>
    </div>
  </dialog>;
}
