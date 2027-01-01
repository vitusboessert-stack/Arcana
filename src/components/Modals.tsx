import {projectFor} from '../engine/questlines';
import {EquipmentDelta} from './EquipmentDelta';
import {parseTodo} from '../engine/todoSchedule';
import {DeadlineField,IconField} from './TaskPickers';
import { HabitArt } from './HabitArt';
import { honors } from '../engine/journeys';
import { avatarLandscape } from '../sprites/paintedBackdrops';
import { AchievementArt } from './AchievementArt';
import './profile-editor.css';
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from 'motion/react';
import { TaskOption, TaskStepFields, StakeFields, useTaskFormExtras } from './TaskFormFields';
import type { TaskFormExtras } from '../types/arcana';
import type { TodoEffort } from '../types/arcana';
import { effortLabels } from './TodoWorkspace';
import { MerlinDialogue } from './MerlinDialogue';
import { ClassSeal } from './ClassSeal';
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { Check, ChevronLeft, ChevronRight, Lock, Dices, X } from 'lucide-react';
import { FilledIcon, type FilledIconName } from './FilledIcon';
import {
  AVATAR_BACKDROPS, LEGACY_BACKDROP_COUNT, AVATAR_DEFAULT,
  AVATAR_OPTIONS,
  avatarHairAvailable,
  isAvatarBackdropAvailable,
  CLASS_COLORS,
  CLASSES,
  COSMETICS,
  getPetRarityStyle,
  HOME_TROPHIES,
  ITEMS,
  LIFE_DOMAINS,
  PALETTES,
  PRIORITY_CONFIG,
  RANKS,
  WORLD_MAPS,
  WORLD_REGIONS,
  type AvatarConfig,
  type ClassName,
  type EquipSlot,
  type HabitItem,
  type HabitKind,
  type HabitRhythm,
  type HeroSave,
  type LifeDomain,
  type RankDef,
  type TaskPriority,
  type TimeOfDay,
  type TodoItem,
  type WorldMapId,
} from '../types/arcana';
import {
  getBossMechanicInfo,
  getCurrentBossDef,
  getRankBonuses,
  getRankProgress,
  getRankSlipPenalty,
  getSkillTreeBonuses,
  getStoryArcDef,
  inferDomain,
  isGearAllowedForClass,
  isHabitDue,
  today,
  type DayResolutionSummary,
} from '../engine/game';
import { getDomainLabel, getT, getTimeOfDayLabel } from '../i18n/translations';
import { AvatarAttributeIcon, BossSprite, GearIcon, HeroAvatar, MerlinAvatar } from './PixelSprite';
import { RankEmblem } from './RankBadgeArt';
import { FormattedRewardText, RewardList, RewardValue } from './RewardIcons';

export type ActiveModal =
  | { type: 'habit-complete'; habit: HabitItem }
  | { type: 'habit-add' }
  | { type: 'habit-edit'; habit: HabitItem }
  | { type: 'todo-add' }
  | { type: 'todo-edit'; todo: TodoItem }
  | { type: 'avatar-edit' }
  | { type: 'equip-select'; slot: EquipSlot }
  | { type: 'class-switch' }
  | { type: 'resolve-preview' }
  | { type: 'resolution-summary'; summary: DayResolutionSummary }
  | { type: 'rank-detail' }
  | { type: 'rank-up'; rankIndex: number }
  | { type: 'story-cutscene'; arcId: WorldMapId; stageId?: string; mode: 'stage' | 'victory' }
  | { type: 'inventory' }
  | { type: 'confirm-reset' }
  | null;

interface ModalsProps {
  modal: ActiveModal;
  save: HeroSave;
  onClose: () => void;
  onCreateHabit: (
    title: string,
    kind: HabitKind,
    rhythm: HabitRhythm,
    everyDays: number,
    weekdays: number[],
    priority: TaskPriority,
    domain: LifeDomain,
    timeOfDay: TimeOfDay,
    minimalGoal: string, extras: TaskFormExtras
  ) => void;
  onUpdateHabit: (
    id: string,
    title: string,
    kind: HabitKind,
    rhythm: HabitRhythm,
    everyDays: number,
    weekdays: number[],
    priority: TaskPriority,
    domain: LifeDomain,
    timeOfDay: TimeOfDay,
    minimalGoal: string, extras: TaskFormExtras
  ) => void;
  onCompleteHabit: (id: string, mode: 'full' | 'minimal') => void;
  onDeleteHabit: (id: string) => void;
  onCreateTodo: (title: string, dueDate: string, priority: TaskPriority, domain: LifeDomain, timeOfDay: TimeOfDay, effort: TodoEffort, extras: TaskFormExtras) => void;
  onUpdateTodo: (id: string, title: string, dueDate: string, priority: TaskPriority, domain: LifeDomain, timeOfDay: TimeOfDay, effort: TodoEffort, extras: TaskFormExtras) => void;
  onDeleteTodo: (id: string) => void;
  onSaveAvatar: (avatar: AvatarConfig, title: HeroSave['journeyTitle']) => void;
  onViewProfile: () => void;
  onEquipItem: (itemId: string) => void;
  onUnequipSlot: (slot: EquipSlot) => void;
  onGoMarket: () => void;
  onSwitchClass: (cls: ClassName) => void;
  onConfirmResolveDay: () => void;
  onConfirmResetGame: () => void;
  onOpenRankDetail?: () => void;
  onOpenCutscene?: (arcId: WorldMapId, stageId?: string, mode?: 'stage' | 'victory') => void;
  onToggleInventoryItem?: (itemId: string, currentlyEquipped: boolean, slot: EquipSlot) => void;
  onActivateCosmetic?: (id: string) => void;
  onOpenPets?: () => void;
}

const WEEKDAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function Modals(props: ModalsProps) {
  const { modal } = props;
  const key = modal?.type === 'avatar-edit' || modal?.type === 'habit-add' || modal?.type === 'todo-add' ? modal.type : 'other';
  return (
    <AnimatePresence>
      {modal && <ModalContent key={key} {...props} />}
    </AnimatePresence>
  );
}

