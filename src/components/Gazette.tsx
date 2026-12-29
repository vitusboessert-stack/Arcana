import {useLayoutEffect,useRef,useState} from 'react';
import { ArrowLeft, X, Store, Moon, Hammer, Beer, Gem, Clock3 } from 'lucide-react';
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
const icons=[Gem,Store,Clock3,Hammer,Moon,Beer,Store];
export function Gazette({save,update,close,tavern}:{save:HeroSave;update:(fn:(s:HeroSave)=>void)=>void;close:()=>void;tavern:()=>void}){
  const ref=useRef<HTMLDialogElement>(null);
  const [detail,set]=useState<number>();
  const [page,flip]=useState(0);
  const de=save.language==='de',i=de?1:0;
  const date=today(),day=weekday(date),Icon=icons[day],event=events[day];
  const offers=marketOffers(save,date);
  const quiet=day===2||day===4;
  const notes=Array.from({length:6},(_,n)=>letters[(Date.parse(date)/86400000+n+page*6)%letters.length]);
  const back=()=>detail===undefined?close():set(undefined);
  useLayoutEffect(()=>{
    const el=ref.current!;
    el.showModal();
    return ()=>el.close();
  },[]);
  return <dialog ref={ref} className="v-gazette" aria-label={de?'Dorfchronik':'Village Gazette'} onCancel={e=>{e.preventDefault();back()}}>
    <div className="gazette-art">
      <header><button aria-label={de?'Zurück':'Back'} onClick={back}><ArrowLeft/></button>
        <h1>{de?'Dorfchronik':'Village Gazette'}</h1>
        {new Date(date+'T12:00:00').toLocaleDateString(de?'de-DE':'en-GB',{weekday:'long',day:'numeric',month:'long'})}
      </header>
      <button className="gazette-feature" onClick={()=>set(-1)}>
        <Icon size={21}/><strong>{event[i]}</strong><span>{event[i+2]} ›</span>
      </button>
      <div className="gazette-notes">
        {notes.map(([name,...text],n)=><button key={n} onClick={()=>set(n)}>
          <span>{text[i]}</span><small>— {name}</small>
        </button>)}
      </div>
      <button className="gazette-more" onClick={()=>flip(1-page)}>{de?'Weitere Aushänge':'Other notices'} ›</button>
    </div>
    {detail!==undefined && <div className="gazette-veil" onClick={e=>{if(e.target===e.currentTarget)back()}}>
      <section className="gazette-read" role="dialog" aria-modal="true">
        <button autoFocus className="gazette-x" onClick={back} aria-label={de?'Schließen':'Close'}><X size={20}/></button>
        {detail>=0?<><p>{notes[detail][1+i]}</p><b>— {notes[detail][0]}</b></>:<>
          <Icon/><h2>{event[i]}</h2><b>{event[2+i]}</b>
          {quiet?<p>{de?'Heute ruht der Markt. Morgen findest du das Programm hier.':'The market rests today. Come back tomorrow for the event.'}</p>:
          day===5?<button onClick={tavern}>{de?'Zur Taverne':'Visit tavern'} ›</button>:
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
        </>}
      </section>
    </div>}
  </dialog>
}
