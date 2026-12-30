import {ShelfContents} from './ShelfContents';
import {enableSheetDrag} from './sheetDrag';
import { FocusBooks, RoomDetails, TrophyWall } from './Keepsakes';
import { finishOffer, selectFinish } from '../engine/house';
import { Masonry, FinishLayers, HouseEffects } from './HouseArt';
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
  floor: ['Rugs','Teppiche','M2 10L10 2H17L2 17ZM2 20L20 2H22V7L7 22H2ZM10 22L22 10V17L17 22Z'],
} as const;
const palettes = {
  petBed:[['Rose','Rose'],['Moss','Moos'],['Midnight','Mitternacht']],
  window:[['Starlight','Sternenlicht'],['Amber','Bernstein'],['Glacier','Gletscher']],
  hearth:[['Sandstone','Sandstein'],['Terracotta','Terrakotta'],['Slate','Schiefer']],
  furniture: [['Oak','Eiche',''],['Walnut','Nussbaum','#411c21'],['Ash','Esche','#b09878'],['Cherry','Kirschholz','#9b4430']],
  decor: [['Royal','Königlich',''],['Forest','Wald','#21765d'],['Ruby','Rubin','#b12446']],
  wall: [['Clay','Ton',''],['Sage','Salbei','#579b87'],['Dusk','Dämmerung','#6664bc']],
  floor: [['Violet','Violett',''],['Ocean','Ozean','#1d6f99'],['Wine','Weinrot','#b42b39']],
  vase: [['Ivy','Efeu',''],['Lavender','Lavendel','#765898'],['Sun lilies','Sonnenlilien','#be5936']],
  shelf: [['Books','Bücher'],['Potions','Tränke'],['Treasures','Schätze'],['Astral cabinet','Sternenschrank']],
  light: [['Firelight','Feuerlicht'],['Moonlight','Mondlicht'],['Honey','Honig']],
} as const;
const points = [['petBed',72,86],['hearth',88,42],['window',11,36],['awards',29,37],['vase',7,73],['shelf',66,40],['decor',45,39],['furniture',58,64],['light',49,23],['floor',50,89]] as const;
const categories = Object.keys(styles) as (keyof typeof styles)[];

