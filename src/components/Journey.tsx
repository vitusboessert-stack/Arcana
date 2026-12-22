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
  Sunrise,
  Sun,
  Sunset,
  Moon,
  Check,
  ChevronDown,
  X,
} from 'lucide-react';
import { CompanionMotionSheet } from './CompanionMotionSheet';

import elder from '../assets/journeys/merlin-1.webp';
import seed from '../assets/journeys/story-seed.webp';
import stars from '../assets/journeys/story-stars.webp';
import reward from '../assets/journeys/story-reward.webp';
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
  ['Easy enough', 'Habits count as Small effort', 1, 'C'],
  ['Some days are hard', 'Habits count as Medium effort', 2, 'B'],
  ['Most days are hard', 'Habits count as Large effort', 3, 'A'],
  [
    'It changes day to day',
    'Rate each habit when you finish it',
    'M1 10h5L9 1h2l3 14 2-7h2l2 3h3v3h-5l-3 9h-2L10 9l-2 5H1z',
    'ask',
  ],
] as const;
const barriers = [
  [
    'I start strong, then give up',
    'Usually in the second week',
    'M4 5h14q3 0 3 3v1h2v6h-2v1q0 3-3 3H4q-3 0-3-3V8q0-3 3-3m5 3v8h9V8z',
    'Start small. Even one page counts on a difficult day.',
  ],
  [
    'I forget',
    'I only remember at bedtime',
    'M2 1l21 21-2 2-6-6H2l3-5V8L0 3zM8 4Q10 2 12 2q7 0 7 8v5zM9 20h6q-3 6-6 0',
    'Let’s pick a time that fits your routine. I’ll remind you while Arcana is open.',
  ],
  [
    'I take on too much',
    'Then I stop doing any of it',
    'M1 7l11-6 11 6-11 6zM1 12l3-1.5 8 4.5 8-4.5 3 1.5-11 6zM1 17l3-1.5 8 4.5 8-4.5 3 1.5-11 6z',
    'One habit is enough to start. Add another when it feels easy.',
  ],
  [
    'It gets boring',
    'Habit apps start to feel like chores',
    'M12 1a11 11 0 1 0 0 22 11 11 0 1 0 0-22M7 8h3v3H7zm7 0h3v3h-3zM7 15h10v2H7z',
    'Spend the gold you earn on something special for your hero.',
  ],
  [
    'Life gets busy',
    'Work, family, travel and more',
    'M3 4h3V1h3v3h6V1h3v3h3q1 0 1 2v14q0 2-2 2H4q-2 0-2-2V6q0-2 1-2M5 8h14v2H5zm1 5h3v3H6zm5 0h3v3h-3zm5 0h3v3h-3z',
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
  [
    'Build real-life habits',
    'Get better in real life and have fun along the way.',
    'M11 22v-8C5 14 2 11 2 5c6 0 10 3 10 8 0-7 3-11 10-11 0 7-3 11-9 11v9z',
    seed,
    'Merlin plants a sapling at sunrise',
  ],
  [
    'Grow your hero',
    'Earn XP with every habit, level up and unlock new skills.',
    'M12 2 23 13h-6v8H7v-8H1Z',
    stars,
    'Merlin draws a constellation above the clouds',
  ],
  [
    'Make your progress tangible',
    'Spend your quest gold on gear and rewards you love.',
    'M6 2h12v2h5q0 9-7 10l-2.5 2v3H18v3H6v-3h4.5v-3L8 14Q1 13 1 4h5zm0 4H3.5Q4 10 7 11zm12 0-1 5q3-1 3.5-5z',
    reward,
    'Merlin offers a medal at the lantern market',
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
function SymbolIcon({ shape }: { shape: string | number }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
      {typeof shape === 'number' ? (
        [0, 1, 2].map((n) => (
          <rect
            key={n}
            x={3 + n * 7}
            y={13 - n * 5}
            width="4"
            height={8 + n * 5}
            rx="2"
            opacity={n < shape ? 1 : 0.22}
          />
        ))
      ) : (
        <path fillRule="evenodd" d={shape} />
      )}
    </svg>
  );
}
function Stories({ next }: { next: () => void }) {
  const [index, set] = useState(0);
  return (
    <div className="story-page">
      <div
        role="img"
        aria-label={scenes[index][4]}
        className="story-art"
        key={index}
        style={{ backgroundImage: 'url(' + scenes[index][3] + ')' }}
      ></div>
      <section>
        <small>HOW ARCANA WORKS</small>
        <h1>Make real life a game</h1>
        <p>Meet Merlin. He’ll be your guide on this journey.</p>
        {scenes.map(([title, copy, shape], i) => (
          <button key={title} aria-pressed={index === i} onClick={() => set(i)}>
            <i>
              <SymbolIcon shape={shape} />
              {index === i && (
                <svg className="scene-ring" viewBox="0 0 40 40" aria-hidden="true">
                  <circle
                    cx="20"
                    cy="20"
                    r="19"
                    fill="none"
                    stroke="var(--accent, #bb9ada)"
                    strokeWidth="2"
                    pathLength="1"
                    strokeDasharray="1"
                    onAnimationEnd={() => set((i + 1) % scenes.length)}
                  />
                </svg>
              )}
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
          {(page === 3 ? efforts : barriers).map(([name, copy, shape], i) => {
            const active = (page === 3 ? effort : barrier) === i;
            return (
              <button
                key={name}
                className="journey-card"
                aria-pressed={active}
                onClick={() => change({ ...plan, [page === 3 ? 'effort' : 'barrier']: i })}
              >
                <i>
                  <SymbolIcon shape={shape} />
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
