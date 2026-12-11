import { useState, type ReactNode } from 'react';
import { ArcanaDialogue } from '../components/ArcanaDialogue';
import type { DialogueSpan } from '../components/MerlinDialogue';
import { npcImages } from './characters';
import { WORLD_MAPS } from '../types/arcana';
import { local, type LocalText, type Place } from './places';
import type { ContractStatus } from './progress';

export function NPCDialogue({ place, de, status, chapterCleared, commissionRoute, extraPage, hasQuest, onLeave, children }: {
  place: Place; de: boolean; status?: ContractStatus; chapterCleared: boolean; hasQuest: boolean; commissionRoute?: 0 | 1; extraPage?: DialogueSpan[]; onLeave: () => void; children?: ReactNode;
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
  const [askArea,setAskArea] = useState(false);
  const current = Math.min(page,pages.length-1);
  const last = current === pages.length-1;
  const role = place.detail?.role ?? (place.id === 'stellarch' ? ['Astronomin','Astronomer'] as const
    : place.id === 'magister-vey' ? ['Hüter der Sternenuhr','Keeper of the star clock'] as const
    : undefined);
  const portrait = npcImages(place.id)?.portrait;
  const chapter = WORLD_MAPS.find(({id}) => id === place.region.mapId);
  const area: DialogueSpan[] = [{ text: place.region.name, highlighted: true }];
  if (chapter) area.push({ text: '. ' + (de ? chapter.subtitleDe : chapter.subtitle) });
  return <ArcanaDialogue key={`${current}:${status ?? ''}:${askArea}`} name={local(place.name,de)} role={role && local(role,de)}
    leave={de ? 'Verabschieden' : 'Farewell'} onLeave={onLeave} spans={askArea ? area : pages[current]}
    portrait={portrait && <img className="atlas-npc-portrait" alt="" src={portrait} />}
    actions={askArea ? <button type="button" className="arcana-speech-primary"
      onClick={() => setAskArea(false)}>{de ? 'Zurück zum Gespräch' : 'Return to conversation'}</button> : <>
      {!last ? <>
        <button type="button" className="arcana-speech-primary" onClick={() => setPage(current+1)}>{de ? 'Weiter' : 'Continue'} →</button>
        {hasQuest && current < pages.length-2 && <button type="button" className="arcana-speech-primary"
          onClick={() => setPage(pages.length-1)}>{de ? 'Über den Auftrag sprechen' : 'Discuss the quest'}</button>}
      </> : children}
      <button type="button" className="arcana-speech-primary" onClick={() => setAskArea(true)}>{de ? 'Über die Gegend' : 'Ask about the area'}</button>
    </>}
  />;
}
