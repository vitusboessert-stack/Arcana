import {Check, Palette} from 'lucide-react';
import {useState} from 'react';
import {CompanionMotionSheet} from './CompanionMotionSheet';

import {accents} from '../engine/preferences';
export function AccentPicker({value,change,de}:{value:string;change:(v:string)=>void;de:boolean}){
  const [open,set]=useState(false);
  const title=de?'Akzentfarbe':'Accent color';
  return <>
    <button className="accent-row" onClick={()=>set(true)}>
      <Palette size={19}/><strong>{title}</strong><span>{value}</span><i/>
    </button>
    {open && <CompanionMotionSheet className="companion-sheet icon-picker" label={title} onClose={()=>set(false)}>
      {dismiss=><div className="icon-content">
        <header><h2>{title}</h2><button data-sheet-close aria-label={de?'Schließen':'Close'} onClick={()=>dismiss()}/></header>
        <div className="accent-list">{Object.entries(accents).map(([name,color])=>
          <button key={name} aria-pressed={value===name} onClick={()=>change(name)}>
            <i style={{background:color}}/>{name}{value===name && <Check size={18}/>}
          </button>)}</div>
        <button className="v-action" onClick={()=>dismiss()}>{de?'Fertig':'Done'}</button>
      </div>}
    </CompanionMotionSheet>}
  </>
}
