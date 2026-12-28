import { useRef, useState } from 'react';
import type { HeroSave } from '../types/arcana';
import { slothPlan } from '../engine/sloth';
import { CompanionMotionSheet } from './CompanionMotionSheet';

import { TurtleIcon } from './TurtleIcon';
import { ArrowRight, X } from 'lucide-react';

export function SlowDay({save,close,start}:{save:HeroSave;close:()=>void;start:(steps:Record<string,string>)=>void}) {
  const form = useRef<HTMLFormElement>(null);
  const de = save.language==='de';
  const {habits,next,available} = slothPlan(save);
  const [steps,setSteps] = useState<Record<string,string>>({});
  const ready = habits.length>0 && habits.every(h=>steps[h.id]?.trim() && steps[h.id].trim().toLowerCase()!==h.title.trim().toLowerCase());
  const unlock = next && new Date(next+'T12:00:00').toLocaleDateString(de?'de-DE':'en-GB',{weekday:'long',day:'numeric',month:'long'});
  return <CompanionMotionSheet label="Slow Day"
    canDismiss={() => !Object.values(steps).some(value => value.trim()) || confirm(de ? 'Ungespeicherte Schritte verwerfen?' : 'Discard unsaved steps?')}
    className="completion-sheet slow-sheet" onClose={close}>
    {dismiss=><form className="completion-sheet-content" ref={form} onSubmit={event=>{event.preventDefault(); if(available && ready) dismiss(()=>start(steps));}}>
      <div className="completion-toolbar">
        <div className="completion-emblem"><TurtleIcon/></div>
        <button type="button" data-sheet-close aria-label={de?'Schließen':'Close'} onClick={()=>dismiss()}><X size={18}/></button>
      </div>
      <div className="slow-scroll">
        <div className="slow-copy">
          <h2 className="completion-task-name">Slow Day</h2>
          <p>{de?'Mach aus jedem Habit einen kleinen Schritt. Aus „30 Minuten lesen“ wird „Eine Seite lesen“.':'Give each habit one small step. Turn “Read for 30 minutes” into “Read one page”.'}</p>
          <p>{de?'Einmal alle 3 Tage. Heute kannst du jederzeit die Ansicht wechseln.':'Once every 3 days. Switch views anytime today.'}</p>
        </div>
        {available && habits.length>0 && <div className="completion-divider">{de?'Deine Habits':'Your habits'}</div>}
        {!available ? <p>{de?'Wieder verfügbar am ':'Available again on '}{unlock}</p> :
          !habits.length ? <p>{de?'Heute sind keine positiven Habits mehr offen.':'No positive habits left today.'}</p> :
          <div className="slow-fields">{habits.map((h,i)=><label key={h.id}><span>{h.title}</span>
            <input required enterKeyHint={i===habits.length-1?'done':'next'}
              onKeyDown={event=>{
                if (event.key!=='Enter' || event.nativeEvent.isComposing) return;
                event.preventDefault();
                const input = event.currentTarget;
                const nextField = input.closest('label')?.nextElementSibling?.querySelector('input');
                if (nextField) nextField.focus({preventScroll:true});
                else input.blur();
              }}
              maxLength={100} value={steps[h.id]??''} placeholder={de?'Mein kleinster Schritt':'My smallest step'}
              onChange={e=>setSteps({...steps,[h.id]:e.target.value})}/>
          </label>)}</div>}
        {available && habits.length ? <button className="completion-continue" disabled={!ready}>{de?'Slow Day starten':'Start Slow Day'}<ArrowRight size={18}/></button>
          : <button className="completion-continue" type="button" onClick={()=>dismiss()}>{de?'Schließen':'Close'}</button>}
      </div>
    </form>}
  </CompanionMotionSheet>;
}
