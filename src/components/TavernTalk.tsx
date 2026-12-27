import { useState, type ReactNode } from 'react';
import { X } from 'lucide-react';
import stranger from '../assets/stranger.webp?inline';
import type { HeroSave } from '../types/arcana';
import { innQuest, weeklyGuest, type travelerQuest } from '../engine/village';
import guests from '../assets/guests.webp?inline';
import { DialogueCopy } from './MerlinDialogue';

export type Guest = 'stranger' | 'inn' | 'rumors' | 'jobs' | 'travelers';

export function TavernTalk({guest,de,boss,hint,leave,quests,bounty,children,save,quest,takeQuest,remember,day,errand}: {
  day:string; errand:()=>void;
  save:HeroSave; quest:ReturnType<typeof travelerQuest>; takeQuest:()=>void; remember:(key:string,step:number)=>void;
  guest: Guest; de: boolean; boss: string; hint: string;
  leave: () => void; quests: () => void; bounty: () => void; children: ReactNode;
}) {
  const [step, choose] = useState(0);
  const [ready, reveal] = useState(false);
  const t = (en:string, german:string) => de ? german : en;
  const sister = guest==='travelers' && weeklyGuest(day)==='Nela';
  const key = sister ? 'nela' : guest;
  const [previous] = useState(save.village?.conversations?.[key]);
  const visits = save.village?.trust?.[key]?.visits ?? 0;
  const task = innQuest(save,day);
  const people = {
    stranger: {
      name:t('Stranger','Fremder'),role:t('Traveler','Reisender'),position:'center',
      lines:[
        t('Three lamps mark the pass. Finish three habits or tasks after accepting, then return before midnight for 25 gold and 30 XP.', 'Drei Lampen markieren den Pass. Erledige nach Annahme drei Habits oder Aufgaben und kehre vor Mitternacht für 25 Gold und 30 EP zurück.'),
        t('The lamps burn with every promise kept. I leave at midnight.', 'Jede eingehaltene Zusage nährt ihr Feuer. Um Mitternacht reise ich ab.')
      ],
      questions:[t('Why three lamps?', 'Warum drei Lampen?')]
    },
    inn: {
      name:'Bram', role:t('Innkeeper','Wirt'), position:'0% 0%',
      lines:[
        t('Mind the stool. One leg is shorter than the others. Stew, or have you come to hear a secret?', 'Vorsicht mit dem Hocker. Ein Bein ist kürzer als die anderen. Eintopf oder ein Geheimnis?'),
        t('Roast onions, barley and a pinch of mountain salt. Leave the bowl by the fire when you’re done.', 'Röstzwiebeln, Gerste und eine Prise Bergsalz. Stell die Schale danach einfach ans Feuer.'),
        t('See that nick in the beam? Mira pinned up a bounty with a throwing knife. From the doorway. I’ve hidden the rest of the knives.', 'Die Kerbe im Balken? Mira hat den Steckbrief mit einem Wurfmesser befestigt. Von der Tür aus. Die übrigen Messer hab ich versteckt.')
      ],
      questions:[t('What’s cooking?', 'Was kochst du?'),t('Tell me the secret.', 'Verrat mir das Geheimnis.')]
    },
    rumors: {
      name:'Elin', role:t('Archivist','Archivarin'), position:'100% 0%',
      lines:[
        t('Hold the candle closer. Someone scratched a name out of this ledger. I can still read the marks on the next page.', 'Halt die Kerze näher. Jemand hat einen Namen aus dem Buch gekratzt. Auf der nächsten Seite sieht man noch den Abdruck.'),
        t('Here, beneath the wax.','Hier, unter dem Wachs.')+' '+boss+'. '+hint,
        t('The last keeper signed every page twice. Once in ink, once in lemon juice. Warm the paper and the second story appears.', 'Der letzte Hüter schrieb jede Seite zweimal. Einmal mit Tinte, einmal mit Zitronensaft. Wärme das Papier und die zweite Geschichte erscheint.')
      ],
      questions:[t('Whose name?', 'Welcher Name?'),t('How do you know where to look?', 'Woher weißt du, wo du suchen musst?')]
    },
    jobs: {
      name:'Finn', role:t('Scout','Kundschafter'), position:'0% 100%',
      lines:[
        t('You look like someone who finishes what they start. Want to split the work? I’ll take the north road.', 'Du siehst aus, als würdest du zu Ende bringen, was du anfängst. Teilen wir uns die Arbeit? Ich nehme die Nordstraße.'),
        t('Pick a job from my list. The reward is yours. Just leave me enough daylight to get back for supper.', 'Such dir einen Auftrag aus meiner Liste aus. Die Belohnung gehört dir. Lass mir nur genug Tageslicht, um zum Essen zurück zu sein.'),
        t('My little sister keeps the beacon there. If I’m late, she lights it twice. The whole valley knows when I’ve overslept.', 'Meine kleine Schwester hütet dort das Signalfeuer. Bin ich spät dran, zündet sie es zweimal an. Das ganze Tal weiß, wann ich verschlafen habe.')
      ],
      questions:[t('What needs doing?', 'Was steht an?'),t('Why the north road?', 'Warum die Nordstraße?')]
    },
    travelers: sister ? {
      name:'Nela', role:t('Cartographer','Kartografin'), position:'100% 100%',
      lines:[
        t('Mira is on the mail run. I’m her twin. Have you seen a river that flows uphill?', 'Mira trägt die Post aus. Ich bin ihre Zwillingsschwester. Hast du je einen Fluss bergauf fließen sehen?'),
        t('On my map, right behind the bounty hunter’s last camp. Look at the poster. Do you recognise the tracks?', 'Auf meiner Karte, direkt hinter dem Lager der Kopfgeldjäger. Schau auf den Steckbrief. Erkennst du die Spuren?'),
        t('Mira draws a horse on every map I leave unattended. Look, there’s one in the lake.', 'Mira malt Pferde auf jede Karte, die ich liegen lasse. Sieh mal, da schwimmt eins im See.')
      ],
      questions:[t('Where?', 'Wo denn?'),t('Do you draw together?', 'Zeichnet ihr zusammen?')]
    } : {
      name:'Mira', role:t('Courier','Botin'), position:'100% 100%',
      lines:[
        t('An empty saddle came through the pass this morning. I found this letter in the saddlebag. Still sealed.', 'Heute Morgen kam ein Pferd ohne Reiter über den Pass. In der Satteltasche lag dieser Brief. Noch versiegelt.'),
        t('It’s addressed to whoever brings down the creature on that poster. The seal belongs to the treasury. Good news for your purse.', 'Er ist an denjenigen gerichtet, der das Wesen auf dem Steckbrief besiegt. Das Siegel gehört der Schatzkammer. Gut für deinen Geldbeutel.'),
        t('Bram put her in the stable. She’s eaten three apples and half his apron. I think she’ll be fine.', 'Bram hat sie in den Stall gebracht. Sie hat drei Äpfel und seine halbe Schürze gefressen. Ich denke, sie kommt durch.')
      ],
      questions:[t('Who is it for?', 'Für wen ist er?'),t('Is the horse safe?', 'Geht es dem Pferd gut?')]
    }
  };
  const person = people[guest];
  const add = (question:string, answer:string) => {
    person.questions.push(question);
    person.lines.push(answer);
  };
  if (guest==='rumors') {
    const days = 3 - Date.parse(day)/86400000 % 3;
    add(t('Who’s on the road?', 'Wer ist unterwegs?'),
      t(`The stranger returns in ${days===1?'one day':days+' days'}. Look for three lamps. On Monday, ${weeklyGuest(day)==='Mira'?'Nela':'Mira'} takes the fireside seat.`,
        `In ${days===1?'einem Tag':days+' Tagen'} kommt der Fremde zurück. Achte auf drei Lampen. Am Montag sitzt ${weeklyGuest(day)==='Mira'?'Nela':'Mira'} am Kamin.`));
  }
  if (save.bossWins && (guest==='inn'||guest==='jobs')) {
    const foe = save.bossHistory?.[0]?.name;
    add(t('Did word reach you?', 'Habt ihr es schon gehört?'),
      (foe ? foe+'! ' : '') + (guest==='inn'
        ? t('I rang the bell for your victory. Half the village came running in slippers.', 'Ich habe die Glocke zu deinem Sieg geläutet. Das halbe Dorf kam in Hausschuhen.')
        : t('Thanks to you, my sister crossed the pass alone this morning.', 'Dank dir konnte meine Schwester heute früh allein über den Pass.')));
  }
  if (visits>=2) {
    const secret = {
      inn:t('The crooked stool was my father’s. He cut one leg short so he could hear me sneak down for pie.', 'Der schiefe Hocker gehörte Vater. Er kürzte ein Bein, damit er hörte, wenn ich nachts Kuchen stahl.'),
      jobs:t('I light a third beacon on my way home. It means I brought honey cakes.', 'Auf dem Heimweg entzünde ich ein drittes Feuer. Das heißt, ich bringe Honigkuchen mit.'),
      rumors:t('I know that handwriting. The keeper was my mother.', 'Ich kenne die Handschrift. Die Hüterin war meine Mutter.'),
      travelers:sister?t('I leave one trail off every map. It leads to our childhood hideout.', 'Einen Pfad lasse ich auf jeder Karte aus. Er führt zu unserem alten Versteck.'):t('I keep every letter that finds no home. One day I’ll find them all.', 'Ich bewahre jeden unzustellbaren Brief auf. Eines Tages finde ich alle Empfänger.'),
      stranger:t('I lit the first lamp for someone who never came home.', 'Die erste Lampe brannte für jemanden, der nie heimkehrte.')
    };
    add(t('Just between us?', 'Unter uns?'),secret[guest]);
  }
  if (visits>=4) add(t('Save me a seat?', 'Hältst du mir einen Platz frei?'),
    t('The one by the window. Two cups, like old friends.', 'Den am Fenster. Zwei Tassen, wie unter alten Freunden.'));
  const portrait = guest==='stranger' ? {backgroundImage:'url('+stranger+')',backgroundSize:'cover'} :
    {backgroundImage:'url('+guests+')', backgroundPosition:person.position,filter:sister?'hue-rotate(-18deg) saturate(.74)':undefined,scale:sister?'-1 1':undefined};
  const next = (n:number) => {reveal(false); choose(n); remember(key,n);};
  const hour = new Date().getHours();
  const greeting = hour<5 ? t('Still awake?', 'Noch wach?') : hour<12 ? t('Good morning.', 'Guten Morgen.') :
    hour<18 ? t('Good afternoon.', 'Guten Tag.') : t('Good evening.', 'Guten Abend.');
  const memory = {
    inn:[t('Back for my stew?', 'Wieder Lust auf Eintopf?'),t('Kept my secret?', 'Mein Geheimnis bewahrt?')],
    rumors:[t('I found another name.', 'Ich habe noch einen Namen gefunden.'),t('Bring any lemon juice?', 'Hast du Zitronensaft dabei?')],
    jobs:[t('Ready for the next job?', 'Bereit für den nächsten Auftrag?'),t('My sister sends her regards.', 'Grüße von meiner Schwester.')],
    travelers:[t('I have news about the letter.', 'Es gibt Neues zu dem Brief.'),t('The mare misses you.', 'Die Stute vermisst dich.')],
    stranger:[t('Remember the three lamps?', 'Erinnerst du dich an die drei Lampen?')]
  };
  const progress = save.encounter?.started ? t('The road to '+boss+' is open.', 'Der Weg zu '+boss+' ist frei.') :
    save.bossWins ? t('Word of your victories travels fast.', 'Man erzählt sich von deinen Siegen.') :
    t('Still preparing for your first fight?', 'Noch in der Vorbereitung auf den ersten Kampf?');
  const intro = previous ? (!sister && memory[guest][previous-1]) || t('Good to see you again.', 'Schön, dich wiederzusehen.') : greeting;
  const line = guest==='stranger' && !step && (quest.claimed || !quest.visiting)
    ? t('Our business is done. Safe travels.', 'Unser Handel ist abgeschlossen. Gute Reise.')
    : step ? person.lines[step] : [intro, guest==='jobs' && save.level>=10 ? t('A veteran like you can choose first.', 'Ein Veteran wie du darf zuerst wählen.') :
      guest==='rumors' ? progress : '',person.lines[0]].filter(Boolean).join(' ');
  return <section className="inn-talk" aria-label={person.name}>
    <div className="inn-frame"><div className="inn-face" style={portrait}/></div>
    <button className="inn-exit" aria-label={t('Close','Schließen')} onClick={leave}><X size={18}/></button>
    <div className="inn-lines">
      <div className="merlin-dialogue">
        <div className="merlin-nameplate">
          <span className="merlin-portrait"><span className="inn-face" style={portrait}/></span>
          <span><strong>{person.name}</strong> {person.role}</span>
        </div>
        <DialogueCopy key={step} text={line} onReveal={() => reveal(true)}/>
      </div>
      {ready && <div className="inn-answers">
        {guest==='inn' && <button disabled={task.claimed || (task.accepted && task.progress<task.goal)} onClick={errand}>
          {task.claimed ? t('Daily errand complete', 'Tagesauftrag erledigt')
            : !task.accepted ? t(`Accept · Finish ${task.goal===1?'one habit or task':'two habits or tasks'} by midnight · 10 gold + 15 XP`,`Annehmen · Bis Mitternacht ${task.goal===1?'ein Habit oder To-do':'zwei Habits oder To-dos'} erledigen · 10 Gold + 15 EP`)
            : task.progress===task.goal ? t('Collect 10 gold + 15 XP','10 Gold + 15 EP abholen')
            : t('Habits or tasks by midnight','Habits oder To-dos bis Mitternacht')+' · '+task.progress+'/'+task.goal}
        </button>}
        {guest==='stranger' && quest.visiting && !quest.claimed &&
          <button disabled={quest.accepted && quest.progress<3} onClick={takeQuest}>
            {!quest.accepted?t('Accept quest','Auftrag annehmen'):quest.progress===3?t('Claim reward','Belohnung abholen'):t('Lamps lit','Lampen entzündet')+' · '+quest.progress+'/3'}
          </button>}
        {step===1 && guest==='inn' && <div className="v-body">{children}</div>}
        {step===1 && guest==='jobs' && <button onClick={quests}>{t('Show me the quests.', 'Zeig mir die Aufträge.')}</button>}
        {((step===1 && (guest==='travelers'||guest==='rumors')) || (step===2 && guest==='inn')) &&
          <button onClick={bounty}>{t('Let me see the bounty.', 'Zeig mir den Steckbrief.')}</button>}
        {person.questions.map((q,i) => step!==i+1 && <button key={q} onClick={() => next(i+1)}>{q}</button>)}
        <button onClick={leave}>{t('Until next time.', 'Bis zum nächsten Mal.')}</button>
      </div>}
    </div>
  </section>;
}
