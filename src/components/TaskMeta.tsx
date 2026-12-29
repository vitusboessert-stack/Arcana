import {repeatInterval} from '../engine/todoSchedule';
import { Repeat2 } from 'lucide-react';
import type { HabitItem, TodoItem, HeroSave } from '../types/arcana';
import { inferDomain,today } from '../engine/game';
import { getDomainLabel } from '../i18n/translations';
import { DomainBadgeIcon } from './RewardIcons';
import { TaskPriorityBadge } from './PixelWorkspace';


export function TaskMeta({task,lang,blessed}:{task:HabitItem|TodoItem;lang:HeroSave['language'];blessed:boolean}) {
  const de=lang==='de', domain=task.domain??inferDomain(task.title);
  const schedule='kind' in task?task:task.repeat;
  const streak='kind' in task?task.streak:!task.done && task.dueDate && task.dueDate<today()?0:task.streak??0;
  const rhythm=!schedule?(de?'Einmalig':'Once'):schedule.rhythm==='monthly'?(de?'Monatlich':'Monthly'):
    schedule.rhythm==='every'?(('kind' in task?(de?'Alle ':'Every '):'')+repeatInterval(schedule.everyDays??2,de)):
    schedule.rhythm==='weekdays'?[1,2,3,4,5,6,0].filter(i=>schedule.weekdays.includes(i)).map(i=>
      (de?['So','Mo','Di','Mi','Do','Fr','Sa']:['Su','Mo','Tu','We','Th','Fr','Sa'])[i]).join(' '):(de?'Täglich':'Daily');
  return <>
    <DomainBadgeIcon domain={domain} label={getDomainLabel(domain,lang)}/> ·
    <TaskPriorityBadge priority={task.priority??'B'} label={de?'Priorität':'Priority'}/>
    {schedule && <>· <span className="row-flame"><svg viewBox="0 0 16 18" aria-hidden>
      <path fill="#ff6535" d="M7 0C12 3 13 7 12 9Q14 8 14 5C19 12 14 18 8 18S-3 12 3 5Q3 8 5 9C4 5 9 4 7 0Z"/>
      <path fill="#ffa13d" d="M8 6Q8 9 5 12C3 15 6 18 8 18S14 15 11 11Q11 13 10 13Q11 10 8 6Z"/>
    </svg>{streak}</span></>}
    · {schedule && <Repeat2 aria-hidden/>}<span className="truncate">{rhythm}</span>
    {blessed && <b className="favor-extra shrink-0">✦ +50%</b>}
  </>;
}
