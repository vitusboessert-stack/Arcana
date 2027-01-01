import type { TimePhase } from './atmosphere';
import type { AmbientSoundscapeId } from '../types/arcana';

import { NEW_SOUNDSCAPES, type SoundscapeArrangement, type SoundscapeVoice } from './soundscapeTracks';

// Web Audio feedback and looping fantasy ambience
let audioCtx: AudioContext | null = null;
let desiredAmbient: { enabled: boolean; trackId: AmbientSoundscapeId; volume: number } = {
  enabled: false,
  trackId: 'guild-hall',
  volume: 0.45,
};
// Ambient allows iOS to mix game sounds with media from other apps.
// Set it before creating or resuming Web Audio, including after interruptions.
function ambientContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
    if (session && session.type !== 'ambient') session.type = 'ambient';
  } catch {
    // Keep the browser default if the session type is unavailable.
  }
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
    const onGesture = () => {
      if (audioCtx?.state !== 'running') unlockAudio();
    };
    for (const event of ['touchstart', 'pointerdown', 'click']) {
      window.addEventListener(event, onGesture, { passive: true, capture: true });
    }
  }
  return audioCtx;
}

export function unlockAudio() {
  const ctx = ambientContext();
  if (!ctx) return;
  if (ctx.state === 'suspended' || (ctx.state as string) === 'interrupted') {
    ctx
      .resume()
      .then(() => {
        if (desiredAmbient.enabled && (!activeAmbient || activeAmbient.trackId !== desiredAmbient.trackId)) {
          startAmbientSoundscape(desiredAmbient.trackId, desiredAmbient.volume);
        } else if (desiredAmbient.enabled && activeAmbient) {
          setAmbientVolume(desiredAmbient.volume);
        }
      })
      .catch(() => {});
  }
}

