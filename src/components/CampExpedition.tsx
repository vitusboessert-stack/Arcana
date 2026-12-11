import '../world/atlas.css';
import { useMemo, useRef, useState, useEffect } from 'react';
import { expeditionChoices, expeditionExploreMs, expeditionProgress } from '../world/expedition';
import { WORLD_REGIONS, type ExpeditionState, type HeroSave } from '../types/arcana';
import { sceneUrl } from './sceneArt';

const expeditionScenes = ['camp-eldoria','camp-frostfang','camp-aetherium','camp-ashen','camp-moonveil',
  'avatar-glasswater','moonlit-ruins','forgotten-kingdom','whispering-woods','silver-citadel'];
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
  const progress=trip && expeditionProgress(trip,now);
  const active=progress && progress.phase!=='complete';
  useEffect(()=>{
    if (!active) return;
    const update=()=>setNow(Date.now());
    const timer=window.setInterval(update,500);
    window.addEventListener('focus',update);
    return ()=>{window.clearInterval(timer);window.removeEventListener('focus',update);};
  },[active]);
  const choices=useMemo(()=>open ? expeditionChoices(save) : [],[open,save]);
  const selected=choices.find(({region})=>region.id===destination) ?? choices[0];
  const region=WORLD_REGIONS.find(item=>item.id===trip?.destinationId);
  const scene=(mapId?: string)=>sceneUrl(expeditionScenes[Number(mapId?.split('-')[1])-1] ?? expeditionScenes[0]);
  const phases={
    departure:de?'Aufbruch':'Departure', exploration:de?'Erkundung':'Exploration',
    returning:de?'Rückkehr':'Returning', complete:de?'Zurück im Camp':'Returned to camp',
  };
  return <section className="expedition-card" aria-labelledby="expedition-title">
    <div className="expedition-scene" style={{backgroundImage:`url(${scene(region?.mapId)})`}} />
    <div className="expedition-copy">
      <h2 id="expedition-title">Expedition</h2>
      {progress && region && <>
        <p>{region.name} · {phases[progress.phase]}{active && <> · <span className="font-mono-num">{clock(progress.remaining)}</span></>}</p>
        <div className="expedition-progress" role="progressbar" aria-label={de?'Reisefortschritt':'Expedition progress'} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.floor(progress.fraction*100)}>
          {Array.from({length:16},(_,i)=><span key={i} data-filled={i<Math.floor(progress.fraction*16)} />)}
        </div>
      </>}
      <button type="button" className="expedition-button" onClick={()=>{if(active) onMap();else {setOpen(true);sheet.current?.showModal();}}}>
        {active ? (de?'Reise auf der Karte verfolgen':'Track expedition on map') : (de?'Expedition beginnen':'Begin Expedition')}
      </button>
    </div>
    <dialog ref={sheet} className="atlas-sheet expedition-sheet" aria-labelledby="expedition-sheet-title" onClose={()=>setOpen(false)}
      onClick={event=>{if(event.target===event.currentTarget && event.clientY<event.currentTarget.getBoundingClientRect().top) event.currentTarget.close();}}>
      <div className="atlas-sheet-body">
        <div className="atlas-sheet-grabber" aria-hidden="true" />
        <div className="expedition-head">
          <h2 id="expedition-sheet-title">{de?'Neue Expedition':'New Expedition'}</h2>
          <button type="button" className="atlas-control" aria-label={de?'Schließen':'Close'} onClick={()=>sheet.current?.close()}>×</button>
        </div>
        {selected ? <>
          <label htmlFor="expedition-destination">{de?'Reiseziel':'Destination'}</label>
          <select id="expedition-destination" value={selected.region.id} onChange={event=>setDestination(event.target.value)}>
            {choices.map(({region})=><option key={region.id} value={region.id}>{region.name}</option>)}
          </select>
          <div className="expedition-scene" style={{backgroundImage:`url(${scene(selected.region.mapId)})`}} />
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
  </section>;
}
