import { useState, type ReactNode } from 'react';
import { DialogueCopy } from '../components/MerlinDialogue';
import portraitAtlas from '../assets/world/npc-portraits.png';
import { NPC_PROFILES } from './places';
import { local, type LocalText, type Place } from './places';
import type { ContractStatus } from './progress';

export function NPCDialogue({ place, de, status, chapterCleared, commissionRoute, children }: {
  place: Place; de: boolean; status?: ContractStatus; chapterCleared: boolean; commissionRoute?: 0 | 1; children?: ReactNode;
}) {
  const opening = local(place.text,de);
  const reaction: LocalText | undefined = status === 'ready'
    ? ['Du bist zurück. Erzähl mir, wie es gelaufen ist.', 'You are back. Tell me how it went.']
    : status === 'active'
      ? commissionRoute === 0
        ? ['Ich warte hier auf dich. Beende zuerst deine Fokus-Sitzung.', 'I will wait here. Finish your focus session first.']
        : ['Ich halte dir hier einen Platz frei. Du findest deinen Auftrag in den To-Dos.', 'I will keep a place for you here. Your quest is in your to-dos.']
      : status === 'complete'
        ? ['Ich habe deinen Beitrag ins Ortsbuch aufgenommen.', 'I have recorded your contribution in the local ledger.']
        : place.detail?.task
          ? ['Wenn du Zeit hast, hätte ich eine kleine Aufgabe für dich.', 'If you have time, I have a small task for you.']
          : place.detail?.followUp;
  const pages = [opening];
  if (reaction) pages.push(local(reaction,de));
  if (chapterCleared) pages.push(de
    ? 'Die Nachricht von deinem Sieg ist bis hierher gekommen. Seitdem sind die Wege wieder belebt.'
    : 'Word of your victory reached us. The roads have been busy again since.');
  const [page,setPage] = useState(0);
  const [instant,setInstant] = useState(false);
  const current = Math.min(page,pages.length-1);
  const last = current === pages.length-1;
  const role = place.detail?.role ?? (['Bewohner der Region','Local resident'] as const);
  return <section className="atlas-npc-dialogue merlin-dialogue" aria-label={de ? 'NPC-Dialog' : 'NPC dialogue'}>
    <header>
      <span className="atlas-npc-portrait" aria-hidden="true" style={{
        backgroundImage: `url(${portraitAtlas})`,
        backgroundPositionX: `-${NPC_PROFILES.indexOf(place.id)*64}px`,
        backgroundSize: `${NPC_PROFILES.length*64}px 64px`,
      }} />
      <div><h3>{local(place.name,de)}</h3><p className="atlas-eyebrow">{local(role,de)}</p></div>
    </header>
    <div className="atlas-npc-words" onClick={() => setInstant(true)}>
      <DialogueCopy key={current} text={pages[current]} active={!instant} />
    </div>
    <div className="atlas-actions">
      {!instant && <button type="button" className="atlas-action" onClick={() => setInstant(true)}>{de ? 'Text überspringen' : 'Skip text animation'}</button>}
      {!last && <button type="button" className="atlas-action atlas-primary" onClick={() => { setPage(current+1); setInstant(false); }}>
        {de ? 'Weiter' : 'Continue'} · {current+1}/{pages.length}
      </button>}
    </div>
    {children}
  </section>;
}