function getCtx(): AudioContext | null {
  const ctx = ambientContext();
  if (ctx && (ctx.state === 'suspended' || (ctx.state as string) === 'interrupted')) {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

type GameSound = 'quest' | 'level' | 'hit' | 'hatch' | 'slip' | 'equip' | 'portal' | 'completion' | 'focus-completion';

const ORCHESTRAL_CUES = {
  portal: [
    ['strings', 38, 0, 1.45, .083], ['flute', 45, .06, 1.26, .055],
    ['flute', 52, .20, 1.12, .039], ['harp', 69, .42, .79, .023],
  ],
  completion: [
    ['harp', 62, 0, .28, .038], ['flute', 69, .044, .29, .047],
  ],
  'focus-completion': [
    ['flute', 67, 0, .24, .052], ['flute', 64, .14, .32, .054],
    ['harp', 60, .22, .42, .045], ['strings', 48, .22, .49, .043],
  ],
  quest: [
    ['oboe', 64, 0, .14, .065], ['oboe', 67, .13, .14, .06], ['oboe', 72, .26, .34, .075],
    ['harp', 48, 0, .29, .062], ['harp', 55, .13, .24, .047],
    ['strings', 52, .26, .38, .048], ['strings', 55, .26, .38, .039],
  ],
  level: [
    ['harp', 62, 0, .45, .051], ['harp', 69, .12, .42, .053],
    ['flute', 73, .27, .32, .065], ['harp', 74, .46, .62, .06],
    ['strings', 50, .38, .78, .046], ['strings', 69, .46, .64, .04],
  ],
  hit: [['horn', 38, 0, .16, .08], ['strings', 43, .012, .15, .043]],
  hatch: [['harp', 72, 0, .35, .044], ['flute', 76, .07, .27, .046], ['flute', 79, .22, .40, .055]],
  slip: [['strings', 48, 0, .36, .053], ['strings', 55, .025, .33, .045]],
  equip: [['harp', 62, 0, .24, .054], ['harp', 69, .028, .25, .040]],
} satisfies Record<GameSound, readonly (readonly [keyof typeof INSTRUMENTS, number, number, number, number])[]>;

const INSTRUMENTS = {
  strings: { harmonics: [1, .52, .36, .22, .18, .13, .07], attack: .09, cutoff: 1650 },
  horn: { harmonics: [1, .55, .27, .095, .06], attack: .044, cutoff: 1300 },
  harp: { harmonics: [1, .43, .15, .055], attack: .009, cutoff: 2300 },
  oboe: { harmonics: [1, .63, .40, .25, .31, .18, .07], attack: .028, cutoff: 2950 },
  flute: { harmonics: [1, .12, .055], attack: .058, cutoff: 2100 },
};

let effectsBus: GainNode | null = null;
let output: GainNode | null = null;
let masterLevel = 1;
let effectsLevel = .75;

function masterOutput(ctx: AudioContext) {
  if (!output) {
    output = ctx.createGain();
    output.gain.value = masterLevel;
    output.connect(ctx.destination);
  }
  return output;
}

export function setAudioMix(master: number, effects: number) {
  masterLevel = master;
  effectsLevel = effects;
  if (!audioCtx) return;
  output?.gain.setTargetAtTime(master, audioCtx.currentTime, .025);
  effectsBus?.gain.setTargetAtTime(effects, audioCtx.currentTime, .025);
}
const instrumentWaves = new Map<string, PeriodicWave>();

function playOrchestralCue(ctx: AudioContext, dest: AudioNode, kind: GameSound) {
  const now = ctx.currentTime;
  for (const [instrument, note, offset, duration, level] of ORCHESTRAL_CUES[kind]) {
    const { harmonics, attack, cutoff } = INSTRUMENTS[instrument];
    const start = now + offset;
    let wave = instrumentWaves.get(instrument);
    if (!wave) {
      wave = ctx.createPeriodicWave(new Float32Array(harmonics.length + 1), Float32Array.from([0, ...harmonics]));
      instrumentWaves.set(instrument, wave);
    }
    const oscillator = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const envelope = ctx.createGain();
    oscillator.setPeriodicWave(wave);
    oscillator.frequency.value = 440 * 2 ** ((note - 69) / 12);
    filter.type = 'lowpass';
    filter.frequency.value = cutoff;
    envelope.gain.setValueAtTime(.0001, start);
    envelope.gain.linearRampToValueAtTime(level, start + Math.min(attack, duration * .4));
    envelope.gain.setTargetAtTime(.0001, start + duration * .58, duration * .10);
    envelope.gain.linearRampToValueAtTime(0, start + duration);
    oscillator.connect(filter).connect(envelope).connect(dest);
    oscillator.start(start);
    oscillator.stop(start + duration);
  }
}

function getEffectsBus(ctx: AudioContext) {
  if (effectsBus) return effectsBus;
  const bus = ctx.createGain();
  const room = ctx.createConvolver();
  const tail = ctx.createGain();
  const length = Math.floor(ctx.sampleRate * .24);
  const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let channel = 0; channel < impulse.numberOfChannels; channel++) {
    const samples = impulse.getChannelData(channel);
    let filtered = 0;
    for (let i = 0; i < length; i++) {
      filtered = .68 * filtered + .32 * (Math.random() * 2 - 1);
      const time = i / length;
      samples[i] = filtered * Math.min(1, time * 25) * (1 - time) ** 3;
    }
  }
  room.buffer = impulse;
  tail.gain.value = .17;
  bus.gain.value = effectsLevel;
  const mix = masterOutput(ctx);
  bus.connect(mix);
  bus.connect(room).connect(tail).connect(mix);
  effectsBus = bus;
  return bus;
}

function strikeAnvil(ctx: AudioContext, dest: AudioNode, startTime: number) {
  // The workpiece damps the anvil. Most energy is in the initial contact.
  const hardness = .88 + Math.random() * .24;
  scheduleNoiseBurst(ctx, dest, startTime, .059, 3700 * hardness, .48, 1.65, .0006);
  scheduleNoiseBurst(ctx, dest, startTime, .135, 720, .65, 1.18, .001);
  scheduleNoiseBurst(ctx, dest, startTime + .004, .21, 195, .8, .88, .003);
  for (const [freq, gain, duration] of [
    [148,.15,.115], [389,.09,.083], [1127,.054,.118], [1784,.047,.152],
    [2631,.041,.19], [3197,.035,.126], [4540,.028,.081], [6270,.021,.05],
  ]) scheduleLofiVoice(ctx, dest, {freq, gain, duration:duration * hardness,
    startTime, attack:.0007, type:'sine', cutoff:8200, detuneCents:Math.random()*35-17});
  // A lighter rebound on the steel.
  scheduleNoiseBurst(ctx, dest, startTime + .034 + Math.random()*.035, .085, 2250, .85, .46, .001);
}

function quenchBlade(ctx: AudioContext, dest: AudioNode, t: number) {
  scheduleNoiseBurst(ctx, dest, t, .42, 270, .64, .87);
  scheduleNoiseBurst(ctx, dest, t + .032, .52, 1060, .52, .68);
  for (let i = 0; i < 18; i++) {
    const offset = Math.random() ** 2;
    scheduleNoiseBurst(ctx, dest, t + offset, .04 + Math.random()*.12,
      440 + Math.random()*2400, 2.4, .36 - offset*.22, .003);
  }

  // Steam builds as the blade submerges, then thins out above the water.
  const steam = ctx.createBufferSource();
  steam.buffer = getPinkNoiseBuffer(ctx);
  const hiss = ctx.createBiquadFilter();
  hiss.type = 'bandpass';
  hiss.Q.value = .48;
  hiss.frequency.setValueAtTime(1500, t);
  hiss.frequency.exponentialRampToValueAtTime(5600, t + 1.8);
  const level = ctx.createGain();
  level.gain.setValueAtTime(0, t);
  level.gain.linearRampToValueAtTime(.6, t + .14);
  level.gain.linearRampToValueAtTime(.39, t + .63);
  level.gain.exponentialRampToValueAtTime(.0001, t + 2.6);
  steam.connect(hiss).connect(level).connect(dest);
  steam.start(t, Math.random());
  steam.stop(t + 2.61);
}

type NavigationSound = 'page-turn' | 'navigate' | 'to-camp' | 'to-village';

function navigationSound(ctx: AudioContext, bus: AudioNode, kind: NavigationSound) {
  const t = ctx.currentTime;
  if (kind === 'page-turn') {
    // Lift the edge, flex the page, then settle it against the book.
    const pitch = .92 + Math.random() * .16;
    scheduleNoiseBurst(ctx, bus, t, .14, 3800 * pitch, .7, .095);
    scheduleNoiseBurst(ctx, bus, t + .05, .44, 1850 * pitch, .48, .19, .16);
    scheduleNoiseBurst(ctx, bus, t + .19, .36, 3200 * pitch, .65, .12, .09);
    scheduleNoiseBurst(ctx, bus, t + .42, .22, 850 * pitch, .6, .12, .024);
    return;
  }
  if (kind === 'navigate') {
    // A padded tap with a short wooden resonance.
    scheduleNoiseBurst(ctx, bus, t, .045, 680, .8, .14);
    scheduleLofiVoice(ctx, bus, {freq: 205, startTime:t, attack:.004, duration:.085, gain:.085, type:'sine'});
    return;
  }

  // Follow the veil up to its opaque frame, then open into the destination.
  const arriving = t + .165;
  const village = kind === 'to-village';
  const air = ctx.createBufferSource();
  air.buffer = getPinkNoiseBuffer(ctx);
  const sweep = ctx.createBiquadFilter();
  sweep.type = 'bandpass';
  sweep.Q.value = .72;
  sweep.frequency.setValueAtTime(village ? 190 : 1050, t);
  sweep.frequency.exponentialRampToValueAtTime(village ? 1250 : 155, t + .46);
  const level = ctx.createGain();
  level.gain.setValueAtTime(0,t);
  level.gain.linearRampToValueAtTime(.36, arriving);
  level.gain.exponentialRampToValueAtTime(.0001,t + .74);
  air.connect(sweep).connect(level).connect(bus);
  air.start(t, Math.random()*3);
  air.stop(t + .75);
  if (village) {
    // Distant gate bell.
    for (const [freq,gain] of [[587,.034],[1178,.012],[1605,.006]])
      scheduleLofiVoice(ctx,bus,{freq,gain,startTime:arriving,attack:.012,duration:.95,type:'sine'});
  } else {
    // Low landing and a few sparks from the fire.
    scheduleLofiVoice(ctx,bus,{freq:132,gain:.072,startTime:arriving,attack:.024,duration:.42,type:'sine'});
    for (const offset of [.04,.12,.29,.34])
      scheduleNoiseBurst(ctx,bus,arriving+offset,.066,900+Math.random()*1300,1,.07);
  }
}

export function playSfx(kind: GameSound | NavigationSound | 'gold' | 'forge' | 'distant-anvil', enabled: boolean) {
  if (!enabled) return;
  const pulses: Partial<Record<typeof kind, number | number[]>> = { completion: 12, forge: 36, level: [18,55,28], portal: 24 };
  const pulse = pulses[kind];
  try { if (pulse) navigator.vibrate?.(pulse); } catch { /* Optional on mobile */ }
  try {
    const ctx = getCtx();
    if (!ctx) return;
    // Balance existing cues so coins sit behind completion and quiet actions stay subtle.
    const bus = ctx.createGain();
    const trim: Partial<Record<typeof kind, number>> = {
      'distant-anvil': .045, gold: .48, equip: .58, forge: .46, level: .82, completion: .92, portal: .82, 'focus-completion': .86,
    };
    bus.gain.value = trim[kind] ?? .8;
    bus.connect(getEffectsBus(ctx));
    if (kind === 'distant-anvil') return strikeAnvil(ctx,bus,ctx.currentTime);
    if (kind === 'page-turn' || kind === 'navigate' || kind === 'to-camp' || kind === 'to-village')
      return navigationSound(ctx, bus, kind);
    if (kind !== 'forge' && kind !== 'gold') return playOrchestralCue(ctx, bus, kind);
    const startTime = ctx.currentTime + (kind === 'forge' ? 0 : .19);
    if (kind === 'forge') {
      strikeAnvil(ctx, bus, startTime);
      return;
    }
    scheduleNoiseBurst(ctx,bus,startTime,.045,3100,.8,.09);
    const partials = [[1480,.026,.12],[2230,.012,.16],[3410,.009,.08]];
    for (const [freq,gain,duration] of partials)
      scheduleLofiVoice(ctx,bus,{freq,gain,duration,startTime,attack:.003,type:'sine',cutoff:4800});
  } catch { /* Web Audio is optional. */ }
}

// ============================================================
// LO-FI FANTASY AMBIENT SOUNDSCAPE ENGINE (10 THEMES)
// ============================================================

export interface AmbientSoundscapeDef {
  id: AmbientSoundscapeId;
  name: string;
  nameDe: string;
  subtitle: string;
  subtitleDe: string;
  accent: string;
}

export const AMBIENT_SOUNDSCAPES: AmbientSoundscapeDef[] = [
  {
    id: 'guild-hall',
    name: 'Guild Hall',
    nameDe: 'Gildenhalle',
    subtitle: 'Crackling hearth & warm lute',
    subtitleDe: 'Kaminfeuer & warme Laute',
    accent: '#fb923c',
  },
  {
    id: 'forest-path',
    name: 'Forest Path',
    nameDe: 'Waldpfad',
    subtitle: 'Pine breeze & woodland flute',
    subtitleDe: 'Kiefernwind & Waldflöte',
    accent: '#30d158',
  },
  {
    id: 'boss-arena',
    name: 'Boss Arena',
    nameDe: 'Boss-Arena',
    subtitle: 'Deep war drums & cavern drone',
    subtitleDe: 'Tiefe Trommeln & Höhlenklang',
    accent: '#ef4444',
  },
  {
    id: 'arcane-study',
    name: 'Arcane Study',
    nameDe: 'Arkanum-Studie',
    subtitle: 'Tower rain & soft Rhodes chords',
    subtitleDe: 'Turmregen & sanfte Akkorde',
    accent: '#c084fc',
  },
  {
    id: 'dark-castle',
    name: 'Dark Castle',
    nameDe: 'Dunkles Schloss',
    subtitle: 'Obsidian wind, organ & distant bell',
    subtitleDe: 'Nachtwind, Orgel & Turmglocke',
    accent: '#94a3b8',
  },
  {
    id: 'hide-drift',
    name: 'Hide · Analog Drift',
    nameDe: 'Hide · Analog-Drift',
    subtitle: 'Dorian Concept inspired tape synth',
    subtitleDe: 'Dorian-Concept-inspirierter Synth',
    accent: '#f472b6',
  },
  {
    id: 'sunken-temple',
    name: 'Sunken Temple',
    nameDe: 'Versunkener Tempel',
    subtitle: 'Abyssal shimmer & crystal chimes',
    subtitleDe: 'Tiefsee-Hall & Kristallklänge',
    accent: '#38bdf8',
  },
  {
    id: 'starlight-observatory',
    name: 'Starlight Observatory',
    nameDe: 'Sternenwarte',
    subtitle: 'Celestial glass harp & cosmic drift',
    subtitleDe: 'Glasharfe & kosmisches Rauschen',
    accent: '#818cf8',
  },
  {
    id: 'alchemist-cellar',
    name: "Alchemist's Cellar",
    nameDe: 'Alchemisten-Keller',
    subtitle: 'Bubbling potions & odd pizzicato',
    subtitleDe: 'Blubbernde Tränke & Zupfklänge',
    accent: '#4ade80',
  },
  {
    id: 'nordic-fjord',
    name: 'Frostfang Fjord',
    nameDe: 'Frostzahn-Fjord',
    subtitle: 'Glacial wind & bowed tagelharpa',
    subtitleDe: 'Eiswind & nordische Streicher',
    accent: '#67e8f9',
  },
  ...Object.entries(NEW_SOUNDSCAPES).map(([id, { name, nameDe, subtitle, subtitleDe, accent }]) => ({
    id: id as keyof typeof NEW_SOUNDSCAPES, name, nameDe, subtitle, subtitleDe, accent,
  })),
];

interface ActiveAmbientGraph {
  trackId: AmbientSoundscapeId;
  masterGain: GainNode;
  lowpass: BiquadFilterNode;
  stopNodes: (() => void)[];
  stopClock: () => void;
}

let activeAmbient: ActiveAmbientGraph | null = null;
let cachedNoiseBuffer: AudioBuffer | null = null;

function getPinkNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (cachedNoiseBuffer && cachedNoiseBuffer.sampleRate === ctx.sampleRate) {
    return cachedNoiseBuffer;
  }
  const length = ctx.sampleRate * 4;
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let b3 = 0;
  let b4 = 0;
  let b5 = 0;
  let b6 = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.96900 * b2 + white * 0.1538520;
    b3 = 0.86650 * b3 + white * 0.3104856;
    b4 = 0.55000 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.0168980;
    data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
    b6 = white * 0.115926;
  }
  cachedNoiseBuffer = buffer;
  return buffer;
}

