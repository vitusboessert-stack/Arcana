import { getStarterWeaponId } from '../engine/game';
import { merlinRevealDuration, MerlinDialogue } from './MerlinDialogue';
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
  onBackToStart: () => void;
  onComplete: (name: string, avatar: AvatarConfig, className: ClassName) => void;
}

const DIALOGUES = [
  'Greetings, traveler. I am Merlin, keeper of Arcana. What **name shall be written** in the Chronicle of your journey?',
  'Excellent. Now **shape your hero**. Customize your hair, eyes, clothing, and biome backdrop in crisp pixel art.',
  'Your final choice: **a combat path**. Each class unlocks unique skills at Level 10, while your personal appearance remains yours.',
];

export function OnboardingFlow({
  existingHeroName,
  initialAvatar,
  initialClass = 'Knight',
  onBackToStart,
  onComplete,
}: OnboardingFlowProps) {
  const [step, setStep] = useState(0);
  const [heroName, setHeroName] = useState(existingHeroName || '');
  const [avatar, setAvatar] = useState<AvatarConfig>(initialAvatar || { ...AVATAR_DEFAULT });
  const [selectedClass, setSelectedClass] = useState<ClassName>(initialClass);
  const [dialogDone, setDialogDone] = useState(false);

  function goToStep(next: number) {
    setDialogDone(false);
    setStep(next);
  }

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [step]);

  useEffect(() => {
    if (dialogDone) return;
    const duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0
      : merlinRevealDuration(DIALOGUES[step]);
    const timer = window.setTimeout(() => setDialogDone(true), duration);
    return () => window.clearTimeout(timer);
  }, [step, dialogDone]);

  const canProceed = dialogDone && (step !== 0 || heroName.trim().length > 0);
  const dialogue = (
    <MerlinDialogue translucent key={step} title="Keeper of Arcana" text={DIALOGUES[step]} active={!dialogDone}>
      {!dialogDone && (
        <button type="button" className="mt-1 min-h-8 text-xs font-semibold text-[#d6c29d] underline-offset-4 hover:underline"
          onClick={() => setDialogDone(true)}>Skip dialogue</button>
      )}
    </MerlinDialogue>
  );

  return (
    <div className="onboarding-shell flex min-h-dvh flex-col">
      <header className="mx-auto mb-4 w-full max-w-3xl px-4 sm:px-6">
        <div className="flex items-center justify-between gap-4 border-b border-[#2e2d38] pb-3">
          <span className="onboarding-mark h-9 w-10 shrink-0" role="img" aria-label="Arcana" />
          <p className="min-w-0 text-right text-xs font-semibold text-[#b8b4c6]">
            Chapter {step + 1} of 3 <span className="block text-[#9691a4] sm:inline">Character Creation</span>
          </p>
        </div>
      </header>

      <div key={step} className="section-enter mx-auto w-full max-w-3xl flex-1 px-4 sm:px-6">
        {step === 0 && (
          <div className="mx-auto max-w-xl space-y-4">
            {dialogue}
            <div className="rounded-2xl border border-[#343340] bg-[#222229] p-4">
              <label htmlFor="hero-name-input" className="block text-sm font-bold text-[#f4f4f8]">Your Hero Name</label>
              <input id="hero-name-input" type="text" maxLength={24} value={heroName}
                onChange={(event) => setHeroName(event.target.value)} placeholder="Write your adventurer name" autoComplete="off"
                className="mt-2 min-h-[46px] w-full rounded-xl border border-[#3d3c4c] bg-[#18181c] px-4 text-base text-[#f4f4f8] placeholder:text-[#767687] focus:border-[#9b7bf0] focus:outline-none" />
            </div>
          </div>
        )}

        {step === 1 && <AvatarWorkshop avatar={avatar} className={selectedClass} onChange={setAvatar} merlinSection={dialogue} />}

        {step === 2 && (
          <div className="space-y-4">
            {dialogue}
            <h2 className="text-xl font-bold text-[#f4f4f8]">Choose Your Combat Class</h2>
            <div className="grid gap-3 md:grid-cols-2" role="group" aria-label="Combat classes">
              {CLASSES.map((c) => {
                const active = selectedClass === c;
                return (
                  <button key={c} type="button" onClick={() => setSelectedClass(c)} aria-pressed={active}
                    style={{ '--onboarding-class-color': CLASS_COLORS[c] } as CSSProperties}
                    className="onboarding-class-card relative isolate flex min-h-48 min-w-0 flex-col items-start overflow-hidden rounded-2xl border p-3.5 text-left sm:p-4">
                    <HeroAvatar avatar={{ ...avatar, bg: 0 }} className={c} equipped={{ Weapon: getStarterWeaponId(c) }} fullBody
                      classNameWrapper="onboarding-class-scene" />
                    <span className="onboarding-class-seal grid h-9 w-9 place-items-center rounded-lg border">
                      <ClassSeal className={c} />
                    </span>
                    <span className="mt-2 text-lg font-bold text-white">{c}</span>
                    <span className="mt-1 max-w-[53%] text-xs leading-snug text-[#c7c3d4]">{CLASS_DESCRIPTIONS[c]}</span>
                    <span className={`mt-3 inline-flex min-h-8 items-center gap-1.5 rounded-full px-3 text-xs font-bold ${active ? 'bg-[#353045] text-white' : 'bg-[#f0edf4] text-[#191620]'}`}>
                      {active ? 'Selected Path' : 'Choose Class'}
                      {active ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <footer className="onboarding-footer sticky bottom-0 z-10 mt-4">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-2 px-4 sm:px-6">
          <button type="button"
            onClick={() => step === 0 ? onBackToStart() : goToStep(step - 1)}
            className="min-h-11 rounded-xl px-2 text-sm font-bold text-[#b8b4c6] hover:text-white">
            ← Back
          </button>
          <div className="flex items-center gap-1.5" aria-hidden="true">
            {[0, 1, 2].map((n) => <span key={n} className={`h-1.5 w-1.5 rounded-full ${n === step ? 'bg-[#9b7bf0]' : 'bg-[#3d3c4c]'}`} />)}
          </div>
          <button type="button" disabled={!canProceed}
            onClick={() => step < 2 ? goToStep(step + 1) : onComplete(heroName.trim() || 'Adventurer', avatar, selectedClass)}
            className="min-h-11 rounded-xl bg-[#9b7bf0] px-3 text-sm font-bold whitespace-nowrap text-[#14111c] hover:bg-[#b094f7] disabled:opacity-40 sm:px-5">
            {step === 2 ? 'Enter the Realm' : 'Continue'} ›
          </button>
        </div>
      </footer>
    </div>
  );
}
