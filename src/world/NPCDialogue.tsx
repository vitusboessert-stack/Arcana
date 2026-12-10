import { useState, type ReactNode } from 'react';
import { ArcanaDialogue } from '../components/ArcanaDialogue';
import type { DialogueSpan } from '../components/MerlinDialogue';
import premiumPortraits from '../assets/world/art/portraits.webp';
import { art, characterArt } from './artLibrary';
import portraitAtlas from '../assets/world/npc-portraits.png';
import { NPC_PROFILES } from './places';
import { local, type LocalText, type Place } from './places';
import type { ContractStatus } from './progress';

export function NPCDialogue({ place, de, status, chapterCleared, commissionRoute, extraPage, onLeave, children }: {
  place: Place; de: boolean; status?: ContractStatus; chapterCleared: boolean; commissionRoute?: 0 | 1; extraPage?: DialogueSpan[]; onLeave: () => void; children?: ReactNode;
}) {
  const opening: DialogueSpan[] = place.id === 'stellarch'
    ? de
      ? [{ text: 'Jede deiner ' }, { text: 'Fähigkeiten', highlighted: true }, { text: ' findet irgendwann ihren Platz im ' }, { text: 'Sternbild', highlighted: true }, { text: '.' }]
      : [{ text: 'Every ' }, { text: 'skill', highlighted: true }, { text: ' finds its place in the ' }, { text: 'constellation', highlighted: true }, { text: ' eventually.' }]
    : [{ text: local(place.text,de) }];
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
  const pages: DialogueSpan[][] = [opening];
  if (reaction) pages.push([{ text: local(reaction,de) }]);
  if (chapterCleared) pages.push([{ text: de
    ? 'Die Nachricht von deinem Sieg ist bis hierher gekommen. Seitdem sind die Wege wieder belebt.'
    : 'Word of your victory reached us. The roads have been busy again since.' }]);
  if (place.detail?.task) pages.push([{ text: local(place.detail.task.title,de), highlighted: true }]);
  if (extraPage) pages.push(extraPage);
  const [page,setPage] = useState(0);
  const current = Math.min(page,pages.length-1);
  const last = current === pages.length-1;
  const role = place.detail?.role ?? (place.id === 'stellarch' ? ['Astronomin','Astronomer'] as const
    : place.id === 'magister-vey' ? ['Hüter der Sternenuhr','Keeper of the star clock'] as const
    : undefined);
  const portrait = NPC_PROFILES.indexOf(place.id);
  const premium = characterArt(place.id);
  const portraitStyle = premium === undefined ? {
    backgroundImage: `url(${portraitAtlas})`,
    backgroundPositionX: `-${portrait*48}px`,
    backgroundSize: `${NPC_PROFILES.length*48}px 48px`,
  } : {
    backgroundImage: `url(${premiumPortraits})`,
    backgroundPosition: `-${(premium % art.characters.columns)*48}px -${Math.floor(premium/art.characters.columns)*48}px`,
    backgroundSize: `${art.characters.columns*48}px 96px`,
  };
  return <ArcanaDialogue key={current + ':' + (status ?? '')} name={local(place.name,de)} role={role && local(role,de)}
    leave={de ? 'Verabschieden' : 'Farewell'} onLeave={onLeave} spans={pages[current]}
    portrait={portrait >= 0 && <span className="atlas-npc-portrait" aria-hidden="true" style={portraitStyle} />}
    actions={!last
      ? <button type="button" className="arcana-speech-primary" onClick={() => setPage(current+1)}>{de ? 'Weiter' : 'Continue'} →</button>
      : children ?? <button type="button" className="arcana-speech-primary" onClick={onLeave}>{de ? 'Verstanden' : 'Got it'} →</button>}
  />;
}