const SOUNDSCAPE_VOICES: Record<SoundscapeVoice, {
  type: OscillatorType; attack: number; length: number; level: number; cutoff: number;
  sweep?: number; overtone?: number;
}> = {
  lute: { type: 'triangle', attack: 0.008, length: 1.65, level: 0.088, cutoff: 2500, sweep: 450, overtone: 2 },
  flute: { type: 'sine', attack: 0.12, length: 1.75, level: 0.077, cutoff: 2500, overtone: 3 },
  keys: { type: 'sine', attack: 0.018, length: 2.5, level: 0.081, cutoff: 1800, overtone: 2 },
  choir: { type: 'triangle', attack: 0.48, length: 1.12, level: 0.034, cutoff: 1050, overtone: 1.005 },
  bell: { type: 'sine', attack: 0.009, length: 2.4, level: 0.063, cutoff: 3200, overtone: 2.76 },
  strings: { type: 'sawtooth', attack: 0.35, length: 1.16, level: 0.043, cutoff: 650, overtone: 0.995 },
  drum: { type: 'sine', attack: 0.008, length: 1.15, level: 0.12, cutoff: 260, sweep: 120 },
};

function scheduleLofiVoice(
  ctx: AudioContext,
  dest: AudioNode,
  opts: {
    freq: number;
    startTime: number;
    duration: number;
    attack?: number;
    gain: number;
    type?: OscillatorType;
    detuneCents?: number;
    cutoff?: number;
    sweepToCutoff?: number;
  }
) {
  const osc = ctx.createOscillator();
  const filt = ctx.createBiquadFilter();
  const env = ctx.createGain();
  osc.type = opts.type || 'triangle';
  osc.frequency.setValueAtTime(opts.freq, opts.startTime);
  if (opts.detuneCents) {
    osc.detune.setValueAtTime(opts.detuneCents, opts.startTime);
  }
  filt.type = 'lowpass';
  filt.frequency.setValueAtTime(opts.cutoff ?? 1650, opts.startTime);
  if (opts.sweepToCutoff) {
    filt.frequency.exponentialRampToValueAtTime(
      Math.max(120, opts.sweepToCutoff),
      opts.startTime + opts.duration * 0.85
    );
  }

  const att = Math.min(opts.attack ?? 0.04, opts.duration * 0.45);
  env.gain.setValueAtTime(0.0001, opts.startTime);
  env.gain.linearRampToValueAtTime(opts.gain, opts.startTime + att);
  env.gain.exponentialRampToValueAtTime(0.0001, opts.startTime + opts.duration);

  osc.connect(filt);
  filt.connect(env);
  env.connect(dest);

  osc.start(opts.startTime);
  osc.stop(opts.startTime + opts.duration + 0.05);
}

