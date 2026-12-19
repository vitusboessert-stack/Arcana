import { useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { BowArrow, Check, ChevronLeft, Ellipsis, HeartPulse, LockKeyhole, Shield, Swords, X } from 'lucide-react';
import type { HeroSave } from '../types/arcana';
import { xpNeeded } from '../engine/game';
import { claimLevelReward, levelTrack } from '../engine/progression';
import { GearIcon, PetSprite } from './PixelSprite';
import './progression.css';

function Star() {
  return <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M20 2 25 15 37 20 25 25 20 38 15 25 3 20 15 15Z"/>
    <path fill="currentColor" d="m20 13 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/>
  </svg>;
}
const styles = {
  Mage: [Star,'#d2a0ff',0,'50% 100%'],
  Knight: [Shield,'#8ec5ff',-48,'15% 88%,50% 98%,85% 88%'],
  Healer: [HeartPulse,'#80e2c5',-125,'20% 98%,50% 80%,80% 98%'],
  Rogue: [Swords,'#ff87aa',60,'0 100%,50% 76%,100% 100%'],
  Bowman: [BowArrow,'#b3d984',-185,'50% 88%'],
} as const;
const ranks = [[1,'Novice','Novize'],[10,'Adept','Adept'],[25,'Expert','Experte'],[40,'Master','Meister'],[60,'Legend','Legende']] as const;
type Props = { save: HeroSave; back: () => void; update: (fn:(s:HeroSave)=>void)=>void; children:ReactNode };

export function Progression({save, back, update, children}: Props) {
  const de = save.language === 'de';
  const [Seal, accent, hue, hem] = styles[save.className];
  const [selected, select] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const track = levelTrack(save);
  const ready = track.filter(r => !r.claimed && r.level <= save.level);
  const start = Math.min(8,Math.floor(save.level / 5));
  const target = xpNeeded(save.level);
  const current = ranks.filter(([lv]) => lv <= save.level).length - 1;
  const show = (lv: number | null) => { select(lv); dialog.current?.showModal(); };
  function rewardCard(r: typeof track[number]) {
    const name = r.pet ? (de ? r.pet.de : r.pet.en) : r.item?.name;
    const row = ['Mage','Knight','Healer','Rogue','Bowman'].indexOf(r.claimed ?? save.className);
    const col = r.level / 5 - 4;
    return <button key={r.level} className="pg-card" disabled={selected === r.level} onClick={() => show(r.level)}>
      <span>Lv. {r.level} {r.claimed && <Check size={12} className="inline"/>}</span>
      {col >= 0 && col < 4 ? <i className="pg-loot" style={{backgroundPosition: (col * 100 / 3) + '% ' + (row * 25) + '%'}}/> :
        r.pet ? <PetSprite pet={r.pet}/> : r.item && <GearIcon sprite={r.item.sprite}/>}
      <span>{name}</span>
    </button>;
  }
  const reward = track.find(r => r.level === selected);
  return <div className="progression" style={{'--accent':accent,'--hue':hue+'deg','--cut':'polygon(0 0,100% 0,100% 74%,'+hem+',0 74%)'} as CSSProperties}>
    <header>
      <button onClick={back} aria-label={de?'Zurück':'Back'}><ChevronLeft size={18}/></button>
      <button onClick={() => show(null)} aria-label={de?'Statistiken':'Stats details'}><Ellipsis size={18}/></button>
      <h1>{de?'Fortschritt':'Progression'}</h1>
      <p>{de?'Level & Ränge':'Level & Ranks'}</p>
      <div className="pg-art" aria-hidden="true">
        <i><Seal/></i><i><Seal/></i><b><Seal/></b>
      </div>
    </header>
    <div className="pg-level"><span>Lv. <strong>{save.level}</strong></span>
      <div>{save.xp} / {target} XP<div><i style={{width:Math.min(100,100*save.xp/target)+'%'}}/></div></div>
    </div>
    <h2>{start === 8 && save.level >= 60 ? (de?'Belohnungen':'Rewards') : (de?'Nächste Belohnungen':'Next Rewards')}</h2>
    <div className="pg-grid">{track.slice(start,start+4).map(rewardCard)}</div>
    <h2>{de?'Klassenränge':'Rank Progression'}</h2>
    <div className="pg-ranks">{ranks.map(([lv,en,german],i) =>
      <div key={lv} className={i === current?'now':i < current?'past':''}>
        <i>{i <= current ? <Seal/> : <LockKeyhole/>}</i>
        {de?german:en}<small>Lv. {lv}</small>
      </div>)}</div>
    <div className="pg-end"><Seal/></div>
    {!!ready.length && <button className="pg-claim" onClick={() => show(ready[0].level)}>
      {de?'Belohnungen abholen':'Claim rewards'} · {ready.length}
    </button>}
    <dialog ref={dialog} onClose={() => select(null)} onClick={e => {if(e.target === e.currentTarget) dialog.current?.close();}}>
      <div>
        <button aria-label={de?'Schließen':'Close'} className="pg-close" onClick={() => dialog.current?.close()}><X size={18}/></button>
        {reward ? <>
          <h3>{reward.claimed ?? save.className} · Lv. {reward.level}</h3>
          <div className="pg-prize">{rewardCard(reward)}</div>
          <p>{reward.item ? Object.entries(reward.item.stats).map(([stat,n])=>'+'+n+' '+stat.toUpperCase()).join(' · ') : de?'Gefährte':'Companion'}</p>
          {reward.claimed ? <p>{de?'Abgeholt':'Claimed'}</p> : reward.level > save.level ?
            <p>{de?'Freischaltung ab Level':'Unlocks at level'} {reward.level}</p> : <>
              <p>{de?'Einmal pro Level für eine Klasse.':'One class reward per milestone.'}</p>
              {!!reward.gold && <p>{de?'Bereits im Besitz':'Already owned'} · +{reward.gold} Gold</p>}
              <button className="pg-claim" onClick={() => {
                update(s => claimLevelReward(s,reward.level));
                dialog.current?.close();
              }}>{de?'Abholen':'Claim'}</button>
            </>}
        </> : <>
          <h3>{de?'Klassenbelohnungen':'Class rewards'}</h3>
          <div className="pg-grid">{track.map(rewardCard)}</div>
          <h3>{de?'XP-Rang & Werte':'XP rank & stats'}</h3>{children}
        </>}
      </div>
    </dialog>
  </div>;
}
