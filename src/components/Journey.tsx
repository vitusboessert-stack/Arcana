import { useEffect, useRef, useState } from 'react';
import {
  Dumbbell,
  BedDouble,
  BookOpen,
  Target,
  Flower2,
  Apple,
  Droplet,
  Brush,
  ChartNoAxesColumn,
  Activity,
  BatteryLow,
  BellOff,
  Layers,
  Meh,
  CalendarDays,
  Sunrise,
  Sun,
  Sunset,
  Moon,
  Check,
  ChevronDown,
  X,
  Swords,
  Trophy,
  Sprout,
} from 'lucide-react';
import { CompanionMotionSheet } from './CompanionMotionSheet';
import wizard from '../assets/journeys/merlin-0.webp';
import elder from '../assets/journeys/merlin-1.webp';
import camp from '../assets/journeys/area-1.webp';
import hall from '../assets/journeys/area-0.webp';
import study from '../assets/journeys/area-2.webp';
import './journey.css';

export const goals = [
  ['Get fit', Dumbbell, 'Walk for 5 minutes'],
  ['Sleep better', BedDouble, 'Put my phone away before bed'],
  ['Read more', BookOpen, 'Read two pages'],
  ['Get things done', Target, 'Plan my top task'],
  ['Calm my mind', Flower2, 'Take five slow breaths'],
  ['Eat better', Apple, 'Eat a piece of fruit'],
  ['Drink more water', Droplet, 'Drink a glass of water'],
  ['Keep a tidy home', Brush, 'Tidy one surface'],
] as const;
export const efforts = [
  ['Easy enough', 'Habits count as Small effort', ChartNoAxesColumn, 'C'],
  ['Some days are hard', 'Habits count as Medium effort', ChartNoAxesColumn, 'B'],
  ['Most days are hard', 'Habits count as Large effort', ChartNoAxesColumn, 'A'],
  ['It changes day to day', 'Rate each habit when you finish it', Activity, 'ask'],
] as const;
const barriers = [
  [
    'I start strong, then give up',
    'Usually in the second week',
    BatteryLow,
    'Start small. Even one page counts on a difficult day.',
  ],
  [
    'I forget',
    'I only remember at bedtime',
    BellOff,
    'Let’s pick a time that fits your routine. I’ll remind you while Arcana is open.',
  ],
  [
    'I take on too much',
    'Then I stop doing any of it',
    Layers,
    'One habit is enough to start. Add another when it feels easy.',
  ],
  [
    'It gets boring',
    'Habit apps start to feel like chores',
    Meh,
    'Spend the gold you earn on something special for your hero.',
  ],
  [
    'Life gets busy',
    'Work, family, travel and more',
    CalendarDays,
    'Keep it short. Five minutes can still help your hero grow.',
  ],
] as const;
const slots = [
  ['Morning', Sunrise],
  ['Lunch', Sun],
  ['Evening', Sunset],
  ['Before bed', Moon],
] as const;
export const defaultTimes = [450, 750, 1110, 1290].map((minutes) => ({ minutes, enabled: false }));
import type { JourneyPlan as Plan } from '../types/arcana';
const scenes = [
  ['Build real-life habits', 'Get better in real life and have fun along the way.', Sprout, camp, wizard],
  ['Grow your hero', 'Earn XP with every habit, level up and unlock new skills.', Swords, study, elder],
  [
    'Make your progress tangible',
    'Spend your quest gold on gear and rewards you love.',
    Trophy,
    hall,
    wizard,
  ],
] as const;

