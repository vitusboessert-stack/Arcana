import { useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, Lightbulb, Plus, X } from 'lucide-react';
import type { HeroSave } from '../types/arcana';
import { today } from '../engine/game';
import { hangOrnament, ornamentCount, unwrapGift, village } from '../engine/village';
import { RewardIcon } from './RewardIcons';
import scene from '../assets/advent.webp?inline';
import './advent.css';

const slots = [1, 3, 3, 5, 5, 7].flatMap((count,row) =>
  Array.from({length:count}, (_,i) => [50+(i-(count-1)/2)*12, 26+row*9+(i%2)*1.5]));
const colors = ['#da5262','#efb24e','#65bcb4','#ac8fdf'];
const names = [['Bauble','Kugel'],['Teardrop','Tropfen'],['Bell','Glocke'],['Crystal','Kristall'],['Heart','Herz'],['Star','Stern']];
const shapes = [
  'M20 10a14 14 0 1 0 .01 0',
  'M20 8Q-5 29 20 40Q45 29 20 8',
  'M7 31Q12 28 11 20C11 6 29 6 29 20Q28 28 33 31L34 34H6ZM16 35A4 4 0 0 0 24 35',
  'M20 7L33 22L20 40L7 22Z',
  'M20 15C8 0 -9 21 20 38C49 21 32 0 20 15',
  'M20 6L25 16L37 18L28 26L30 38L20 32L10 38L12 26L3 18L15 16Z'
];
function Ornament({id}:{id:number}) {
  return <svg viewBox="0 0 40 44" aria-hidden="true">
    <circle cx="20" cy="6" r="4" fill="none" stroke="#ffe3a2" strokeWidth="2"/>
    <path d={shapes[id%6]} fill={colors[Math.floor(id/6)]} stroke="#f7d998" strokeWidth="1.6"/>
    <path fill="#fff0be" d="M20 16L22 21L26 23L22 25L20 30L18 25L14 23L18 21Z"/>
  </svg>;
}
function Present() {
  return <svg viewBox="0 0 90 86" aria-hidden="true">
    <ellipse cx="45" cy="78" rx="43" ry="7" fill="#271c4066"/>
    <path d="M45 25C-7 16 27 -18 45 25C63 -18 97 16 45 25" fill="none" stroke="#ffd485" strokeWidth="6"/>
    <rect x="10" y="29" width="70" height="48" rx="5" fill="#aa3949"/>
    <rect x="6" y="22" width="78" height="17" rx="4" fill="#e15b60"/>
    <path fill="#ffda86" d="M38 22H52V77H38Z"/>
    <path fill="#61253644" d="M10 39H80V44H10Z"/>
  </svg>;
}