import { enableSheetDrag } from './sheetDrag';
function ModalContent(props: ModalsProps) {
  const { modal, save } = props;
  function onClose() {
    if (panel.current?.querySelector('[data-unsaved=true]') && !confirm(save.language === 'de' ? 'Ungespeicherte Änderungen verwerfen?' : 'Discard unsaved changes?')) return false;
    props.onClose();
  }
  const isPresent = useIsPresent();
  const reduceMotion = useReducedMotion();
  const panel = useRef<HTMLDivElement>(null);
  const requestClose = useRef(onClose);
  useLayoutEffect(() => { requestClose.current = onClose; });
  useLayoutEffect(() => {
    if (panel.current?.matches('.avatar-edit-sheet, .task-create-sheet'))
      return enableSheetDrag(panel.current, () => requestClose.current());
  }, [modal?.type]);
  if (!modal) return null;
  const animateSheet = !reduceMotion && (modal.type.endsWith('-edit') || modal.type === 'habit-add' || modal.type === 'todo-add');
  const lang = save.language || 'en';
  const t = getT(lang);
  const isTaskCreate = modal.type === 'habit-add' || modal.type === 'todo-add' || modal.type === 'habit-edit' || modal.type === 'todo-edit';
  const isAvatarEdit = modal.type === 'avatar-edit';
  const isRankView = modal.type === 'rank-detail' || modal.type === 'rank-up' || modal.type === 'story-cutscene';

  return (
    <motion.div
      inert={!isPresent}
      initial={reduceMotion ? false : { opacity: 0 }}
      animate={reduceMotion ? undefined : { opacity: 1 }}
      exit={reduceMotion ? undefined : { opacity: 0, transition: { duration: .18 } }}
      transition={animateSheet ? { duration: .20 } : undefined}
      className={`fixed inset-0 z-50 grid bg-black/80 backdrop-blur-md ${isTaskCreate ? 'task-create-overlay' : isAvatarEdit ? 'avatar-edit-overlay' : 'place-items-center p-3 sm:p-4'}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={reduceMotion ? false : animateSheet ? { y: '100%' } : {scale:.97,y:10}}
        animate={reduceMotion ? undefined : { y: 0, scale: 1 }}
        exit={reduceMotion ? undefined : animateSheet ? { y: '100%', transition: { duration: Number(panel.current?.dataset.releaseMs || 210) / 1000, ease: [.4, 0, 1, 1] } } : {scale:.97,y:10,transition:{duration:.17}}}
        transition={animateSheet ? { duration: .28, ease: [.22, .82, .32, 1] } : undefined}
        ref={panel}
        role="dialog"
        aria-modal="true"

        className={`arcana-modal arcana-scroll ${isAvatarEdit ? 'avatar-edit-sheet' : 'max-h-[92dvh]'} w-full overflow-y-auto ui-card-radius border shadow-2xl ${
          isTaskCreate
            ? modal.type.endsWith('-edit') ? 'task-create-sheet task-edit-sheet' : 'task-create-sheet'
            : isRankView
            ? 'max-w-lg border-white/[0.08] bg-[#09090c] ui-card-padding'
            : 'max-w-2xl border-white/[0.1] bg-[#18181b] ui-card-padding'
        }`}
      >
        {modal.type === 'habit-complete' && (
          <section>
            <ModalHeader title={modal.habit.title} onClose={onClose} />
            <div className="grid gap-2">
              <button type="button" onClick={() => props.onCompleteHabit(modal.habit.id, 'full')}
                className="min-h-11 rounded-xl bg-[#f5f5f7] px-4 text-sm font-bold text-[#141416]">
                {lang === 'de' ? 'Vollständig' : 'Full goal'}
              </button>
              <button type="button" onClick={() => props.onCompleteHabit(modal.habit.id, 'minimal')}
                className="min-h-11 rounded-xl border border-white/15 bg-[#2c2536] px-4 py-2 text-sm text-white">
                <span className="block font-bold">{lang === 'de' ? 'Minimalziel' : 'Minimum goal'}</span>
                {modal.habit.minimalGoal}
              </button>
            </div>
          </section>
        )}

        {modal.type === 'habit-add' && (
          <HabitFormModal
            save={save}
            lang={lang}
            titleText={t.newHabit}
            submitLabel={lang === 'de' ? 'Gewohnheit erstellen' : 'Create Habit'}
            onClose={onClose}
            onSubmit={(title, kind, rhythm, everyDays, weekdays, priority, domain, timeOfDay, minimalGoal, extras) =>
              props.onCreateHabit(title, kind, rhythm, everyDays, weekdays, priority, domain, timeOfDay, minimalGoal, extras)
            }
          />
        )}

        {modal.type === 'habit-edit' && (
          <HabitFormModal
            save={save}
            lang={lang}
            titleText={lang === 'de' ? 'Gewohnheit bearbeiten' : 'Edit Habit'}
            submitLabel={t.saveChanges}
            initialHabit={modal.habit}
            onClose={onClose}
            onDelete={() => props.onDeleteHabit(modal.habit.id)}
            onSubmit={(title, kind, rhythm, everyDays, weekdays, priority, domain, timeOfDay, minimalGoal, extras) =>
              props.onUpdateHabit(modal.habit.id, title, kind, rhythm, everyDays, weekdays, priority, domain, timeOfDay, minimalGoal, extras)
            }
          />
        )}

        {modal.type === 'todo-add' && (
          <TodoFormModal
            save={save}
            lang={lang}
            titleText={t.newTodo}
            submitLabel={lang === 'de' ? 'Aufgabe hinzufügen' : 'Add To-Do'}
            onClose={onClose}
            onSubmit={props.onCreateTodo}
          />
        )}

        {modal.type === 'todo-edit' && (
          <TodoFormModal
            save={save}
            lang={lang}
            titleText={lang === 'de' ? 'Aufgabe bearbeiten' : 'Edit To-Do'}
            submitLabel={t.saveChanges}
            initialTodo={modal.todo}
            onClose={onClose}
            onDelete={() => props.onDeleteTodo(modal.todo.id)}
            onSubmit={(title, due, priority, domain, timeOfDay, effort, extras) =>
              props.onUpdateTodo(modal.todo.id, title, due, priority, domain, timeOfDay, effort, extras)
            }
          />
        )}

        {modal.type === 'avatar-edit' && (
          <AvatarEditModal save={save} onClose={onClose} onView={props.onViewProfile} onSave={props.onSaveAvatar} />
        )}

        {modal.type === 'equip-select' && (
          <EquipSelectModal
            save={save}
            slot={modal.slot}
            onClose={onClose}
            onEquip={props.onEquipItem}
            onUnequip={() => props.onUnequipSlot(modal.slot)}
            onGoMarket={props.onGoMarket}
          />
        )}

        {modal.type === 'class-switch' && (
          <ClassSwitchModal save={save} onClose={onClose} onSwitch={props.onSwitchClass} />
        )}



        {modal.type === 'resolve-preview' && (
          <ResolvePreviewModal save={save} onClose={onClose} onConfirm={props.onConfirmResolveDay} />
        )}

        {modal.type === 'resolution-summary' && (
          <ResolutionSummaryModal
            lang={lang}
            summary={modal.summary}
            onClose={onClose}
            onOpenRankDetail={props.onOpenRankDetail}
            onOpenCutscene={props.onOpenCutscene}
          />
        )}

        {modal.type === 'rank-detail' && (
          <RankDetailModal save={save} onClose={onClose} />
        )}

        {modal.type === 'rank-up' && (
          <RankUpModal
            save={save}
            rankIndex={modal.rankIndex}
            onClose={onClose}
            onViewRank={props.onOpenRankDetail}
          />
        )}

        {modal.type === 'story-cutscene' && (
          <MerlinCutsceneModal
            save={save}
            arcId={modal.arcId}
            stageId={modal.stageId}
            mode={modal.mode}
            onClose={onClose}
          />
        )}

        {modal.type === 'inventory' && (
          <InventoryModal
            save={save}
            onClose={onClose}
            onToggleItem={(itemId, currentlyEquipped, slot) => {
              if (props.onToggleInventoryItem) {
                props.onToggleInventoryItem(itemId, currentlyEquipped, slot);
              } else if (currentlyEquipped) {
                props.onUnequipSlot(slot);
              } else {
                props.onEquipItem(itemId);
              }
            }}
            onActivateCosmetic={props.onActivateCosmetic}
            onOpenPets={props.onOpenPets}
            onGoMarket={props.onGoMarket}
          />
        )}

        {modal.type === 'confirm-reset' && (
          <div>
            <ModalHeader title={t.resetProgress} onClose={onClose} />
            <p className="text-sm leading-relaxed text-secondary">
              {lang === 'de'
                ? 'Dadurch werden Held, Gewohnheiten, Pets, Ausrüstung und Hausdaten dauerhaft aus diesem Browser gelöscht. Erstelle bei Bedarf vorher ein JSON-Backup.'
                : 'This permanently deletes your current hero, habits, pets, gear, and sanctuary data from this browser. Consider exporting a JSON backup first.'}
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[40px] rounded-full border border-white/[0.08] bg-[#202024] px-6 py-2 text-xs font-semibold text-[#f5f5f7] hover:bg-[#2a2a30]"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                onClick={props.onConfirmResetGame}
                className="min-h-[40px] rounded-full bg-[#ff453a] px-6 py-2 text-xs font-semibold text-white hover:bg-[#ff5b52]"
              >
                {lang === 'de' ? 'Spielstand löschen' : 'Delete Save'}
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

function ModalHeader({ title, onClose }: { title: string; onClose: () => void }) {
  return (
    <div className="mb-6 flex items-center justify-between gap-4 border-b border-white/[0.07] pb-3">
      <h2 className="ui-card-title tracking-[-0.01em] text-[#f5f5f7]">{title}</h2>
      <button
        type="button"
        onClick={onClose}
        data-sheet-close aria-label={document.documentElement.lang==='de'?'Schließen':'Close'}
        className="ui-icon-control ui-touch grid place-items-center text-secondary hover:text-[#f5f5f7]"
      >
        <X/>
      </button>
    </div>
  );
}

function TaskCreateHeader({ title, onClose }: { title: string; onClose: () => void }) {
  return (
    <header className="task-create-header">
      <span className="task-create-grabber" aria-hidden="true" />
      <button type="button" className="task-create-close" data-sheet-close aria-label={document.documentElement.lang==='de'?'Schließen':'Close'} onClick={onClose}>
        <X size={20} aria-hidden="true" />
      </button>
      <h2>{title}</h2>
    </header>
  );
}

function TaskTitle({ id, de, value, maxLength, onChange }: {
  id: string;
  de: boolean;
  value: string;
  maxLength: number;
  onChange: (title: string) => void;
}) {
  const field = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const element = field.current!;
    const fit = () => {
      element.style.height = 'auto';
      element.style.height = element.scrollHeight + 'px';
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [value]);

  const label = de ? 'Titel' : 'Title';
  return (
    <textarea ref={field} className="task-form-title" id={id} rows={1}
      aria-label={label} placeholder={label} required maxLength={maxLength}
      value={value} enterKeyHint="done"
      onChange={event => onChange(event.target.value.replace(/[\r\n]+/g, ' '))}
      onKeyDown={event => {
        if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;
        event.preventDefault();
        event.currentTarget.form?.requestSubmit();
      }} />
  );
}

function HabitFormModal({
  save,
  lang,
  titleText,
  submitLabel,
  initialHabit,
  onClose,
  onDelete,
  onSubmit,
}: {
  save: HeroSave;
  lang: 'en' | 'de';
  titleText: string;
  submitLabel: string;
  initialHabit?: HabitItem;
  onClose: () => void;
  onDelete?: () => void;
  onSubmit: (
    title: string,
    kind: HabitKind,
    rhythm: HabitRhythm,
    everyDays: number,
    weekdays: number[],
    priority: TaskPriority,
    domain: LifeDomain,
    timeOfDay: TimeOfDay,
    minimalGoal: string, extras: TaskFormExtras
  ) => void;
}) {
  const t = getT(lang);
  const [title, setTitle] = useState(initialHabit?.title || '');
  const [minimalGoal, setMinimalGoal] = useState(initialHabit?.minimalGoal || '');
  const [kind, setKind] = useState<HabitKind>(initialHabit?.kind || 'good');
  const [rhythm, setRhythm] = useState<HabitRhythm>(initialHabit?.rhythm || 'daily');
  const [everyDays, setEveryDays] = useState(initialHabit?.everyDays || 3);
  const [weekdays, setWeekdays] = useState<number[]>(
    initialHabit?.weekdays?.length ? initialHabit.weekdays : [1, 2, 3, 4, 5]
  );
  const [priority, setPriority] = useState<TaskPriority>(initialHabit?.priority ?? (save.journey?.effort === 0 ? 'C' : save.journey?.effort === 2 ? 'A' : 'B'));
  const [domain, setDomain] = useState<LifeDomain>(
    initialHabit?.domain || inferDomain(initialHabit?.title || '')
  );
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>(initialHabit?.timeOfDay || 'any');
  const [domainManual, setDomainManual] = useState(Boolean(initialHabit?.domain));
  const [error, setError] = useState('');

  const de = lang === 'de';
  const fields = useTaskFormExtras(initialHabit);
  const draft = JSON.stringify([title,priority,domain,timeOfDay,minimalGoal,kind,rhythm,everyDays,weekdays,fields]);
  const original = useRef(draft);

  return (
    <div className="task-form" data-unsaved={draft !== original.current}>
      <TaskCreateHeader title={titleText} onClose={onClose} />
      <form className="space-y-4" onSubmit={event => {
        event.preventDefault();
        if (!title.trim()) return;
        if (rhythm === 'weekdays' && !weekdays.length) {
          setError(de ? 'Mindestens einen Wochentag wählen.' : 'Select at least one weekday.');
          return;
        }
        onSubmit(title.trim(), kind, rhythm, everyDays, weekdays, priority, domain, timeOfDay,
          kind === 'good' ? minimalGoal.trim() : '', fields.data());
      }}>
        <div className="task-create-intro">
          <div className="task-title-row">
            <IconField value={fields.icon} onChange={fields.setIcon} de={de}>
              <HabitArt title={title} domain={domain}/>
            </IconField>
          <TaskTitle id="habit-title" de={de} value={title} maxLength={70} onChange={next => {
            setTitle(next);
            if (!domainManual) setDomain(inferDomain(next));
          }} />
          </div>
          <input className="task-form-description" aria-label={de ? 'Beschreibung' : 'Description'}
            placeholder={de ? 'Beschreibung hinzufügen' : 'Add a description'} maxLength={240}
            value={fields.description} onChange={event => fields.setDescription(event.target.value)} />
          {kind === 'good' && <input className="task-form-description" aria-label={de ? 'Minimalziel' : 'Minimum goal'}
            placeholder={de ? 'Minimalziel (optional)' : 'Minimum goal (optional)'} maxLength={70}
            value={minimalGoal} onChange={event => setMinimalGoal(event.target.value)} />}
          <TaskStepFields fields={fields} de={de} />
        </div>
        {error && <p role="alert" className="text-xs text-[#ff6961]">{error}</p>}
        <div className="task-create-options">
          <TaskOption label={de ? 'Art' : 'Type'}>
            <select value={kind} disabled={Boolean(initialHabit?.stake)} onChange={event => setKind(event.target.value as HabitKind)}>
              <option value="good">{de ? 'Aufbauen' : 'Build a habit'}</option>
              <option value="bad">{de ? 'Ablegen' : 'Break a habit'}</option>
            </select>
          </TaskOption>
        <TaskOption label={de ? 'Zeit' : 'Time'}>
          <select value={timeOfDay} onChange={event => setTimeOfDay(event.target.value as TimeOfDay)}>
            {(['morning', 'day', 'evening', 'any'] as const).map(slot => <option key={slot} value={slot}>{getTimeOfDayLabel(slot, lang)}</option>)}
          </select>
        </TaskOption>
        <TaskOption label={de ? 'Trainiert' : 'Trains'}>
          <select value={domain} onChange={event => { setDomain(event.target.value as LifeDomain); setDomainManual(true); }}>
            {LIFE_DOMAINS.map(item => <option key={item} value={item}>{getDomainLabel(item, lang)}</option>)}
          </select>
        </TaskOption>
        <PriorityPicker de={de} value={priority} onChange={setPriority} />
          <RepeatFields de={de} rhythm={rhythm} everyDays={everyDays} weekdays={weekdays}
            setEveryDays={setEveryDays} setWeekdays={setWeekdays} locked={!!initialHabit?.stake}
            setRhythm={value=>{if(value!=='none') setRhythm(value)}}/>
          <StakeFields fields={fields} save={save} de={de} editable={!initialHabit?.doneDates.includes(today()) && !initialHabit?.slips.includes(today())} initial={initialHabit?.stake} />
        </div>
        {onDelete && <button className="task-form-delete" type="button" onClick={onDelete}>{t.deleteHabit}</button>}
        <button type="submit"><Check size={17} aria-hidden="true" />{submitLabel}</button>
      </form>
    </div>
  );
}

function PriorityPicker({de,value,onChange}: {
  de:boolean; value:TaskPriority; onChange:(priority:TaskPriority)=>void;
}) {
  const label=de?'Priorität':'Priority';
  return <div className="task-option-row">
    <span>{label}</span>
    <div className="priority-picker" role="radiogroup" aria-label={label}>
      {(['A','B','C'] as const).map(grade=>{
        const {color,bg,xpMult}=PRIORITY_CONFIG[grade];
        const hint=grade+' · '+xpMult.toLocaleString(de?'de':'en')+'× XP';
        return <label key={grade} title={hint} style={{color}}>
          <input type="radio" name="priority" value={grade} checked={value===grade}
            aria-label={hint} onChange={()=>onChange(grade)}/>
          <span style={{backgroundColor:value===grade?bg:undefined}}>{grade}</span>
        </label>;
      })}
    </div>
  </div>;
}

function RepeatFields({de,rhythm,setRhythm,everyDays,setEveryDays,weekdays,setWeekdays,locked=false,optional=false}:{
  de:boolean; rhythm:HabitRhythm|'none'; setRhythm:(value:HabitRhythm|'none')=>void;
  everyDays:number; setEveryDays:(value:number)=>void; weekdays:number[]; setWeekdays:(value:number[])=>void;
  locked?:boolean; optional?:boolean;
}) {
  const lang=de?'de':'en';
  return <>
          <TaskOption label={de ? 'Wiederholen' : 'Repeat'}>
            <select value={rhythm} disabled={locked} onChange={event => setRhythm(event.target.value as HabitRhythm | "none")}>
              {optional && <option value="none">{de?'Nie':'Never'}</option>}
              <option value="daily">{de ? 'Täglich' : 'Daily'}</option><option value="every">{de ? 'Alle N Tage' : 'Every N days'}</option>
              <option value="monthly">{de ? 'Monatlich' : 'Monthly'}</option><option value="weekdays">{de ? 'Wochentage' : 'Weekdays'}</option>
            </select>
          </TaskOption>
          {rhythm === 'every' && <TaskOption label={de ? 'Tage' : 'Days'}>
            <input type="number" min={2} max={7} required value={everyDays} disabled={locked}
              onChange={event => setEveryDays(Number(event.target.value))} />
          </TaskOption>}
          {rhythm === 'weekdays' && <TaskOption label={de ? 'Wochentage' : 'Weekdays'}>
            <select required multiple value={weekdays.map(String)} disabled={locked}
              onChange={event => setWeekdays(Array.from(event.target.selectedOptions, option => Number(option.value)))}>
              {WEEKDAY_NAMES.map((day, index) => <option key={day} value={index}>{new Intl.DateTimeFormat(lang, { weekday: 'short' }).format(new Date(2026, 0, 4 + index))}</option>)}
            </select>
          </TaskOption>}
  </>;
}

function TodoFormModal({
  save,
  lang,
  titleText,
  submitLabel,
  initialTodo,
  onClose,
  onDelete,
  onSubmit,
}: {
  save: HeroSave;
  lang: 'en' | 'de';
  titleText: string;
  submitLabel: string;
  initialTodo?: TodoItem;
  onClose: () => void;
  onDelete?: () => void;
  onSubmit: (title: string, dueDate: string, priority: TaskPriority, domain: LifeDomain, timeOfDay: TimeOfDay, effort: TodoEffort, extras: TaskFormExtras) => void;
}) {
  const [title, setTitle] = useState(initialTodo?.title || '');
  const [effort, setEffort] = useState<TodoEffort>(initialTodo?.effort ?? 'varies');
  const [dueDate, setDueDate] = useState(initialTodo?.dueDate || '');
  const [dueTime,setDueTime]=useState(initialTodo?.dueTime||'');
  const [rhythm,setRhythm]=useState<HabitRhythm|'none'>(initialTodo?.repeat?.rhythm??'none');
  const [everyDays,setEveryDays]=useState(initialTodo?.repeat?.everyDays??3);
  const [weekdays,setWeekdays]=useState(initialTodo?.repeat?.weekdays??[1,2,3,4,5]);
  const parsed=parseTodo(!initialTodo || title!==initialTodo.title ? title : '');
  const dateToken=initialTodo?.stake ? '' : parsed.dateToken||'';
  const dateValue=dateToken?parsed.date:dueDate;
  const timeValue=parsed.time||dueTime;
  const strip=(text:string,token:string)=>text.replace(token,'').replace(/\s+/g,' ').trim();
  const cleanTitle=strip(strip(title,dateToken),parsed.timeToken);
  const [priority, setPriority] = useState<TaskPriority>(initialTodo?.priority || 'B');
  const [domain, setDomain] = useState<LifeDomain>(
    initialTodo?.domain || inferDomain(initialTodo?.title || '')
  );
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>(initialTodo?.timeOfDay || 'any');
  const [domainManual, setDomainManual] = useState(Boolean(initialTodo?.domain));

  const de = lang === 'de';
  const fields = useTaskFormExtras(initialTodo);
  const draft = JSON.stringify([title,priority,domain,timeOfDay,effort,dueDate,dueTime,rhythm,everyDays,weekdays,fields]);
  const original = useRef(draft);

  return (
    <div className="task-form" data-unsaved={draft !== original.current}>
      <TaskCreateHeader title={titleText} onClose={onClose} />
      <form className="space-y-4" onSubmit={event => {
        event.preventDefault();
        if (!cleanTitle) return;
        const deadline=dateValue || (timeValue || rhythm!=='none' ? today() : '');
        const repeat=rhythm==='none'?undefined:{rhythm,everyDays,weekdays,
          anchor:initialTodo?.dueDate===deadline ? initialTodo.repeat?.anchor : undefined};
        onSubmit(cleanTitle, deadline, priority, domain, timeOfDay, effort,
          {...fields.data(),repeat,dueTime:timeValue||undefined});
      }}>
        <div className="task-create-intro">
          <div className="task-title-row">
            <IconField value={fields.icon} onChange={fields.setIcon} de={de}>
              <HabitArt title={title} domain={domain}/>
            </IconField>
          <TaskTitle id="todo-title" de={de} value={title} maxLength={90} onChange={next => {
            setTitle(next);
            if (!domainManual) setDomain(inferDomain(next));
          }} />
          </div>
          {(dateToken || parsed.timeToken) && <div className="todo-tokens">
            {[dateToken,parsed.timeToken].filter(Boolean).map(token=><button type="button" key={token}
              aria-label={(de?'Entfernen':'Remove')+' '+token}
              onClick={()=>setTitle(strip(title,token))}>{token} ×</button>)}
          </div>}
          <input className="task-form-description" aria-label={de ? 'Beschreibung' : 'Description'}
            placeholder={de ? 'Beschreibung hinzufügen' : 'Add a description'} maxLength={240}
            value={fields.description} onChange={event => fields.setDescription(event.target.value)} />
          <TaskStepFields fields={fields} de={de} />
        </div>
        <div className="task-create-options">
        <TaskOption label={de ? 'Zeit' : 'Time'}>
          <select value={timeOfDay} onChange={event => setTimeOfDay(event.target.value as TimeOfDay)}>
            {(['morning', 'day', 'evening', 'any'] as const).map(slot => <option key={slot} value={slot}>{getTimeOfDayLabel(slot, lang)}</option>)}
          </select>
        </TaskOption>
        <TaskOption label={de ? 'Trainiert' : 'Trains'}>
          <select value={domain} onChange={event => { setDomain(event.target.value as LifeDomain); setDomainManual(true); }}>
            {LIFE_DOMAINS.map(item => <option key={item} value={item}>{getDomainLabel(item, lang)}</option>)}
          </select>
        </TaskOption>
        <PriorityPicker de={de} value={priority} onChange={setPriority} />
          <TaskOption label={de ? 'Aufwand' : 'Effort'}>
            <select value={effort} onChange={event => setEffort(event.target.value as TodoEffort)}>
              {Object.entries(effortLabels).map(([key, label]) => <option key={key} value={key}>{label[de ? 0 : 1]}</option>)}
            </select>
          </TaskOption>
          {!initialTodo?.chainId && !(initialTodo && projectFor(save,initialTodo.id)) && <RepeatFields optional de={de} rhythm={rhythm} everyDays={everyDays} weekdays={weekdays}
            setEveryDays={setEveryDays} setWeekdays={setWeekdays} setRhythm={setRhythm} locked={!!initialTodo?.done}/>}
          <TaskOption label={de ? 'Frist' : 'Deadline'}>
            <DeadlineField de={de} value={dateValue} disabled={Boolean(initialTodo?.stake)} onChange={day => {
              if(dateToken) setTitle(strip(title,dateToken));
              setDueDate(day);
            }} />
          </TaskOption>
          <TaskOption label={de?'Uhrzeit':'Due time'}>
            <input type="time" value={timeValue} onChange={event=>{
              if(parsed.timeToken) setTitle(strip(title,parsed.timeToken));
              setDueTime(event.target.value);
            }}/>
          </TaskOption>
          <StakeFields fields={fields} save={save} de={de} editable={!initialTodo?.done} initial={initialTodo?.stake} />
        </div>
        {onDelete && <button className="task-form-delete" type="button" onClick={onDelete}>{de ? 'Aufgabe löschen' : 'Delete To-Do'}</button>}
        <button type="submit" disabled={!cleanTitle}><Check size={17} aria-hidden="true" />{submitLabel}</button>
      </form>
    </div>
  );
}

type AppearanceAttribute = { key: keyof AvatarConfig; label: string; icon: FilledIconName; isSwatch?: boolean };

const GRID_ATTRIBUTES: { title: string; attrs: AppearanceAttribute[] }[] = [
  { title: 'Face', attrs: [
    { key: 'skin', label: 'Skin', icon: 'userround', isSwatch: true },
    { key: 'eyes', label: 'Eye Style', icon: 'eye' },
    { key: 'eyeColor', label: 'Eye Color', icon: 'palette', isSwatch: true },
    { key: 'glasses', label: 'Eyewear', icon: 'glasses' },
  ] },
  { title: 'Hair', attrs: [
    { key: 'hair', label: 'Hair Style', icon: 'scissors' },
    { key: 'hairColor', label: 'Hair Color', icon: 'palette', isSwatch: true },
    { key: 'beard', label: 'Beard', icon: 'beard' },
  ] },
  { title: 'Outfit', attrs: [
    { key: 'top', label: 'Shirt / Suit', icon: 'shirt' },
    { key: 'pants', label: 'Pants', icon: 'pants' },
    { key: 'accessory', label: 'Extras', icon: 'gem' },
    { key: 'bg', label: 'Background', icon: 'image' },
  ] },
];

function getGridSwatchHex(key: keyof AvatarConfig, idx: number): string {
  if (key === 'skin') return PALETTES.skin[idx % PALETTES.skin.length];
  if (key === 'hairColor') return PALETTES.hair[idx % PALETTES.hair.length];
  if (key === 'eyeColor') return PALETTES.eye[idx % PALETTES.eye.length];
  return '#666';
}

function AvatarEditModal({ save, onClose, onSave, onView }: {
  save: HeroSave;
  onClose: () => void;
  onSave: ModalsProps['onSaveAvatar'];
  onView: () => void;
}) {
  const de = save.language === 'de';
  const [page, setPage] = useState<'menu' | 'appearance' | 'title' | 'background'>('menu');
  const [draft, setDraft] = useState({ ...AVATAR_DEFAULT, ...save.avatar });
  const [attr, setAttr] = useState<keyof AvatarConfig>('skin');
  const [gear, setGear] = useState(false);
  const attrs = GRID_ATTRIBUTES.flatMap(group => group.attrs).filter(a => a.key !== 'bg');
  const current = attrs.find(a => a.key === attr)!;
  const colors = { eyes: 'eyeColor', hair: 'hairColor' } as const;
  const base = attr === 'eyeColor' ? 'eyes' : attr === 'hairColor' ? 'hair' : attr;
  const color = base === 'eyes' || base === 'hair' ? colors[base] : undefined;
  const labels = {
    menu: de ? 'Profil' : 'Profile', appearance: de ? 'Aussehen' : 'Appearance',
    title: de ? 'Titel' : 'Title', background: de ? 'Hintergrund' : 'Background',
  };
  const none = de ? 'Kein Titel' : 'No title';
  const owned = (idx: number) => isAvatarBackdropAvailable(idx, save.ownedBackdrops);
  const dirty = JSON.stringify(draft) !== JSON.stringify({...AVATAR_DEFAULT, ...save.avatar});
  const back = () => {
    if (dirty && !confirm(de ? 'Ungespeicherte Änderungen verwerfen?' : 'Discard unsaved changes?')) return;
    setDraft({ ...AVATAR_DEFAULT, ...save.avatar });
    setPage('menu');
  };
  function randomize() {
    const next = { ...draft };
    for (const {key} of attrs) {
      const choices = AVATAR_OPTIONS[key].flatMap((_, i) => key === 'hair' && !avatarHairAvailable(i) ? [] : [i]);
      next[key] = choices[Math.floor(Math.random() * choices.length)];
    }
    setDraft(next);
    setGear(false);
  }
  const heading = <header>
    {page !== 'menu' && <button aria-label={de ? 'Zurück' : 'Back'} onClick={back}><ChevronLeft size={19}/></button>}
    <h2>{labels[page]}</h2>
    {page === 'appearance' && <button onClick={randomize} aria-label="Randomize"><Dices size={17}/></button>}
    <button data-sheet-close aria-label={de ? 'Schließen' : 'Close'} onClick={onClose}><X size={18}/></button>
  </header>;
  return <div data-unsaved={dirty} className={'profile-editor pe-' + page}>
    {page === "appearance" && <img className="pe-landscape" src={avatarLandscape(draft.bg)} alt="" />}
    <div className="pe-grip"/>
    {heading}
    {page === 'menu' && <>
      <p className="pe-label">{de ? 'Anpassen' : 'Customize'}</p>
      <div className="pe-list">
        {(['appearance','title','background'] as const).map(key =>
          <button key={key} onClick={() => setPage(key)}>
            <span className="pe-thumb">
              {key === 'appearance' ? <HeroAvatar avatar={save.avatar} className={save.className} headAndShoulders plainPortrait classNameWrapper="size-full"/> :
                key === 'title' ? <AchievementArt id="legendary-lvl20"/> : <img src={avatarLandscape(save.avatar.bg)} alt=""/>}
            </span>
            <span>{labels[key]}<small>{key === 'appearance' ? (de ? 'Deinen Look ändern' : 'Customize your look') :
              key === 'title' ? (save.journeyTitle ? honors[save.journeyTitle] : none) : AVATAR_OPTIONS.bg[save.avatar.bg]}</small></span>
            <ChevronRight size={16}/>
          </button>)}
      </div>
      <button className="pe-primary" onClick={onView}>{de ? 'Profil ansehen' : 'View your profile'}</button>
    </>}
    {page === 'title' && <div className="pe-list">
      <button onClick={() => onSave(save.avatar, undefined)}><span>{none}</span>{!save.journeyTitle && <Check size={17}/>}</button>
      {LIFE_DOMAINS.map(area => {
        const unlocked = save.journeyHonors?.includes(area);
        return <button key={area} disabled={!unlocked} onClick={() => onSave(save.avatar, area)}>
          <span>{honors[area]}<small>{de ? 'Schließe eine Reise ab · ' : 'Complete a journey · '}{area}</small></span>
          {!unlocked ? <Lock size={16}/> : save.journeyTitle === area && <Check size={18}/>}
        </button>;
      })}
    </div>}
    {page === 'background' && [true,false].map(available => {
      const indices = AVATAR_OPTIONS.bg.map((_,i) => i).filter(i => owned(i) === available);
      return indices.length > 0 && <section key={String(available)}>
        <p className="pe-label">{available ? (de ? 'Deine' : 'Yours') : (de ? 'Gesperrt' : 'Locked')} · {indices.length}</p>
        <div className="pe-scenes">{indices.map(i =>
          <button key={i} disabled={!available} aria-pressed={save.avatar.bg === i}
            onClick={() => onSave({...save.avatar, bg:i}, save.journeyTitle)}>
            <img src={avatarLandscape(i)} alt=""/>
            {!available ? <Lock size={17}/> : save.avatar.bg === i && <Check size={18}/>}
            <span>{AVATAR_OPTIONS.bg[i]}{!available && <small>{AVATAR_BACKDROPS[i - LEGACY_BACKDROP_COUNT]?.cost} Gold · Market</small>}</span>
          </button>)}</div>
      </section>;
    })}
    {page === 'appearance' && <>
      <div className="pe-stage" data-eyes={!gear && base === "eyes"}>
        <HeroAvatar avatar={!gear && base === 'eyes' ? {...draft, glasses:0} : draft} className={save.className}
          finishes={save.legacy?.finishes} equipped={save.equipped} costume={save.costume} costumeMode={save.costumeMode}
          showGear={gear} fullBody includeBackground={false} classNameWrapper="size-full"/>
      </div>
      <div className="pe-tools">
        <div className="pe-controls">
          <strong>{current.label}</strong>
          {color && <><button aria-pressed={base === attr} onClick={() => setAttr(base)}>Style</button>
            <button aria-pressed={attr === color} onClick={() => setAttr(color)}>{de ? 'Farbe' : 'Color'}</button></>}
          <button aria-pressed={gear} onClick={() => setGear(!gear)}>Gear</button>
        </div>
        <div className="pe-strip">{attrs.filter(a => !['hairColor','eyeColor'].includes(a.key)).map(a =>
          <button key={a.key} aria-label={a.label} aria-pressed={base === a.key} onClick={() => {setAttr(a.key); setGear(false);}}>
            <FilledIcon name={a.icon} size={20}/>
          </button>)}</div>
        <div className="pe-strip pe-choices" key={attr}>{AVATAR_OPTIONS[attr].map((name,i) =>
          (attr !== 'hair' || avatarHairAvailable(i)) && <button key={i} aria-label={name} aria-pressed={draft[attr] === i}
            ref={el => {if(el && draft[attr] === i) el.scrollIntoView({block:'nearest',inline:'nearest'});}}
            onClick={() => {
              const next = {...draft, [attr]: i};
              // An explicit Appearance choice, including None, takes visual priority.
              if (attr === 'glasses') next.hiddenEyewear = (save.costumeMode ? save.costume : save.equipped).Eyewear;
              setDraft(next);
              setGear(false);
            }}>
            {current.isSwatch ? <span style={{background:getGridSwatchHex(attr,i)}}/> :
              <div><AvatarAttributeIcon attrKey={attr} value={i} avatar={draft}/></div>}
            <small>{name}</small>
          </button>)}</div>
      </div>
      <button className="pe-primary" onClick={() => onSave(draft, save.journeyTitle)}>{de ? 'Speichern' : 'Save appearance'}</button>
    </>}
  </div>;
}

function EquipSelectModal({
  save,
  slot,
  onClose,
  onEquip,
  onUnequip,
  onGoMarket,
}: {
  save: HeroSave;
  slot: EquipSlot;
  onClose: () => void;
  onEquip: (id: string) => void;
  onUnequip: () => void;
  onGoMarket: () => void;
}) {
  const activeId = (save.costumeMode ? save.costume : save.equipped)[slot];
  const candidates = save.owned
    .map((id) => ITEMS.find((i) => i.id === id))
    .filter((i): i is NonNullable<typeof i> => Boolean(i && i.slot === slot && isGearAllowedForClass(i, save.className)));

  return (
    <div>
      <ModalHeader title={`${save.costumeMode ? 'Vanity ' : ''}${slot} Slot`} onClose={onClose} />
      {slot === 'Weapon' && (
        <p className="mb-3 text-xs text-secondary">
          {save.language === 'de'
            ? `Nur ${save.className}-Waffen können ausgerüstet werden.`
            : `Only ${save.className} weapons can be equipped.`}
        </p>
      )}
      <div className="gear-picker">
        {candidates.length > 0 ? (
          candidates.map((item) => {
            const isEquipped = activeId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onEquip(item.id)}
                aria-pressed={isEquipped}
                className={`gear-picker-option flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-colors ${
                  isEquipped
                    ? 'border-[var(--arcana-lavender)]/50 bg-[var(--arcana-lavender-surface)]'
                    : 'border-white/[0.07] bg-[#22202b] hover:bg-[#2b2736]'
                }`}
              >
                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-lg border border-white/[0.08] bg-[#111114] p-1">
                  <GearIcon itemId={item.id} sprite={item.sprite} className="h-full w-full" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-[#f5f5f7]">{item.name}</p>
                  {!isEquipped&&<EquipmentDelta save={save} item={item}/>}
                  {item.id.startsWith('relic-') && <small className="text-[#e7c48f]">✦ Progression · Lv. {item.id.split('-')[2]}</small>}
                  <p className="font-mono-num mt-1 text-xs text-secondary">
                    {Object.entries(item.stats)
                      .map(([k, v]) => `+${v} ${k.toUpperCase()}`)
                      .join(' · ')}
                  </p>
                </div>
                <span className="text-xs font-semibold text-[#f5f5f7]">
                  {isEquipped ? 'Equipped' : 'Equip ›'}
                </span>
              </button>
            );
          })
        ) : (
          <p className="rounded-xl border border-dashed border-white/[0.1] p-6 text-center text-sm text-secondary">
            You do not own any {slot === 'Weapon' ? `${save.className} ` : ''}{slot.toLowerCase()} gear yet. Visit the Market to buy equipment.
          </p>
        )}
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        {activeId && (
          <button
            type="button"
            onClick={onUnequip}
            className="min-h-[42px] flex-1 rounded-full border border-white/[0.08] bg-[#202024] px-4 py-2 text-xs font-semibold text-[#f5f5f7] hover:bg-[#2a2a30]"
          >
            Unequip Slot
          </button>
        )}
        <button
          type="button"
          onClick={onGoMarket}
          className="min-h-[42px] flex-1 rounded-full bg-[#f5f5f7] px-4 py-2 text-xs font-semibold text-[#111113] hover:bg-white"
        >
          Visit Market
        </button>
      </div>
    </div>
  );
}

function ClassSwitchModal({
  save,
  onClose,
  onSwitch,
}: {
  save: HeroSave;
  onClose: () => void;
  onSwitch: (cls: ClassName) => void;
}) {
  const locked = save.level < 10;
  return (
    <div>
      <ModalHeader title="Combat Classes" onClose={onClose} />
      <p className="mb-4 text-sm text-secondary">
        {locked
          ? 'Switching classes unlocks at Level 10. Reach Level 10 through daily quests to freely change your path.'
          : 'Switch classes freely. Your customized appearance and equipment stay intact.'}
      </p>
      <div className="space-y-2">
        {CLASSES.map((c) => {
          const active = save.className === c;
          return (
            <button
              key={c}
              type="button"
              disabled={locked && !active}
              onClick={() => onSwitch(c)}
              className={`flex w-full items-center gap-3 rounded-xl border p-4 text-left transition-colors ${
                active
                  ? 'border-white/30 bg-[#27272c]'
                  : 'border-white/[0.07] bg-[#202024] hover:bg-[#27272c] disabled:opacity-45'
              }`}
            >
              <ClassSeal className={c} />
              <span className="flex-1 font-semibold text-[#f5f5f7]">{c}</span>
              <span className="text-xs font-semibold text-[#d1d1d6]">
                {active ? 'Current' : locked ? 'Lvl 10' : 'Switch'}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}


function ResolvePreviewModal({
  save,
  onClose,
  onConfirm,
}: {
  save: HeroSave;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const lang = save.language || 'en';
  const t = getT(lang);
  const d = today();
  const missed = save.habits.filter((h) => h.kind === 'good' && isHabitDue(h, d) && !h.doneDates.includes(d));
  const forgivenMisses = missed.filter((h) => (h.consecutiveMisses || 0) === 0);
  const doubleMisses = missed.filter((h) => (h.consecutiveMisses || 0) >= 1);
  const cleanBad = save.habits.filter((h) => h.kind === 'bad' && isHabitDue(h, d) && !h.slips.includes(d));
  const skillB = getSkillTreeBonuses(save);
  const rankB = getRankBonuses(save);
  const totalBlock = save.protection + skillB.rolloverBlock + rankB.rolloverBlock;
  const incomingDmg = doubleMisses.length > 0 ? Math.max(0, doubleMisses.length * skillB.slipPenalty - totalBlock) : 0;
  const rankXpPenalty = doubleMisses.length > 0 ? doubleMisses.length * getRankSlipPenalty(save) : 0;
  const activeBoss = getCurrentBossDef(save);
  const mechInfo = getBossMechanicInfo(activeBoss.mechanic, activeBoss.mechanicDomain, lang);
  const cleanOathBonus = save.encounter?.started && activeBoss.mechanic === 'clean-oath' ? cleanBad.length * 14 : 0;

  return (
    <div>
      {!save.encounter?.started ? <>
        <ModalHeader title={lang === 'de' ? 'Tag beenden' : 'End Day'} onClose={onClose} />
        <p className="text-sm text-[#b5b5bb]">{lang === 'de'
          ? 'Deine Gewohnheiten werden ausgewertet. Die Boss-Vorbereitung läuft morgen weiter.'
          : 'Your habits will be reviewed. Boss preparation continues tomorrow.'}</p>
      </> : <>
        <ModalHeader title={lang === 'de' ? 'Tag abschließen & Kampf auswerten' : 'End Day & Resolve Battle'} onClose={onClose} />
        <p className="text-sm text-secondary">
          {lang === 'de'
            ? 'Beim Tagesabschluss greift dein Held den Raid-Boss an. Regel „Never Miss Twice“: 1× Aussetzen kostet 0 HP; 2× in Folge zieht HP & Rank-XP ab und stärkt den Boss.'
            : 'Resolving the day strikes the Raid Boss. Never Miss Twice: your 1st missed day is forgiven (0 HP), while 2+ consecutive misses deal slip damage, drain Rank XP, and strengthen the Boss.'}
        </p>
      </>}
      <div className="mt-4 space-y-3 rounded-xl border border-white/[0.07] bg-[#111114] p-4 text-sm">
        {save.encounter?.started && <>
          <div className="flex justify-between">
            <span className="text-secondary">{lang === 'de' ? 'Aktiver Boss' : 'Target Boss'}</span>
            <span className="font-semibold text-[#f5f5f7]">{activeBoss.name}</span>
          </div>
          {activeBoss.mechanic !== 'none' && (
            <div className="flex justify-between gap-2 text-xs">
              <span className="text-secondary">{lang === 'de' ? 'Boss-Mechanik' : 'Boss Mechanic'}</span>
              <span className="font-semibold" style={{ color: mechInfo.accent }}>
                {mechInfo.title} · {mechInfo.shortHint}
              </span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-secondary">{lang === 'de' ? 'Boss-Schaden bereit' : 'Queued Boss Damage'}</span>
            <span className="font-mono-num inline-flex items-center gap-1 font-semibold text-[#e8b84b]">
              <RewardValue kind="dmg" value={save.damageQueued + cleanOathBonus} iconClassName="h-3.5 w-3.5" />
              {cleanOathBonus > 0 ? <span>(+{cleanOathBonus} Oath)</span> : null}
            </span>
          </div>
        </>}
        <div className="flex justify-between">
          <span className="text-secondary">{lang === 'de' ? 'Standhaft geblieben' : 'Resisted Bad Habits'} ({cleanBad.length})</span>
          <span className="font-mono-num font-semibold text-[#30d158]">
            <RewardList
              iconClassName="h-3.5 w-3.5"
              items={[
                { kind: 'xp', value: `+${cleanBad.length * 12}` },
                { kind: 'gold', value: `+${cleanBad.length * 3}` },
              ]}
            />
          </span>
        </div>
        {forgivenMisses.length > 0 && (
          <div className="flex justify-between">
            <span className="text-secondary">
              {lang === 'de' ? '1× verpasst (Never Miss Twice)' : '1st Miss Forgiven (Never Miss Twice)'} ({forgivenMisses.length})
            </span>
            <span className="font-mono-num font-semibold text-[#30d158]">
              <RewardValue kind="hp" value={0} iconClassName="h-3.5 w-3.5" /> · 0 Boss
            </span>
          </div>
        )}
        <div className="flex justify-between">
          <span className="text-secondary">
            {lang === 'de' ? '2× in Folge verpasst' : 'Missed 2+ Days in a Row'} ({doubleMisses.length})
          </span>
          <span className={`font-mono-num font-semibold ${incomingDmg > 0 || rankXpPenalty > 0 ? 'text-[#ff6961]' : 'text-[#30d158]'}`}>
            {doubleMisses.length > 0 ? (
              <span className="inline-flex flex-wrap items-center gap-2">
                <RewardValue kind="hp" value={`-${incomingDmg}`} iconClassName="h-3.5 w-3.5" />
                <span>·</span>
                <RewardValue kind="rankxp" value={`-${rankXpPenalty}`} iconClassName="h-3.5 w-3.5" />
                <span>· +{doubleMisses.length * 18} Boss{totalBlock > 0 ? ` (${totalBlock} blocked)` : ''}</span>
              </span>
            ) : (
              <RewardValue kind="hp" value={0} iconClassName="h-3.5 w-3.5" />
            )}
          </span>
        </div>
      </div>

      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          onClick={onClose}
          className="min-h-[42px] rounded-full border border-white/[0.08] bg-[#202024] px-6 py-2 text-xs font-semibold text-[#f5f5f7] hover:bg-[#2a2a30]"
        >
          {t.keepQuesting}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="min-h-[42px] rounded-full bg-[#f5f5f7] px-6 py-2 text-xs font-semibold text-[#111113] hover:bg-white"
        >
          {save.encounter?.started ? t.resolveStrikeBtn : lang === 'de' ? 'Tag beenden' : 'End Day'}
        </button>
      </div>
    </div>
  );
}

function ResolutionSummaryModal({
  lang,
  summary,
  onClose,
  onOpenRankDetail,
  onOpenCutscene,
}: {
  lang: 'en' | 'de';
  summary: DayResolutionSummary;
  onClose: () => void;
  onOpenRankDetail?: () => void;
  onOpenCutscene?: (arcId: WorldMapId, stageId?: string, mode?: 'stage' | 'victory') => void;
}) {
  const t = getT(lang);
  const bossMax = Math.max(1, summary.bossMaxHpBefore);
  const hpBefore = Math.max(0, Math.min(100, 100 * summary.bossHpBefore / bossMax));
  const hpAfter = Math.max(0, Math.min(100, 100 * summary.bossHpAfter / bossMax));
  const trophyDef = summary.storyTrophyUnlocked ? HOME_TROPHIES[summary.storyTrophyUnlocked] : null;

  return (
    <div>
      <ModalHeader title={lang === 'de' ? 'Tages- & Kampfbericht' : 'Battle & Day Summary'} onClose={onClose} />
      <div className="space-y-3 text-sm">
        {(summary.damageDealt > 0 || summary.bossDefeated) && (
          <div className="relative overflow-hidden ui-card-radius border border-white/[0.08] bg-[#111114] p-4">
            <div className="flex flex-col items-center gap-3 sm:flex-row">
              <div className="relative grid h-24 w-28 shrink-0 place-items-center">
                <BossSprite
                  portrait
                  wins={summary.bossRotationBefore}
                  art={summary.bossArtBefore}
                  name={summary.bossNameBefore}
                  className={`h-full w-full ${summary.damageDealt > 0 ? 'boss-hit-flash' : ''}`}
                />
                {summary.damageDealt > 0 && (
                  <span aria-hidden="true" className="boss-hit-damage font-mono-num pointer-events-none absolute top-0 right-0 rounded-full bg-[#55282e] px-2 py-1 text-xs font-bold text-[#ffd4d6]">
                    −{summary.damageDealt}
                  </span>
                )}
              </div>

              <div className="w-full flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold tracking-wide text-[#f5f5f7]">
                    {summary.bossNameBefore}
                  </p>
                  <span className="font-mono-num inline-flex items-center gap-1 text-xs font-semibold text-[#e8b84b]">
                    <RewardValue
                      kind="hp"
                      value={`${summary.bossHpAfter} / ${summary.bossMaxHpBefore}`}
                      iconClassName="h-3.5 w-3.5"
                    />
                  </span>
                </div>
                <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#202024]">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r from-[#ff453a] to-[#ff6961] ${summary.damageDealt > 0 ? 'boss-hit-hp' : ''}`}
                    style={{ '--progress-from': `${hpBefore}%`, width: `${hpAfter}%` } as CSSProperties}
                  />
                </div>
                <p className="mt-2 text-xs text-secondary">
                  {summary.bossDefeated
                    ? lang === 'de'
                      ? 'Volltreffer! Der Boss wurde bezwungen.'
                      : 'Direct strike! Boss vanquished.'
                    : lang === 'de'
                      ? `Du hast ${summary.damageDealt} Schaden verursacht.`
                      : `Your quests landed ${summary.damageDealt} damage.`}
                </p>
              </div>
            </div>
          </div>
        )}

        {summary.bossDefeated && (
          <div className="rounded-xl border border-[#e5be6b]/45 bg-[#292214] p-4 text-[#fff3d6]">
            <p className="text-base font-semibold text-[#e8b84b]">
              {lang === 'de' ? `Sieg! ${summary.bossDefeated} besiegt` : `Victory! ${summary.bossDefeated} Vanquished`}
            </p>
            <p className="mt-1 flex flex-wrap items-center gap-2 text-xs">
              <span>{lang === 'de' ? 'Erhalten:' : 'Earned'}</span>
              <RewardList
                iconClassName="h-3.5 w-3.5"
                items={[
                  { kind: 'xp', value: '+65' },
                  { kind: 'gold', value: '+55' },
                ]}
              />
            </p>
          </div>
        )}

        {trophyDef && (
          <div className="rounded-xl border border-[#c084fc]/40 bg-[#1e172a] p-4 text-[#f3e8ff]">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#d8b4fe]">
              {lang === 'de' ? 'Kampagnen-Trophäe freigeschaltet!' : 'Campaign Trophy Unlocked!'}
            </p>
            <p className="mt-1 text-sm font-semibold text-white">
              {lang === 'de' ? trophyDef.nameDe || trophyDef.name : trophyDef.name}
            </p>
            <p className="mt-1 text-xs text-[#d4c5eb]">
              {lang === 'de' ? trophyDef.descDe || trophyDef.desc : trophyDef.desc}
            </p>
          </div>
        )}

        {summary.storyCutsceneId && summary.storyCutsceneArcId && onOpenCutscene && (
          <button
            type="button"
            onClick={() => {
              const cid = summary.storyCutsceneId!;
              const arcId = summary.storyCutsceneArcId!;
              if (cid.startsWith('victory:')) {
                onOpenCutscene(arcId, undefined, 'victory');
              } else {
                onOpenCutscene(arcId, cid, 'stage');
              }
            }}
            className="min-h-[42px] w-full rounded-xl border border-[#eab949]/40 bg-[#211b10] px-4 py-2 text-xs font-bold text-[#fde68a] transition hover:bg-[#2b2314]"
          >
            {lang === 'de'
              ? '✨ Merlins nächste Story-Zwischensequenz öffnen'
              : '✨ View Merlin’s Next Story Chapter Cutscene'}
          </button>
        )}

        {(summary.bossHealedAmount > 0 || summary.bossFortifiedAmount > 0) && (
          <div className="rounded-xl border border-[#ff453a]/35 bg-[#2a1719] p-4 text-[#fecaca]">
            <p className="font-semibold text-[#ff6961]">
              {lang === 'de' ? 'Der Raid-Boss hat reagiert!' : 'The Raid Boss Grew Stronger!'}
            </p>
            <p className="mt-1 text-xs">
              {summary.bossHealedAmount > 0 && (
                <span>
                  <FormattedRewardText
                    text={
                      lang === 'de'
                        ? `+${summary.bossHealedAmount} HP geheilt`
                        : `Regenerated +${summary.bossHealedAmount} HP`
                    }
                    iconClassName="h-3.5 w-3.5"
                  />
                </span>
              )}
              {summary.bossHealedAmount > 0 && summary.bossFortifiedAmount > 0 ? ' · ' : ''}
              {summary.bossFortifiedAmount > 0 && (
                <span>
                  <FormattedRewardText
                    text={
                      lang === 'de'
                        ? `+${summary.bossFortifiedAmount} HP Max-Bonus`
                        : `Fortified +${summary.bossFortifiedAmount} HP Max`
                    }
                    iconClassName="h-3.5 w-3.5"
                  />
                </span>
              )}
              {' '}
              {lang === 'de'
                ? 'durch offene Gewohnheiten.'
                : 'from unfinished daily habits.'}
            </p>
          </div>
        )}

        {summary.milestoneChestLoot && (
          <div className="rounded-xl border border-[#a78bfa]/45 bg-[#211b2e] p-4 text-[#ede9fe]">
            <p className="text-xs font-bold uppercase tracking-wider text-[#c4b5fd]">
              {lang === 'de' ? 'Boss-Meilenstein-Truhe!' : 'Boss Milestone Chest!'}
            </p>
            <p className="mt-1 text-sm font-semibold text-white">
              <FormattedRewardText text={summary.milestoneChestLoot} iconClassName="h-3.5 w-3.5" />
            </p>
          </div>
        )}

        {summary.fainted && (
          <div className="rounded-xl border border-[#ff453a]/45 bg-[#2b1719] p-4 text-[#ffe3e8]">
            <p className="font-semibold">{lang === 'de' ? 'Vor Erschöpfung zusammengebrochen' : 'Collapsed from Exhaustion'}</p>
            <p className="mt-1 text-xs">
              <FormattedRewardText
                text={
                  lang === 'de'
                    ? 'Du wurdest im Lager mit vollen HP wiederbelebt (bis zu 15 Gold verloren).'
                    : 'You were revived at camp with full HP (lost up to 15 Gold). Tomorrow is a fresh start.'
                }
                iconClassName="h-3.5 w-3.5"
              />
            </p>
          </div>
        )}

        <div className="space-y-2 rounded-xl border border-white/[0.07] bg-[#111114] p-4">
          <div className="flex justify-between">
            <span className="text-secondary">{lang === 'de' ? 'Ausgewertete Tage' : 'Days Resolved'}</span>
            <span className="font-mono-num font-semibold text-[#f5f5f7]">{summary.daysProcessed}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-secondary">{lang === 'de' ? 'Boss-Schaden' : 'Boss Damage Dealt'}</span>
            <span className="font-mono-num font-semibold text-[#e8b84b]">
              <RewardValue kind="dmg" value={summary.damageDealt} iconClassName="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-secondary">{lang === 'de' ? 'HP-Verlust' : 'HP Lost to Missed Quests'}</span>
            <span className="font-mono-num font-semibold text-[#ff6961]">
              <RewardValue kind="hp" value={summary.damageTaken} iconClassName="h-3.5 w-3.5" />
            </span>
          </div>
          {summary.firstMissForgivenCount > 0 && (
            <div className="flex justify-between">
              <span className="text-secondary">
                {lang === 'de' ? 'Never Miss Twice (1. Aussetzen)' : 'Never Miss Twice (1st Miss)'}
              </span>
              <span className="font-mono-num font-semibold text-[#30d158]">
                {summary.firstMissForgivenCount} · <RewardValue kind="hp" value={0} iconClassName="h-3.5 w-3.5" />
              </span>
            </div>
          )}
          {summary.cleanXpEarned > 0 && (
            <div className="flex justify-between">
              <span className="text-secondary">{lang === 'de' ? 'Standhaftigkeit' : 'Resisted Bad Habits'}</span>
              <span className="font-mono-num font-semibold text-[#30d158]">
                <RewardValue kind="xp" value={`+${summary.cleanXpEarned}`} iconClassName="h-3.5 w-3.5" />
              </span>
            </div>
          )}
          {summary.cleanBonusGold > 0 && (
            <div className="flex justify-between">
              <span className="text-secondary">{lang === 'de' ? 'Bonus (Standhaftigkeit)' : 'Resisted Bonus'}</span>
              <span className="font-mono-num font-semibold text-[#e8b84b]">
                <RewardValue kind="gold" value={`+${summary.cleanBonusGold}`} iconClassName="h-3.5 w-3.5" />
              </span>
            </div>
          )}
          {summary.healed > 0 && (
            <div className="flex justify-between">
              <span className="text-secondary">{lang === 'de' ? 'Heilgarten-Regeneration' : 'Healing Garden Regen'}</span>
              <span className="font-mono-num font-semibold text-[#30d158]">
                <RewardValue kind="hp" value={`+${summary.healed}`} iconClassName="h-3.5 w-3.5" />
              </span>
            </div>
          )}
          {summary.rankXpLost > 0 && (
            <div className="flex justify-between">
              <span className="text-secondary">{lang === 'de' ? 'Rang verloren (2× verpasst)' : 'Rank Lost (2+ Misses)'}</span>
              <span className="font-mono-num font-semibold text-[#ff6961]">
                <RewardValue kind="rankxp" value={`−${summary.rankXpLost}`} iconClassName="h-3.5 w-3.5" />
              </span>
            </div>
          )}
          {summary.todosResetCount > 0 && (
            <div className="flex justify-between">
              <span className="text-secondary">{lang === 'de' ? 'To-Dos für heute zurückgesetzt' : 'To-Dos Refreshed for New Day'}</span>
              <span className="font-mono-num font-semibold text-[#d1d1d6]">{summary.todosResetCount}</span>
            </div>
          )}
        </div>

        {summary.rankUpToIndex !== null && RANKS[summary.rankUpToIndex] && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-[#eab949]/40 bg-[#241c0d] p-4">
            <div className="flex items-center gap-3 min-w-0">
              <RankEmblem rank={RANKS[summary.rankUpToIndex]} size="sm" />
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#eab949]">
                  {lang === 'de' ? 'Neuer Rang erreicht!' : 'Rank Promoted!'}
                </p>
                <p className="truncate text-sm font-semibold text-[#f5f5f7]">
                  {lang === 'de' ? RANKS[summary.rankUpToIndex].nameDe : RANKS[summary.rankUpToIndex].nameEn} ({RANKS[summary.rankUpToIndex].tierNumeral})
                </p>
              </div>
            </div>
            {onOpenRankDetail && (
              <button
                type="button"
                onClick={onOpenRankDetail}
                className="min-h-[34px] shrink-0 whitespace-nowrap rounded-full bg-[#eab949] px-4 py-1 text-xs font-semibold text-[#111113] hover:brightness-110"
              >
                {lang === 'de' ? 'Rang ansehen' : 'View Rank'}
              </button>
            )}
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={onClose}
        className="mt-6 min-h-[44px] w-full rounded-full bg-[#f5f5f7] px-6 py-3 text-sm font-semibold text-[#111113] hover:bg-white"
      >
        {t.continueAdventure}
      </button>
    </div>
  );
}

