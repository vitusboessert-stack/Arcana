export interface SoundscapeArrangement {
  name: string;
  nameDe: string;
  subtitle: string;
  subtitleDe: string;
  accent: string;
  root: number;
  tempo: number;
  voice: OscillatorType;
  melody: readonly (number | null)[];
}

export const NEW_SOUNDSCAPES = {
  'forgotten-kingdom': {
    name: 'Forgotten Kingdom', nameDe: 'Vergessenes Königreich', subtitle: 'Bells over an empty throne', subtitleDe: 'Glocken über einem leeren Thron',
    accent: '#e3c18a', root: 50, tempo: 610, voice: 'triangle', melody: [0, null, 7, 10, 12, 10, 7, null, 5, null, 3, 5, 2, null, 0, null],
  },
  'whispering-woods': {
    name: 'Whispering Woods', nameDe: 'Flüsterwald', subtitle: 'Woodwind among the pines', subtitleDe: 'Flötenklang zwischen Kiefern',
    accent: '#9ad6a1', root: 55, tempo: 520, voice: 'sine', melody: [0, 4, 7, null, 9, 7, 4, null, 2, 4, 7, 4, 2, null, 0, null],
  },
  'sleeping-city': {
    name: 'Sleeping City', nameDe: 'Schlafende Stadt', subtitle: 'Soft keys under quiet rooftops', subtitleDe: 'Sanfte Tasten unter stillen Dächern',
    accent: '#aebdf3', root: 57, tempo: 760, voice: 'triangle', melody: [7, null, 4, null, 2, 4, null, 0, 9, null, 7, null, 4, 2, 0, null],
  },
  'the-last-sanctuary': {
    name: 'The Last Sanctuary', nameDe: 'Die letzte Zuflucht', subtitle: 'Harp and a distant choir', subtitleDe: 'Harfe und ferner Chor',
    accent: '#f4ddb1', root: 53, tempo: 640, voice: 'sine', melody: [0, 7, 12, 16, null, 14, 12, null, 5, 9, 12, 17, 16, 12, 7, null],
  },
  'moonlit-ruins': {
    name: 'Moonlit Ruins', nameDe: 'Mondbeschienene Ruinen', subtitle: 'Glass chimes across old stone', subtitleDe: 'Glasklang zwischen alten Steinen',
    accent: '#d8b8ec', root: 49, tempo: 680, voice: 'sine', melody: [12, null, 6, null, 3, 8, null, 6, null, 1, 3, null, 0, null, 7, null],
  },
  evernight: {
    name: 'Evernight', nameDe: 'Ewignacht', subtitle: 'Low strings and a starless sky', subtitleDe: 'Tiefe Streicher unter sternlosem Himmel',
    accent: '#b3a0f2', root: 44, tempo: 860, voice: 'sawtooth', melody: [0, null, null, 1, 7, null, 6, null, 3, null, null, 1, 0, null, 7, null],
  },
  'the-wandering-inn': {
    name: 'The Wandering Inn', nameDe: 'Das wandernde Gasthaus', subtitle: 'A hearthside lute waltz', subtitleDe: 'Lautenwalzer am Kamin',
    accent: '#f2b77f', root: 60, tempo: 410, voice: 'triangle', melody: [0, 4, 7, 9, 7, 4, 5, 9, 12, 11, 7, 2, 0, 4, 7, 4, 2, null],
  },
  'mistbound-village': {
    name: 'Mistbound Village', nameDe: 'Dorf im Nebel', subtitle: 'Wind bells above the marsh', subtitleDe: 'Windglocken über dem Moor',
    accent: '#a8d1c7', root: 52, tempo: 735, voice: 'sine', melody: [0, null, 5, 7, null, 10, null, 7, 5, null, 2, 5, null, 2, 0, null],
  },
  'fallen-empire': {
    name: 'Fallen Empire', nameDe: 'Gefallenes Imperium', subtitle: 'A slow march past burnt banners', subtitleDe: 'Ein langsamer Marsch an verbrannten Bannern vorbei',
    accent: '#ee946f', root: 45, tempo: 560, voice: 'sawtooth', melody: [0, 0, 3, null, 7, null, 8, 7, 5, 3, 2, null, 0, 7, 3, null],
  },
  'dreamers-refuge': {
    name: "Dreamer's Refuge", nameDe: 'Zuflucht der Träumenden', subtitle: 'Dreamlike keys and drifting chords', subtitleDe: 'Verträumte Tasten und schwebende Akkorde',
    accent: '#ecc2e4', root: 58, tempo: 790, voice: 'triangle', melody: [0, 7, 11, null, 14, null, 11, 7, 9, 12, 16, null, 14, 11, 7, null],
  },
} satisfies Record<string, SoundscapeArrangement>;
