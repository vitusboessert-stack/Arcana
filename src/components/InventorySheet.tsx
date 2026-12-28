import { useLayoutEffect, useRef, useState } from 'react';
import { ITEMS, QUEST_SHOP, type EquipSlot, type HeroSave } from '../types/arcana';
import { calcStats, isGearAllowedForClass, maxHp, maxMp } from '../engine/game';
import { AchievementArt } from './AchievementArt';
import { FilledIcon, type FilledIconName } from './FilledIcon';
import { HeroAvatar, GearIcon } from './PixelSprite';
import { CompanionMotionSheet } from './CompanionMotionSheet';
import './inventory.css';

type Place = [string, string, FilledIconName, EquipSlot];
const groups: [string,string,Place[]][] = [
  ['Weapons','Waffen',[
    ['Main Hand','Haupthand','blade','Weapon'], ['Off Hand','Nebenhand','shield','Off-hand'],
  ]],
  ['Armor','Rüstung',[
    ['Head','Kopf','helm','Head'], ['Chest','Brust','shirt','Armor'],
    ['Legs','Beine','pants','Legs'], ['Boots','Stiefel','boots','Boots'],
    ['Gloves','Handschuhe','gloves','Gloves'], ['Tabard','Wappenrock','tabard','Tabard'],
  ]],
  ['Accessories','Zubehör',[
    ['Cape','Umhang','cape','Back'], ['Necklace','Halskette','pendant','Necklace'],
    ['Trinket','Schmuck','charm','Accessory'], ['Ring','Ring','ring','Ring'],
  ]],
];
const eyewear: Place = ['Eyewear','Brille','glasses','Eyewear'];
const places = groups.flatMap(group => group[2]);
export function InventorySheet({save,close,equip,takeOff,use,chest,toggleCostume}:{
  save:HeroSave; close:()=>void; equip:(id:string)=>void;
  takeOff:(slot:EquipSlot)=>void; use:(id:string)=>string; chest:()=>void; toggleCostume:()=>void;
}) {
  const [place,select] = useState<Place>();
  const [preview,previewItem] = useState<string>();
  const [stats,setStats] = useState(false);
  const [message,setMessage] = useState('');
  const body = useRef<HTMLDivElement>(null);
  const mainScroll = useRef(0);
  const de = save.language === 'de';
  const lang = de ? 1 : 0;
  const active = save.costumeMode ? save.costume : save.equipped;
  const owned = ITEMS.filter(i => save.owned.includes(i.id) && isGearAllowedForClass(i, save.className));
  const wearing = (p:Place) => owned.find(i => i.slot === p[3] && active[i.slot] === i.id);
  const count = places.filter(p => wearing(p) || (p[3]==='Head' && wearing(eyewear))).length;
  const values = calcStats(save);
  const available = QUEST_SHOP.filter(i => save.supplies?.[i.id]);
  useLayoutEffect(()=>{
    previewItem(undefined);
    body.current?.scrollTo(0,place?0:mainScroll.current);
    body.current?.querySelector('h1')?.focus({preventScroll:true});
  },[place]);

  function detail(p:Place) {
    const worn = wearing(p);
    const choices = owned.filter(i => i.slot === p[3] && i !== worn);
    const item = choices.find(i=>i.id===preview);
    const equipment = item ? {...active,[item.slot]:item.id} : active;
    const statsAfter = calcStats({...save,equipped:save.costumeMode?save.equipped:equipment});
    return <>
      {item && <div className="eq-preview eq-row">
        <HeroAvatar fullBody includeBackground={false} classNameWrapper="w-28 h-32 shrink-0" avatar={item.slot==='Eyewear'?{...save.avatar,glasses:0,hiddenEyewear:undefined}:save.avatar} className={save.className}
          equipped={save.costumeMode?save.equipped:equipment} costume={save.costumeMode?equipment:save.costume} costumeMode={save.costumeMode} finishes={save.legacy?.finishes}/>
        <div>{item.name}
          {Object.entries(values).map(([name,value])=>{
            const next=statsAfter[name as keyof typeof values];
            return next!==value && <small key={name}>{name.toUpperCase()} {value} → {next}</small>;
          })}
          <button onClick={()=>{equip(item.id);previewItem(undefined)}}>{de?'Anlegen':'Equip'}</button>
        </div>
      </div>}
      <h2>{de?'Aktuell getragen':'Wearing now'}</h2>
      <div className="eq-row">
        <span className="eq-icon">{worn?<GearIcon sprite={worn.sprite}/>:<FilledIcon name={p[2]}/>}</span>
        {worn?.name ?? (de?'Leer':'Empty')}
        {worn && <button onClick={()=>takeOff(worn.slot)}>{de?'Ablegen':'Take off'}</button>}
      </div>
      {choices.length ? <>
        <h2>{de?'Verfügbar':'Available'}</h2>
        {choices.map(i=><button className="eq-row" key={i.id} aria-pressed={item===i} onClick={()=>{previewItem(item===i?undefined:i.id);body.current?.scrollTo(0,0)}}>
          <span className="eq-icon"><GearIcon sprite={i.sprite}/></span>
          <div>{i.name}<small>{Object.entries(i.stats).map(([k,v])=>'+'+v+' '+k.toUpperCase()).join(' · ')}</small></div>
          <small className="ml-auto">{de?'Vorschau':'Preview'}</small>
        </button>)}
      </> : <div className="eq-row eq-empty">
        <span className="eq-icon"><FilledIcon name="chest"/></span>
        <div>{de?'Keine weiteren Gegenstände':'Nothing to wear here yet'}
          <small>{de?'Passende Gegenstände aus deinem Besitz erscheinen hier.':'Equipment you own that fits this slot will show up here.'}</small>
        </div>
      </div>}
      {p[3]==='Head' && <button className="eq-row" onClick={()=>select(eyewear)}>
        <FilledIcon name="glasses"/>{eyewear[lang]} · {wearing(eyewear)?.name ?? (de?'Leer':'Empty')}
      </button>}
    </>;
  }

  return <CompanionMotionSheet className="eq-sheet" labelledBy="eq-title" onClose={close}>{dismiss=>{
    const back = () => place ? select(place===eyewear ? groups[1][2][0] : undefined) : dismiss();
    return <div ref={body} className="eq-body">
      <div className="eq-handle"/>
      <header>
        <button aria-label={de?'Zurück':'Back'} onClick={back}><FilledIcon name="back" size={17}/></button>
        <h1 tabIndex={-1} data-sheet-autofocus id="eq-title">{place?place[lang]:de?'Ausrüstung':'Equipment'}</h1>
        {!place && <span>{count} {de?'von':'of'} {places.length}</span>}
        <button data-sheet-close aria-label={de?'Schließen':'Close'} onClick={()=>dismiss()}><FilledIcon name="close" size={17}/></button>
      </header>
      {place ? <div key={place[0]} className="eq-detail">{detail(place)}</div> : <>
        <nav>
          <button aria-pressed={!stats} onClick={()=>setStats(false)}><FilledIcon name="shirt" size={15}/>{de?'Ausrüstung':'Gear'}</button>
          <button aria-pressed={stats} onClick={()=>setStats(true)}><FilledIcon name="analytics" size={16}/>{de?'Werte':'Stats'}</button>
        </nav>
        {stats ? <>
          <h2>{de?'Charakterwerte':'Character stats'}</h2>
          <div className="eq-grid">{Object.entries(values).map(([key,value])=>
            <div key={key} className="eq-row">{key.toUpperCase()} · {value}</div>)}</div>
          <button className="eq-row" aria-pressed={save.costumeMode} onClick={toggleCostume}>
            <FilledIcon name="shirt"/>{de?'Kostüm':'Costume'} · {save.costumeMode?(de?'An':'On'):(de?'Aus':'Off')}
          </button>
          <button className="eq-row" onClick={()=>dismiss(chest)}><FilledIcon name="chest"/>{de?'Schatztruhe':'Treasure Chest'}</button>
          <h2>{de?'Verbrauchsgegenstände':'Consumables'}</h2>
          <output>{message}</output>
          {!available.length && <p>{de?'Keine Vorräte':'No supplies yet'}</p>}
          {available.map(i=><div className="eq-row" key={i.id}>
            <span className="eq-icon"><AchievementArt id={i.id==='bounty-writ'?'epic-quests-50':i.id==='scroll-damage'?'legendary-arsenal-10':i.id}/></span>
            <div>{i.name} × {save.supplies?.[i.id]}<small>{i.desc}</small></div>
            <button disabled={(i.id==='mana-tonic' && save.mp>=maxMp(save.level)) || (i.id==='healing-elixir' && save.hp>=maxHp(save.level))}
              onClick={()=>setMessage(use(i.id))}>{de?'Nutzen':'Use'}</button>
          </div>)}
        </> : groups.map(group=><section key={group[0]}>
          <h2>{group[lang]}</h2>
          <div className="eq-grid">{group[2].map(p=>{
            const item = wearing(p) ?? (p[3]==='Head'?wearing(eyewear):undefined);
            return <button key={p[0]} className="eq-slot" data-empty={!item} onClick={()=>{mainScroll.current=body.current?.scrollTop??0;select(p)}}>
              <span className="eq-icon">{item?<GearIcon sprite={item.sprite}/>:<FilledIcon name={p[2]} size={17}/>}</span>
              <span><small>{p[lang]}</small>{item?.name ?? (de?'Leer':'Empty')}</span>
            </button>;
          })}</div>
        </section>)}
      </>}
    </div>;
  }}</CompanionMotionSheet>;
}
