import { useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { BowArrow, Check, ChevronLeft, Ellipsis, HeartPulse, LockKeyhole, Shield, Swords, X } from 'lucide-react';
import type { HeroSave } from '../types/arcana';
import { xpNeeded } from '../engine/game';
import { claimLevelReward, levelTrack } from '../engine/progression';
import { MarketGearArt } from './AchievementArt';
import { PetSprite } from './PixelSprite';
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
    const [Mark, tint] = styles[r.claimed ?? save.className];
    return <button key={r.level} className="pg-card" disabled={selected === r.level} onClick={() => show(r.level)}>
      <span>Lv. {r.level} {r.claimed && <Check size={12} className="inline"/>}</span>
      <span className="pg-relic" style={{color:tint}}>
        {r.pet ? <PetSprite pet={r.pet}/> : r.item && <MarketGearArt sprite={r.item.sprite} rarity={r.item.rarity}/>}
        <i aria-hidden="true"><Mark/></i>
      </span>
      <span>{name}</span>
    </button>;
  }
  const reward = track.find(r => r.level === selected);
  return <div className="progression" style={{'--accent':accent,'--hue':hue+'deg','--cut':'polygon(0 0,100% 0,100% 74%,'+hem+',0 74%)'} as CSSProperties}>
    <header>
      <button onClick={back} aria-label={de?'Zurück':'Back'}><ChevronLeft size={18}/></button>
      <button onClick={() => show(null)} aria-label={de?'Statistiken':'Stats details'}><Ellipsis size={18}/></button>
      <h1>Progression</h1>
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
        <div className="pg-standard">
          <RankBanner tier={i}/>
          <Seal/>
          {i > current && <LockKeyhole className="pg-lock"/>}
        </div>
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
          <p className="pg-exclusive">✦ {de?'Exklusiv · Nicht im Markt erhältlich':'Exclusive · Unavailable in the Market'}</p>
          <div className="pg-prize">{rewardCard(reward)}</div>
          <p>{reward.item ? Object.entries(reward.item.stats).map(([stat,n])=>'+'+n+' '+stat.toUpperCase()).join(' · ') : de?'Gefährte':'Companion'}</p>
          {reward.claimed ? <p>{de?'Abgeholt':'Claimed'}</p> : reward.level > save.level ?
            <p>{de?'Freischaltung ab Level':'Unlocks at level'} {reward.level}</p> : <>
              <p>{de?'Einmal pro Level für eine Klasse.':'One class reward per milestone.'}</p>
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

function RankBanner({tier}: {tier:number}) {
  const edge = ['#bb8050','#dba06e','#c9d5e3','#ebc57d','#ffe3a5'][tier];
  const cloth = ['#75442e','#824634','#4c637e','#593977','#392753'][tier];
  const outline = ['M11 14H53V54L32 65 11 54Z','M11 14H53V67L32 57 11 67Z',
    'M10 14H54V52L45 63 32 72 19 63 10 52Z','M10 14H54V62L47 56 32 73 17 56 10 62Z',
    'M9 14H55V64L47 57 32 76 17 57 9 64Z'][tier];
  return <svg viewBox="0 0 64 80" aria-hidden="true">
    <path fill={edge} d="M3 10H61V14H3ZM1 12L5 8 9 12 5 16ZM55 12L59 8 63 12 59 16Z"/>
    <path d={outline} fill={cloth} stroke={edge} strokeWidth="2"/>
    {tier === 0 ? <g stroke="#522f24" fill="none" strokeWidth="1.6">
      <path d="M12 25H52M12 45H52M15 20Q24 17 31 20T48 19M17 51L28 50 42 53"/>
      <path d="M16 18H19M45 18H48M16 49H19M45 49H48" stroke={edge}/>
    </g> : <path d="M16 13V52L32 61 48 52V13" stroke={edge} fill="none" opacity=".55"/>}
    {tier > 1 && <path fill={edge} d="M5 17H59L48 30 44 21H20L16 30ZM27 56L32 51 37 56 32 63Z"/>}
    {tier > 2 && <path fill={edge} d="M19 15L15 4 26 10 32 1 38 10 49 4 45 15ZM7 29L1 22 5 47 11 54ZM57 29L63 22 59 47 53 54Z"/>}
    {tier === 4 && <path fill="#e2aeff" stroke={edge} d="M26 12L32 3 38 12 32 20ZM26 59L32 51 38 59 32 69Z"/>}
  </svg>;
}
