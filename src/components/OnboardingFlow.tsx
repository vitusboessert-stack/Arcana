import { getStarterWeaponId } from '../engine/game';
import { Journey, defaultTimes, goals, SymbolIcon } from './Journey';
import type { JourneyPlan } from '../types/arcana';
import profile from '../assets/journeys/merlin-0.webp';
import { ClassSeal } from './ClassSeal';
import { useEffect, useState, type CSSProperties } from 'react';
import { Check, ChevronRight } from 'lucide-react';
import {
  AVATAR_DEFAULT,
  CLASS_COLORS,
  CLASS_DESCRIPTIONS,
  CLASSES,
  type AvatarConfig,
  type ClassName,
} from '../types/arcana';
import { avatarLandscape } from '../sprites/paintedBackdrops';
import { AvatarWorkshop } from './AvatarWorkshop';
import { HeroAvatar } from './PixelSprite';

interface OnboardingFlowProps {
  existingHeroName?: string;
  initialAvatar?: AvatarConfig;
  initialClass?: ClassName;
  unavailable: number[];
  previous?: JourneyPlan;
  onExit: () => void;
  onComplete: (
    name: string,
    avatar: AvatarConfig,
    className: ClassName,
    plan: JourneyPlan,
    first?: number,
    effort?: 'A' | 'B' | 'C',
  ) => void;
}

