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
import { HeroAvatar, MerlinAvatar } from './PixelSprite';

interface OnboardingFlowProps {
  existingHeroName?: string;
  initialAvatar?: AvatarConfig;
  initialClass?: ClassName;
  hasExistingSave: boolean;
  mode: 'start' | 'onboarding';
  onStartNew: () => void;
  onContinueExisting: () => void;
  onBackToStart: () => void;
  onComplete: (name: string, avatar: AvatarConfig, className: ClassName) => void;
}

const DIALOGUES = [
  'Greetings, traveler. I am Merlin, keeper of Arcana. What name shall be written in the Chronicle of your journey?',
  'Excellent. Now shape your hero. Customize your hair, eyes, clothing, and biome backdrop in crisp pixel art.',
  'Your final choice: a combat path. Each class unlocks unique skills at Level 10, while your personal appearance remains yours.',
];

export function OnboardingFlow({
  existingHeroName,
  initialAvatar,
  initialClass = 'Knight',
  hasExistingSave,
  mode,
  onStartNew,
  onContinueExisting,
  onBackToStart,
  onComplete,
}: OnboardingFlowProps) {
  const [step, setStep] = useState(0);
  const [heroName, setHeroName] = useState(existingHeroName || '');
  const [avatar, setAvatar] = useState<AvatarConfig>(initialAvatar || { ...AVATAR_DEFAULT });
  const [selectedClass, setSelectedClass] = useState<ClassName>(initialClass);
  const [typedText, setTypedText] = useState('');
  const [dialogDone, setDialogDone] = useState(false);

  function goToStep(next: number) {
    setTypedText('');
    setDialogDone(false);
    setStep(next);
  }

  useEffect(() => {
    if (mode === 'onboarding') window.scrollTo({ top: 0, behavior: 'instant' });
  }, [mode, step]);

  useEffect(() => {
    if (mode !== 'onboarding' || dialogDone) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTypedText(DIALOGUES[step]);
      setDialogDone(true);
      return;
    }
    const words = DIALOGUES[step].split(' ');
    let count = 0;
    const timer = window.setInterval(() => {
      count++;
      setTypedText(words.slice(0, count).join(' '));
      if (count === words.length) {
        window.clearInterval(timer);
        setDialogDone(true);
      }
    }, 60);
    return () => window.clearInterval(timer);
  }, [mode, step, dialogDone]);

  if (mode === 'start') {
    return (
      <div className="mx-auto flex min-h-dvh max-w-4xl flex-col items-center justify-center px-6 py-12 text-center">
        <p className="text-xs font-bold tracking-[0.25em] text-[#9b7bf0]">ARCANA</p>
        <p className="mt-2 text-sm text-[#a2a2b3]">
          A pixel RPG built from your everyday victories
        </p>

        <div className="my-8 flex items-end justify-center gap-4">
          <MerlinAvatar classNameWrapper="h-48 w-36 rounded-2xl border border-[#3d3c4c] shadow-2xl" />
          {hasExistingSave && initialAvatar && (
            <HeroAvatar
              avatar={initialAvatar}
              className={initialClass}
              classNameWrapper="h-48 w-36 rounded-2xl border border-[#3d3c4c] shadow-2xl"
            />
          )}
        </div>

        <h1 className="max-w-xl text-3xl font-bold leading-tight text-[#f4f4f8] sm:text-4xl">
          {hasExistingSave && existingHeroName
            ? `Welcome back, ${existingHeroName}.`
            : 'Every legend starts with one small step.'}
        </h1>
        <p className="mt-3 max-w-md text-base font-medium text-[#9c9cb0]">
          Forge habits. Fight darkness. Build your guild.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {hasExistingSave ? (
            <button
              type="button"
              onClick={onContinueExisting}
              className="min-h-[48px] rounded-xl bg-[#9b7bf0] px-8 py-3 text-sm font-bold text-[#14111c] shadow-lg shadow-[#9b7bf0]/20 transition-colors hover:bg-[#b094f7] whitespace-nowrap"
            >
              Start Adventure
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                goToStep(0);
                onStartNew();
              }}
              className="min-h-[48px] rounded-xl bg-[#9b7bf0] px-8 py-3 text-sm font-bold text-[#14111c] transition-colors hover:bg-[#b094f7] whitespace-nowrap"
            >
              Begin Your Journey
            </button>
          )}
        </div>

        <p className="mt-12 text-xs text-[#767687]">
          Offline single-player · Private browser save · JSON backup included
        </p>
      </div>
    );
  }

  const canProceed = dialogDone && (step !== 0 || heroName.trim().length > 0);
  const dialogue = (
    <div className="flex items-start gap-3 rounded-2xl border border-[#64533e] bg-[#231e19] p-3.5 sm:p-4">
      <MerlinAvatar speaking={!dialogDone} includeBackground={false}
        classNameWrapper="h-16 w-12 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="text-xs font-bold tracking-wide text-[#e8b84b]">Merlin · Keeper of Arcana</p>
        <p className="mt-1 grid text-sm leading-relaxed text-[#fff7e7]">
          {!dialogDone && <span aria-hidden="true" className="invisible col-start-1 row-start-1">{DIALOGUES[step]}</span>}
          <span className="col-start-1 row-start-1">{typedText}</span>
        </p>
        {!dialogDone && (
          <button type="button" className="mt-1 min-h-8 text-xs font-semibold text-[#d6c29d] underline-offset-4 hover:underline"
            onClick={() => {
              setTypedText(DIALOGUES[step]);
              setDialogDone(true);
            }}>
            Skip dialogue
          </button>
        )}
      </div>
    </div>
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
                    <HeroAvatar avatar={{ ...avatar, bg: 0 }} className={c} showClassPreview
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