function formatRankPerkList(rank: RankDef, lang: 'en' | 'de'): { label: string; value: string }[] {
  const rows: { label: string; value: string }[] = [];
  if (rank.perks.xpMult > 1) {
    rows.push({
      label: lang === 'de' ? 'Quest-Erfahrung' : 'Quest EXP Bonus',
      value: `+${Math.round((rank.perks.xpMult - 1) * 100)}%`,
    });
  }
  if (rank.perks.goldBonus > 0) {
    rows.push({
      label: lang === 'de' ? 'Gold pro Quest' : 'Bonus Gold / Quest',
      value: `+${rank.perks.goldBonus}`,
    });
  }
  if (rank.perks.bossDmgMult > 1) {
    rows.push({
      label: lang === 'de' ? 'Raid-Boss-Schaden' : 'Boss Attack Power',
      value: `+${Math.round((rank.perks.bossDmgMult - 1) * 100)}%`,
    });
  }
  if (rank.perks.focusXpMult > 1) {
    rows.push({
      label: lang === 'de' ? 'Fokus-Sitzungs-XP' : 'Focus Session EXP',
      value: `+${Math.round((rank.perks.focusXpMult - 1) * 100)}%`,
    });
  }
  if (rank.perks.rolloverBlock > 0) {
    rows.push({
      label: lang === 'de' ? 'Schadens-Schild (Tageswechsel)' : 'Rollover Damage Shield',
      value: `-${rank.perks.rolloverBlock} HP`,
    });
  }
  if (rank.perks.cleanHealHp > 0) {
    rows.push({
      label: lang === 'de' ? 'Heilung bei starkem Tag' : 'Clean-Day Recovery',
      value: `+${rank.perks.cleanHealHp} HP`,
    });
  }
  return rows;
}

