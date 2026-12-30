import {Resident} from './VillageLife';
import { visibleClock } from "../engine/visibleClock";
import { TavernTalk, type Guest } from './TavernTalk';
import { TavernLights } from './TavernLights';
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { meetTraveler, travelerQuest, rememberAnswer, helpBram, weeklyGuest } from '../engine/village';
import { today, getCurrentBossDef } from '../engine/game';
import { BountyBoard } from './BountyBoard';
import type { HeroSave, RealmSection } from '../types/arcana';
import { DialogueCopy, MerlinBubble } from './MerlinDialogue';
import { FilledIcon } from './FilledIcon';
import art from '../assets/tavern.webp?inline';

export function TavernView({save, update, close, open, children,smith}: {smith?:boolean;
  save: HeroSave; update: (fn: (s: HeroSave) => void) => void;
  close: () => void; open: (section: RealmSection) => void; children: ReactNode;
}) {
  const de = save.language === 'de';
  const dialog = useRef<HTMLDialogElement>(null);
  const [panel, show] = useState<Guest|'bounty'>();
  const [day,setDay] = useState(today());
  useLayoutEffect(() => {
    return visibleClock(()=>setDay(today()));
  },[]);
  const quest = travelerQuest(save,day);
  const taken = save.village?.bounty;
  const finishTalk = (after:()=>void) => {
    const talk = dialog.current?.querySelector('.inn-talk');
    if (!talk?.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return after();
    if (talk.getAnimations().length) return;
    talk.animate([{opacity:1},{opacity:0}],{duration:320,easing:'ease-out',fill:'forwards'}).onfinish=after;
  };
  const back = () => panel ? finishTalk(()=>show(undefined)) : close();
  useLayoutEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  const boss = getCurrentBossDef(save);
  const title = de ? 'Taverne' : 'Tavern';
  const quests = () => open('Quests');
  const rows = [
    ['scroll', de ? 'Aufträge' : 'Quests', de ? 'Erfülle Aufträge für Belohnungen' : 'Take on voluntary quests for rewards', () => show('jobs')],
    ['horn', de ? 'Gerüchte' : 'Rumors', de ? 'Höre Geschichten über Bosse' : 'Hear stories about unknown bosses', () => show('rumors')],
    ['visitors', de ? 'Reisende' : 'Travelers', weeklyGuest(day)+(de?' · Diese Woche am Kamin':' · By the fire this week'), () => show('travelers')],
    ['shield', de ? 'Kopfgelder' : 'Bounties', de ? 'Jage mächtige Gegner für Gold und EP' : 'Hunt powerful foes for gold and XP', () => show('bounty')],
  ] as const;
  const markers = [
    [10,54,'journal',rows[1][1],rows[1][3]],
    [25,48,null,rows[3][1],rows[3][3]],
    [39,59,'blades',rows[0][1],rows[0][3]],
    [71,49,'tankard',de ? 'Wirt' : 'Innkeeper',() => show('inn')],
    [87,56,null,rows[2][1],rows[2][3]],
  ] as const;
  return <dialog ref={dialog} className="house-view" aria-label={title}
    onCancel={event => {event.preventDefault(); back();}}>
    <div className="house-interior" inert={!!panel && panel!=='bounty'}>
      <div className={panel === "bounty" ? "tavern-blurred" : undefined}>
      <div className="house-scene">
        <div className="house-art"><img width={1254} height={1254} src={art} alt="" /><TavernLights/>{smith&&<svg viewBox="-15 -29 30 34" aria-label={de?'Schmied':'Smith'} style={{position:'absolute',width:'12%',left:'48%',top:'53%',pointerEvents:'none'}}>
          <Resident coat="#a45c43" job="smith"/>
          <path fill="#61372b" d="M-14-8H14V-5H10V4H8V-5H-9V4H-11V-5H-14Z"/>
          <path fill="#dfa85e" d="M3-14H8V-8H3Z"/></svg>}</div>
        <header>
          <button aria-label={de ? 'Zurück' : 'Back'} onClick={back}><ArrowLeft size={17}/></button>
          <h1>{title}</h1>
          <button aria-label={de ? 'Ausrüstung' : 'Equipment'} onClick={() => open('Equipment')}><FilledIcon name="chest" size={16}/></button>
          <button aria-label={de ? 'Einstellungen' : 'Settings'} onClick={() => open('Settings')}><FilledIcon name="realm" size={16}/></button>
        </header>
        {quest.visiting && <button className="tavern-marker visitor-seat" onClick={()=>show('stranger')}
          aria-label={de?'Unbekannter Reisender':'Unknown traveler'}><span><FilledIcon name="scroll" size={15}/></span></button>}
        {markers.map(([x,y,Icon,label,action]) => x===25 && taken && !taken.defeated ? null : <button key={x} aria-label={label} onClick={action}
          className={'tavern-marker'+(action===rows[3][3]?' wanted':'')} style={{left:x+'%',top:y+'%'}}>
          <span>{Icon ? <FilledIcon name={Icon} size={15}/> : '!'}</span>
        </button>)}
      </div>
      <section className="house-panel tavern-menu">
          <MerlinBubble>
            <small>{de ? 'Die Taverne' : 'The Tavern'}</small>
            <h2>{de ? 'Neues, Aufträge & Begegnungen' : 'News, Quests & Encounters'}</h2>
            <DialogueCopy text={de ? 'Triff Reisende, höre die neuesten Gerüchte und nimm besondere Aufträge an.' : 'Meet travelers, hear the latest rumors and take on special quests.'}/>
          </MerlinBubble>
          {quest.visiting && <button className="house-row stranger-row" onClick={()=>show('stranger')}>
            <FilledIcon name="scroll" size={22}/><span><strong>{de?'Unbekannter Reisender':'Unknown traveler'}</strong>
            {quest.claimed ? (de?'Abgeschlossen':'Completed') : (de?'Mondpass · Bis Mitternacht':'Moonlit Pass · Until midnight')}</span><ChevronRight/>
          </button>}
          {rows.map(([Icon,label,desc,action]) => <button className="house-row" key={label} onClick={action}>
            <FilledIcon name={Icon} size={22}/><span><strong>{label}</strong>{desc}</span><ChevronRight/>
          </button>)}
      </section>
      </div>
      {panel==='bounty' && <BountyBoard save={save} update={update} close={back} encounter={() => open('Boss')}/>}
    </div>
    {panel && panel!=='bounty' && <TavernTalk key={panel+day} guest={panel} save={save} quest={quest} day={day}
      remember={(key,answer)=>update(s=>rememberAnswer(s,key,answer,day))}
      errand={()=>update(s=>{if(day===today()) helpBram(s,day);})}
      takeQuest={()=>update(s=>meetTraveler(s,today()))} de={de} boss={boss.name}
      hint={(de ? boss.subtitleDe : boss.subtitle) ?? ""} leave={back} quests={()=>finishTalk(quests)}
      bounty={()=>finishTalk(rows[3][3])}>{children}</TavernTalk>}
  </dialog>;
}