export function Advent({save,update,close}:{save:HeroSave;update:(fn:(s:HeroSave)=>void)=>void;close:()=>void}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const hold = useRef<number | undefined>(undefined);
  const [mode,setMode] = useState<'tree'|'gift'|'reward'|'edit'>('tree');
  const [selection,select] = useState<number>();
  const [rewardIndex,setRewardIndex] = useState(0);
  const [holding,setHolding] = useState(false);
  const t = (en:string,de:string) => save.language==='de'?de:en;
  const title = t('Christmas Tree','Weihnachtsbaum');
  const state = village(save);
  const owned = state.ornaments ?? [];
  const branches = state.branches ?? {};
  const available = state.giftDay !== today();
  const label = (id:number) => names[id%6][save.language==='de'?1:0]+' · '+t(['Ruby','Amber','Jade','Lilac'][Math.floor(id/6)],['Rubin','Bernstein','Jade','Flieder'][Math.floor(id/6)]);
  const editing = mode==='edit';
  const cancel = () => {window.clearTimeout(hold.current); setHolding(false);};
  const back = () => {cancel(); if(mode==='tree') close(); else setMode('tree');};
  useLayoutEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => {window.clearTimeout(hold.current); el.close();};
  },[]);
  const open = () => {
    cancel();
    if (!available) return;
    const roll = Math.random();
    const day = today();
    update(s => unwrapGift(s,day,roll));
    setMode('reward');
  };
  const reward = owned[rewardIndex];
  return <dialog className="house-view advent" ref={dialog} aria-label={title} onCancel={e=>{e.preventDefault();back();}}>
    <div className="winter">
      <div className="fir">
        <img src={scene} alt=""/>
        {state.lights!==false && <svg className="fairy" preserveAspectRatio="none" viewBox="0 0 100 150" aria-hidden="true">
          {[34,48,62,76,90,104].map((y,i)=>{
            const w = 5+i*6;
            return <path key={y} d={`M${50-w} ${y} Q50 ${y+9} ${50+w} ${y}`} fill="none" stroke="#ffdd95" strokeWidth="1.25" strokeLinecap="round" strokeDasharray=".1 4"/>;
          })}
          <path fill="#ffe194" d="M50 20L51 24L55 25L51 26L50 31L49 26L45 25L49 24Z"/>
        </svg>}
        {slots.map(([x,y],i)=>{
          const id = branches[i];
          if(!editing && id===undefined) return null;
          return <button key={i} className="fir-slot" disabled={!editing} style={{left:x+'%',top:y+'%'}}
            aria-label={t('Branch ','Ast ')+(i+1)+(id===undefined?'':' '+label(id))}
            onClick={()=>update(s=>hangOrnament(s,i,selection))}>
            {id===undefined?<Plus size={18}/>:<Ornament id={id}/>}
          </button>;
        })}
        {available && mode==='tree' && <button className="parcel" aria-label={t('Christmas gift','Weihnachtsgeschenk')} onClick={()=>setMode('gift')}><Present/></button>}
      </div>
      <header><button onClick={back} aria-label={t('Back','Zurück')}><ArrowLeft size={19}/></button>
        <h1>{editing?t('Decorate','Schmücken'):title}</h1>
        <button aria-label={t('Lights','Lichterkette')} aria-pressed={state.lights!==false} onClick={()=>update(s=>{
          const v = s.village = village(s); v.lights = v.lights===false;
        })}><Lightbulb size={18}/></button>
      </header>
      <footer>
        <strong>{owned.length} / {ornamentCount} {t('ornaments','Schmuckstücke')}</strong>
        {editing ? <>
          <p>{selection===undefined?t('Tap an ornament to remove it.','Tippe zum Abnehmen auf den Schmuck.'):t('Tap a branch to hang or move it.','Tippe auf einen Ast zum Platzieren.')}</p>
          <div className="trinkets">
            {owned.map(id=><button key={id} aria-label={label(id)} aria-pressed={selection===id} onClick={()=>select(id)}>
              <Ornament id={id}/>{Object.values(branches).includes(id)&&<Check size={12}/>}
            </button>)}
            <button aria-label={t('Remove','Abnehmen')} aria-pressed={selection===undefined} onClick={()=>select(undefined)}><X/></button>
          </div>
          <button className="v-action" onClick={back}>{t('Done','Fertig')}</button>
        </> : <>
          <p>{available?t('A gift is waiting under your tree.','Ein Geschenk wartet unter deinem Baum.'):t('Your next gift arrives tomorrow.','Morgen wartet das nächste Geschenk.')}</p>
          <div className="winter-actions">
            {!!owned.length && <button className="v-action" onClick={()=>{select(owned.at(-1));setMode('edit');}}>{t('Decorate','Schmücken')}</button>}
            {available && <button className="v-action" onClick={()=>setMode('gift')}>{t('Open gift','Auspacken')}</button>}
          </div>
        </>}
      </footer>
      {(mode==='gift'||mode==='reward') && <div className="unwrap">
        <button className="dismiss-gift" onClick={back} aria-label={t('Close','Schließen')}><X/></button>
        {mode==='gift' ? <>
          <h2>{t('Christmas Gift','Weihnachtsgeschenk')}</h2>
          <button className="hold-gift" data-holding={holding} onContextMenu={e=>e.preventDefault()}
            onPointerDown={e=>{
              if(!e.isPrimary || e.button!==0) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              setRewardIndex(owned.length); setHolding(true);
              hold.current=window.setTimeout(open,850);
            }} onPointerUp={cancel} onPointerCancel={cancel} onLostPointerCapture={cancel}
            onClick={e=>{if(e.detail===0){setRewardIndex(owned.length);open();}}}>
            <Present/>{t('Hold to open','Zum Öffnen gedrückt halten')}
          </button>
        </> : <>
          <div className="gift-prize">{reward!==undefined?<Ornament id={reward}/>:<RewardIcon kind="gold"/>}</div>
          <h2>{reward!==undefined?label(reward):t('Daily gift','Tagesgeschenk')}</h2>
          <strong><RewardIcon kind="gold"/> +10 Gold <RewardIcon kind="xp"/> +10 XP</strong>
          <button className="v-action" onClick={()=>{select(reward);setMode(reward===undefined?'tree':'edit');}}>{reward===undefined?t('Continue','Weiter'):t('Hang on tree','Am Baum aufhängen')}</button>
        </>}
      </div>}
    </div>
  </dialog>;
}