export function HouseView({save, update, close, open, children, weather}: {
  save: HeroSave; update: (fn: (s: HeroSave) => void) => void;
  weather:string; close: () => void; open: (section: RealmSection) => void; children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [panel, show] = useState<keyof typeof palettes | 'upgrade' | 'awards'>();
  const list=useRef<HTMLElement>(null);
  const scroll=useRef(0);
  useLayoutEffect(()=>{
    if(list.current) list.current.scrollTop=panel?0:scroll.current;
  },[panel]);
  const [opened,read]=useState('')
  const [trial,preview]=useState<number>();
  const choose=(key:typeof panel)=>{
    if(!panel) scroll.current=list.current?.scrollTop??0;
    preview(undefined);
    show(key);
  };
  useLayoutEffect(()=>{
    const sheet=list.current;
    if(!sheet || !panel) return;
    let exit: Animation | undefined;
    const dismiss=()=>{ preview(undefined); show(undefined); };
    const detach=enableSheetDrag(sheet,()=>{
      if(matchMedia('(prefers-reduced-motion: reduce)').matches) return dismiss();
      sheet.dataset.closing='true';
      exit=sheet.animate([{transform:sheet.style.transform},{transform:'translateY(100%)'}],
        {duration:Number(sheet.dataset.releaseMs)||210,easing:'ease-out',fill:'forwards'});
      exit.onfinish=dismiss;
    });
    return ()=>{ detach(); exit?.cancel(); };
  },[panel]);
  const de = save.language === 'de';
  const locale = de ? 1 : 0;
  const pet = getActivePet(save);
  const finishes = {...save.home.finishes};
  const category=panel && panel!=='upgrade' && panel!=='awards'?panel:undefined;
  if(category && trial!==undefined) finishes[category]=trial;
  const offer=category && trial!==undefined?finishOffer(save,category,trial):undefined;
  const title = de ? 'Haus' : 'House';
  const upgrade = de ? 'Haus ausbauen' : 'Upgrade House';
  const light = de ? 'Stil & Atmosphäre' : 'Style & Ambience';
  const titles = {
    petBed:de?'Tierbett':'Pet bed',hearth:de?'Kamin':'Fireplace',window:de?'Fenster':'Window',awards:de?'Trophäenwand':'Trophy wall',
    upgrade, light, decor: de ? 'Wandbanner' : 'Banner', furniture: de ? 'Schreibtisch' : 'Desk',
    floor: de ? 'Teppich' : 'Rug', wall: styles.wall[locale], vase: de?'Pflanzen':'Plants', shelf: de ? 'Regal' : 'Shelf',
  };
  const color = (key: keyof typeof styles | 'vase') => palettes[key][finishes[key] ?? 0]?.[2] ?? '';
  const back = () => panel ? choose(undefined) : close();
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
          <Masonry finishes={finishes}/>
          <ShelfContents variant={finishes.shelf??0}/>
          <HouseEffects finishes={finishes} weather={weather}/>
          <svg className="house-occupants" viewBox="0 0 380 380" preserveAspectRatio="none" aria-hidden="true">
            <RoomDetails save={save} finish={finishes}/>
            <g transform="translate(29 -45) scale(1.11)"><SeatedTraveller save={save} studying /></g>
            <g transform="translate(272 327)">
              <ellipse cy="4" rx="49" ry="11" fill="#221522" opacity=".58"/>
              <path d="M-46-5Q-47-22 0-22T46-5L43 3Q32 14 0 12T-43 3Z" fill="#754839" stroke="#af7852" strokeWidth="2"/>
              <ellipse cy="-6" rx="43" ry="12" fill={['#ab879b','#82a684','#989ace'][finishes.petBed??0]} stroke="#e6ba94" strokeWidth="2"/>
              <ellipse cy="-5" rx="36" ry="9" fill={['#825e7c','#425f4e','#434479'][finishes.petBed??0]}/>
              <path d="M-42 0Q0 14 42 0" fill="none" stroke="#c38c65" strokeDasharray="4 2"/>
            </g>
            {pet && <g transform="translate(95 -30)"><SleepingPet pet={pet} /></g>}
          </svg>
        </div>
        <header>
          <button aria-label={de ? 'Zurück' : 'Back'} onClick={back}><ArrowLeft size={18}/></button>
          <h1>{title}</h1>
          <button aria-label={de ? 'Ausrüstung' : 'Equipment'} onClick={() => open('Equipment')}><FilledIcon name="chest" size={16}/></button>
          <button aria-label={de ? 'Einstellungen' : 'Settings'} onClick={() => open('Settings')}><FilledIcon name="realm" size={16}/></button>
        </header>
        {points.map(([key,x,y]) => <button key={key} className="house-point" hidden={!!panel} style={{left:x+'%',top:y+'%'}}
          aria-label={titles[key]} aria-pressed={panel===key} onClick={() => choose(key)}>
          {key==='furniture'&&save.letters?.length?<span style={{color:save.letters.some(l=>!l.read)?'#ffd379':'white'}}>✉</span>:<Plus size={19} strokeWidth={3}/>}
        </button>)}
      </div>
      <section key={panel??'home'} ref={list} className="house-panel">
        {!panel ? <>
          <MerlinBubble>
            <small>{de ? 'Dein Haus' : 'Your house'}</small>
            <h2>{de ? 'Mach es dir gemütlich' : 'Make It Your Home'}</h2>
            <DialogueCopy text={de ? 'Tippe auf ein Plus, um dein Haus zu gestalten, oder baue deine Räume aus.' : 'Tap a plus to change the look of your home, or upgrade your rooms.'} />
          </MerlinBubble>
          <div className="house-grid">{categories.map(key => <button key={key} onClick={() => choose(key)}>
            <svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path fillRule="evenodd" d={styles[key][2]}/></svg>
            {styles[key][locale]}
          </button>)}</div>
          <div className="room-links">{(['petBed','window','hearth','shelf','awards','vase'] as const).map(key=><button className="house-option" key={key} onClick={()=>choose(key)}>{titles[key]}<ChevronRight size={16}/></button>)}</div>
          <button className="house-row" onClick={() => choose('light')}>
            <FilledIcon name="brush"/><span><strong>{light}</strong>{de?'Lichtstimmung wählen':'Adjust lighting'}</span><ChevronRight/>
          </button>
          <button className="house-row" onClick={() => choose('upgrade')}>
            <FilledIcon name="camp"/><span><strong>{upgrade}</strong>{de ? 'Verbessere deine Räume' : 'Expand and improve your rooms'}</span><ChevronRight/>
          </button>
        </> : <div className="v-body room-options" key={panel}>
          <header><div className="house-grip" aria-hidden="true"/><h2>{titles[panel]}</h2>
            <span>{save.gold} Gold</span>
          </header>
          {panel==='furniture'&&!!save.letters?.length&&<section className="arc-box">
            <h3>{de?'Briefe von Merlin':'Letters from Merlin'}</h3>
            {save.letters.map(l=><div key={l.day}>
            <button className="arc-link" aria-expanded={opened===l.day} onClick={()=>{read(opened===l.day?'':l.day);if(!l.read)update(s=>{const mail=s.letters?.find(x=>x.day===l.day);if(mail)mail.read=true})}}>✉ {l.day} {l.read?'':' · !'}</button>
            {opened===l.day&&l.lines.map((line,i)=><p className="my-3" key={i}>{line}</p>)}</div>)}
          </section>}
          {panel === 'awards'? <TrophyWall save={save}/> : panel === 'upgrade' ? children : palettes[panel].map((option,index) => {
            const {selected,locked,cost}=finishOffer(save,panel,index);
            const condition=panel==='furniture'?(de?'3 Boss-Siege':'3 boss wins'):(de?'600 Fokusminuten':'600 focus minutes');
            return <button key={index} className="house-option" aria-pressed={trial===undefined?selected:trial===index}
              onClick={() => preview(index)}>
              {option[locale]}
              {selected ? <Check size={18}/> : <small>{locked?condition:cost?((de?'Kaufen · ':'Buy · ')+cost+' Gold'):index===3?(de?'Selten':'Rare'):(de?'Auswählen':'Select')}</small>}
            </button>;
          })}
          {category && trial!==undefined && offer && !offer.selected && <button className="v-action" disabled={offer.locked||offer.cost>save.gold} onClick={()=>{
            update(s=>{selectFinish(s,category,trial)});preview(undefined);
          }}>{offer.cost?(de?'Kaufen · ':'Buy · ')+offer.cost+' Gold':(de?'Übernehmen':'Apply')}</button>}
          {panel==='shelf' && <FocusBooks save={save}/>}
          <button className="house-done" onClick={back}>{offer&&!offer.selected?(de?'Abbrechen':'Cancel'):(de?'Fertig':'Done')}</button>
        </div>}
      </section>
    </div>
  </dialog>;
}
