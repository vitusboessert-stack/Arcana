import { memo } from 'react';
import { StreakFlame } from './StreakFlame';
import {repeatInterval} from '../engine/todoSchedule';
import { Repeat2 } from 'lucide-react';
import type { HabitItem, TodoItem, HeroSave } from '../types/arcana';
import { inferDomain,today } from '../engine/game';
import { getDomainLabel } from '../i18n/translations';
import { TaskSkillIcon } from './RewardIcons';
import { TaskPriorityBadge } from './PixelWorkspace';


export function TaskMeta({task,lang,blessed}:{task:HabitItem|TodoItem;lang:HeroSave['language'];blessed:boolean}) {
  const de=lang==='de', domain=task.domain??inferDomain(task.title);
  const schedule='kind' in task?task:task.repeat;
  const streak='kind' in task?task.streak:!task.done && task.dueDate && task.dueDate<today()?0:task.streak??0;
  const rhythm=!schedule?(de?'Einmalig':'Once'):schedule.rhythm==='monthly'?(de?'Monatlich':'Monthly'):
    schedule.rhythm==='every'?(('kind' in task?(de?'Alle ':'Every '):'')+repeatInterval(schedule.everyDays??2,de)):
    schedule.rhythm==='weekdays'?[1,2,3,4,5,6,0].filter(i=>schedule.weekdays.includes(i)).map(i=>
      (de?['So','Mo','Di','Mi','Do','Fr','Sa']:['Su','Mo','Tu','We','Th','Fr','Sa'])[i]).join(' '):(de?'Täglich':'Daily');
  return <MetaContent domain={domain} lang={lang} priority={task.priority ?? 'B'}
    streak={schedule ? streak : undefined} rhythm={rhythm} blessed={blessed} />;
}

// Draft transactions replace task objects. Only compare the visible values.
const MetaContent = memo(function MetaContent({domain, lang, priority, streak, rhythm, blessed}: {
  domain: ReturnType<typeof inferDomain>; lang: HeroSave['language'];
  priority: NonNullable<HabitItem['priority']>; streak?: number; rhythm: string; blessed: boolean;
}) {
  const de = lang === 'de';
  return <>
    <TaskSkillIcon domain={domain} label={getDomainLabel(domain,lang)}/> ·
    <TaskPriorityBadge priority={priority} label={de?'Priorität':'Priority'}/>
    {streak !== undefined && <>· <span className="row-flame"><StreakFlame/>{streak}</span></>}
    · {streak !== undefined && <Repeat2 aria-hidden/>}<span className="truncate">{rhythm}</span>
    {blessed && <b className="favor-extra shrink-0">✦ +50%</b>}
  </>;
});
