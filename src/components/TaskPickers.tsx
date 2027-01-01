import {useState,type ReactNode} from 'react';
import {createPortal} from 'react-dom';
import {CompanionMotionSheet} from './CompanionMotionSheet';
import {FilledIcon,type FilledIconName} from './FilledIcon';
import {MonthGrid} from './HabitCalendar';
import {shiftDate,today} from '../engine/game';
import './taskPickers.css';

const groups=[
  ['Adventure','Abenteuer',['Castle','Compass','Mountain','Swords','shield','helm','boots','chest','trailMap','camp','banner','trophy','crown','magic']],
  ['Study & work','Lernen & Arbeit',['BookOpen','journal','notes','scroll','edit','timer','calendar','clock','stats','layers','bullseye','checkCircle','coins','purse']],
  ['Health & nature','Gesundheit & Natur',['waterDrop','Leaf','heart','weights','bolt','flame','sun','moon','sunrise','paw','feather','flask','eye','focus']],
  ['Everyday life','Alltag',['home','brush','palette','image','shirt','scissors','present','store','tankard','gem','mallet','anvil','glasses','visitors']],
] as const;
const names:Record<string,string>={
  Castle:'Castle|Burg',Compass:'Compass|Kompass',Mountain:'Mountain|Berg',Swords:'Swords|Schwerter',Leaf:'Leaf|Blatt',BookOpen:'Book|Buch',
  waterDrop:'Water|Wasser',journal:'Journal|Tagebuch',notes:'Notes|Notizen',scroll:'Scroll|Schriftrolle',edit:'Write|Schreiben',timer:'Timer|Timer',
  calendar:'Calendar|Kalender',clock:'Clock|Uhr',stats:'Stats|Statistik',layers:'Layers|Ebenen',bullseye:'Goal|Ziel',checkCircle:'Done|Fertig',
  coins:'Coins|Münzen',purse:'Purse|Geldbeutel',shield:'Shield|Schild',helm:'Helmet|Helm',boots:'Boots|Stiefel',chest:'Chest|Truhe',
  trailMap:'Map|Karte',camp:'Camp|Lager',banner:'Flag|Fahne',trophy:'Trophy|Pokal',crown:'Crown|Krone',magic:'Magic|Magie',
  heart:'Heart|Herz',weights:'Training|Training',bolt:'Energy|Energie',flame:'Fire|Feuer',sun:'Sun|Sonne',moon:'Moon|Mond',sunrise:'Morning|Morgen',
  paw:'Pet|Haustier',feather:'Feather|Feder',flask:'Potion|Trank',eye:'Eye|Auge',focus:'Focus|Fokus',home:'Home|Haus',brush:'Brush|Pinsel',
  palette:'Art|Kunst',image:'Photo|Foto',shirt:'Shirt|Hemd',scissors:'Scissors|Schere',present:'Gift|Geschenk',store:'Shop|Laden',
  tankard:'Drink|Getränk',gem:'Gem|Edelstein',mallet:'Hammer|Hammer',anvil:'Anvil|Amboss',glasses:'Glasses|Brille',visitors:'Friends|Freunde'
};
const legacy:Record<string,FilledIconName>={BookOpen:'journal',Leaf:'leaf',Swords:'blades'};
export function TaskSymbol({icon,size=23}:{icon:string;size?:number}){
  const glyph=Object.hasOwn(names,icon)?legacy[icon]??icon:'Castle';
  return <FilledIcon name={glyph as FilledIconName} size={size}/>;
}

function Picker({title,de,close,clear,children}:{title:string;de:boolean;close:()=>void;clear?:()=>void;children:(finish:(fn:()=>void)=>void)=>ReactNode}){
  return createPortal(<CompanionMotionSheet className="task-details companion-sheet arc-picker" label={title} onClose={close}>
    {dismiss=><div className="ap-body" onKeyDown={e=>e.stopPropagation()}>
      <div className="td-handle"/>
      <header><button type="button" aria-label={de?'Zurück':'Back'} onClick={()=>dismiss()}><FilledIcon name="back"/></button>
        <h2>{title}</h2>
        {clear && <button type="button" onClick={()=>dismiss(clear)}>{de?'Löschen':'Clear'}</button>}
        <button type="button" data-sheet-close aria-label={de?'Schließen':'Close'} onClick={()=>dismiss()}/>
      </header>
      {children(dismiss)}
    </div>}
  </CompanionMotionSheet>,document.body);
}

