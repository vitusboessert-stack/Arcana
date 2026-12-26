import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, BookOpen, Beer, ChevronRight, ScrollText, Swords, Users, Shield, Megaphone } from 'lucide-react';
import { earnRewards, getCurrentBossDef } from '../engine/game';
import { village } from '../engine/village';
import type { HeroSave, RealmSection } from '../types/arcana';
import { DialogueCopy, MerlinBubble } from './MerlinDialogue';
import { FilledIcon } from './FilledIcon';
import art from '../assets/tavern.webp?inline';

export function TavernView({save, update, close, open, children}: {
  save: HeroSave; update: (fn: (s: HeroSave) => void) => void;
  close: () => void; open: (section: RealmSection) => void; children: ReactNode;
}) {
  const de = save.language === 'de';
  const dialog = useRef<HTMLDialogElement>(null);
  const [panel, show] = useState<'rumors'|'travelers'|'bounty'|'inn'>();
  const back = () => panel ? show(undefined) : close();
  useLayoutEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  const boss = getCurrentBossDef(save);
  const contract = village(save).bounty;
  const won = contract && save.bossWins > contract.wins;
  const title = de ? 'Taverne' : 'Tavern';
  const quests = () => open('Quests');
  const rows = [
    [ScrollText, de ? 'Aufträge' : 'Quests', de ? 'Erfülle Aufträge für Belohnungen' : 'Take on voluntary quests for rewards', quests],
    [Megaphone, de ? 'Gerüchte' : 'Rumors', de ? 'Höre Geschichten über Bosse' : 'Hear stories about unknown bosses', () => show('rumors')],
    [Users, de ? 'Reisende' : 'Travelers', de ? 'Triff Reisende am Kamin' : 'Meet unique characters and special encounters', () => show('travelers')],
    [Shield, de ? 'Kopfgelder' : 'Bounties', de ? 'Jage mächtige Gegner für Gold und EP' : 'Hunt powerful foes for gold and XP', () => show('bounty')],
  ] as const;
  const markers = [
    [10,54,BookOpen,rows[1][1],rows[1][3]],
    [25,48,null,rows[3][1],rows[3][3]],
    [39,59,Swords,rows[0][1],quests],
    [71,49,Beer,de ? 'Wirt' : 'Innkeeper',() => show('inn')],
    [87,56,null,rows[2][1],rows[2][3]],
  ] as const;
  return <dialog ref={dialog} className="house-view" aria-label={title}
    onCancel={event => {event.preventDefault(); back();}}>
    <div className="house-interior">
      <div className="house-scene">
        <div className="house-art"><img src={art} alt="" /></div>
        <header>
          <button aria-label={de ? 'Zurück' : 'Back'} onClick={back}><ArrowLeft size={17}/></button>
          <h1>{title}</h1>
          <button aria-label={de ? 'Ausrüstung' : 'Equipment'} onClick={() => open('Equipment')}><FilledIcon name="chest" size={16}/></button>
          <button aria-label={de ? 'Einstellungen' : 'Settings'} onClick={() => open('Settings')}><FilledIcon name="realm" size={16}/></button>
        </header>
        {markers.map(([x,y,Icon,label,action]) => <button key={x} aria-label={label} onClick={action}
          className={'tavern-marker'+(action===rows[3][3]?' wanted':'')} style={{left:x+'%',top:y+'%'}}>
          <span>{Icon ? <Icon size={14}/> : '!'}</span>
        </button>)}
      </div>
      <section className="house-panel tavern-menu">
        {!panel ? <>
          <MerlinBubble>
            <small>{de ? 'Die Taverne' : 'The Tavern'}</small>
            <h2>{de ? 'Neues, Aufträge & Begegnungen' : 'News, Quests & Encounters'}</h2>
            <DialogueCopy text={de ? 'Triff Reisende, höre die neuesten Gerüchte und nimm besondere Aufträge an.' : 'Meet travelers, hear the latest rumors and take on special quests.'}/>
          </MerlinBubble>
          {rows.map(([Icon,label,desc,action]) => <button className="house-row" key={label} onClick={action}>
            <Icon size={22}/><span><strong>{label}</strong>{desc}</span><ChevronRight/>
          </button>)}
        </> : <div className="v-body" key={panel}>
          <header><button onClick={back} aria-label={de?'Zurück':'Back'}><ArrowLeft/></button><h2>{({bounty:rows[3][1],inn:markers[3][3],rumors:rows[1][1],travelers:rows[2][1]})[panel]}</h2></header>
          {panel==='inn' && children}
          {panel==='rumors' && <><h3>{boss.name}</h3><DialogueCopy text={de ? boss.subtitleDe : boss.subtitle}/></>}
          {panel==='travelers' && <>
            <h3>{de?'Mira, die Botin':'Mira, the courier'}</h3>
            <DialogueCopy text={de?'Ich bin gerade vom Pass zurück. Hast du das Blatt am Balken gesehen? Für den nächsten Sieg zahlt die Stadt Gold.':'I just crossed the pass. See that poster on the beam? The town is paying gold for your next victory.'}/>
            <button className="v-action" onClick={rows[3][3]}>{rows[3][1]}</button>
          </>}
          {panel==='bounty' && <>
            <h3>{contract?.name ?? boss.name}</h3>
            <p>{won ? (de?'Besiegt':'Defeated') : (de?'Besiege den nächsten Boss im Camp':'Defeat the next boss in Camp')} · 50 Gold · 50 XP</p>
            <button className="v-action" disabled={!!contract && !won} onClick={() => update(s => {
              const state = s.village = village(s);
              if (!contract && !state.bounty) state.bounty = {name:getCurrentBossDef(s).name, wins:s.bossWins};
              else if (won && state.bounty && s.bossWins > state.bounty.wins) {
                delete state.bounty;
                earnRewards(s,50,50,'Bounty');
              }
            })}>{won ? (de?'Belohnung abholen':'Claim reward') : contract ? (de?'Angenommen':'Accepted') : (de?'Auftrag annehmen':'Accept bounty')}</button>
          </>}
        </div>}
      </section>
    </div>
  </dialog>;
}
