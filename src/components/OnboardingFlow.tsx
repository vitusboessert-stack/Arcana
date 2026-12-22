import { getStarterWeaponId } from '../engine/game';
import { Journey, defaultTimes } from './Journey';
import type { JourneyPlan } from '../types/arcana';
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
import { AvatarWorkshop } from './AvatarWorkshop';
import { HeroAvatar } from './PixelSprite';

interface OnboardingFlowProps {
  existingHeroName?: string;
  initialAvatar?: AvatarConfig;
  initialClass?: ClassName;
  previous?: JourneyPlan;
  onExit: () => void;
  onComplete: (name: string, avatar: AvatarConfig, className: ClassName, plan: JourneyPlan) => void;
}

export function OnboardingFlow({
  existingHeroName,
  initialAvatar,
  initialClass = 'Knight',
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
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [step]);
  return (
    <main className="journey" key={step}>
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
          <button aria-label="Back" onClick={() => setStep(step - 1)}>
            ‹
          </button>
          <progress value={step - 1} max={7} />
        </header>
      )}
      {step < 6 ? (
        <Journey page={step} plan={plan} change={change} go={setStep} />
      ) : (
        <>
          {step === 6 && (
            <>
              <h1>What should Merlin call you?</h1>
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
          {step === 7 && (
            <>
              <h1>Shape your hero</h1>
              <AvatarWorkshop avatar={avatar} className={selectedClass} onChange={setAvatar} />
            </>
          )}
          {step === 8 && (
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
          <footer>
            <button
              className="journey-next"
              disabled={!heroName.trim()}
              onClick={() =>
                step < 8 ? setStep(step + 1) : onComplete(heroName.trim(), avatar, selectedClass, plan)
              }
            >
              {step === 8 ? 'Enter the Realm' : 'Continue'} →
            </button>
          </footer>
        </>
      )}
    </main>
  );
}