export function IconField({value,onChange,de,children}:{value?:string;onChange:(icon:string)=>void;de:boolean;children?:ReactNode}){
  const [open,setOpen]=useState(false);
  const [search,setSearch]=useState('');
  const query=search.trim().toLowerCase();
  const matches=groups.map(([en,german,items])=>({title:de?german:en,items:items.filter(key=>
    [key,names[key],en,german].join(' ').toLowerCase().includes(query))}));
  return <>
    <button type="button" className="ap-icon" aria-label={de?'Symbol wählen':'Choose icon'} onClick={()=>{setSearch('');setOpen(true)}}>
      {value?<TaskSymbol icon={value}/>:children??<FilledIcon name="magic"/>}
    </button>
    {open && <Picker de={de} title={de?'Symbol':'Icon'} close={()=>setOpen(false)} clear={value?()=>onChange(''):undefined}>
      {finish=><>
        <input type="search" placeholder={de?'Suchen · Wasser, Buch …':'Search · water, book …'} aria-label={de?'Symbole suchen':'Search icons'} value={search} onChange={e=>setSearch(e.target.value)}/>
        <div className="ap-scroll">{matches.map(({title,items})=>items.length>0 && <section key={title}>
          <h3>{title}</h3><div className="ap-grid">{items.map(key=>
            <button type="button" key={key} aria-label={names[key].split('|')[de?1:0]} aria-pressed={value===key} onClick={()=>finish(()=>onChange(key))}><TaskSymbol icon={key}/></button>
          )}</div></section>)}
          {!matches.some(g=>g.items.length) && <p>{de?'Keine Treffer':'No matching icons'}</p>}
        </div>
      </>}
    </Picker>}
  </>;
}

export function DeadlineField({value,onChange,de,disabled,required=false}:{value:string;onChange:(value:string)=>void;de:boolean;disabled?:boolean;required?:boolean}){
  const [open,setOpen]=useState(false);
  const [draft,select]=useState(value);
  const [month,setMonth]=useState('');
  const now=today();
  const title=de?'Frist':'Deadline';
  function choose(day:string){select(day);setMonth(day.slice(0,7)+'-01')}
  return <>
    <button type="button" disabled={disabled} className="ap-date" aria-label={title} onClick={()=>{choose(value||now);setOpen(true)}}>
      <FilledIcon name="calendar" size={16}/>{value?new Date(value+'T12:00').toLocaleDateString(de?'de-DE':'en-GB',{day:'numeric',month:'short',year:'numeric'}):de?'Ohne Frist':'No deadline'}
    </button>
    {open && <Picker title={title} de={de} close={()=>setOpen(false)} clear={!required && value?()=>onChange(''):undefined}>
      {finish=><>
        <div className="habit-calendar" data-expanded="true">
          <MonthGrid month={month} setMonth={setMonth} de={de} renderDay={day=>
            <button type="button" key={day} className="habit-day" disabled={day<now} aria-label={day} aria-current={day===now?'date':undefined}
              aria-pressed={day===draft} onClick={()=>choose(day)}><strong>{Number(day.slice(-2))}</strong></button>}/>
          <div className="ap-quick">{[0,1,7].map((offset,i)=><button type="button" key={offset} onClick={()=>choose(shiftDate(now,offset))}>
            {(de?['Heute','Morgen','In 7 Tagen']:['Today','Tomorrow','Next week'])[i]}</button>)}</div>
        </div>
        <button type="button" className="tp-save" disabled={draft<now} onClick={()=>finish(()=>onChange(draft))}>{de?'Datum übernehmen':'Choose date'}</button>
      </>}
    </Picker>}
  </>;
}
