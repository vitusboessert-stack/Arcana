import { mixHex, shadeHex } from './PixelGrid';
import { cutLayers } from './haircuts';
import { lowerBody } from './figure';

export type Pose = 'camp' | 'portal' | 'study';
export const rearHalo =
  '<path fill="#edbe83" fill-rule="evenodd" d="M19 5.9C19 4.38 28.4 4.32 28.4 5.87S19 7.47 19 5.9ZM19.32 5.89C19.32 7.12 28.06 7 28.06 5.87S19.32 4.78 19.32 5.89Z"/><path fill="#d1abd9" d="M23.66 4.1Q23.8 5.53 24.57 5.87Q23.85 6.14 23.71 7.57Q23.45 6.2 22.88 5.89Q23.42 5.57 23.66 4.1Z"/>';

export function traveller(
  skin: string,
  hair: string,
  style: number,
  cloak: string,
  coat: string,
  trousers: string,
  pose: Pose,
  capeStyle?: string,
  boot?: string,
) {
  const seated = pose !== 'portal';
  const fold = shadeHex(cloak, seated ? 0.91 : 0.7),
    rim = mixHex(cloak, '#be8498', seated ? 0.055 : 0.21);
  const trim = capeStyle === 'frostcloak' ? '#c6d0dc' : '#bf895d';
  const light = mixHex(hair, '#976865', 0.2);
  const tied = style === 2 || style === 5;
  const cut = cutLayers(style,hair);
  const head = `<path fill="${shadeHex(skin, 0.77)}" d="M21.8 12L25.45 11.8 25.79 16.7 21.3 16.3Z"/>
    <path fill="${skin}" d="M20.37 11.23Q20.53 7.53 23.91 7.8Q26.43 7.87 26.63 10.6L27.19 11.56 26.89 12.8 26.45 13.02 25.07 14.5 22 14.37 20.73 13.2 20.03 12.51 19.99 11.25Z"/>`;
  const hairArt =
    style === 14
      ? ''
      : `<g class="rpg-hair">
    <path fill="${hair}" d="M20.11 10Q20.63 7.13 23.8 7.28Q26.47 7.54 26.83 10.6L26.33 13.34 24.48 14.62 21.84 14.22 20.7 12.92Z"/>
    ${
      style === 2
        ? `<path fill="${hair}" d="M21 13.59L19.57 13.14 20.1 12.33Q18.93 12.41 18.29 11.61Q19.76 11.64 20.11 10.37L18.99 10.59 20.54 8.22 19.5 8.02Q21.22 7.97 22.67 7.13L21.46 6.44 24.14 6.99Q25.59 6.47 26.11 8.34L27.47 8.19 27.01 9.04Q27.38 10.45 28.89 10.61L27.51 11.82 26.24 11.23 27.32 13.2 25.48 13.19 23.94 14.67Z"/>
    <path fill="${light}" d="M19.78 10.11L21.63 8.11 23.93 7.36 22.33 8.99ZM23.24 8.92L24.3 7.76 27.02 10.64 25.25 9.91 24.39 8.59Z"/>`
        : `<g transform="translate(23.55 11) scale(.056 .054) translate(-263 -177)">${cut.back}${cut.front}</g>`
    }
    </g>`;
  const tail = tied
    ? `<path fill="${hair}" d="M22.5 13.72L24.5 13.93 24.69 15.39Q26.09 16.95 25 19.37L24.57 18.54 23.1 21.07 22.06 17.42 21.48 18.41 21.89 16Z"/>
    <path fill="#843b39" d="M22.04 14.11L24.64 14.28 24.7 14.94 21.96 14.79Z"/>
    <path fill="${light}" d="M22.26 16.79L23.77 15.1 23.01 18.6Z"/>`
    : '';
  const cape = seated
    ? `<path fill="${cloak}" d="M15 21L30.6 20C30 33 32.7 42 34.5 51Q24 56.2 12.3 51C14.3 39 13.8 29 15 21Z"/>
    <path fill="${fold}" d="M18.8 25Q18.2 38 14.2 51.6Q15.9 39 15.7 24ZM27 29C28 38 28 46 27.4 53Q30.7 52.7 33.1 51.4Q29.7 42 27 29Z"/>
    <path fill="${trim}" d="M12.3 51L12.44 50.25Q24 55.4 34.36 50.25L34.5 51Q24 56.2 12.3 51Z"/>`
    : `<path fill="${cloak}" d="M15.72 19L30 18Q30.11 30 34.53 50.98L24.09 54.21 12.31 51.12 14.71 29Z"/>
    <path fill="${fold}" d="M15.88 22L20.62 28 14.78 49.45ZM26 29L30.11 23 33.6 50.91 29 48.54ZM23.44 32L25.44 52 22.73 53.4Z"/>
    <path fill="${trim}" d="M12.32 51.14L12.43 49.93 24.04 53.16 34.3 49.93 34.56 51.09 24.08 54.3Z"/>`;
  // Lay the outer fold over the raised sleeve, following the shoulder cap.
  const shoulder = pose === 'portal' ? `<path fill="${cloak}" d="M26 16.34L30 16.45Q34.91 16.8 35.4 22.9L31.36 25.56 27.1 21Z"/>
    <path fill="${fold}" d="M30.1 18.06L35.4 22.9 31.36 25.56Z"/>
    <path fill="${trim}" d="M30.2 24.96L35.29 22.12 35.46 22.96 31.33 25.62Z"/>` : '';
  const collar = pose === 'study'
    ? `<path fill="${cloak}" d="M11 25C12 18 16 15.5 22 15.5Q34 14.8 35 25Q29 29 23.18 33Q16 29 11 25Z"/>
    <path fill="${rim}" d="M13 20Q16 15 22 15.5Q30 14.9 33 20Q23 22 13 20Z"/>
    <path fill="${trim}" d="M11 25L11.13 24.25Q16 28.25 23.18 32.25Q29 28.25 34.86 24.25L35 25Q29 29 23.18 33Q16 29 11 25Z"/>`
    : seated
    ? `<path fill="${cloak}" d="M14.3 23.8C14.7 17.4 16.4 15.6 22.9 15.6S30.6 17 31.5 23.8Q28 29 23.18 33Q18 29 14.3 23.8Z"/>
    <path fill="${rim}" d="M15.3 19Q17 14.8 22.9 15.6Q29 15.4 30.4 18.7Q23 21.4 15.3 19Z"/>
    <path fill="${trim}" d="M14.3 23.8L14.4 23Q18 28.2 23.18 32.2Q28 28.2 31.4 23L31.5 23.8Q28 29 23.18 33Q18 29 14.3 23.8Z"/>`
    : `<path fill="${fold}" d="M14.88 20.21L16.33 17.32 21.29 15.7 25.31 15.63 30.2 17 31.74 22.47 23.17 34.36 14.3 24Z"/>
    <path fill="${cloak}" d="M14.3 23.45L15.36 18.62 23.12 20.34 30.26 18.51 31.43 23.74 23.12 32.86Z"/>
    <path fill="${rim}" d="M14.82 20L16.71 16.67 20.72 15.95 23.7 17.91 26.29 15.96 30.76 18.12 24.34 20.64Z"/>
    <path fill="${trim}" d="M14.35 23.28L23.18 32.31 31.51 23.24 31.57 24.09 23.18 33.56 14.27 24Z"/>`;
  const insignia = `<path fill="${trim}" d="M23.18 20.51Q23.7 24.01 26.87 24.94Q23.87 25.76 23.27 29.85Q22.46 26 19.57 25Q22.47 24.17 23.18 20.51Z"/>
    <path fill="${fold}" d="M23.14 23.38L24.06 24.99 23.21 26.89 22.22 25Z"/>`;
  return {
    head,
    hairArt,
    halo: rearHalo,
    collar: (capeStyle ? shoulder + collar + insignia : '') + tail,
    cape: capeStyle
      ? `<g data-cape="${capeStyle}" transform="translate(0 16) scale(1 ${pose === 'camp' ? 0.89 : pose === 'study' ? 0.73 : 1}) translate(0 -16)">${cape}</g>`
      : '',
    boots: pose === 'portal' ? portalLegs(trousers, boot) : lowerBody(trousers, boot),
    coat,
    trim,
  };
}

