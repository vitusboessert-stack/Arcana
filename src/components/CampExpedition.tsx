import { useDraggableDialog } from './sheetDrag';
import '../world/atlas.css';
import { useMemo, useRef, useState, useEffect } from 'react';
import { expeditionChoices, expeditionExploreMs, expeditionProgress } from '../world/expedition';
import { WORLD_REGIONS, type ExpeditionState, type HeroSave } from '../types/arcana';
import mapPreview from '../assets/world/overview.webp';
import world from '../world/geography.json';

const anchors: Record<string,number[]> = world.anchors;

function DestinationPreview({regionId}: {regionId: string}) {
  const point=anchors[regionId];
  if (!point) return null;
  const [x,y]=point;
  return <svg className="expedition-destination-preview" viewBox={`${x-120} ${y-65} 240 130`} aria-hidden="true">
    <image href={mapPreview} width={world.width} height={world.height} />
    <path d={`M${x} ${y-5}l4 4-4 4-4-4z`} fill="#f3d9aa" stroke="#382943" strokeWidth="1.5" />
  </svg>;
}

const clock = (ms: number) => {
  const seconds=Math.ceil(ms/1000);
  return `${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`;
};

export function CampExpedition({save,onBegin,onMap}: {
  save: HeroSave; onBegin: (trip: ExpeditionState) => void; onMap: () => void;
}) {
  const de=save.language==='de';
  const trip=save.world.atlas?.expedition;
  const [now,setNow]=useState(Date.now);
  const [open,setOpen]=useState(false);
  const [destination,setDestination]=useState('');
  const sheet=useRef<HTMLDialogElement>(null);
  const attachSheet = useDraggableDialog(sheet);
  const progress=trip && expeditionProgress(trip,now);
  const active=progress && progress.phase!=='complete';
  useEffect(()=>{
    if (!active) return;
    const update=()=>setNow(Date.now());
    const timer=window.setInterval(update,500);
    window.addEventListener('focus',update);
    return ()=>{window.clearInterval(timer);window.removeEventListener('focus',update);};
  },[active]);
  const choices=useMemo(()=>open && !active ? expeditionChoices(save) : [],[open,active,save]);
  const selected=choices.find(({region})=>region.id===destination) ?? choices[0];
  const region=WORLD_REGIONS.find(item=>item.id===trip?.destinationId);
  const phases={
    departure:de?'Aufbruch':'Departure', exploration:de?'Erkundung':'Exploration',
    returning:de?'Rückkehr':'Returning', complete:de?'Zurück im Camp':'Returned to camp',
  };
  return <>
    <button type="button" className="camp-tent-entry" aria-haspopup="dialog" aria-label={de?'Expedition am Zelt öffnen':'Open expedition at the tent'}
      onClick={()=>{setNow(Date.now());setOpen(true);sheet.current?.showModal();}}>
      <svg className="camp-expedition-sign" viewBox="0 0 34 31" shapeRendering="crispEdges" aria-hidden="true">
        <path fill="#352332" d="M12 0h8v6h6v3h4v3h4v5h-4v3h-5v2h-5v9h-8v-9H0V6h12z"/>
        <path fill="#845b45" d="M14 2h4v28h-4zM2 8h23v3h4v3h3v2h-4v3h-5v2H2z"/>
        <path fill="#d9a377" d="M14 2h2v5h-2zM3 9h21v2H4v7H3zM14 22h1v7h-1z"/>
        <path fill="#f4d39b" d="M7 17h3v-2h2v-2h2v-2h2v2h2v2h2v2h4v2h-5v-2h-2v-2h-2v-2h-1v2h-2v2h-2v2H7z"/>
      </svg>
    </button>
    <dialog ref={attachSheet} className="atlas-sheet expedition-sheet" data-setup={!active} aria-labelledby="expedition-sheet-title" onClose={()=>setOpen(false)}
      onClick={event=>{if(event.target===event.currentTarget && event.clientY<event.currentTarget.getBoundingClientRect().top) event.currentTarget.close();}}>
      <div className="atlas-sheet-body">
        <div className="atlas-sheet-grabber" aria-hidden="true" />
        <div className="expedition-head">
          <h2 id="expedition-sheet-title">{active ? (de?'Laufende Expedition':'Active Expedition') : (de?'Neue Expedition':'New Expedition')}</h2>
          <button type="button" className="atlas-control" data-sheet-close aria-label={de?'Schließen':'Close'} onClick={()=>sheet.current?.close()}></button>
        </div>
        {active && progress && region ? <>
          <DestinationPreview regionId={region.id} />
          <p>{region.name} · {phases[progress.phase]} · <span className="font-mono-num">{clock(progress.remaining)}</span></p>
          <div className="expedition-progress" role="progressbar" aria-label={de?'Reisefortschritt':'Expedition progress'} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.floor(progress.fraction*100)}>
            {Array.from({length:16},(_,i)=><span key={i} data-filled={i<Math.floor(progress.fraction*16)} />)}
          </div>
          <button type="button" className="expedition-button" onClick={()=>{sheet.current?.close();onMap();}}>
            {de?'Reise auf der Karte verfolgen':'Track expedition on map'}
          </button>
        </> : selected ? <>
          <label htmlFor="expedition-destination">{de?'Reiseziel':'Destination'}</label>
          <select id="expedition-destination" value={selected.region.id} onChange={event=>setDestination(event.target.value)}>
            {choices.map(({region})=><option key={region.id} value={region.id}>{region.name}</option>)}
          </select>
          <DestinationPreview regionId={selected.region.id} />
          <p>{phases.departure} · {phases.exploration} · {phases.returning} <span className="font-mono-num">{clock(selected.travelMs*2+expeditionExploreMs)}</span></p>
          <button type="button" className="expedition-button" onClick={()=>{
            const startedAt=Date.now();
            setNow(startedAt);
            sheet.current?.close();
            onBegin({destinationId:selected.region.id,startedAt,path:selected.path,travelMs:selected.travelMs});
          }}>{de?'Aufbrechen':'Depart'}</button>
        </> : <p>{de?'Von hier ist derzeit kein freigeschaltetes Ziel über Straßen und Brücken erreichbar.':'No unlocked destination is currently reachable from here by road and bridge.'}</p>}
      </div>
    </dialog>
  </>;
}