function Guide({ text }: { text: string }) {
  return (
    <aside className="guide-note">
      <img src={elder} alt="" />
      <div>
        <b>Merlin</b>
        {text}
      </div>
    </aside>
  );
}
function Stories({ next }: { next: () => void }) {
  const [index, set] = useState(0);
  useEffect(() => {
    const timer = setTimeout(() => set((index + 1) % 3), 5000);
    return () => clearTimeout(timer);
  }, [index]);
  return (
    <div className="story-page">
      <div className="story-art" key={index} style={{ backgroundImage: 'url(' + scenes[index][3] + ')' }}>
        <img alt="Merlin" src={scenes[index][4]} />
      </div>
      <section>
        <small>HOW ARCANA WORKS</small>
        <h1>Make real life a game</h1>
        <p>Meet Merlin. He’ll be your guide on this journey.</p>
        {scenes.map(([title, copy, Icon], i) => (
          <button key={title} aria-pressed={index === i} onClick={() => set(i)}>
            <i>
              <Icon />
            </i>
            <span>
              {title}
              <em>{copy}</em>
            </span>
          </button>
        ))}
        <button className="journey-next" onClick={next}>
          Let’s begin →
        </button>
      </section>
    </div>
  );
}
function Wheel({
  values,
  initial,
  label,
  choose,
}: {
  values: string[];
  initial: number;
  label: string;
  choose: (i: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const start = useRef(initial);
  useEffect(() => {
    ref.current!.scrollTop = start.current * 44;
  }, []);
  return (
    <div
      ref={ref}
      className="journey-wheel"
      aria-label={label}
      role="group"
      onScroll={(e) =>
        choose(Math.max(0, Math.min(values.length - 1, Math.round(e.currentTarget.scrollTop / 44))))
      }
    >
      {values.map((v, i) => (
        <button
          key={v}
          aria-pressed={i === initial}
          onClick={() => {
            ref.current!.scrollTop = i * 44;
            choose(i);
          }}
        >
          {v}
        </button>
      ))}
    </div>
  );
}
const hour = (m: number) => Math.floor(m / 60) % 12 || 12;
const period = (m: number) => (m >= 720 ? 'PM' : 'AM');
function TimeSheet({
  slot,
  time,
  close,
  save,
}: {
  slot: number;
  time: number;
  close: () => void;
  save: (m: number) => void;
}) {
  const [h, H] = useState(hour(time) - 1),
    [m, M] = useState((time % 60) / 15),
    [a, A] = useState(+(time >= 720));
  const title = slots[slot][0] + ' reminder';
  return (
    <CompanionMotionSheet label={title} className="journey-sheet" onClose={close}>
      {(dismiss) => (
        <>
          <header>
            <h2>{title}</h2>
            <button aria-label="Close" onClick={() => dismiss()}>
              <X />
            </button>
          </header>
          <div className="journey-wheels">
            <Wheel
              label="Hour"
              values={Array.from({ length: 12 }, (_, i) => String(i + 1))}
              initial={h}
              choose={H}
            />
            <Wheel label="Minutes" values={['00', '15', '30', '45']} initial={m} choose={M} />
            <Wheel label="AM or PM" values={['AM', 'PM']} initial={a} choose={A} />
          </div>
          <footer>
            <button onClick={() => dismiss()}>Cancel</button>
            <button
              className="journey-next"
              onClick={() => {
                save((((h + 1) % 12) + a * 12) * 60 + m * 15);
                dismiss();
              }}
            >
              Set time
            </button>
          </footer>
        </>
      )}
    </CompanionMotionSheet>
  );
}
export function Journey({
  page,
  plan,
  change,
  go,
}: {
  page: number;
  plan: Plan;
  change: (p: Plan) => void;
  go: (p: number) => void;
}) {
  const [edit, setEdit] = useState<number | null>(null);
  const { selected, effort, barrier, times } = plan;
  const next = () => go(page + 1);
  if (page === 0)
    return (
      <div className="journey-start">
        <strong>A</strong>
        <button className="journey-next" onClick={next}>
          Start your journey
        </button>
      </div>
    );
  if (page === 1) return <Stories next={next} />;
  const disabled = page === 2 ? !selected.length : page === 3 ? effort < 0 : page === 4 ? barrier < 0 : false;
  const update = (i: number, minutes?: number) =>
    change({
      ...plan,
      times: times.map((t, j) =>
        i !== j ? t : { minutes: minutes ?? t.minutes, enabled: minutes !== undefined || !t.enabled },
      ),
    });
  return (
    <>
      <h1>
        {
          [
            'What do you want to get better at?',
            'How hard is it for you to stick with habits?',
            'What usually gets in the way?',
            'When should Merlin remind you?',
          ][page - 2]
        }
      </h1>
      <p>
        {
          [
            'Pick up to three. Merlin turns them into your first habits.',
            'No wrong answer. The harder it is for you, the more each habit is worth.',
            'No wrong answers. Pick the one that sounds most like you.',
            'Pick your times. Change them later by replaying onboarding in Settings.',
          ][page - 2]
        }
      </p>
      {page === 2 ? (
        <div className="journey-grid">
          {goals.map(([name, Icon], i) => {
            const active = selected.includes(i);
            return (
              <button
                className="journey-card"
                key={name}
                disabled={!active && selected.length >= 3}
                aria-pressed={active}
                onClick={() =>
                  change({ ...plan, selected: active ? selected.filter((j) => j !== i) : [...selected, i] })
                }
              >
                <i>
                  <Icon />
                </i>
                {name}
                {active && <Check />}
              </button>
            );
          })}
        </div>
      ) : page === 5 ? (
        <div className="journey-list">
          {slots.map(([name, Icon], i) => {
            const { enabled, minutes } = times[i];
            return (
              <div key={name} className="journey-card" data-active={enabled}>
                <button aria-pressed={enabled} onClick={() => update(i)}>
                  <i>
                    <Icon />
                  </i>
                  {name}
                  <b>{enabled && <Check />}</b>
                </button>
                <button className="journey-time" aria-label={name + ' time'} onClick={() => setEdit(i)}>
                  {hour(minutes)}:{String(minutes % 60).padStart(2, '0')} {period(minutes)}{' '}
                  <ChevronDown size={14} />
                </button>
              </div>
            );
          })}
          <em>Reminders appear while Arcana is open. No push notifications are sent.</em>
        </div>
      ) : (
        <div className="journey-list">
          {(page === 3 ? efforts : barriers).map(([name, copy, Icon], i) => {
            const active = (page === 3 ? effort : barrier) === i;
            return (
              <button
                key={name}
                className="journey-card"
                aria-pressed={active}
                onClick={() => change({ ...plan, [page === 3 ? 'effort' : 'barrier']: i })}
              >
                <i>
                  <Icon />
                </i>
                <span>
                  {name}
                  <em>{copy}</em>
                </span>
                <b>{active && <Check />}</b>
              </button>
            );
          })}
        </div>
      )}
      {page === 3 && (
        <Guide text="A tough habit or to-do takes more effort. You’ll earn more XP and gold for it, even if it looks easy to someone else." />
      )}
      {page === 4 && barrier >= 0 && <Guide text={barriers[barrier][3]} />}
      <footer>
        <button className="journey-next" disabled={disabled} onClick={next}>
          Continue →
        </button>
        {page === 2 && (
          <button
            onClick={() => {
              change({ ...plan, selected: [] });
              next();
            }}
          >
            None of these
          </button>
        )}
      </footer>
      {edit !== null && (
        <TimeSheet
          slot={edit}
          time={times[edit].minutes}
          close={() => setEdit(null)}
          save={(m) => update(edit, m)}
        />
      )}
    </>
  );
}