// Heels face the viewer. Keep the toes foreshortened on the far side.
function portalLegs(trousers: string, boot = '#432d2e') {
  const sole = shadeHex(boot, .58);
  const cuff = mixHex(boot, '#bf886a', .36);
  return `<path fill="${trousers}" d="M17 34L29.4 34 28.1 49 24.6 49 23.2 40 21.4 49 17.6 49Z"/>
    <path fill="${boot}" d="M17.45 47L21.71 47.2 20.85 55.91 21.26 59.86 20.91 60.42 17.23 60.45 16.76 59.57 17.81 56.86ZM24.59 47.28L28.39 47 28.4 56.1 29.57 58.63 29.12 59.95 25.35 60.03 24.93 58.74 25.29 55.52Z"/>
    <path fill="${sole}" d="M18 50L19.34 56.85 21 57.38 21.23 58.71 18.36 58.16ZM16.76 59.34L21.24 59.53 20.99 60.72 17.16 60.65ZM24.85 49L26.67 56.61 28.85 57.38 25.13 57.75ZM25 58.99L29.56 58.63 29.22 60.22 25.3 60.32Z"/>
    <path fill="${cuff}" d="M17 46.6L21.99 46.92 21.72 49.56 17.3 49.03ZM24.18 46.81L28.76 46.45 28.56 49.03 24.57 49.48Z"/>`;
}

export function sleeveArt(
  coat: string,
  skin: string,
  armored: boolean,
  raised: boolean,
  glove?: string,
) {
  const shade = shadeHex(coat, armored ? 0.65 : 0.76),
    hand = glove ?? skin;
  const shoulder = `<path fill="${coat}" d="M19.74 17.12Q16 17.38 15.56 20.53L14.57 26.71 15.23 29.72 17.98 28.13 17.72 26.85 19.63 21.54Z"/>
    <path fill="${shade}" d="M15.61 20.13L17.91 23.03 16.04 22.63 17.4 26.65 15.14 27.64Z"/>`;
  return (
    shoulder +
    (raised
      ? `<path fill="${shade}" d="M14.89 25.27L17.61 26.61 16.47 29.31 14.71 29.84 11.78 27.01 12.74 24.88Z"/>
    <path fill="#bc8558" d="M12.77 25L13.4 25.17 13.04 28.16 12.37 27.57Z"/>`
      : `<path fill="${shade}" d="M14.69 27.63L17.47 26.58 16.77 29.83 16.61 34.88 14.83 35.37 14.59 30.72Z"/>
    <path fill="#bf865b" d="M14.63 28.21L17.4 27.07 17.1 28.14 14.6 29.11ZM14.76 34.33L16.68 33.57 16.69 34.3 14.76 35Z"/>
    <path fill="${hand}" d="M14.89 35.1L16.45 34.63 17 36.04 16.62 37.03 16.25 36.06 16.07 37.92 15.61 38.47 14.64 37.55 14.52 36.28Z"/>`)
  );
}
