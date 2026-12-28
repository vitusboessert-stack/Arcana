import { useState } from 'react';
import { X } from 'lucide-react';
import type { HeroSave } from '../types/arcana';
import { firesideGreeting, openWeeklyChest, saveReflection, weekAtFire } from '../engine/sunday';
import { shiftDate } from '../engine/game';
import { CompanionMotionSheet } from './CompanionMotionSheet';
import { MerlinBubble } from './MerlinDialogue';
import { FocusChest } from './AchievementArt';
import './journal.css';

export function WeeklyCamp({save,date,update,close}:{
  save:HeroSave;date:string;update:(fn:(s:HeroSave)=>void)=>void;close:()=>void;
}){
  const de=save.language==='de';
  const t=(en:string,ger:string)=>de?ger:en;
  const note=save.fireside?.[date];
  const last=save.fireside?.[shiftDate(date,-7)]?.intention;
  const [chest,setChest]=useState(false);
  const w=weekAtFire(save,date);
  const greeting=firesideGreeting(save,date,w);
  const title=t('Week by the fire','Woche am Feuer');
  const stamp = new Date(date+'T12:00:00').toLocaleDateString(de?'de-DE':'en-GB', {
    weekday:'long', day:'numeric', month:'long',
  });
  const stats=[
    [t('Habits','Gewohnheiten'),w.habits],[t('To-Dos','Aufgaben'),w.todos],[t('Focus','Fokus'),w.minutes+' min'],
    ['Gold',w.gold],['XP',w.xp],[t('Bosses defeated','Besiegte Bosse'),w.bosses],
  ];
  const fields=[['highlight',t('My highlight','Mein Wochenhighlight')],['intention',t('One intention for next week','Ein Vorsatz für nächste Woche')]] as const;
  return <CompanionMotionSheet label={title} className="journey-sheet weekly-fire" onClose={close}>
    {dismiss=><section>
      <header>
        <time dateTime={date}>{stamp}</time>
        <button data-sheet-close aria-label={t('Close','Schließen')} onClick={()=>dismiss()}><X size={19}/></button>
      </header>
      {chest ? <div className="week-prize" data-open={!!note?.chest}>
        <div className="completion-emblem focus-reward-emblem" aria-hidden="true"><FocusChest /></div>
        <h2>{t('Weekly Chest','Wochentruhe')}</h2>
        {note?.chest ? <strong>+{note.chest.gold} Gold · +{note.chest.xp} XP</strong> :
          <p>{t('Your habits and tasks bring gold. Focus time and boss victories add XP.','Gewohnheiten und Aufgaben bringen Gold. Fokuszeit und Boss-Siege bringen zusätzliche XP.')}</p>}
        <button className="completion-continue" onClick={()=>note?.chest?dismiss():update(s=>openWeeklyChest(s,date))}>
          {note?.chest?t('Back to camp','Zurück ins Camp'):t('Open chest','Truhe öffnen')}
        </button>
      </div> : <>
        <h2>{title}</h2>
        <MerlinBubble>{greeting && <p>{greeting}</p>}<p>{last ? t('Last Sunday you wrote “','Letzten Sonntag hast du geschrieben „')+last+t('”. How did it go?','“. Wie lief es?') :
          t('Sit with me a moment. Which part of this week would you like to remember?','Setz dich kurz zu mir. An welchen Moment dieser Woche möchtest du dich erinnern?')}</p></MerlinBubble>
        <dl>{stats.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        {w.victories.length>0 && <small>{w.victories.map(v=>v.name).join(' · ')}</small>}
        <p>{t('Average mood','Ø Stimmung')} · {w.mood===null?t('No entries','Keine Einträge'):w.mood.toLocaleString(de?'de':'en')+' / 5 · '+w.moods+' '+(w.moods===1?t('entry','Eintrag'):t('entries','Einträge'))}</p>
        {fields.map(([key,label])=><label key={key}>{label}
          <textarea rows={2} maxLength={180} readOnly={!!note?.chest} value={note?.[key]??''}
            onChange={e=>{const value=e.target.value;update(s=>saveReflection(s,date,key==='highlight'?value:note?.highlight??'',key==='intention'?value:note?.intention??''));}}/>
        </label>)}
        <button className="completion-continue" disabled={!note?.highlight.trim()||!note.intention.trim()} onClick={()=>setChest(true)}>
          {note?.chest?t('View reward','Belohnung ansehen'):t('Continue to Weekly Chest','Weiter zur Wochentruhe')}
        </button>
      </>}
    </section>}
  </CompanionMotionSheet>;
}
