import { useDraggableDialog } from './sheetDrag';
import { FilledIcon } from './FilledIcon';
import { useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { BowArrow, Check, ChevronLeft, Ellipsis, HeartPulse, LockKeyhole, Shield, Swords, X } from 'lucide-react';
import { Emblem } from './SkillStatIcon';
import { CLASS_SPECIALIZATIONS, type HeroSave } from '../types/arcana';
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
export const classStyles = {
  Mage: [Star,'#d2a0ff',0],
  Knight: [Shield,'#8ec5ff',-48],
  Healer: [HeartPulse,'#80e2c5',-125],
  Rogue: [Swords,'#ff87aa',60],
  Bowman: [BowArrow,'#b3d984',-185],
} as const;
export const ranks = [[1,'Novice','Novize'],[10,'Adept','Adept'],[25,'Expert','Experte'],[40,'Master','Meister'],[60,'Legend','Legende']] as const;
export const rankAt = (level: number) => ranks.filter(([lv]) => lv <= level).length - 1;

export function ClassBanner({hero, index}: {hero: HeroSave['className']; index:number}) {
  const [Seal] = classStyles[hero];
  return <Pennant design={rankDesigns[index]}><Seal/></Pennant>;
}

type Props = { save: HeroSave; back: () => void; update: (fn:(s:HeroSave)=>void)=>void; children:ReactNode };

export function Progression({save, back, update, children}: Props) {
  const de = save.language === 'de';
  const [Seal, accent, hue] = classStyles[save.className];
  const [selected, select] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const attachSheet = useDraggableDialog(dialog);
  const track = levelTrack(save);
  const ready = track.filter(r => !r.claimed && r.level <= save.level);
  const start = Math.min(8,Math.floor(save.level / 5));
  const target = xpNeeded(save.level);
  const current = rankAt(save.level);
  const show = (lv: number | null) => { select(lv); dialog.current?.showModal(); };
  function rewardCard(r: typeof track[number]) {
    const name = r.pet ? (de ? r.pet.de : r.pet.en) : r.item?.name;
    const [Mark, tint] = classStyles[r.claimed ?? save.className];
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
  return <div className="progression" style={{'--accent':accent,'--hue':hue+'deg'} as CSSProperties}>
    <header>
      <button onClick={back} aria-label={de?'Zurück':'Back'}><ChevronLeft size={18}/></button>
      <button onClick={() => show(null)} aria-label={de?'Statistiken':'Stats details'}><Ellipsis size={18}/></button>
      <h1>Progression</h1>
      <div className="pg-art" aria-hidden="true">
        {CLASS_SPECIALIZATIONS[save.className].map((spec, index) =>
          <Pennant key={spec.id} design={index ? 'flame' : 'orbit'}>
            <Emblem id={spec.id}/>
          </Pennant>
        )}
        <b><Seal/></b>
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
          <ClassBanner hero={save.className} index={i}/>
          {i > current && <LockKeyhole className="pg-lock"/>}
        </div>
        {de?german:en}<small>Lv. {lv}</small>
      </div>)}</div>
    <div className="pg-end">{Seal === Star ? <FilledIcon name="crystal" size={14}/> : <Seal/>}</div>
    {!!ready.length && <button className="pg-claim" onClick={() => show(ready[0].level)}>
      {de?'Belohnungen abholen':'Claim rewards'} · {ready.length}
    </button>}
    <dialog ref={attachSheet} onClose={() => select(null)} onClick={e => {if(e.target === e.currentTarget) dialog.current?.close();}}>
      <div>
        <button data-sheet-close aria-label={de?'Schließen':'Close'} className="pg-close" onClick={() => dialog.current?.close()}><X size={18}/></button>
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

const rankDesigns = ['novice', 'adept', 'expert', 'master', 'legend'] as const;
type Design = typeof rankDesigns[number] | 'orbit' | 'flame';

const cuts: Record<Design, [string, string, string]> = {
  novice: ['#804d34','#c48a58','M11 20H49V94L30 111 11 94Z'],
  adept: ['#873e47','#dc9967','M9 16H51V124L30 101 9 124Z'],
  expert: ['#465d78','#b7cee0','M7 16H53V88Q53 108 30 127Q7 108 7 88Z'],
  master: ['#623d72','#edbe70','M10 17H50V114L43 107 30 132 17 107 10 114Z'],
  legend: ['#42295d','#ffdb8f','M9 16H51L48 94 30 137 12 94Z'],
  orbit: ['#59405e','#c98d58','M10 5H50V102L30 126 10 102Z'],
  flame: ['#773d4d','#c98d58','M10 5H50V120L40 106 30 133 20 106 10 120Z'],
};

function Pennant({design, children}: {design: Design; children: ReactNode}) {
  const [cloth, trim, cut] = cuts[design];
  const y = design === 'orbit' || design === 'flame' ? 5 : design === 'novice' ? 20 : 16;
  return <span className="pg-pennant" aria-hidden="true">
    <svg viewBox="0 0 60 150" preserveAspectRatio="none" fill={trim}>
      <g transform={`translate(0 ${y})`}>
        <path d="M4 -2H56V2H4Z"/>
        <circle cx="4" r="3.5"/><circle cx="56" r="3.5"/>
      </g>
      <path fill={cloth} stroke={trim} strokeWidth="3" strokeLinejoin="round" d={cut}/>
      {design === 'novice' && <>
        <path d="M10 17H17V30H10ZM43 17H50V30H43Z"/>
        <path fill="none" stroke={trim} strokeWidth="2" strokeDasharray="3 3" d="M16 89 30 101 44 89"/>
      </>}
      {design === 'adept' && <>
        <path d="M10 18H50L30 32ZM14 92 30 80 46 92 30 86Z"/>
        <path d="M7 125H12L14 138H5ZM48 125H53L55 138H46Z"/>
      </>}
      {design === 'expert' && <>
        <path d="M6 16H54L47 37 41 23H19L13 37Z"/>
        <path fill="none" stroke={trim} strokeWidth="2" d="M13 77Q13 99 30 114Q47 99 47 77"/>
        <path d="M30 89 36 99 30 109 24 99Z"/>
      </>}
      {design === 'master' && <>
        <path d="M13 17 10 6 22 12 30 1 38 12 50 6 47 17ZM1 34 10 46V95L4 82ZM59 34 50 46V95L56 82Z"/>
        <path d="M14 86 30 103 46 86 30 113Z"/>
        <circle cx="30" cy="136" r="3"/><path d="M30 137Q34 139 34 149H26Q26 139 30 137"/>
      </>}
      {design === 'legend' && <>
        <path d="M6 17 4 4 19 12 30 0 41 12 56 4 54 17ZM1 23 10 32 12 91 2 110 5 56ZM59 23 50 32 48 91 58 110 55 56Z"/>
        <path fill="#c195ef" d="M30 5 35 13 30 22 25 13Z"/>
        <path d="M14 80 30 98 46 80 30 108ZM30 103 37 117 30 140 23 117Z"/>
        <path fill="#c195ef" d="M30 110 34 118 30 131 26 118Z"/>
      </>}
      {design === 'orbit' && <>
        <path d="M13 14Q30 34 47 14Q30 42 13 14ZM30 86 35 94 30 103 25 94Z"/>
        <circle cx="30" cy="130" r="3"/><path d="M25 149Q26 133 30 133T35 149Z"/>
      </>}
      {design === 'flame' && <>
        <path d="M13 6H47L39 22 30 12 21 22ZM13 87 22 99 30 87 38 99 47 87 30 117Z"/>
        <path d="M30 134Q19 149 30 150Q41 149 30 134"/>
      </>}
    </svg>
    {children}
  </span>;
}
