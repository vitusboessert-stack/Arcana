import { TavernTalk, type Guest } from './TavernTalk';
import { TavernLights } from './TavernLights';
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, ChevronRight } from 'lucide-react';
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
  const [panel, show] = useState<Guest|'bounty'>();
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
    ['scroll', de ? 'Aufträge' : 'Quests', de ? 'Erfülle Aufträge für Belohnungen' : 'Take on voluntary quests for rewards', () => show('jobs')],
    ['horn', de ? 'Gerüchte' : 'Rumors', de ? 'Höre Geschichten über Bosse' : 'Hear stories about unknown bosses', () => show('rumors')],
    ['visitors', de ? 'Reisende' : 'Travelers', de ? 'Triff Reisende am Kamin' : 'Meet unique characters and special encounters', () => show('travelers')],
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
    {panel && panel!=='bounty' ? <TavernTalk guest={panel} de={de} boss={boss.name}
      hint={(de ? boss.subtitleDe : boss.subtitle) ?? ""} leave={back} quests={quests}
      bounty={rows[3][3]}>{children}</TavernTalk> : <div className="house-interior">
      <div className="house-scene">
        <div className="house-art"><img src={art} alt="" /><TavernLights/></div>
        <header>
          <button aria-label={de ? 'Zurück' : 'Back'} onClick={back}><ArrowLeft size={17}/></button>
          <h1>{title}</h1>
          <button aria-label={de ? 'Ausrüstung' : 'Equipment'} onClick={() => open('Equipment')}><FilledIcon name="chest" size={16}/></button>
          <button aria-label={de ? 'Einstellungen' : 'Settings'} onClick={() => open('Settings')}><FilledIcon name="realm" size={16}/></button>
        </header>
        {markers.map(([x,y,Icon,label,action]) => <button key={x} aria-label={label} onClick={action}
          className={'tavern-marker'+(action===rows[3][3]?' wanted':'')} style={{left:x+'%',top:y+'%'}}>
          <span>{Icon ? <FilledIcon name={Icon} size={15}/> : '!'}</span>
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
            <FilledIcon name={Icon} size={22}/><span><strong>{label}</strong>{desc}</span><ChevronRight/>
          </button>)}
        </> : <div className="v-body" key={panel}>
          <header><button onClick={back} aria-label={de?'Zurück':'Back'}><ArrowLeft/></button><h2>{rows[3][1]}</h2></header>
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
        </div>}
      </section>
    </div>}
  </dialog>;
}
