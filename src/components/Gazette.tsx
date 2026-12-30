import { CompanionMotionSheet } from './CompanionMotionSheet';
import {activeNotes} from '../engine/preferences';
import {NoteEditor,paperColors,pinColors,seals,type Note} from './BoardNote';
import {useLayoutEffect,useRef,useState} from 'react';
import { GazetteFrame } from './GazetteFrame';
import { ArrowLeft, X } from 'lucide-react';
import type {HeroSave} from '../types/arcana';
import {today} from '../engine/game';
import {events,weekday,marketOffers,buyMarketOffer} from '../engine/marketDays';
import './gazette.css';

const letters=[
  ['Mira','Whoever taught my goat to knock, please teach her to leave.','Wer meiner Ziege das Klopfen gezeigt hat, zeigt ihr bitte auch, wie man geht.'],
  ['Orin','My hammer is missing. Again. The spoon works poorly.','Hammer vermisst. Schon wieder. Der Löffel taugt wenig.'],
  ['Merlin','A small promise kept today is magic enough.','Ein kleines Versprechen halten ist für heute Magie genug.'],
  ['Nell','Please stop wishing for fish. The fountain is full.','Wünscht euch keine Fische mehr. Der Brunnen ist voll.'],
  ['Bram','Free bread for anyone who can catch my oven mitt.','Fang meinen frechen Teig und du kriegst Brot!'],
  ['Ida','The first snowdrops grow by the old gate. Mind your boots.','Am Tor blüht der Krokus. Vorsicht beim Gehen.'],
  ['Finn','Lost a sock near the forge. It bites.','Socke an der Schmiede verloren. Sie beißt.'],
  ['Helia','Three deep breaths before your first quest. Trust me.','Drei tiefe Atemzüge vor der ersten Quest. Vertraut mir.'],
  ['Mira','The cat is not the mayor. Stop paying him taxes.','Der Kater ist kein Bürgermeister. Zahlt ihm keine Steuern.'],
  ['Elio','The lanterns stay lit until the last traveler is home.','Die Laternen brennen, bis alle zu Hause sind.'],
  ['Pip','Found a ring in my soup. Looking for a very small knight.','Ring in der Suppe gefunden. Suche sehr kleinen Ritter.'],
  ['Alma','Fresh cider at dusk. Bring your own mug.','Most zum Abendrot. Bring einen Krug mit.']
];
const stall='M4 2H20L23 9Q21 14 18 10Q15 14 12 10Q9 14 6 10Q3 14 1 9ZM3 13H21V22H3ZM6 15V19H12V15ZM15 15V22H19V15Z';
const symbols=[
  'M1 9 6 3H18L23 9 12 22ZM4 9H20V8H4ZM8 4 11 8H13L16 4H15L12 7 9 4ZM7 10 12 20 9 10ZM15 10 12 20 17 10Z',
  stall,
  'M12 1A11 11 0 1 1 12 23A11 11 0 1 1 12 1ZM11 5V13L17 16 18 14 13 11V5Z',
  'M2 19 12 9 15 12 5 22Q4 23 2 21T2 19ZM7 4Q13 0 17 4L23 10 18 15 11 8Q10 6 7 4Z',
  'M16 2A11 11 0 1 0 22 17Q8 18 16 2Z',
  'M3 7Q1 3 6 3Q9 -1 13 3Q19 1 18 7ZM3 8H21Q23 8 23 11V16Q23 19 17 19V22H3ZM17 11V16H20V11ZM6 11V19H8V11ZM11 11V19H13V11Z',
  stall
];
function EventIcon({day}:{day:number}){
  return <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden><path fill="currentColor" fillRule="evenodd" d={symbols[day]}/></svg>;
}
export function Gazette({save,update,close,tavern}:{save:HeroSave;update:(fn:(s:HeroSave)=>void)=>void;close:()=>void;tavern:()=>void}){
  const ref=useRef<HTMLDialogElement>(null);
  const [detail,set]=useState<number>();
  const [editor,edit]=useState<number>();
  const [clock,tick]=useState(Date.now);
  const personal=activeNotes(save.boardNotes,clock);
  const earliest=Math.min(...personal.map(n=>n.expires||Infinity));
  useLayoutEffect(()=>{
    if(editor!==undefined || !Number.isFinite(earliest))return;
    const timer=window.setTimeout(()=>{tick(Date.now());set(undefined)},Math.min(86400000,Math.max(0,earliest-Date.now())));
    return ()=>clearTimeout(timer);
  },[earliest,clock,editor]);
  const write=(index:number,note?:Note)=>{
    const next=[...personal];
    if(note)next.splice(index,1,note);else next.splice(index,1);
    update(s=>{s.boardNotes=activeNotes(next)});
    set(undefined);
  };
  const [page,flip]=useState(0);
  const [refreshing,refresh]=useState(false);
  function turnPage(){
    if(refreshing) return;
    refresh(!matchMedia('(prefers-reduced-motion: reduce)').matches);
    flip(1-page);
  }
  useLayoutEffect(()=>{
    if(!refreshing) return;
    // Release the controls even if motion is disabled during the transition.
    const timer=window.setTimeout(()=>refresh(false),1100);
    return ()=>window.clearTimeout(timer);
  },[refreshing]);
  const de=save.language==='de',i=de?1:0;
  const date=today(),day=weekday(date),event=events[day];
  const offers=marketOffers(save,date);
  const quiet=day===2||day===4;
  const notices=(page:number)=>Array.from({length:6},(_,n)=>letters[(Date.parse(date)/86400000+n+page*6)%letters.length]);
  const notes=notices(page);
  const mine=detail===undefined?undefined:personal[detail];
  const back=()=>detail===undefined?close():set(undefined);
  useLayoutEffect(()=>{
    const el=ref.current!;
    el.showModal();
    return ()=>el.close();
  },[]);
  return <dialog ref={ref} className="v-gazette" aria-label={de?'Dorfchronik':'Village Gazette'} onCancel={e=>{e.preventDefault();back()}}>
    <div className="gazette-art">
      <GazetteFrame date={date}/>
      <header><button aria-label={de?'Zurück':'Back'} onClick={back}><ArrowLeft/></button>
        <h1>{de?'Dorfchronik':'Village Gazette'}</h1>
        {new Date(date+'T12:00:00').toLocaleDateString(de?'de-DE':'en-GB',{weekday:'long',day:'numeric',month:'long'})}
      </header>
      <button className="gazette-feature" onClick={()=>set(-1)}>
        {day===1 || day===6 ? <svg viewBox="0 0 40 34" aria-hidden>
          <path fill="#ffdd93" d="M3 11h3v17H3zm31 0h3v17h-3zM1 28h38v4H1z"/>
          <path fill="#f9bd7d" d="M7 22h26v5H7z"/>
          <path fill="#ffe5a2" d="M8 22q5-10 10 0zm14 0q4-9 9 0z"/>
          <path fill="#d76145" d="M0 11 6 1h28l6 10q-4 7-8 1-4 7-8 0-4 7-8 0-4 7-8 0-4 7-8-1"/>
          <path fill="#ffdf97" d="M0 11 6 1h6L8 12q-5 6-8-1zm16 1 1-11h6l1 11q-4 6-8 0zm16 0L28 1h6l6 10q-3 7-8 1"/>
        </svg> : <EventIcon day={day}/>}
        <strong data-length={event[i].length>21?'long':event[i].length>16?'medium':'short'}>{event[i]}</strong><span>{event[i+2]} ›</span>
      </button>
      <div className="gazette-notes pinned">
        {personal.map((note,n)=><button key={n} onClick={()=>set(n)} style={{background:paperColors[note.paper],'--pin-color':pinColors[note.pin]} as React.CSSProperties}>
          <span>{note.text}</span><small>— {save.name}</small>
          {note.seal!==0&&<b>{seals[note.seal]}</b>}
        </button>)}
      </div>
      {(refreshing?[1-page,page]:[page]).map(sheet=>{
        const old=sheet!==page;
        return <div key={sheet} className="gazette-notes public-notes" aria-hidden={old}
          data-turn={refreshing?(old?'out':'in'):undefined}>
          {notices(sheet).map(([name,...text],n)=>personal[n]?<i key={n}/>:<button key={n} tabIndex={old?-1:0}
            style={{'--pin-index':n} as React.CSSProperties}
            onAnimationEnd={n===5 && !old ? e=>{if(e.animationName==='notice-pin') refresh(false)} : undefined}
            aria-disabled={refreshing} onClick={()=>!refreshing && set(n)}>
            <span>{text[i]}</span><small>— {name}</small>
          </button>)}
        </div>;
      })}
      <button className="gazette-more" aria-disabled={refreshing} onClick={turnPage}>{de?'Weitere Aushänge':'Other notices'} ›</button>
      <button className="gazette-pin" disabled={personal.length>=3} onClick={()=>edit(personal.length)}>
        {personal.length>=3?(de?'3 von 3 angeheftet':'3 of 3 pinned'):de?'Notiz anheften':'Pin a note'}
      </button>
    </div>
    {editor!==undefined&&<NoteEditor de={de} initial={personal[editor]} close={()=>edit(undefined)} submit={note=>write(editor,note)}/>}
    {detail===-1 && <CompanionMotionSheet className="companion-sheet market-event" label={event[i]} onClose={()=>set(undefined)}>
      {dismiss=><div className="event-body">
        <div className="td-handle"/>
        <button className="event-close" data-sheet-close aria-label={de?'Schließen':'Close'} onClick={()=>dismiss()}><X size={18}/></button>
        <EventIcon day={day}/><h2>{event[i]}</h2><b>{event[2+i]}</b>
          {quiet?<p>{de?'Heute ruht der Markt. Morgen findest du das Programm hier.':'The market rests today. Come back tomorrow for the event.'}</p>:
          day===5?<button onClick={()=>dismiss(tavern)}>{de?'Zur Taverne':'Visit tavern'} ›</button>:
          save.marketPurchase===date?<p>{de?'Gekauft! Morgen gibt es neue Nachrichten.':'Purchased! Check back tomorrow for more news.'}</p>:
          !offers.length?<p>{de?'Du besitzt bereits alle Stücke.':'You own the entire collection.'}</p>:<>
            <p>{de?'Ein Kauf pro Markttag':'One purchase per market day'} · −{offers[0].discount}%</p>
            <b>{save.gold} Gold</b>
            {offers.map(({item,price})=><button key={item.id} disabled={save.gold<price}
              onClick={()=>update(s=>{if(today()===date)buyMarketOffer(s,item.id)})}>
              {item.name} · {price} Gold
              <small>{de?'Kaufen':'Buy'}{'type' in item?(de?' & anlegen':' & equip'):''}</small>
            </button>)}
          </>}
      </div>}
    </CompanionMotionSheet>}
    {detail!==undefined && detail>=0 && <div className="gazette-veil" onClick={e=>{if(e.target===e.currentTarget)back()}}>
      <section className="gazette-read" role="dialog" aria-modal="true">
        <button autoFocus className="gazette-x" onClick={back} aria-label={de?'Schließen':'Close'}><X size={20}/></button>
        {mine?<><p className="personal-message">{mine.text}</p><b>— {save.name} {seals[mine.seal]}</b>
          <small>{mine.expires?(de?'Bis ':'Until ')+new Date(mine.expires).toLocaleString(de?'de-DE':'en-GB',{dateStyle:'medium',timeStyle:'short'}):de?'Unbegrenzt':'Until removed'}</small>
          <button onClick={()=>{edit(detail);set(undefined)}}>{de?'Bearbeiten':'Edit'}</button>
          <button onClick={()=>write(detail)}>{de?'Abnehmen':'Unpin'}</button></>:<><p>{notes[detail][1+i]}</p><b>— {notes[detail][0]}</b></>}
      </section>
    </div>}
  </dialog>
}
