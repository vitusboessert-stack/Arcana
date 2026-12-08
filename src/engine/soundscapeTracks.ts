export type SoundscapeVoice = 'lute' | 'flute' | 'keys' | 'choir' | 'bell' | 'strings' | 'drum';

export interface SoundscapeArrangement {
  name: string;
  nameDe: string;
  subtitle: string;
  subtitleDe: string;
  accent: string;
  root: number;
  tempo: number;
  bed: readonly [BiquadFilterType, number, number];
  parts: readonly {
    voice: SoundscapeVoice;
    octave: number;
    beat: number;
    notes: readonly (number | null)[];
  }[];
}

export const NEW_SOUNDSCAPES = {
  'forgotten-kingdom': {
    name: 'Forgotten Kingdom', nameDe: 'Vergessenes Königreich', subtitle: 'Bells over an empty throne', subtitleDe: 'Glocken über einem leeren Thron',
    accent: '#e3c18a', root: 50, tempo: 490, bed: ['lowpass', 310, .11],
    parts: [
      { voice: 'bell', octave: 1, beat: 2, notes: [0, null, 7, 10, null, 10, 5, null, 3, null, 7, 12, null, 10, 2, null] },
      { voice: 'strings', octave: -1, beat: 8, notes: [0, -4, -2, -5] },
      { voice: 'drum', octave: -2, beat: 8, notes: [0, null, 0, null] },
    ],
  },
  'whispering-woods': {
    name: 'Whispering Woods', nameDe: 'Flüsterwald', subtitle: 'Woodwind among the pines', subtitleDe: 'Flötenklang zwischen Kiefern',
    accent: '#9ad6a1', root: 55, tempo: 312, bed: ['bandpass', 1280, .13],
    parts: [
      { voice: 'flute', octave: 1, beat: 1, notes: [0, 2, 4, 7, null, 4, 6, 9, 7, null, 4, 2, null, 0, null, null, 2, 4, 7, 11, 9, 7, null, 4, 2, null, 0, null, null, null, null, null] },
      { voice: 'lute', octave: -1, beat: 4, notes: [0, 7, 2, 9, 4, 11, -5, -3] },
    ],
  },
  'sleeping-city': {
    name: 'Sleeping City', nameDe: 'Schlafende Stadt', subtitle: 'Soft keys under quiet rooftops', subtitleDe: 'Sanfte Tasten unter stillen Dächern',
    accent: '#aebdf3', root: 57, tempo: 555, bed: ['bandpass', 490, .14],
    parts: [
      { voice: 'keys', octave: 0, beat: 1, notes: [null, 0, null, 7, 11, null, 14, null, null, 2, null, 9, 12, null, 16, null] },
      { voice: 'keys', octave: -2, beat: 4, notes: [0, -5, -3, -7] },
      { voice: 'bell', octave: 2, beat: 8, notes: [null, 7, null, 4] },
    ],
  },
  'the-last-sanctuary': {
    name: 'The Last Sanctuary', nameDe: 'Die letzte Zuflucht', subtitle: 'Harp and a distant choir', subtitleDe: 'Harfe und ferner Chor',
    accent: '#f4ddb1', root: 53, tempo: 430, bed: ['highpass', 690, .075],
    parts: [
      { voice: 'lute', octave: 1, beat: 1, notes: [0, 4, 7, 12, 16, 12, 7, 4, 5, 9, 12, 17, 21, 17, 12, 9, 2, 5, 9, 14, 17, 14, 9, 5, 0, 4, 7, 12, 19, 12, 7, 4] },
      { voice: 'choir', octave: -1, beat: 8, notes: [0, 5, 2, 0] },
      { voice: 'choir', octave: 0, beat: 8, notes: [7, 9, 9, 4] },
    ],
  },
  'moonlit-ruins': {
    name: 'Moonlit Ruins', nameDe: 'Mondbeschienene Ruinen', subtitle: 'Glass chimes across old stone', subtitleDe: 'Glasklang zwischen alten Steinen',
    accent: '#d8b8ec', root: 49, tempo: 675, bed: ['bandpass', 1660, .11],
    parts: [
      { voice: 'bell', octave: 2, beat: 1, notes: [0, null, null, 6, null, 10, null, null, 3, null, null, null, 1, null, 7, null] },
      { voice: 'bell', octave: 0, beat: 4, notes: [0, null, -2, null] },
      { voice: 'flute', octave: -1, beat: 8, notes: [null, 6, null, 1] },
    ],
  },
  evernight: {
    name: 'Evernight', nameDe: 'Ewignacht', subtitle: 'Low strings and a starless sky', subtitleDe: 'Tiefe Streicher unter sternlosem Himmel',
    accent: '#b3a0f2', root: 44, tempo: 565, bed: ['lowpass', 230, .18],
    parts: [
      { voice: 'strings', octave: -1, beat: 4, notes: [0, 1, 6, 3, 0, -2, 1, -1] },
      { voice: 'strings', octave: 0, beat: 8, notes: [null, 6, 3, null] },
      { voice: 'choir', octave: 0, beat: 8, notes: [null, 1, null, -5] },
    ],
  },
  'the-wandering-inn': {
    name: 'The Wandering Inn', nameDe: 'Das wandernde Gasthaus', subtitle: 'A hearthside lute waltz', subtitleDe: 'Lautenwalzer am Kamin',
    accent: '#f2b77f', root: 60, tempo: 302, bed: ['lowpass', 740, .12],
    parts: [
      { voice: 'lute', octave: 0, beat: 1, notes: [0, 4, 7, 9, 7, 4, 5, 9, 12, 14, 12, 9, 7, 11, 14, 16, 14, 11, 0, 4, 7, 4, 2, null] },
      { voice: 'lute', octave: -2, beat: 3, notes: [0, 0, 5, 5, 7, 7, 0, 0] },
      { voice: 'flute', octave: 1, beat: 3, notes: [null, 0, null, 5, null, 7, 4, null] },
    ],
  },
  'mistbound-village': {
    name: 'Mistbound Village', nameDe: 'Dorf im Nebel', subtitle: 'Wind bells above the marsh', subtitleDe: 'Windglocken über dem Moor',
    accent: '#a8d1c7', root: 52, tempo: 720, bed: ['bandpass', 930, .17],
    parts: [
      { voice: 'flute', octave: 0, beat: 2, notes: [0, null, 5, 7, null, 7, 2, null] },
      { voice: 'bell', octave: 1, beat: 4, notes: [7, null, 10, 5] },
      { voice: 'choir', octave: -1, beat: 4, notes: [0, 5, 2, 0] },
    ],
  },
  'fallen-empire': {
    name: 'Fallen Empire', nameDe: 'Gefallenes Imperium', subtitle: 'A slow march past burnt banners', subtitleDe: 'Ein langsamer Marsch an verbrannten Bannern vorbei',
    accent: '#ee946f', root: 45, tempo: 355, bed: ['lowpass', 350, .09],
    parts: [
      { voice: 'strings', octave: 0, beat: 2, notes: [0, 0, 3, 7, 8, 7, 5, 2, 0, 7, 12, 10, 8, 7, 3, 1] },
      { voice: 'drum', octave: -2, beat: 1, notes: [0, null, 0, 0, null, 0, null, 0] },
      { voice: 'choir', octave: -1, beat: 8, notes: [0, -2, -4, -5] },
    ],
  },
  'dreamers-refuge': {
    name: "Dreamer's Refuge", nameDe: 'Zuflucht der Träumenden', subtitle: 'Dreamlike keys and drifting chords', subtitleDe: 'Verträumte Tasten und schwebende Akkorde',
    accent: '#ecc2e4', root: 58, tempo: 480, bed: ['highpass', 2200, .045],
    parts: [
      { voice: 'keys', octave: 1, beat: 1, notes: [0, null, 4, 11, 9, null, 7, 4, 2, null, 5, 12, 11, null, 7, null, 4, null, 7, 14, 12, null, 9, 7, 4, null, 2, 7, null, 4, 0, null] },
      { voice: 'choir', octave: -1, beat: 8, notes: [0, 2, 4, -3] },
      { voice: 'bell', octave: 2, beat: 8, notes: [null, 12, null, 7] },
    ],
  },
} satisfies Record<string, SoundscapeArrangement>;
