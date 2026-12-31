import {Bird,Feather,Trophy} from 'lucide-react';
import {useState} from 'react';
import {CompanionMotionSheet} from './CompanionMotionSheet';
import {CelebrationSparks} from './PromotionSheet';
import {FocusChest} from './AchievementArt';
import {getDomainLabel} from '../i18n/translations';
import {earlyBird,prize,type TaskBonus} from '../engine/questlines';
import type {TodoItem} from '../types/arcana';

export function EarlyFeather({todo,date}:{todo:TodoItem;date:string}){
  const offer=earlyBird(todo,date);
  return offer?<Feather size={13} color="#f7d577" fill="#99713c" aria-label={'Early Bird +'+offer.percent+'% XP'}/>:null;
}

export function TaskBonusSheet({bonus,de,close}:{bonus:TaskBonus;de:boolean;close:()=>void}){
  const [seen,setSeen]=useState(false);
  const bird=!seen && bonus.bird;
  const project=bonus.project;
  const final=project?.marks.includes(100);
  const title=bird?'Early Bird':final?(de?'Projekt geschafft':'Questline complete'):(de?'Meilenstein':'Milestone');
  return <CompanionMotionSheet key={title} className="completion-sheet focus-reward-sheet quest-prize" label={title}
    onClose={()=>bird && project?setSeen(true):close()}>
    {dismiss=><div className="completion-sheet-content">
      <CelebrationSparks/>
      <div className="completion-toolbar"><span/>
        <div className="completion-emblem focus-reward-emblem">{bird?<Bird fill="#e8ad51"/>: <FocusChest/>}</div>
        <button data-sheet-close aria-label={de?'Schließen':'Close'} onClick={()=>dismiss()}/>
      </div>
      <p className="completion-divider">{title}</p>
      {bird?<><h2 className="completion-task-name">+{bird.xp} XP</h2>
        <p>{bird.days} {de?(bird.days===1?'Tag':'Tage'):(bird.days===1?'day':'days')} {de?'früher':'early'} · +{bird.percent}% XP</p></>:
        project && <><h2 className="completion-task-name">{project.name}</h2>
          <dl className="completion-rewards">
          {project.marks.map(mark=>{
            const r=prize(mark,project.count);
            return <div key={mark}><dt>{mark}% {mark===100?<Trophy/>:mark===75?<FocusChest/>:null}</dt>
              <dd>{r.skill?'+'+r.skill+' '+getDomainLabel(project.domain,de?'de':'en')+' XP':
                (r.xp?'+'+r.xp+' XP · ':'')+'+'+r.gold+' Gold'}</dd></div>;
          })}</dl>
          {final && <p>{de?'Trophäe erhalten · Im Abenteuerjournal verewigt':'Trophy earned · Added to your Adventurer Journal'}</p>}</>}
      <button className="completion-continue" onClick={()=>dismiss()}>{de?'Weiter':'Continue'} →</button>
    </div>}
  </CompanionMotionSheet>;
}