export function OnboardingFlow({
  existingHeroName,
  initialAvatar,
  initialClass = 'Knight',
  unavailable,
  previous,
  onExit,
  onComplete,
}: OnboardingFlowProps) {
  const [step, setStep] = useState(0);
  const [heroName, setHeroName] = useState(existingHeroName || '');
  const [avatar, setAvatar] = useState<AvatarConfig>(initialAvatar || { ...AVATAR_DEFAULT });
  const [selectedClass, setSelectedClass] = useState<ClassName>(initialClass);
  const [plan, change] = useState<JourneyPlan>(
    previous ?? { selected: [], effort: -1, barrier: -1, times: defaultTimes },
  );
  const [first, setFirst] = useState<number>();
  const [effort, setEffort] = useState<'A' | 'B' | 'C'>();
  const choices = (plan.selected.length ? plan.selected : [6]).filter((i) => !unavailable.includes(i));
  const times = plan.times
    .filter((t) => t.enabled)
    .map((t) => Math.floor(t.minutes / 60) + ':' + String(t.minutes % 60).padStart(2, '0'));
  const finish = (tick: boolean) =>
    onComplete(heroName.trim(), avatar, selectedClass, plan, tick ? first : undefined, effort);
  useEffect(() => {
    if (step === 7) {
      const timer = setTimeout(() => setStep(8), 3200);
      return () => clearTimeout(timer);
    }
    window.scrollTo(0, 0);
  }, [step]);
  return (
    <main className="journey" data-step={step} key={step}>
      {step < 2 && (step === 1 || initialAvatar) && (
        <button
          className="journey-close"
          aria-label="Back"
          onClick={() => (step === 1 ? setStep(0) : onExit())}
        >
          ×
        </button>
      )}
      {step >= 2 && (
        <header>
          <button
            aria-label="Back"
            onClick={() => {
              setFirst(undefined);
              setEffort(undefined);
              setStep(step === 8 ? 6 : step - 1);
            }}
          >
            ‹
          </button>
          <progress value={step - 1} max={10} />
        </header>
      )}
      {step < 6 ? (
        <Journey page={step} plan={plan} change={change} go={setStep} />
      ) : (
        <>
          {[10, 11].includes(step) && (
            <HeroAvatar
              avatar={avatar}
              className={selectedClass}
              fullBody
              useProfileLandscape
              equipped={{ Weapon: getStarterWeaponId(selectedClass) }}
              classNameWrapper="chapter-hero"
            />
          )}
          {step === 10 && (
            <>
              <h1>What should we call you?</h1>
              <p>Choose a name for your hero.</p>
              <input
                id="hero-name-input"
                aria-label="Hero name"
                maxLength={24}
                value={heroName}
                onChange={(event) => setHeroName(event.target.value)}
                placeholder="Your hero name"
                autoComplete="off"
              />
            </>
          )}
          {step === 6 && (
            <>
              <div className="journal-art" role="img" aria-label="Merlin reads with his cat in the library" />
              <div className="journal-note">
                <div>
                  <img src={profile} alt="" />
                  <strong>MERLIN</strong> The Wise
                </div>
                Got it.{' '}
                {plan.selected.length ? (
                  <>
                    Here’s what I’ve written down for you.{' '}
                    <strong>{plan.selected.map((i) => goals[i][2]).join(' · ')}</strong>.
                  </>
                ) : (
                  'Let’s try a glass of water. You can skip it if you like.'
                )}{' '}
                {times.length ? 'Reminders set for ' + times.join(', ') + '.' : 'No reminders for now.'}
              </div>
            </>
          )}
          {step === 7 && (
            <div
              className="chapter-scene"
              style={{ backgroundImage: 'url(' + avatarLandscape(avatar.bg) + ')' }}
            >
              <HeroAvatar
                avatar={avatar}
                className={selectedClass}
                fullBody
                includeBackground={false}
                equipped={{ Weapon: getStarterWeaponId(selectedClass) }}
                classNameWrapper="stage-avatar"
              />
              <button className="chapter-title" onClick={() => setStep(8)}>
                <small>CHAPTER 2</small>
                <h1>Your hero</h1>
                <span>✦</span>Make your hero, then watch them grow.
              </button>
            </div>
          )}
          {step === 8 && (
            <>
              <h1 className="sr-only">Shape your hero</h1>
              <AvatarWorkshop avatar={avatar} className={selectedClass} onChange={setAvatar} />
            </>
          )}
          {step === 9 && (
            <>
              <h1>Choose your combat class</h1>
              <div className="grid gap-3 md:grid-cols-2" role="group" aria-label="Combat classes">
                {CLASSES.map((c) => {
                  const active = selectedClass === c;
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setSelectedClass(c)}
                      aria-pressed={active}
                      style={{ '--onboarding-class-color': CLASS_COLORS[c] } as CSSProperties}
                      className="onboarding-class-card relative isolate flex min-h-48 min-w-0 flex-col items-start overflow-hidden rounded-2xl border p-3.5 text-left sm:p-4"
                    >
                      <HeroAvatar
                        avatar={{ ...avatar, bg: 0 }}
                        className={c}
                        equipped={{ Weapon: getStarterWeaponId(c) }}
                        fullBody
                        classNameWrapper="onboarding-class-scene"
                      />
                      <span className="onboarding-class-seal grid h-9 w-9 place-items-center rounded-lg border">
                        <ClassSeal className={c} />
                      </span>
                      <span className="mt-2 text-lg font-bold text-white">{c}</span>
                      <span className="mt-1 max-w-[53%] text-xs leading-snug text-[#c7c3d4]">
                        {CLASS_DESCRIPTIONS[c]}
                      </span>
                      <span
                        className={`mt-3 inline-flex min-h-8 items-center gap-1.5 rounded-full px-3 text-xs font-bold ${active ? 'bg-[#353045] text-white' : 'bg-[#f0edf4] text-[#191620]'}`}
                      >
                        {active ? 'Selected Path' : 'Choose Class'}
                        {active ? (
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </>
          )}
          {step === 11 && (
            <>
              <h1>Tick off your first habit</h1>
              <p>
                {choices.length
                  ? 'Choose one you’ve already done today.'
                  : 'No starter habits are due. You’re all set!'}
              </p>
              <div className="journey-list">
                {choices.map((i) => (
                  <button
                    className="journey-card"
                    key={i}
                    aria-pressed={first === i}
                    onClick={() => setFirst(first === i ? undefined : i)}
                  >
                    <i>
                      <SymbolIcon shape={goals[i][1]} />
                    </i>
                    <span>{goals[i][2]}</span>
                    <b>{first === i && <Check />}</b>
                  </button>
                ))}
              </div>
              {plan.effort === 3 && first !== undefined && (
                <div className="first-effort">
                  How much effort?
                  {(['C', 'B', 'A'] as const).map((v, i) => (
                    <button key={v} aria-pressed={effort === v} onClick={() => setEffort(v)}>
                      {['Small', 'Medium', 'Large'][i]}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
          {step !== 7 && (
            <footer>
              <button
                className="journey-next"
                disabled={
                  (step === 10 && !heroName.trim()) ||
                  (step === 11 &&
                    choices.length > 0 &&
                    (first === undefined || (plan.effort === 3 && !effort)))
                }
                onClick={() => (step === 11 ? finish(choices.length > 0) : setStep(step + 1))}
              >
                {step === 6
                  ? 'Make my hero'
                  : step === 8
                    ? 'Looks good'
                    : step === 11 && choices.length
                      ? 'Complete habit'
                      : 'Continue'}{' '}
                →
              </button>
              {step === 11 && choices.length > 0 && (
                <button onClick={() => finish(false)}>Maybe later</button>
              )}
            </footer>
          )}
        </>
      )}
    </main>
  );
}
