import {useState} from 'react';
import type {HeroSave} from '../types/arcana';
import {CompanionMotionSheet} from './CompanionMotionSheet';

export type Note=NonNullable<HeroSave['boardNotes']>[number];
export const paperColors=['#f1d197','#fad2c9','#c7dcc0','#d8cced'];
export const pinColors=['#cd8d45','#c0494b','#628999','#755483'];
export const seals=['','✦','☽','♥','♛'];
export function NoteEditor({de,initial,close,submit}:{de:boolean;initial?:Note;close:()=>void;submit:(note:Note)=>void}){
  const [note,set]=useState<Note>(initial??{paper:0,pin:0,seal:1,text:'',days:7,expires:0});
  const title=initial?(de?'Aushang bearbeiten':'Edit note'):(de?'Notiz anheften':'Pin a note');
  return <CompanionMotionSheet className="companion-sheet icon-picker" label={title} onClose={close}>
    {dismiss=><div className="icon-content board-editor">
      <header><h2>{title}</h2><button data-sheet-close onClick={()=>dismiss()} aria-label={de?'Schließen':'Close'}/></header>
      <div className="note-preview" style={{background:paperColors[note.paper]}}>
        <i style={{background:pinColors[note.pin]}}/>
        <textarea aria-label={title} placeholder={de?'Deine Nachricht …':'Your message…'} value={note.text} maxLength={180} onChange={e=>set({...note,text:e.target.value})}/>
        {note.seal!==0&&<b>{seals[note.seal]}</b>}
      </div>
      {(['paper','pin','seal'] as const).map((key,row)=><div className="note-options" key={key}>
        <strong>{(de?['Pergament','Reißzwecke','Siegel']:['Parchment','Pin','Seal'])[row]}</strong>
        {[paperColors,pinColors,seals][row].map((v,i)=><button key={i} aria-pressed={note[key]===i}
          aria-label={(de?['Pergament','Reißzwecke','Siegel']:['Paper','Pin','Seal'])[row]+' '+(i+1)}
          onClick={()=>set({...note,[key]:i})}>{key==='seal'?v||'–':<i style={{background:v}}/>}</button>)}
      </div>)}
      <label className="note-options"><strong>{de?'Dauer':'Duration'}</strong>
        <select value={note.days} onChange={e=>set({...note,days:Number(e.target.value)})}>
          {[1,3,7,30,0].map(d=><option value={d} key={d}>{d?d+' '+(de?d===1?'Tag':'Tage':d===1?'day':'days'):de?'Unbegrenzt':'Until removed'}</option>)}
        </select>
      </label>
      <button className="v-action" disabled={!note.text.trim()} onClick={()=>dismiss(()=>submit({...note,text:note.text.trim(),expires:note.days?Date.now()+note.days*86400000:0}))}>
        {initial?(de?'Speichern':'Save'):title}
      </button>
    </div>}
  </CompanionMotionSheet>
}
