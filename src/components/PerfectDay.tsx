import { AchievementArt, FocusChest } from "./AchievementArt";
import { CompanionMotionSheet } from './CompanionMotionSheet';
import { CelebrationSparks } from './PromotionSheet';
import { Star } from 'lucide-react';

export function PerfectDay({count,de,close}:{count:number;de:boolean;close:()=>void}){
  const stars=count%7||7;
  return <CompanionMotionSheet className="completion-sheet daily-trophy" labelledBy="perfect-title" onClose={close}>
    {dismiss=><div className="completion-sheet-content text-center">
      <CelebrationSparks/>
      <div className="completion-toolbar">
        <span/>
        <div className="completion-emblem"><Star fill="currentColor" size={32}/></div>
        <button data-sheet-close aria-label={de?'Schließen':'Close'} onClick={()=>dismiss()}/>
      </div>
      <h2 className="completion-task-name" id="perfect-title">{de?'Perfekter Tag':'Perfect Day'}</h2>
      <p className="milestone-name">{de?'Jedes Versprechen gehalten. Jede Quest erfüllt.':'Every promise kept. Every quest completed.'}</p>
      <p className="my-4 font-bold text-[#ffda91]">+50 XP · +25 Gold</p>
      <p className="completion-divider">{de?'Wochentruhe':'Weekly chest'} · {stars}/7</p>
      <div className="flex justify-center items-center gap-2 my-4 text-[#ffcf77]">
        {Array.from({length:7},(_,i)=><Star key={i} size={19} fill={i<stars?'currentColor':'none'} opacity={i<stars?1:.3}/>)}
        {stars===7?<span className="w-10"><FocusChest/></span>:<AchievementArt id="mystery-chest"/>}
      </div>
      {stars===7 && <p className="mb-4">{de?'Merlins Überraschungstruhe liegt in deinen Vorräten.':'Merlin’s Mystery Chest is in your supplies.'}</p>}
      <button className="completion-continue" onClick={()=>dismiss()}>{de?'Weiter':'Continue'}</button>
    </div>}
  </CompanionMotionSheet>
}
