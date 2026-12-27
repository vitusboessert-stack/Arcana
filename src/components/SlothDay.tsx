import { useLayoutEffect, useRef, useState } from 'react';
import type { HeroSave } from '../types/arcana';
import { slothPlan } from '../engine/sloth';
import { CompanionMotionSheet } from './CompanionMotionSheet';

import { SlothIcon } from './SlothIcon';
import { ArrowRight, X } from 'lucide-react';

export function SlothDay({save,close,start}:{save:HeroSave;close:()=>void;start:(steps:Record<string,string>)=>void}) {
  const form = useRef<HTMLFormElement>(null);
  useLayoutEffect(()=>{
    const sheet = form.current?.closest('dialog');
    const viewport = window.visualViewport;
    if (!sheet || !viewport) return;
    const fit = () => {
      if (viewport.scale !== 1) return;
      const keyboard = viewport.height < window.innerHeight * .84;
      sheet.toggleAttribute('data-keyboard',keyboard);
      sheet.style.setProperty('--visible-height',viewport.height+'px');
      sheet.style.bottom = Math.max(0,innerHeight-viewport.height-viewport.offsetTop)+'px';
      const input = document.activeElement;
      if (keyboard && input instanceof HTMLInputElement && sheet.contains(input)) {
        const list = input.closest('.sloth-fields');
        if (!list) return;
        const bounds = list.getBoundingClientRect();
        const field = input.getBoundingClientRect();
        list.scrollTop += Math.max(0,field.bottom-bounds.bottom)+Math.min(0,field.top-bounds.top);
      }
    };
    fit();
    viewport.addEventListener('resize',fit);
    viewport.addEventListener('scroll',fit);
    return ()=>{
      viewport.removeEventListener('resize',fit);
      viewport.removeEventListener('scroll',fit);
    };
  },[]);
  const de = save.language==='de';
  const {habits,next,available} = slothPlan(save);
  const [steps,setSteps] = useState<Record<string,string>>({});
  const ready = habits.length>0 && habits.every(h=>steps[h.id]?.trim() && steps[h.id].trim().toLowerCase()!==h.title.trim().toLowerCase());
  const unlock = next && new Date(next+'T12:00:00').toLocaleDateString(de?'de-DE':'en-GB',{weekday:'long',day:'numeric',month:'long'});
  return <CompanionMotionSheet label="Sloth Day" className="completion-sheet sloth-sheet" onClose={close}>
    {dismiss=><form className="completion-sheet-content" ref={form} onSubmit={event=>{event.preventDefault(); if(available && ready) dismiss(()=>start(steps));}}>
      <div className="completion-toolbar">
        <div className="completion-emblem"><SlothIcon/></div>
        <button type="button" aria-label={de?'Schließen':'Close'} onClick={()=>dismiss()}><X size={18}/></button>
      </div>
      <div className="sloth-copy">
        <h2 className="completion-task-name">Sloth Day</h2>
        <p>{de?'Mach aus jedem Habit einen kleinen Schritt. Aus „30 Minuten lesen“ wird „Eine Seite lesen“.':'Give each habit one small step. Turn “Read for 30 minutes” into “Read one page”.'}</p>
        <p>{de?'Einmal alle 3 Tage. Heute kannst du jederzeit die Ansicht wechseln.':'Once every 3 days. Switch views anytime today.'}</p>
      </div>
      {available && habits.length>0 && <div className="completion-divider">{de?'Deine Habits':'Your habits'}</div>}
      {!available ? <p>{de?'Wieder verfügbar am ':'Available again on '}{unlock}</p> :
        !habits.length ? <p>{de?'Heute sind keine positiven Habits mehr offen.':'No positive habits left today.'}</p> :
        <div className="sloth-fields">{habits.map(h=><label key={h.id}>{h.title}
          <input required maxLength={100} value={steps[h.id]??''} placeholder={de?'Mein kleinster Schritt':'My smallest step'}
            onChange={e=>setSteps({...steps,[h.id]:e.target.value})}/>
        </label>)}</div>}
      {available && habits.length ? <button className="completion-continue" disabled={!ready}>{de?'Sloth Day starten':'Start Sloth Day'}<ArrowRight size={18}/></button>
        : <button className="completion-continue" type="button" onClick={()=>dismiss()}>{de?'Schließen':'Close'}</button>}
    </form>}
  </CompanionMotionSheet>;
}