function scheduleNoiseBurst(
  ctx: AudioContext,
  dest: AudioNode,
  startTime: number,
  duration: number,
  filterFreq: number,
  q: number,
  gainVal: number,
  attack = .008
) {
  const src = ctx.createBufferSource();
  src.buffer = getPinkNoiseBuffer(ctx);
  src.loop = true;
  const filt = ctx.createBiquadFilter();
  filt.type = 'bandpass';
  filt.frequency.setValueAtTime(filterFreq, startTime);
  filt.Q.setValueAtTime(q, startTime);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, startTime);
  env.gain.linearRampToValueAtTime(gainVal, startTime + attack);
  env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  src.connect(filt);
  filt.connect(env);
  env.connect(dest);

  src.start(startTime, Math.random() * 3.2);
  src.stop(startTime + duration + 0.02);
}

function teardownGraph(graph: ActiveAmbientGraph, immediate = false) {
  graph.stopClock();
  const ctx = audioCtx;
  if (ctx && !immediate) {
    try {
      const now = ctx.currentTime;
      graph.masterGain.gain.cancelScheduledValues(now);
      graph.masterGain.gain.setValueAtTime(Math.max(0.0001, graph.masterGain.gain.value), now);
      graph.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
    } catch {
      // Ignore fade error
    }
    window.setTimeout(() => {
      graph.stopNodes.forEach((fn) => fn());
    }, 340);
  } else {
    graph.stopNodes.forEach((fn) => fn());
  }
}

export function stopAmbientSoundscape() {
  desiredAmbient = { ...desiredAmbient, enabled: false };
  if (!activeAmbient) return;
  const prev = activeAmbient;
  activeAmbient = null;
  teardownGraph(prev, false);
}

export function setAmbientVolume(volume: number) {
  const clamped = Math.max(0, Math.min(1, volume));
  desiredAmbient = { ...desiredAmbient, volume: clamped };
  if (!activeAmbient || !audioCtx) return;
  try {
    const now = audioCtx.currentTime;
    const target = Math.max(0.0001, clamped * 0.42);
    activeAmbient.masterGain.gain.setTargetAtTime(target, now, 0.06);
  } catch {
    // Ignore
  }
}