function formatPromoRewardParts(rank: RankDef, lang: 'en' | 'de'): string[] {
  const parts: string[] = [];
  const s = rank.promotionReward.stats;
  const statEntries = (
    [
      ['STR', s.str],
      ['DEF', s.def],
      ['INT', s.int],
      ['AGI', s.agi],
    ] as const
  ).filter(([, v]) => Boolean(v && v > 0));
  if (statEntries.length > 0) {
    parts.push(statEntries.map(([k, v]) => `+${v} ${k}`).join(' · '));
  }
  if (rank.promotionReward.gold > 0) {
    parts.push(`+${rank.promotionReward.gold} Gold`);
  }
  if (rank.promotionReward.xp > 0) {
    parts.push(`+${rank.promotionReward.xp} ${lang === 'de' ? 'Bonus-EXP' : 'Bonus EXP'}`);
  }
  return parts;
}

function RankDetailModal({ save, onClose }: { save: HeroSave; onClose: () => void }) {
  const lang = save.language || 'en';
  const prog = getRankProgress(save);
  const [selectedIdx, setSelectedIdx] = useState<number>(prog.index);
  const previewRank = RANKS[selectedIdx] || prog.rank;
  const previewName = lang === 'de' ? previewRank.nameDe : previewRank.nameEn;
  const previewDesc = lang === 'de' ? previewRank.descDe : previewRank.descEn;
  const nextName = prog.nextRank ? (lang === 'de' ? prog.nextRank.nameDe : prog.nextRank.nameEn) : null;
  const highestUnlockedIdx = Math.max(prog.index, save.highestRankIndex ?? prog.index);
  const activePerks = formatRankPerkList(previewRank, lang);
  const promoParts = formatPromoRewardParts(previewRank, lang);
  const slipLoss = getRankSlipPenalty(save);

  return (
    <div className="space-y-6">
      {/* Top Bar: Back Button + Centered "RANK" Title */}
      <div className="grid grid-cols-[44px_1fr_44px] items-center">
        <button
          type="button"
          onClick={onClose}
          data-sheet-close aria-label={lang === 'de' ? 'Schließen' : 'Close'}
          className="col-start-3 row-start-1 grid h-10 w-10 place-items-center rounded-full border border-white/[0.1] bg-[#16161c] text-[#f5f5f7] transition-colors hover:bg-[#22222b]"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <h2 className="col-start-2 row-start-1 text-center text-sm font-bold tracking-[0.22em] text-[#f5f5f7] uppercase">
          RANK
        </h2>
        <div aria-hidden="true" />
      </div>

      {/* Sculpted Shield Emblem Centerpiece */}
      <div className="flex flex-col items-center pt-1 text-center">
        <RankEmblem rank={previewRank} size="xl" animated locked={selectedIdx > prog.index} />
        <p
          className="mt-2 text-[11px] font-bold tracking-[0.22em] uppercase"
          style={{ color: previewRank.accentHex }}
        >
          {lang === 'de' ? `Rang ${previewRank.tierNumeral} von XIV` : `Rank ${previewRank.tierNumeral} of XIV`}
          {selectedIdx === prog.index
            ? lang === 'de'
              ? ' · Aktuell'
              : ' · Current'
            : selectedIdx < prog.index
              ? lang === 'de'
                ? ' · Erreicht'
                : ' · Cleared'
              : ` · ${previewRank.minXp.toLocaleString()}`}
        </p>
        <h3 className="mt-1 text-2xl font-bold tracking-[-0.02em] text-[#f5f5f7]">{previewName}</h3>
        <p className="mt-2 max-w-sm text-xs leading-relaxed text-[#9c9cb0]">{previewDesc}</p>
      </div>

      {/* Current XP Block (clean, no Global Rank) */}
      <div className="ui-card-radius border border-white/[0.08] bg-[#111116] p-4">
        <div className="flex items-baseline justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.14em] text-secondary uppercase">
              RANK SCORE
            </p>
            <p className="font-mono-num mt-1 text-3xl font-bold tracking-tight text-[#f5f5f7]">
              <RewardValue kind="rankxp" value={prog.currentXp.toLocaleString()} iconClassName="h-5 w-5" />
            </p>
          </div>
          <p className="font-mono-num text-right text-xs font-semibold text-secondary">
            {prog.isMax
              ? lang === 'de'
                ? 'Höchster Rang'
                : 'Apex Reached'
              : `${Math.round(prog.pct)}%`}
          </p>
        </div>

        <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#1e1e26]">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${prog.pct}%`,
              background: `linear-gradient(90deg, ${prog.rank.coreHex}, #eab949)`,
              boxShadow: `0 0 12px ${prog.rank.coreHex}88`,
            }}
          />
        </div>

        <p className="font-mono-num mt-2 flex items-center gap-1 text-xs text-secondary">
          {prog.isMax ? (
            lang === 'de' ? (
              'Du hast den höchsten Rang des Ordens gemeistert.'
            ) : (
              'You have mastered the highest rank of the Order.'
            )
          ) : (
            <>
              <RewardValue kind="rankxp" value={prog.xpToGo.toLocaleString()} iconClassName="h-3.5 w-3.5" />
              <span>{lang === 'de' ? `bis ${nextName}` : `to ${nextName}`}</span>
            </>
          )}
        </p>

        <p className="mt-3 flex flex-wrap items-center gap-1 border-t border-white/[0.06] pt-2 text-[11px] leading-relaxed text-[#6e6e7a]">
          {lang === 'de' ? (
            <>
              <span>Schlechte Gewohnheiten oder 2× verpasste Aufgaben ziehen deinen Rang um</span>
              <RewardValue kind="rankxp" value={`−${slipLoss}`} iconClassName="h-3 w-3" />
              <span>zurück.</span>
            </>
          ) : (
            <>
              <span>Bad habit slips or 2+ missed days pull your rank bar down by</span>
              <RewardValue kind="rankxp" value={`−${slipLoss}`} iconClassName="h-3 w-3" />
              <span>.</span>
            </>
          )}
        </p>
      </div>

      {/* Selected Rank Perks & Benefits */}
      <div className="space-y-3 ui-card-radius border border-white/[0.08] bg-[#111116] p-4">
        <div className="flex items-center justify-between gap-2">
          <h4 className="text-xs font-bold tracking-[0.12em] text-[#f5f5f7] uppercase">
            {selectedIdx === prog.index
              ? lang === 'de'
                ? 'Aktive Rang-Vorteile'
                : 'Active Rank Perks'
              : lang === 'de'
                ? `Vorteile: ${previewName}`
                : `Perks: ${previewName}`}
          </h4>
          <span className="font-mono-num text-[11px] font-semibold" style={{ color: previewRank.accentHex }}>
            <RewardValue kind="rankxp" value={previewRank.minXp.toLocaleString()} iconClassName="h-3.5 w-3.5" />
          </span>
        </div>

        {activePerks.length > 0 ? (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {activePerks.map((perk) => (
              <div
                key={perk.label}
                className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.06] bg-[#17171e] px-3 py-2 text-xs"
              >
                <span className="text-secondary">{perk.label}</span>
                <span className="font-mono-num font-bold text-[#f5f5f7]">{perk.value}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-secondary">
            {lang === 'de'
              ? 'Erreiche 300 für Novize, um erste dauerhafte Boni und Stats freizuschalten.'
              : 'Reach 300 for Novice to unlock your first permanent bonuses and stat gains.'}
          </p>
        )}

        {promoParts.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-3 text-xs">
            <span className="text-secondary">
              {selectedIdx <= highestUnlockedIdx
                ? lang === 'de'
                  ? 'Aufstiegsbelohnung (erhalten)'
                  : 'Promotion Reward (claimed)'
                : lang === 'de'
                  ? 'Aufstiegsbelohnung'
                  : 'Promotion Reward'}
            </span>
            <span className="font-mono-num font-semibold text-[#eab949]">
              <FormattedRewardText text={promoParts.join(' · ')} iconClassName="h-3.5 w-3.5" />
            </span>
          </div>
        )}
      </div>

      {/* All 14 Ranks Progression Selector */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h4 className="text-xs font-bold tracking-[0.12em] text-secondary uppercase">
            {lang === 'de' ? 'Alle 14 Ränge antippen' : 'Tap any Rank to Inspect'}
          </h4>
          <span className="font-mono-num text-[11px] text-[#6e6e7a]">I – XIV</span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {RANKS.map((r, i) => {
            const isCurrent = i === prog.index;
            const isSelected = i === selectedIdx;
            const unlocked = i <= prog.index;
            const rName = lang === 'de' ? r.nameDe : r.nameEn;

            return (
              <button
                key={r.id}
                type="button"
                onClick={() => setSelectedIdx(i)}
                className={`flex min-h-[56px] items-center gap-3 ui-card-radius border p-3 text-left transition-colors ${
                  isSelected
                    ? 'border-white/30 bg-[#1a1a24]'
                    : isCurrent
                      ? 'border-[#eab949]/40 bg-[#181612]'
                      : unlocked
                        ? 'border-white/[0.08] bg-[#121217] hover:bg-[#181820]'
                        : 'border-white/[0.05] bg-[#0e0e13] opacity-70 hover:opacity-95'
                }`}
              >
                <RankEmblem rank={r} size="sm" locked={!unlocked} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="truncate text-xs font-semibold text-[#f5f5f7]">{rName}</span>
                    <span
                      className="font-mono-num shrink-0 text-[10px] font-bold"
                      style={{ color: unlocked ? r.accentHex : '#636369' }}
                    >
                      {r.tierNumeral}
                    </span>
                  </div>
                  <p className="font-mono-num mt-1 flex items-center gap-1 text-[10px] text-secondary">
                    <RewardValue kind="rankxp" value={r.minXp.toLocaleString()} iconClassName="h-3 w-3" />
                    {isCurrent ? <span>{lang === 'de' ? '· Aktiv' : '· Active'}</span> : null}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function RankUpModal({
  save,
  rankIndex,
  onClose,
  onViewRank,
}: {
  save: HeroSave;
  rankIndex: number;
  onClose: () => void;
  onViewRank?: () => void;
}) {
  const lang = save.language || 'en';
  const rank = RANKS[rankIndex] || RANKS[0];
  const rankName = lang === 'de' ? rank.nameDe : rank.nameEn;
  const rankDesc = lang === 'de' ? rank.descDe : rank.descEn;
  const promoParts = formatPromoRewardParts(rank, lang);
  const perks = formatRankPerkList(rank, lang);

  return (
    <div className="space-y-6 text-center">
      <p className="text-[11px] font-bold tracking-[0.26em] text-[#eab949] uppercase">
        {lang === 'de' ? 'Rangaufstieg' : 'Rank Promotion'}
      </p>

      <div className="flex flex-col items-center">
        <RankEmblem rank={rank} size="xl" animated />
        <p
          className="mt-2 text-xs font-bold tracking-[0.2em] uppercase"
          style={{ color: rank.accentHex }}
        >
          {lang === 'de' ? `Rang ${rank.tierNumeral}` : `Rank ${rank.tierNumeral}`}
        </p>
        <h2 className="mt-1 text-3xl font-bold tracking-[-0.02em] text-[#f5f5f7]">{rankName}</h2>
        <p className="mt-2 max-w-sm text-xs leading-relaxed text-secondary">{rankDesc}</p>
      </div>

      {promoParts.length > 0 && (
        <div className="ui-card-radius border border-[#eab949]/35 bg-[#1b170e] p-4">
          <p className="text-[11px] font-bold tracking-wider text-[#eab949] uppercase">
            {lang === 'de' ? 'Aufstiegs-Belohnung erhalten' : 'Promotion Rewards Claimed'}
          </p>
          <p className="font-mono-num mt-2 text-sm font-bold text-[#f5f5f7]">
            <FormattedRewardText text={promoParts.join(' · ')} iconClassName="h-4 w-4" />
          </p>
        </div>
      )}

      {perks.length > 0 && (
        <div className="ui-card-radius border border-white/[0.08] bg-[#111116] p-4 text-left">
          <p className="mb-3 text-center text-[11px] font-bold tracking-wider text-secondary uppercase">
            {lang === 'de' ? 'Neue Rang-Vorteile aktiv' : 'Active Rank Benefits'}
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {perks.map((p) => (
              <div
                key={p.label}
                className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.06] bg-[#17171e] px-3 py-2 text-xs"
              >
                <span className="text-secondary">{p.label}</span>
                <span className="font-mono-num font-bold text-[#f5f5f7]">{p.value}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        {onViewRank && (
          <button
            type="button"
            onClick={onViewRank}
            className="min-h-[44px] flex-1 rounded-full border border-white/[0.12] bg-[#17171e] px-6 py-3 text-sm font-semibold text-[#f5f5f7] hover:bg-[#22222b] whitespace-nowrap"
          >
            {lang === 'de' ? 'Rang & Vorteile ansehen' : 'Inspect Rank'}
          </button>
        )}
        <button
          type="button"
          onClick={onClose}
          className="min-h-[44px] flex-1 rounded-full bg-[#f5f5f7] px-6 py-3 text-sm font-semibold text-[#111113] hover:bg-white whitespace-nowrap"
        >
          {lang === 'de' ? 'Weiter' : 'Continue'}
        </button>
      </div>
    </div>
  );
}

function MerlinCutsceneModal({
  save,
  arcId,
  stageId,
  mode,
  onClose,
}: {
  save: HeroSave;
  arcId: WorldMapId;
  stageId?: string;
  mode: 'stage' | 'victory';
  onClose: () => void;
}) {
  const lang = save.language || 'en';
  const de = lang === 'de';
  const arc = getStoryArcDef(arcId);
  const mapDef = WORLD_MAPS.find((m) => m.id === arc.id) || WORLD_MAPS[0];
  const stageIdx = stageId
    ? Math.max(0, arc.stages.findIndex((st) => st.id === stageId))
    : Math.min(arc.stages.length - 1, save.storyArc?.stageByArc?.[arc.id] ?? 0);
  const stage = arc.stages[stageIdx] || arc.stages[0];
  const region = WORLD_REGIONS.find((r) => r.id === stage.regionId);
  const trophy = HOME_TROPHIES[arc.rewardTrophyId];

  if (mode === 'victory') {
    return (
      <div className="space-y-6 text-center">
        <p className="text-[11px] font-bold tracking-[0.26em] text-[#eab949] uppercase">
          {de ? `Kapitel ${arc.chapterNumeral} Abgeschlossen` : `Chapter ${arc.chapterNumeral} Complete`}
        </p>

        <div className="mx-auto grid h-24 w-20 place-items-center ui-card-radius border border-[#eab949]/35 bg-[#15131c] p-2">
          <MerlinAvatar speaking includeBackground={false} classNameWrapper="h-20 w-16" />
        </div>

        <div>
          <h2 className="text-2xl font-bold tracking-[-0.02em] text-[#f5f5f7]">
            {de ? arc.victoryTitleDe : arc.victoryTitleEn}
          </h2>
          <p className="mt-1 text-xs font-semibold" style={{ color: mapDef.accent }}>
            {de ? mapDef.nameDe : mapDef.name}
          </p>
        </div>

        <MerlinDialogue text={de ? arc.victoryMerlinDe : arc.victoryMerlinEn} />

        {trophy && (
          <div className="ui-card-radius border border-[#eab949]/40 bg-[#1c170e] p-4 text-left">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#eab949]">
              {de ? 'Kapitelbelohnungen' : 'Chapter Rewards'}
            </p>
            <p className="mt-1 text-sm font-bold text-white">
              {de ? trophy.nameDe || trophy.name : trophy.name}
            </p>
            <p className="mt-1 text-xs text-[#d4c5eb]">
              {de ? trophy.descDe || trophy.desc : trophy.desc}
            </p>
            <p className="font-mono-num mt-2 text-xs font-semibold text-[#5ce09e]">
              <RewardList
                iconClassName="h-3.5 w-3.5"
                items={[
                  { kind: 'xp', value: `+${arc.rewardXp}` },
                  { kind: 'gold', value: `+${arc.rewardGold}` },
                ]}
              />
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="min-h-[44px] w-full rounded-full bg-[#f5f5f7] px-6 py-3 text-sm font-semibold text-[#111113] hover:bg-white"
        >
          {de ? 'Abenteuer fortsetzen' : 'Continue Adventure'}
        </button>
      </div>
    );
  }

  const mech = getBossMechanicInfo(stage.mechanic, stage.mechanicDomain, lang);

  return (
    <div className="space-y-6">
      <div className="text-center">
        <p className="text-[11px] font-bold tracking-[0.24em] uppercase" style={{ color: mapDef.accent }}>
          {de ? `Kapitel ${arc.chapterNumeral} · Etappe ${stageIdx + 1} / ${arc.stages.length}` : `Chapter ${arc.chapterNumeral} · Stage ${stageIdx + 1} / ${arc.stages.length}`}
        </p>
        <h2 className="mt-1 text-xl font-bold tracking-[-0.02em] text-[#f5f5f7]">
          {de ? stage.cutsceneTitleDe : stage.cutsceneTitleEn}
        </h2>
        {region && (
          <p className="mt-1 text-xs text-secondary">
            {de ? `Schauplatz: ${region.name}` : `Region: ${region.name}`}
          </p>
        )}
      </div>

      {/* Dramatic Boss Showcase */}
      <div
        className="relative flex flex-col items-center ui-card-radius border border-white/[0.08] p-4"
        style={{
          background: `radial-gradient(circle at 50% 42%, ${stage.color}22 0%, #0d0d12 72%)`,
        }}
      >
        <div className="h-32 w-40">
          <BossSprite wins={stageIdx} art={stage.art} name={stage.bossName} className="h-full w-full" />
        </div>
        <p className="mt-2 text-sm font-extrabold tracking-wide text-[#f5f5f7]">{stage.bossName}</p>
        <p className="text-xs text-[#9c9cb0]">
          {de ? stage.bossSubtitleDe : stage.bossSubtitleEn} ·{' '}
          <span className="font-mono-num font-semibold text-[#f5f5f7]">
            <RewardValue kind="hp" value={stage.hp} iconClassName="h-3.5 w-3.5" />
          </span>
        </p>
      </div>

      <MerlinDialogue text={de ? stage.merlinTextDe : stage.merlinTextEn} />

      {/* Boss Special Mechanic Callout */}
      <div className="ui-card-radius border border-white/[0.08] bg-[#121218] p-4">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-bold uppercase tracking-wider text-secondary">
            {de ? 'Spezial-Mechanik' : 'Special Mechanic'}
          </span>
          <span className="font-bold" style={{ color: mech.accent }}>
            {mech.title} · {mech.shortHint}
          </span>
        </div>
        <p className="mt-1 text-xs leading-relaxed text-secondary">{mech.detail}</p>
      </div>

      <button
        type="button"
        onClick={onClose}
        className="min-h-[44px] w-full rounded-full bg-[#f5f5f7] px-6 py-3 text-sm font-semibold text-[#111113] hover:bg-white"
      >
        {de ? 'In die Schlacht ziehen' : 'Enter Campaign Battle'}
      </button>
    </div>
  );
}

function InventoryModal({
  save,
  onClose,
  onToggleItem,
  onActivateCosmetic,
  onOpenPets,
  onGoMarket,
}: {
  save: HeroSave;
  onClose: () => void;
  onToggleItem: (itemId: string, currentlyEquipped: boolean, slot: EquipSlot) => void;
  onActivateCosmetic?: (id: string) => void;
  onOpenPets?: () => void;
  onGoMarket: () => void;
}) {
  const de = save.language === 'de';
  const activeGear = save.costumeMode ? save.costume : save.equipped;
  const ownedGear = save.owned
    .map((id) => ITEMS.find((item) => item.id === id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));
  const ownedCosmetics = save.ownedCosmetics
    .map((id) => COSMETICS.find((item) => item.id === id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  return (
    <div className="space-y-6">
      <ModalHeader title={de ? 'Schatztruhe' : 'Treasure Chest'} onClose={onClose} />

      <div className="rounded-xl border border-white/[0.07] bg-[#131317] p-3">
        <RewardValue kind="gold" value={save.gold} iconClassName="h-4 w-4" />
      </div>

      {/* Owned Equipment */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-secondary">
            {save.costumeMode
              ? de ? 'Ausrüstung (Kosmetik-Modus)' : 'Gear (Vanity Mode)'
              : de ? 'Ausrüstung' : 'Equipment'}
          </h3>
          <span className="font-mono-num text-xs text-secondary">{ownedGear.length}</span>
        </div>

        {ownedGear.length > 0 ? (
          <div className="arcana-scroll max-h-[34dvh] space-y-2 overflow-y-auto pr-1">
            {ownedGear.map((item) => {
              const isEquipped = activeGear[item.slot] === item.id;
              const allowed = isGearAllowedForClass(item, save.className);
              const statsSummary = Object.entries(item.stats)
                .filter(([, val]) => Boolean(val))
                .map(([stat, val]) => `+${val} ${stat.toUpperCase()}`)
                .join(' · ');

              return (
                <div
                  key={item.id}
                  className={`flex items-center gap-3 rounded-xl border p-3 transition-colors ${
                    isEquipped
                      ? 'border-[#b996ff]/45 bg-[#262033]'
                      : 'border-white/[0.07] bg-[#1f1f24]'
                  }`}
                >
                  <div className="grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-white/[0.08] bg-[#111115] p-1">
                    <GearIcon itemId={item.id} sprite={item.sprite} className="h-full w-full" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[#f5f5f7]">{item.name}</p>
                    <p className="font-mono-num truncate text-[11px] text-[#9b9ba4]">
                      {item.slot}{statsSummary ? ` · ${statsSummary}` : ''}
                    </p>
                    {allowed&&!isEquipped&&<EquipmentDelta save={save} item={item}/>}
                  </div>
                  {allowed ? (
                    <button
                      type="button"
                      onClick={() => onToggleItem(item.id, isEquipped, item.slot)}
                      className={`min-h-[34px] shrink-0 rounded-full px-3 text-xs font-semibold transition-colors ${
                        isEquipped
                          ? 'border border-white/15 bg-[#352d47] text-[#f5f5f7] hover:bg-[#433959]'
                          : 'bg-[#f5f5f7] text-[#111113] hover:bg-white'
                      }`}
                    >
                      {isEquipped ? (de ? 'Ablegen' : 'Unequip') : (de ? 'Ausrüsten' : 'Equip')}
                    </button>
                  ) : (
                    <span className="shrink-0 text-[11px] font-medium text-secondary">
                      {item.allowedClasses?.join('/')}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-white/[0.1] p-4 text-center text-xs text-secondary">
            {de
              ? 'Noch keine Ausrüstung in deiner Truhe. Besuche den Markt!'
              : 'No gear in your chest yet. Visit the Market to unlock items.'}
          </p>
        )}
      </section>

      {/* Owned Cosmetics */}
      {ownedCosmetics.length > 0 && (
        <section className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-secondary">
              {de ? 'Kosmetik & Akzente' : 'Cosmetics'}
            </h3>
            <span className="font-mono-num text-xs text-secondary">{ownedCosmetics.length}</span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {ownedCosmetics.map((cos) => {
              const active = save.activeCosmetics[cos.type] === cos.id;
              return (
                <div
                  key={cos.id}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 ${
                    active ? 'border-[#b996ff]/45 bg-[#262033]' : 'border-white/[0.07] bg-[#1f1f24]'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[#f5f5f7]">
                      {cos.icon} {cos.name}
                    </p>
                    <p className="text-[10px] text-secondary">{cos.type}</p>
                  </div>
                  {onActivateCosmetic && (
                    <button
                      type="button"
                      onClick={() => onActivateCosmetic(cos.id)}
                      className={`min-h-[30px] shrink-0 rounded-full px-3 text-[11px] font-semibold ${
                        active
                          ? 'border border-white/15 bg-[#352d47] text-[#f5f5f7]'
                          : 'bg-[#2a2a31] text-[#e4e4ec] hover:bg-[#35353e]'
                      }`}
                    >
                      {active ? (de ? 'Aktiv' : 'Active') : (de ? 'Wählen' : 'Use')}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-3 border-t border-white/[0.07] pt-3">
        {onOpenPets && (
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenPets();
            }}
            className="min-h-[42px] flex-1 rounded-full border border-white/[0.1] bg-[#202025] px-4 py-2 text-xs font-semibold text-[#f5f5f7] hover:bg-[#2a2a31]"
          >
            {de ? 'Gefährten' : 'Companions'}
          </button>
        )}
        <button
          type="button"
          onClick={onGoMarket}
          className="min-h-[42px] flex-1 rounded-full bg-[#f5f5f7] px-4 py-2 text-xs font-semibold text-[#111113] hover:bg-white"
        >
          {de ? 'Zum Markt' : 'Visit Market'}
        </button>
      </div>
    </div>
  );
}
