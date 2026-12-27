import { useLayoutEffect, useRef, useState } from 'react';
import type { HeroSave } from '../types/arcana';
import { slothPlan } from '../engine/sloth';
import { CompanionMotionSheet } from './CompanionMotionSheet';

function HangingSloth() {
  return <svg viewBox="0 0 120 84" width="112" aria-hidden="true" fill="white">
    <path d="M4 23Q46 18 89 21L107 11 100 21 118 24Q65 24 5 29Z"/>
    <path d="M90 20Q85 7 69 9Q74 21 90 20M98 14Q98 2 114 3Q111 13 98 14"/>
    <g stroke="white" strokeWidth="10" strokeLinecap="round" fill="none">
      <path d="M30 20Q23 41 41 51Q71 70 83 20M46 20Q43 41 56 49"/>
    </g>
    <ellipse cx="53" cy="50" rx="26" ry="15" transform="rotate(13 53 50)"/>
    <g transform="rotate(-15 77 55)">
      <circle cx="77" cy="55" r="21" stroke="#19191d" strokeWidth="3"/>
      <path fill="#19191d" d="M60 56Q69 41 75 51Q74 58 63 61ZM94 56Q85 41 79 51Q80 58 91 61ZM74 57Q77 54 80 57Q77 63 74 57"/>
      <circle cx="70" cy="52" r="1.8"/><circle cx="84" cy="52" r="1.8"/>
      <path d="M71 62Q77 69 83 62" fill="none" stroke="#19191d" strokeWidth="2" strokeLinecap="round"/>
    </g>
  </svg>;
}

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
  return <CompanionMotionSheet label="Sloth Day" className="journey-sheet sloth-sheet" onClose={close}>
    {dismiss=><form ref={form} onSubmit={event=>{event.preventDefault(); if(available && ready) dismiss(()=>start(steps));}}>
      <div className="sloth-copy">
        <HangingSloth/>
        <h2>Sloth Day</h2>
        <p>{de?'Formuliere jedes offene Habit als kleinsten machbaren Schritt. Aus „30 Minuten lesen“ wird etwa „Eine Seite lesen“.':'Rewrite each open habit as its smallest doable step. Try “Read one page” instead of “Read for 30 minutes”.'}</p>
        <p>{de?'Nur einmal alle 3 Tage. So bleibt das Minimum eine Ausnahme. Du kannst heute jederzeit die Ansicht wechseln.':'Only once every 3 days, so the minimum stays an exception. Switch views anytime today.'}</p>
      </div>
      {!available ? <p>{de?'Wieder verfügbar am ':'Available again on '}{unlock}</p> :
        !habits.length ? <p>{de?'Heute sind keine positiven Habits mehr offen.':'No positive habits left today.'}</p> :
        <div className="sloth-fields">{habits.map(h=><label key={h.id}>{h.title}
          <input required maxLength={100} value={steps[h.id]??''} placeholder={de?'Mein kleinster Schritt':'My smallest step'}
            onChange={e=>setSteps({...steps,[h.id]:e.target.value})}/>
        </label>)}</div>}
      {available && habits.length ? <button disabled={!ready}>{de?'Sloth Day starten':'Start Sloth Day'}</button>
        : <button type="button" onClick={()=>dismiss()}>{de?'Schließen':'Close'}</button>}
    </form>}
  </CompanionMotionSheet>;
}