export function startAmbientSoundscape(trackId: AmbientSoundscapeId, volume = 0.45) {
  desiredAmbient = { enabled: true, trackId, volume };
  const ctx = getCtx();
  if (!ctx) return;

  // On iOS Safari, wait until AudioContext is actually running before spawning loops/gains
  if (ctx.state !== 'running') {
    if (activeAmbient) {
      const prev = activeAmbient;
      activeAmbient = null;
      teardownGraph(prev, true);
    }
    ctx
      .resume()
      .then(() => {
        if (desiredAmbient.enabled && desiredAmbient.trackId === trackId) {
          startAmbientSoundscape(trackId, desiredAmbient.volume);
        }
      })
      .catch(() => {});
    return;
  }

  if (activeAmbient && activeAmbient.trackId === trackId) {
    setAmbientVolume(volume);
    return;
  }

  if (activeAmbient) {
    const prev = activeAmbient;
    activeAmbient = null;
    teardownGraph(prev, false);
  }

  const clampedVol = Math.max(0, Math.min(1, volume));
  const masterGain = ctx.createGain();
  const lowpass = ctx.createBiquadFilter();
  lowpass.type = 'lowpass';
  lowpass.frequency.setValueAtTime(
    trackId === 'boss-arena' || trackId === 'sunken-temple'
      ? 1450
      : trackId === 'forest-path' || trackId === 'starlight-observatory'
        ? 2900
        : 2250,
    ctx.currentTime
  );
  lowpass.Q.setValueAtTime(0.6, ctx.currentTime);

  masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
  masterGain.gain.linearRampToValueAtTime(Math.max(0.0001, clampedVol * 0.42), ctx.currentTime + 0.45);

  lowpass.connect(masterGain);
  masterGain.connect(masterOutput(ctx));

  const stopNodes: (() => void)[] = [];

  const addDrone = (
    freqs: number[],
    type: OscillatorType,
    gainVal: number,
    cutoff: number,
    lfoRate = 0.14
  ) => {
    const droneFilter = ctx.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.setValueAtTime(cutoff, ctx.currentTime);
    const droneGain = ctx.createGain();
    droneGain.gain.setValueAtTime(gainVal, ctx.currentTime);

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.setValueAtTime(lfoRate, ctx.currentTime);
    lfoGain.gain.setValueAtTime(cutoff * 0.2, ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(droneFilter.frequency);
    lfo.start();

    const oscs = freqs.map((f, idx) => {
      const o = ctx.createOscillator();
      o.type = type;
      o.frequency.setValueAtTime(f, ctx.currentTime);
      o.detune.setValueAtTime(idx % 2 === 0 ? -5 : 5, ctx.currentTime);
      o.connect(droneFilter);
      o.start();
      return o;
    });

    droneFilter.connect(droneGain);
    droneGain.connect(lowpass);

    stopNodes.push(() => {
      try {
        lfo.stop();
        oscs.forEach((o) => o.stop());
        droneGain.disconnect();
      } catch {
        // Ignore already stopped
      }
    });
  };

  const addNoiseBed = (
    filterType: BiquadFilterType,
    freq: number,
    q: number,
    gainVal: number,
    lfoSpeed = 0.09
  ) => {
    const src = ctx.createBufferSource();
    src.buffer = getPinkNoiseBuffer(ctx);
    src.loop = true;

    const filt = ctx.createBiquadFilter();
    filt.type = filterType;
    filt.frequency.setValueAtTime(freq, ctx.currentTime);
    filt.Q.setValueAtTime(q, ctx.currentTime);

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.setValueAtTime(lfoSpeed, ctx.currentTime);
    lfoGain.gain.setValueAtTime(freq * 0.3, ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(filt.frequency);
    lfo.start();

    const g = ctx.createGain();
    g.gain.setValueAtTime(gainVal, ctx.currentTime);

    src.connect(filt);
    filt.connect(g);
    g.connect(lowpass);
    src.start();

    stopNodes.push(() => {
      try {
        src.stop();
        lfo.stop();
        g.disconnect();
      } catch {
        // Ignore
      }
    });
  };

  let step = 0;
  let tickMs = 700;

  const arrangement = (NEW_SOUNDSCAPES as Partial<Record<AmbientSoundscapeId, SoundscapeArrangement>>)[trackId];
  const noteFrequency = (note: number) => 440 * 2 ** ((note - 69) / 12);

  if (arrangement) {
    tickMs = arrangement.tempo;
    const [filter, frequency, level] = arrangement.bed;
    addNoiseBed(filter, frequency, 0.8, level);
  } else if (trackId === 'guild-hall') {
    addNoiseBed('lowpass', 420, 0.7, 0.24, 0.16);
    addDrone([146.83, 220.0], 'triangle', 0.08, 420);
    tickMs = 680;
  } else if (trackId === 'forest-path') {
    addNoiseBed('bandpass', 640, 0.9, 0.22, 0.08);
    addDrone([196.0, 293.66], 'sine', 0.08, 600);
    tickMs = 760;
  } else if (trackId === 'boss-arena') {
    addNoiseBed('lowpass', 300, 1.1, 0.28, 0.12);
    addDrone([65.41, 98.0, 155.56], 'sawtooth', 0.055, 290);
    tickMs = 620;
  } else if (trackId === 'arcane-study') {
    addNoiseBed('bandpass', 1200, 0.55, 0.18, 0.07);
    addDrone([110.0, 164.81], 'sine', 0.07, 480);
    tickMs = 950;
  } else if (trackId === 'dark-castle') {
    // Howling battlement wind + brooding cathedral organ drone (D minor)
    addNoiseBed('bandpass', 360, 1.4, 0.28, 0.06);
    addDrone([73.42, 110.0, 174.61], 'sawtooth', 0.048, 340, 0.09);
    tickMs = 880;
  } else if (trackId === 'hide-drift') {
    // Warm analog tape hiss + lush detuned saw-triangle pad inspired by Dorian Concept's Hide
    addNoiseBed('bandpass', 950, 0.45, 0.1, 0.05);
    addDrone([130.81, 196.0, 246.94], 'triangle', 0.06, 620, 0.18);
    tickMs = 460;
  } else if (trackId === 'sunken-temple') {
    // Deep muffled ocean currents + abyssal sub hum
    addNoiseBed('lowpass', 250, 0.9, 0.26, 0.05);
    addDrone([87.31, 130.81], 'sine', 0.09, 320, 0.08);
    tickMs = 780;
  } else if (trackId === 'starlight-observatory') {
    // High airy space hush + celestial harmonic shimmer
    addNoiseBed('bandpass', 1650, 0.65, 0.09, 0.04);
    addDrone([164.81, 246.94], 'sine', 0.06, 740, 0.11);
    tickMs = 640;
  } else if (trackId === 'alchemist-cellar') {
    // Damp cellar air + subtle cauldron hum
    addNoiseBed('lowpass', 380, 1.0, 0.2, 0.14);
    addDrone([82.41, 123.47], 'triangle', 0.065, 360, 0.2);
    tickMs = 540;
  } else {
    // Frostfang Fjord: crisp arctic wind + bowed tagelharpa fifth drone
    addNoiseBed('bandpass', 520, 1.2, 0.25, 0.07);
    addDrone([98.0, 146.83], 'sawtooth', 0.042, 380, 0.1);
    tickMs = 820;
  }

  const runStep = () => {
    if (ctx.state !== 'running' || !activeAmbient || activeAmbient.trackId !== trackId) return;
    const now = ctx.currentTime + 0.05;

    if (arrangement) {
      for (const part of arrangement.parts) {
        if (step % part.beat !== 0) continue;
        const note = part.notes[(step / part.beat) % part.notes.length];
        if (note === null) continue;
        const voice = SOUNDSCAPE_VOICES[part.voice];
        const duration = Math.min(7, tickMs / 1000 * part.beat * voice.length);
        const freq = noteFrequency(arrangement.root + note + part.octave * 12);
        scheduleLofiVoice(ctx, lowpass, {
          freq, startTime: now, duration, attack: voice.attack,
          gain: voice.level, type: voice.type, cutoff: voice.cutoff, sweepToCutoff: voice.sweep,
        });
        if (voice.overtone) {
          scheduleLofiVoice(ctx, lowpass, {
            freq: freq * voice.overtone, startTime: now,
            duration: voice.overtone < 1.01 ? duration : duration * 0.52,
            attack: voice.attack, gain: voice.level * 0.27, type: 'sine', cutoff: voice.cutoff * 1.4,
          });
        }
        if (part.voice === 'drum') {
          scheduleNoiseBurst(ctx, lowpass, now, 0.13, 330, 1.4, 0.048);
        }
      }
    } else if (trackId === 'guild-hall') {
      if (Math.random() < 0.65) {
        scheduleNoiseBurst(ctx, lowpass, now + Math.random() * 0.4, 0.045, 1300 + Math.random() * 900, 2.2, 0.07);
      }
      if (Math.random() < 0.35) {
        scheduleNoiseBurst(ctx, lowpass, now + 0.2 + Math.random() * 0.35, 0.03, 1900 + Math.random() * 700, 2.8, 0.05);
      }
      const luteNotes = [293.66, 440.0, 523.25, 440.0, 349.23, 392.0, 440.0, 329.63, 293.66, 392.0, 587.33, 440.0];
      const freq = luteNotes[step % luteNotes.length];
      if (step % 2 === 0 || Math.random() < 0.55) {
        scheduleLofiVoice(ctx, lowpass, {
          freq,
          startTime: now,
          duration: 1.15,
          attack: 0.015,
          gain: 0.11,
          type: 'triangle',
          detuneCents: (Math.random() - 0.5) * 10,
          cutoff: 1350,
        });
      }
    } else if (trackId === 'forest-path') {
      const forestNotes = [392.0, 440.0, 493.88, 587.33, 659.25, 587.33, 493.88, 440.0];
      if (step % 3 === 0 || Math.random() < 0.42) {
        const note = forestNotes[(step + Math.floor(Math.random() * 2)) % forestNotes.length];
        scheduleLofiVoice(ctx, lowpass, {
          freq: note,
          startTime: now,
          duration: 1.5,
          attack: 0.16,
          gain: 0.085,
          type: 'sine',
          detuneCents: (Math.random() - 0.5) * 8,
          cutoff: 1800,
        });
      }
      if (step % 7 === 4 && Math.random() < 0.6) {
        scheduleLofiVoice(ctx, lowpass, { freq: 1174.66, startTime: now + 0.18, duration: 0.11, attack: 0.02, gain: 0.028, type: 'sine', cutoff: 2200 });
        scheduleLofiVoice(ctx, lowpass, { freq: 1318.51, startTime: now + 0.31, duration: 0.14, attack: 0.02, gain: 0.024, type: 'sine', cutoff: 2200 });
      }
    } else if (trackId === 'boss-arena') {
      if (step % 2 === 0) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(step % 4 === 0 ? 86 : 70, now);
        osc.frequency.exponentialRampToValueAtTime(34, now + 0.32);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(step % 4 === 0 ? 0.24 : 0.14, now + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
        osc.connect(g);
        g.connect(lowpass);
        osc.start(now);
        osc.stop(now + 0.45);
      }
      const darkScale = [130.81, 155.56, 196.0, 233.08, 261.63, 196.0];
      if (step % 4 === 1 || step % 6 === 5) {
        scheduleLofiVoice(ctx, lowpass, {
          freq: darkScale[step % darkScale.length],
          startTime: now,
          duration: 1.4,
          attack: 0.05,
          gain: 0.075,
          type: 'sawtooth',
          detuneCents: -6,
          cutoff: 680,
        });
      }
    } else if (trackId === 'arcane-study') {
      const chords: number[][] = [
        [220.0, 261.63, 329.63, 392.0],
        [293.66, 349.23, 440.0, 523.25],
        [174.61, 220.0, 261.63, 329.63],
        [164.81, 246.94, 293.66, 392.0],
      ];
      if (step % 4 === 0) {
        const chord = chords[Math.floor(step / 4) % chords.length];
        chord.forEach((f, idx) => {
          scheduleLofiVoice(ctx, lowpass, {
            freq: f,
            startTime: now + idx * 0.05,
            duration: 3.3,
            attack: 0.14,
            gain: 0.048,
            type: 'triangle',
            detuneCents: (Math.random() - 0.5) * 14,
            cutoff: 1100,
          });
        });
      }
      if (step % 2 === 1 && Math.random() < 0.5) {
        const bells = [659.25, 587.33, 523.25, 440.0];
        scheduleLofiVoice(ctx, lowpass, { freq: bells[step % bells.length], startTime: now + 0.1, duration: 0.9, attack: 0.02, gain: 0.032, type: 'sine', cutoff: 1550 });
      }
    } else if (trackId === 'dark-castle') {
      // Slow gothic organ chords + distant deep bell toll
      const gothicChords: number[][] = [
        [146.83, 174.61, 220.0, 277.18],
        [130.81, 164.81, 196.0, 261.63],
        [116.54, 146.83, 174.61, 220.0],
        [110.0, 138.59, 164.81, 220.0],
      ];
      if (step % 4 === 0) {
        const ch = gothicChords[Math.floor(step / 4) % gothicChords.length];
        ch.forEach((f, idx) => {
          scheduleLofiVoice(ctx, lowpass, {
            freq: f,
            startTime: now + idx * 0.06,
            duration: 3.1,
            attack: 0.25,
            gain: 0.042,
            type: 'sawtooth',
            detuneCents: idx % 2 === 0 ? -7 : 7,
            cutoff: 720,
          });
        });
      }
      // Deep distant cathedral bell every 6 steps
      if (step % 6 === 2) {
        scheduleLofiVoice(ctx, lowpass, {
          freq: 293.66,
          startTime: now,
          duration: 2.6,
          attack: 0.015,
          gain: 0.065,
          type: 'triangle',
          cutoff: 1450,
          sweepToCutoff: 340,
        });
        scheduleLofiVoice(ctx, lowpass, {
          freq: 440.0,
          startTime: now,
          duration: 1.9,
          attack: 0.015,
          gain: 0.03,
          type: 'sine',
          cutoff: 1200,
        });
      }
    } else if (trackId === 'hide-drift') {
      // Dorian Concept "Hide" inspired floating analog synth swells + syncopated major9 arpeggio
      const progressions: { bass: number; pad: number[]; arp: number[] }[] = [
        { bass: 130.81, pad: [261.63, 329.63, 392.0, 493.88, 587.33], arp: [523.25, 659.25, 783.99, 987.77, 783.99, 587.33] },
        { bass: 110.0, pad: [220.0, 261.63, 329.63, 392.0, 493.88], arp: [493.88, 659.25, 783.99, 659.25, 523.25, 440.0] },
        { bass: 174.61, pad: [261.63, 349.23, 440.0, 523.25, 659.25], arp: [523.25, 698.46, 880.0, 659.25, 523.25, 440.0] },
        { bass: 146.83, pad: [220.0, 293.66, 349.23, 440.0, 523.25], arp: [587.33, 659.25, 880.0, 698.46, 587.33, 440.0] },
      ];
      const bar = progressions[Math.floor(step / 8) % progressions.length];
      if (step % 8 === 0) {
        // Warm analog brass-pad swell
        bar.pad.forEach((f, idx) => {
          scheduleLofiVoice(ctx, lowpass, {
            freq: f,
            startTime: now + idx * 0.03,
            duration: 3.4,
            attack: 0.45,
            gain: 0.036,
            type: 'sawtooth',
            detuneCents: (idx % 2 === 0 ? -9 : 9) + (Math.random() - 0.5) * 6,
            cutoff: 1400,
            sweepToCutoff: 520,
          });
        });
        scheduleLofiVoice(ctx, lowpass, {
          freq: bar.bass,
          startTime: now,
          duration: 3.2,
          attack: 0.12,
          gain: 0.09,
          type: 'triangle',
          cutoff: 450,
        });
      }
      // Syncopated dreamy synth keys / Rhodes shimmer
      if (step % 2 === 0 || step % 8 === 5 || step % 8 === 7) {
        const arpFreq = bar.arp[(step + Math.floor(step / 8)) % bar.arp.length];
        scheduleLofiVoice(ctx, lowpass, {
          freq: arpFreq,
          startTime: now + (step % 2 === 1 ? 0.08 : 0),
          duration: 0.85,
          attack: 0.02,
          gain: 0.055,
          type: 'triangle',
          detuneCents: (Math.random() - 0.5) * 16,
          cutoff: 1750,
          sweepToCutoff: 750,
        });
      }
    } else if (trackId === 'sunken-temple') {
      // Crystal underwater marimba drops in F Lydian
      const lydian = [349.23, 440.0, 493.88, 523.25, 659.25, 698.46, 523.25, 392.0];
      if (Math.random() < 0.72) {
        const f = lydian[(step + Math.floor(Math.random() * 3)) % lydian.length];
        scheduleLofiVoice(ctx, lowpass, {
          freq: f,
          startTime: now + Math.random() * 0.15,
          duration: 1.65,
          attack: 0.015,
          gain: 0.07,
          type: 'sine',
          cutoff: 1350,
          sweepToCutoff: 420,
        });
      }
      if (step % 5 === 0) {
        scheduleLofiVoice(ctx, lowpass, {
          freq: 174.61,
          startTime: now,
          duration: 2.6,
          attack: 0.4,
          gain: 0.06,
          type: 'sine',
          cutoff: 420,
        });
      }
    } else if (trackId === 'starlight-observatory') {
      // Celestial twinkling glass harp & cosmic arpeggios
      const stars = [659.25, 783.99, 987.77, 1174.66, 987.77, 880.0, 783.99, 587.33];
      scheduleLofiVoice(ctx, lowpass, {
        freq: stars[step % stars.length],
        startTime: now,
        duration: 1.8,
        attack: 0.08,
        gain: 0.042,
        type: 'sine',
        detuneCents: (Math.random() - 0.5) * 6,
        cutoff: 2400,
      });
      if (step % 4 === 0) {
        scheduleLofiVoice(ctx, lowpass, {
          freq: stars[(step + 2) % stars.length] / 2,
          startTime: now + 0.12,
          duration: 2.4,
          attack: 0.25,
          gain: 0.05,
          type: 'triangle',
          cutoff: 1200,
        });
      }
    } else if (trackId === 'alchemist-cellar') {
      // Quirky potion bubbles + plucked E Phrygian cellar bass
      if (Math.random() < 0.6) {
        const bubbleStart = 320 + Math.random() * 480;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        const bNow = now + Math.random() * 0.28;
        osc.frequency.setValueAtTime(bubbleStart, bNow);
        osc.frequency.exponentialRampToValueAtTime(bubbleStart * 1.9, bNow + 0.09);
        g.gain.setValueAtTime(0.001, bNow);
        g.gain.linearRampToValueAtTime(0.045, bNow + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, bNow + 0.11);
        osc.connect(g);
        g.connect(lowpass);
        osc.start(bNow);
        osc.stop(bNow + 0.13);
      }
      const phrygian = [164.81, 174.61, 220.0, 246.94, 261.63, 246.94, 196.0, 174.61];
      if (step % 2 === 0 || step % 5 === 3) {
        scheduleLofiVoice(ctx, lowpass, {
          freq: phrygian[step % phrygian.length],
          startTime: now,
          duration: 0.55,
          attack: 0.01,
          gain: 0.075,
          type: 'triangle',
          cutoff: 950,
          sweepToCutoff: 320,
        });
      }
    } else {
      // Frostfang Fjord: resonant Nordic bowed motifs & icy horn fifths
      const nordic = [196.0, 220.0, 261.63, 293.66, 349.23, 293.66, 261.63, 196.0];
      if (step % 3 === 0) {
        scheduleLofiVoice(ctx, lowpass, {
          freq: nordic[step % nordic.length],
          startTime: now,
          duration: 2.2,
          attack: 0.32,
          gain: 0.065,
          type: 'sawtooth',
          detuneCents: -4,
          cutoff: 880,
        });
      }
      if (step % 6 === 4) {
        scheduleLofiVoice(ctx, lowpass, {
          freq: 587.33,
          startTime: now,
          duration: 1.7,
          attack: 0.08,
          gain: 0.036,
          type: 'sine',
          cutoff: 1600,
        });
      }
    }

    step++;
  };

  const graph: ActiveAmbientGraph = {
    trackId,
    masterGain,
    lowpass,
    stopNodes,
    stopClock() {
      ctx.removeEventListener('statechange', syncClock);
      window.clearInterval(interval);
    },
  };
  activeAmbient = graph;
  // Mobile browsers may suspend audio even when JS timers keep firing.
  // Never queue notes against a frozen audio clock or replay missed ticks.
  let interval: number | undefined;
  const syncClock = () => {
    if (ctx.state !== 'running') {
      window.clearInterval(interval);
      interval = undefined;
    } else if (interval === undefined && activeAmbient === graph) {
      runStep();
      interval = window.setInterval(runStep, tickMs);
    }
  };
  ctx.addEventListener('statechange', syncClock);
  syncClock();
}

export function syncAmbientAudio(
  enabled: boolean,
  trackId: AmbientSoundscapeId,
  volume: number
) {
  desiredAmbient = { enabled, trackId, volume };
  if (!enabled) {
    stopAmbientSoundscape();
    return;
  }
  startAmbientSoundscape(trackId, volume);
}

// Short, irregular layers keep the woods independent of the selected music.
export function sceneSounds(volume: number, phase: TimePhase, scene: 'camp'|'village'|'tavern'|'forge' = 'camp') {
  if (volume <= 0) return;
  let ctx: AudioContext | null;
  try { ctx = getCtx(); } catch { return; }
  if (!ctx) return;
  const audio = ctx;
  const bus = audio.createGain();
  bus.gain.value = volume;
  bus.connect(getEffectsBus(audio));
  // The tavern loop is mixed with the procedural hearth below.
  const crowd = scene === 'tavern' ? audio.createBufferSource() : null;
  const request = new AbortController();
  if (crowd) {
    const url = new URL('../assets/tavern-crowd.mp3', import.meta.url);
    void fetch(url, {signal: request.signal})
      .then(response => {
        if (!response.ok) throw new Error(response.statusText);
        return response.arrayBuffer();
      })
      .then(data => audio.decodeAudioData(data))
      .then(buffer => {
        // A fast exit can happen while WebKit is still decoding the recording.
        if (request.signal.aborted) return;
        const level = audio.createGain();
        level.gain.value = 0;
        level.gain.linearRampToValueAtTime(.24, audio.currentTime + .85);
        crowd.buffer = buffer;
        crowd.loop = true;
        crowd.connect(level).connect(bus);
        crowd.start(0, Math.random() * buffer.duration);
      })
      .catch(error => {
        if (!request.signal.aborted) console.warn('Tavern ambience unavailable', error);
      });
  }
  const evening = phase === 'night' || phase === 'dusk';
  const wind = audio.createBufferSource();
  const breeze = audio.createBiquadFilter();
  if (wind) {
    wind.buffer = getPinkNoiseBuffer(audio);
    wind.loop = true;
    breeze.type = 'bandpass';
    breeze.frequency.value = scene === 'camp' ? 440 : 230;
    breeze.Q.value = .58;
    const air = audio.createGain();
    air.gain.value = 0;
    air.gain.linearRampToValueAtTime(scene === 'forge' ? .19 : .068,audio.currentTime+1.4);
    wind.connect(breeze).connect(air).connect(bus);
    wind.start();
  }
  let nextHammer = 0;
  let roundsUntilQuench = 2;
  let nextChirp = 0;
  let nextBird = 0;
  function layer() {
    if (document.hidden || audio.state !== 'running') return;
    const t = audio.currentTime;
    {
      if (scene === 'village') {
        breeze.frequency.setTargetAtTime(170 + Math.random()*150, t, 2);
        return;
      }
      if (scene === 'forge') {
        breeze.frequency.setTargetAtTime(145 + Math.random()*170, t, .65);
        for (let i=0; i<9; i++)
          scheduleNoiseBurst(audio,bus,t+Math.random()*1.88,.025+Math.random()*.1,650+Math.random()*1700,1,.025+Math.random()*.065);
        if (t >= nextHammer) {
          let hit = t + .25 + Math.random()*.25;
          const count = 3 + Math.floor(Math.random()*3);
          for (let i = 0; i < count; i++) {
            if (i) hit += .39 + Math.random()*.23;
            const hammer = audio.createGain();
            hammer.gain.value = i === 0 ? .48 : .27 + Math.random()*.18;
            hammer.connect(bus);
            strikeAnvil(audio, hammer, hit);
          }
          nextHammer = hit + 1.6 + Math.random()*1.8;
          if (--roundsUntilQuench === 0) {
            quenchBlade(audio, bus, hit + .85);
            nextHammer = hit + 4.1;
            roundsUntilQuench = 2 + Math.floor(Math.random()*3);
          }
        }
        return;
      }
      if (scene === 'tavern') {
        // Scatter short wood crackles over the low, continuous hearth noise.
        for (let i=0; i<4; i++)
          scheduleNoiseBurst(audio,bus,t+Math.random()*1.88,.02+Math.random()*.08,620+Math.random()*1300,1,.009+Math.random()*.021);
        return;
      }
      breeze.frequency.setTargetAtTime(350+Math.random()*290,t,1.8);
      if (evening && t >= nextChirp) {
        nextChirp = t + 2.3 + Math.random()*4;
        const pitch = 3550 + Math.random()*570;
        for (let i=0; i<4; i++) {
          const startTime = t + .16 + i*.067;
          scheduleLofiVoice(audio,bus,{freq:pitch+Math.random()*65,startTime,
            duration:.059,attack:.012,gain:.006,type:'sine',cutoff:5300});
          scheduleNoiseBurst(audio,bus,startTime,.056,pitch,7,.023);
        }
      } else if (!evening && Math.random() < .32) {
        scheduleNoiseBurst(audio,bus,t+.6,1.8,1600,.7,.015);
      }
    }
    if (!evening && t >= nextBird) {
      nextBird = t + 18 + Math.random()*9;
      const pitch = 1450 + Math.random()*420;
      for (const delay of [0,.22]) {
        const start = t+.5+delay;
        const bird = audio.createOscillator(), env = audio.createGain();
        bird.frequency.setValueAtTime(pitch,start);
        bird.frequency.linearRampToValueAtTime(pitch*1.38,start+.065);
        bird.frequency.linearRampToValueAtTime(pitch*(delay ? .9 : 1.1),start+.16);
        env.gain.setValueAtTime(0,start);
        env.gain.linearRampToValueAtTime(.006,start+.04);
        env.gain.linearRampToValueAtTime(0,start+.16);
        bird.connect(env).connect(bus);
        bird.start(start);
        bird.stop(start+.17);
      }
    }
  }
  function visibility() {
    bus.gain.setTargetAtTime(document.hidden ? 0 : volume,audio.currentTime,.08);
  }
  document.addEventListener('visibilitychange',visibility);
  layer();
  const interval = window.setInterval(layer,1900);
  return () => {
    clearInterval(interval);
    document.removeEventListener('visibilitychange',visibility);
    bus.gain.setTargetAtTime(0,audio.currentTime,.04);
    request.abort();
    if (crowd?.buffer) crowd.stop(audio.currentTime+.22);
    wind?.stop(audio.currentTime+.22);
    window.setTimeout(() => bus.disconnect(),240);
  };
}

// Filtered wood, hinge and latch transients share the ambient audio session.
const doors = {
  House:[330,.39,980], Tavern:[205,.57,700], Forge:[145,.6,2400],
  'Hall of Honour':[128,.74,520], 'Trial Building':[250,.47,1460],
  Shop:[440,.26,1650], Expeditions:[110,.78,1850], Advent:[385,.32,1170]
} as const;
export function playDoor(place:keyof typeof doors) {
  const ctx=getCtx();
  if(!ctx) return;
  const [wood,length,latch]=doors[place];
  const bus=getEffectsBus(ctx);
  const t=ctx.currentTime+.06;
  scheduleNoiseBurst(ctx,bus,t,.08,latch,1.3,.085);
  scheduleNoiseBurst(ctx,bus,t+.05,.16,wood,.9,.16);
  for(let i=1;i<12;i++){
    const f=i/12;
    scheduleNoiseBurst(ctx,bus,t+.09+length*f,.094,wood*(2.4-.8*f),6,.024*Math.sin(Math.PI*f));
  }
  scheduleNoiseBurst(ctx,bus,t+length+.09,.16,wood,.75,.13);
}
