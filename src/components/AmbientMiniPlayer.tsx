import { Pause, Play, SkipBack, SkipForward } from 'lucide-react';
import { AMBIENT_SOUNDSCAPES, unlockAudio } from '../engine/sound';
import type { AmbientSoundscapeId, AppLanguage } from '../types/arcana';
import { SoundscapeCoverArt } from './RealmViews';

export function AmbientMiniPlayer({ lang, enabled, trackId, onToggle, onSelectTrack }: {
  lang: AppLanguage;
  enabled: boolean;
  trackId: AmbientSoundscapeId;
  onToggle: (enabled: boolean) => void;
  onSelectTrack: (trackId: AmbientSoundscapeId) => void;
}) {
  const de = lang === 'de';
  const ambientIdx = Math.max(
    0,
    AMBIENT_SOUNDSCAPES.findIndex((t) => t.id === trackId)
  );
  const ambientTrack = AMBIENT_SOUNDSCAPES[ambientIdx];
  const stepAmbientTrack = (delta: number) => {
    unlockAudio();
    const nextIdx =
      (ambientIdx + delta + AMBIENT_SOUNDSCAPES.length) % AMBIENT_SOUNDSCAPES.length;
    onSelectTrack(AMBIENT_SOUNDSCAPES[nextIdx].id);
  };

  return (
    <div className="ambient-mini-player flex items-center justify-between gap-2 ui-card-radius border border-white/[0.07] bg-[#18181b]">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <div className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-white/[0.1] bg-[#111114]">
          <SoundscapeCoverArt trackId={ambientTrack.id} />
        </div>
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold text-[#f5f5f7]">
            {de ? ambientTrack.nameDe : ambientTrack.name}
          </p>
          <p className="font-mono-num truncate text-[11px] text-[#8e8e93]">
            {ambientIdx + 1}/{AMBIENT_SOUNDSCAPES.length} ·{' '}
            {de ? ambientTrack.subtitleDe : ambientTrack.subtitle}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          onClick={() => stepAmbientTrack(-1)}
          aria-label={de ? 'Vorheriger Track' : 'Previous track'}
          className="ambient-mini-control ui-touch grid place-items-center rounded-full text-[#8e8e93] transition-colors hover:bg-white/[0.06] hover:text-[#f5f5f7]"
        >
          <SkipBack className="h-4 w-4 fill-current" />
        </button>
        <button
          type="button"
          onClick={() => {
            unlockAudio();
            onToggle(!enabled);
          }}
          aria-label={
            enabled
              ? de
                ? 'Musik pausieren'
                : 'Pause music'
              : de
                ? 'Musik abspielen'
                : 'Play music'
          }
          className="ambient-mini-control ui-touch grid place-items-center rounded-full ambient-mini-play text-[#111113] transition-transform active:scale-95"
        >
          {enabled ? (
            <Pause className="h-4 w-4 fill-current" />
          ) : (
            <Play className="ml-0.5 h-4 w-4 fill-current" />
          )}
        </button>
        <button
          type="button"
          onClick={() => stepAmbientTrack(1)}
          aria-label={de ? 'Nächster Track' : 'Next track'}
          className="ambient-mini-control ui-touch grid place-items-center rounded-full text-[#8e8e93] transition-colors hover:bg-white/[0.06] hover:text-[#f5f5f7]"
        >
          <SkipForward className="h-4 w-4 fill-current" />
        </button>
      </div>
    </div>
  );
}
