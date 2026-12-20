import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ITEMS, QUEST_SHOP, type HeroSave } from '../types/arcana';
import { isGearAllowedForClass, maxHp, maxMp } from '../engine/game';
import { AchievementArt, MarketGearArt } from './AchievementArt';
import { FilledIcon } from './FilledIcon';
import './inventory.css';

const categories = ['grid','shirt','flask','leaf'] as const;
const tiers = ['Common','Uncommon','Rare','Epic','Seasonal'];
interface Row {
  id:string; name:string; detail:string; kind:string; tier:string; count:number;
  art:ReactNode; action?:string; disabled?:boolean; group:number;
}
export function InventorySheet({save,close,equip,use,manage}:{
  save:HeroSave; close:()=>void; equip:(id:string)=>void;
  use:(id:string)=>string; manage:()=>void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const start = useRef(0);
  const [group,setGroup] = useState(0);
  const [sort,setSort] = useState('rarity');
  const [message,setMessage] = useState('');
  const [leaving,setLeaving] = useState(false);
  const de = save.language === 'de';
  const labels = de ? ['Alle','Ausrüstung','Verbrauch','Material'] : ['All','Gear','Consumables','Materials'];
  const active = save.costumeMode ? save.costume : save.equipped;
  useEffect(()=>{
    const el = dialog.current!;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    el.showModal();
    return ()=>{ el.close(); document.body.style.overflow = overflow; };
  },[]);
  function dismiss(){
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) close();
    else setLeaving(true);
  }
  const rows: Row[] = [];
  for (const item of ITEMS) {
    if (!save.owned.includes(item.id)) continue;
    const worn = active[item.slot] === item.id;
    const allowed = isGearAllowedForClass(item, save.className);
    rows.push({id:item.id,name:item.name,group:1,count:1,kind:item.slot,tier:item.rarity,
      detail:allowed ? Object.entries(item.stats).map(([k,v])=> '+' + v + ' ' + k.toUpperCase()).join(' · ') || (de?'Kosmetik':'Cosmetic') : (de?'Andere Klasse':'Other class'),
      art:<MarketGearArt sprite={item.sprite} rarity={item.rarity}/>,
      action:worn ? (de?'Angelegt':'Equipped') : (de?'Anlegen':'Equip'),disabled:worn || !allowed});
  }
  for (const item of QUEST_SHOP) {
    const count = save.supplies?.[item.id] ?? 0;
    if (!count) continue;
    const full = (item.id==='mana-tonic' && save.mp>=maxMp(save.level)) || (item.id==='healing-elixir' && save.hp>=maxHp(save.level));
    rows.push({id:item.id,name:item.name,count,group:2,kind:item.category,tier:'',
      detail:item.desc+(full ? (de?' · Voll':' · Full') : ''),disabled:full,action:de?'Nutzen':'Use',
      art:<AchievementArt id={item.id==='bounty-writ'?'epic-quests-50':item.id==='scroll-damage'?'legendary-arsenal-10':item.id}/>});
  }
  if (save.eggs) rows.push({group:3,id:'eggs',name:de?'Begleiter-Ei':'Pet Egg',count:save.eggs,kind:labels[3],tier:'',detail:de?'Für neue Begleiter':'For hatching companions',art:<AchievementArt id="basic-pets-2"/>});
  if (save.petFood) rows.push({group:3,id:'food',name:de?'Tierfutter':'Pet Food',count:save.petFood,kind:labels[3],tier:'',detail:de?'Für deine Begleiter':'For feeding companions',art:<AchievementArt id="epic-pet-5"/>});
  const visible = rows.filter(row=>!group || row.group===group).sort((a,b)=>
    (sort==='rarity'?tiers.indexOf(b.tier)-tiers.indexOf(a.tier):sort==='count'?b.count-a.count:0) || a.name.localeCompare(b.name));
  return <dialog ref={dialog} className="inv" aria-labelledby="inv-title" data-leaving={leaving}
    onCancel={e=>{e.preventDefault();dismiss()}}
    onClick={e=>{if(e.target===e.currentTarget) dismiss()}}
    onAnimationEnd={e=>{if(e.animationName==='inv-out') close()}}>
    <section>
      <div className="inv-handle" onPointerDown={e=>{ start.current=e.clientY;e.currentTarget.setPointerCapture(e.pointerId) }}
        onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId)) dialog.current!.style.translate='0 '+Math.max(0,e.clientY-start.current)+'px'}}
        onPointerCancel={()=>{dialog.current!.style.translate=''}}
        onPointerUp={e=>{if(e.clientY-start.current>65) dismiss();else dialog.current!.style.translate=''}}/>
      <header><h1 id="inv-title">{de?'Inventar':'Inventory'}</h1>
        <button aria-label={de?'Schließen':'Close'} onClick={dismiss}><FilledIcon name="close"/></button></header>
      <p>{de?'Verwalte deine Gegenstände und Ausrüstung.':'Manage your items and equipment.'}</p>
      <nav>{categories.map((icon,i)=><button key={icon} aria-pressed={group===i} onClick={e=>{setGroup(i);setMessage('');e.currentTarget.scrollIntoView({block:'nearest',inline:'nearest'})}}>
        <FilledIcon name={icon} size={16}/>{labels[i]}</button>)}</nav>
      <div className="inv-tools"><span>{visible.length} / {rows.length}</span>
        <button onClick={manage}>{save.costumeMode?(de?'Kostüm':'Costume'):(de?'Ausrüstung & Werte':'Loadout & stats')}</button>
        <select aria-label={de?'Sortieren':'Sort'} value={sort} onChange={e=>setSort(e.target.value)}>
          <option value="rarity">{de?'Seltenheit':'Rarity'}</option><option value="name">Name</option><option value="count">{de?'Anzahl':'Quantity'}</option>
        </select></div>
      <output aria-live="polite">{message}</output>
      <div className="inv-list" key={group}>
        {!visible.length && <p>{de?'Keine Gegenstände in dieser Kategorie.':'No items in this category yet.'}</p>}
        {visible.map(row=><article key={row.id}>
          <div className="inv-art">{row.art}<b>{row.count}</b></div>
          <div><h2>{row.name}</h2><p>{row.tier && <><strong data-tier={row.tier}>{row.tier}</strong> · </>}{row.kind}</p><p>{row.detail}</p></div>
          {row.action && <button disabled={row.disabled} onClick={()=>{
            if(row.group===1){equip(row.id);setMessage('')}
            else setMessage(use(row.id));
          }}>{row.action}</button>}
        </article>)}
      </div>
    </section>
  </dialog>;
}
