import { mixHex, shadeHex } from './PixelGrid';
import { paintPortraitHair } from './portraitArt';

// The same paper doll is projected into the four scenes. Local units use a
// 48 × 64 frame with the head centred at (23.7,11) and collar at y=16.
export type Pose = 'character' | 'camp' | 'portal' | 'study';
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
  const rear = pose !== 'character';
  const shadow = shadeHex(cloak, 0.66),
    fold = mixHex(cloak, '#baa0b5', 0.15),
    trim = mixHex(cloak, capeStyle === 'frostcloak' ? '#eefaff' : capeStyle === 'batcloak' ? '#a68bb8' : '#ffc18c', 0.62);
  const hairShadow = shadeHex(hair, 0.87),
    hairLight = mixHex(hair, '#b48992', 0.14);
  const locks = style === 0 || style === 2;
  // A swept forelock and broken outer edge keep the silhouette readable at icon size.
  const crown = 'M20.9 13.5L19.45 12.8 19.7 11.65 18.22 11.87 19.53 10.94 20.14 9.52 19.23 10.03 19.64 9.24 18.73 8.09Q20 8.8 21.22 7.99L22.85 7.22 21.26 7.04Q22.46 6.46 24.65 7.34Q25.96 6.21 26 7.9L27.57 8.98 26.78 8.92Q27.32 10.54 28.71 10L27.73 11.24 26.98 11.08 27.4 12.28 26.8 13.04';
  const fringe = 'L26.88 12.08 26.32 11.57 26.23 10.39 25.02 9.08 24.02 11.94 23.03 12.87 23.4 11.42 23.02 10.21 21.18 11.52 21.36 12.6 22 13.17 20.99 12.95 20.55 11.94 20.14 12.46Z';
  const nape = 'L26.47 12.45 25.93 14.05 25.48 13.58 24.44 14.85 22.54 14.57 21.46 13.46 21.46 14.12Z';
  const hairArt = locks
    ? `<g class="rpg-hair" transform="${style === 2 ? 'translate(23.7 11) scale(1.09 1.06) translate(-23.7 -11)' : 'translate(0 0)'}">
      <path fill="${hair}" d="${crown + (rear ? nape : fringe)}"/>
      <path fill="${hairLight}" d="M19.95 9.36L23.17 7.56 24.1 7.6 21.52 9.56Z M22.01 9.94L24.38 7.78 25.4 8.14 24.26 8.3 23.19 9.84 23.24 9.31Z"/>
      <path fill="${hairShadow}" d="M19.4 11.2L21.19 10.6 22.42 9.52Q21.15 11.64 19.4 11.2M25.77 8.48L27.2 10.53 26.43 10.25Z"/>
    </g>`
    : paintPortraitHair(style, hair);
  const umber = mixHex(skin, '#47222a', .42);
  const head = `<g>
    <path fill="${skin}" d="M21.88 13H25.52L25.68 16.64 23.81 17.64 21.55 16.48Z"/>
    <path fill="${umber}" d="M21.78 13.46L25.55 14.01 25.54 14.81 23.82 16.58 21.8 14.67Z"/>
    <path fill="${skin}" d="M20.65 11.8L20.87 9.68 22.5 8.17 25.62 8.56 26.62 10.09 26.55 11.71 27.02 11.56 27.16 12.41 26.57 13.07 26.14 13.14 25.86 14.27 24.46 15.51 23.28 15.59 21.46 14.33 21.09 13.26 20.41 13.2 19.97 12.52 20.1 11.87Z"/>
    <path fill="${umber}" d="M20.29 12.2L20.54 12.04 20.96 13 20.4 12.69Z M26.36 12.92L26.79 11.95 26.89 12.44Z"/>
    ${rear ? `<path fill="${style === 14 ? skin : hairShadow}" d="M20.68 10L23 8.57 26.54 10 26.19 12.94 24.45 14.55 21.46 14.32Z"/>` : ''}
    </g>`;
  const halo = `<ellipse cx="23.7" cy="5.93" rx="4.07" ry=".93" stroke="#f1cd90" stroke-width=".31" fill="none"/><path fill="#ead2fc" d="M23.7 4.58Q23.82 5.75 24.68 5.89Q23.81 6.06 23.7 7.18Q23.53 6.08 22.72 5.89Q23.55 5.71 23.7 4.58"/>`;
  // The edges of the mantle run behind the neck and meet at the clasp.
  const collar = `<path fill="${shadow}" d="M19.83 17.8L20.31 15.13 22.46 15.74 23.72 18.48 24.57 15.99 26.63 15.12 26.99 18.29Z"/>
    <path fill="none" stroke="${trim}" stroke-width=".23" d="M20.3 15.43L22.19 16 23 18.59M26.67 15.47L24.83 16.24 24.28 18.53"/>
    <path fill="${cloak}" d="M14.86 23.99L15.18 19.47 16.84 17.26 19.88 16.63 26.88 19.08 29.28 16.81 31.62 18.35 32.47 23.56 28.53 21.85 27.56 19.68Z"/>
    <path fill="${shadow}" d="M15.02 22.72L17.41 19.71 21.56 19.45 17.52 18.24 26.98 19.57 18.87 21.53 15.1 23.81ZM27.69 19.45L31.53 18.52 29.51 19.77 32.28 22.78Z"/>
    <path fill="${fold}" d="M15.61 18.94L17.03 17.42 19.7 16.96 25.71 19.04 18.35 17.99Z"/>
    <path fill="none" stroke="${trim}" stroke-width=".34" d="M14.89 23.75L27.48 19.59 28.69 21.68 32.45 23.37"/>`;
  const hood = `<path fill="${cloak}" d="M14.98 19.9Q16.1 15.34 19.9 15.68Q23.86 15.07 27.6 15.78Q30.97 16.43 32.19 20.29C28.49 19.38 26.64 24.32 23.12 24.05Q18.57 23.6 14.98 19.9"/>
 <path fill="${shadow}" d="M17.26 17.89Q22.94 21.79 28.99 17.47Q24.27 23.82 20.83 21.83Q18.36 20.46 17.26 17.89"/>
 <path fill="${fold}" d="M17.58 16.96Q19.76 14.98 25.43 15.49Q28.26 15.36 30.09 17.24Q25.18 15.65 17.58 16.96"/>`;
  const border = capeStyle === 'frostcloak' ? 1.1 : capeStyle === 'crimsonmantle' ? .65 : .36;
  const length = capeStyle === 'traveler' ? .79 : capeStyle === 'batcloak' ? .9 : 1;
  const width = capeStyle === 'crimsonmantle' ? 1.1 : capeStyle === 'traveler' ? .92 : 1;
  const cape = rear
    ? `<path fill="${cloak}" d="M16 18Q22 13.99 31 18.78C28.3 30 31.8 45 32.58 55.91C26 54.4 20 57.4 11.32 55.63C14.77 45.92 13.23 28.5 16 18"/>
 <path fill="${shadow}" d="M11.32 55.63C14.77 45.92 13.23 28.5 16 18C15.32 31.6 17.46 44.7 14.43 55.32ZM26.18 54.99C28.34 46.76 26.15 32.6 29.4 23.2C28.15 32.03 31.9 48 32.58 55.91Q29.57 55.29 26.18 54.99"/>
 <path stroke="${trim}" stroke-width="${border}" stroke-linejoin="round" fill="none" d="M12 54.6C20 56.2 26 53.3 31.99 54.72C30.69 44.71 27.27 24.84 30.94 18.74"/>
 <path fill="${trim}" d="M22.5 25.4Q22.98 29.36 26.6 30.05Q22.99 30.8 22.5 34.97Q21.68 30.9 18.17 30.05Q21.9 29.17 22.5 25.4"/>`
    : `<g class="rpg-cloak">
 <path fill="${shadow}" d="M16.74 20L30.39 20 35.26 54.22 30.51 55.94 14.8 55.15 10.8 53Z"/>
 <path fill="${cloak}" d="M16.74 20L13 51.79 8.25 54.1 11.98 39.32ZM30.39 20L33.46 35 37.72 51.14 31.3 49.67Z"/>
 <path stroke="${trim}" stroke-width="${border}" fill="none" d="M8.6 52.83L13.08 50.51M31.3 48.47L37.36 49.87"/></g>`;
  const boots = `<path fill="${trousers}" d="M17.57 34Q16.46 40.76 17.88 48.83L21.73 49.24Q22.72 43.01 23.49 38.4Q24.86 43.64 25.03 49H29.03Q30.44 42.68 29.29 34Z"/>
 <path fill="${shadeHex(trousers, 0.89)}" d="M18.15 38L19.7 43.94Q21.5 41.51 22.77 38ZM24.33 37.99Q25.36 42.26 27.29 43.27L29.01 37.83Z"/>
 ${[false, true]
   .map(
     (
       f,
     ) => `<g transform="${f ? 'translate(47 0) scale(-1 1)' : 'translate(0 0)'}">
 <path fill="${boot ?? '#49302e'}" d="M17.74 47.68L21.81 47.72Q21.3 54.31 21.61 60.27L14.52 60.2C14.18 57.42 17.8 58.1 17.79 55.66Q18.1 53.84 17.74 47.68Z"/>
 <path fill="${boot ? mixHex(boot,'#d4b391',.23) : '#67473b'}"  d="M17.25 47.18Q19.6 47.79 22.06 47.49L21.95 50.65Q19.8 50.83 17.42 50.18Z"/>
 <path fill="#2b2025" d="M14.44 59.79Q18.01 60.21 21.65 59.57V60.63Q18.44 60.98 14.43 60.58Z"/></g>`,
   )
   .join('')}`;
  return {
    head,
    hairArt,
    halo,
    collar: rear ? hood : collar,
    cape: capeStyle ? `<g data-cape="${capeStyle}" transform="translate(23 18) scale(${width} ${length}) translate(-23 -18)">${cape}</g>` : '',
    boots,
    coat,
    trim,
  };
}

export function expression(
  iris: string,
  eyes: number,
  hair: string,
  skin: string,
) {
  const ink = mixHex(hair, '#231920', .78);
  const depth = [.38,.28,.51,.32,.19,0,.41][eyes] ?? .38;
  const shade = mixHex(skin, '#562428', .4);
  return [false,true].map(far => `<g data-avatar-eye="${far ? 'far' : 'near'}" transform="${far ? 'translate(25.97 11.55) scale(-.92 1)' : 'translate(21.54 11.72)'}">
    <path fill="${ink}" d="${far ? 'M-.09-.52L.45-.74 1.42-.47 1.5-.25 .46-.42Z' : 'M-.16-.62L.36-.67 1.43-.47 1.5-.24 .32-.39Z'}"/>
    ${depth ? `<path fill="${iris}" d="M.34-.05L.44 ${depth*.72} .66 ${depth} .91 ${depth*.81} 1.02-.07Z"/>` : ''}
    <path fill="${ink}" d="${depth ? 'M-.12-.13L1.07-.17 1.4.06 .43-.01 0 .08Z' : 'M0 0L.68.12 1.35.01 .72.25Z'}"/>
    </g>`).join('') +
    `<path fill="${shade}" d="M23.95 11.53L23.49 12.94 24.04 13.21 24.41 12.95 24.03 12.87Z M25.08 12.98L25.43 12.43 25.52 12.54 25.98 12.11 25.57 12.8 25.49 12.69Z"/>
     <path fill="${mixHex(skin,ink,.76)}" d="M23.21 14.13L23.91 13.93 24.68 13.95 24.61 14.05 23.96 14.06Z"/>`;
}
export function shirt(coat: string, shouldersOnly = false) {
  const shoulders = `<path fill="${coat}" d="M17.1 23L15.65 21.66 16.66 18.44 21.96 16.16 23.78 17.82 25.44 16.16 30.33 18.07 31.35 21.66 29.9 23Z"/>`;
  if (shouldersOnly) return shoulders;
  return shoulders + `<path fill="${coat}" d="M17.05 22.75H29.93L28.66 32.22 30.84 41.55 23.63 38.77 23.63 40.32 16.12 37.86 18.3 32Z"/>
    <path fill="${shadeHex(coat,.74)}" d="M21.96 16.16L23.76 17.5 25.44 16.16 23.65 20ZM18.21 32L17.2 23 20.12 29.71 26.94 24.36 22.79 32ZM23.62 38.77L23.65 33.12 24.58 36.61 30.84 41.55Z"/>
    <path fill="none" stroke="#bf8e64" stroke-width=".35" d="M16.26 37.48L23.42 39.88V38.38L30.69 41.12"/>
    <path fill="#513433" d="M17.94 31.16L29.03 30.67 29.14 32.53 17.91 32.99Z"/>
    <path fill="#392834" stroke="#c79162" stroke-width=".38" d="M21.11 30.85L23.74 30.76 23.86 32.89 21.24 32.99Z"/>`;
}

export function fieldTunic(coat: string) {
  return `<path fill="${coat}" d="M16.03 21.34Q16.53 18.3 22.89 17.83Q30.25 17.9 31.03 21.79C29.06 25.39 28.81 29.21 28.83 32.46L30.42 41.77Q27.86 42.24 24.21 42.11L23.32 35.56L22.39 42.09Q19.01 42.24 16.29 41.69L18.01 33.04Q17.88 25.16 16.03 21.34"/>
 <path fill="${shadeHex(coat, 0.89)}" d="M17.51 23.23Q18.91 26.29 19.27 29.53Q19.48 31 19.09 32.75H17.86ZM28.92 22.05Q26.94 27.9 27.45 31.77Q27.52 32.56 27.02 33.05H28.85Z"/>
 <path d="M17.62 32.41Q23.29 32.97 29.06 32.41V34Q23.2 34.54 17.62 34Z" fill="#664839"/>
 <rect x="22.18" y="32.63" width="2.42" height="1.65" rx=".25" fill="#49302e" stroke="#bc9067" stroke-width=".24"/>`;
}
// Both arms use the same shoulder, sleeve and cuff. Reflect around x=23.5
// for the main hand. The raised pose terminates at the weapon grip (12.5,26).
export function sleeveArt(coat: string, skin: string, armored: boolean, raised: boolean, glove?: string) {
  const sleeve = shadeHex(coat, .91);
  const arm = armored ? sleeve : skin;
  const cuff = glove ?? (armored ? '#67463d' : skin);
  const shoulder = `<path fill="${sleeve}" d="M18.52 18.03C15.33 18.92 14.94 21.44 14.28 24.86Q15.92 25.65 18 25.81Q18.87 22.54 18.52 18.03"/>`;
  if (raised) return `<path fill="${arm}" d="M14.57 23.82Q14.2 25.52 14.13 27.17Q14.02 29.25 15.84 29.41Q17.55 29.51 17.81 24.42Z"/>
    <path fill="${cuff}" d="M13.29 25.21C14.49 25.85 15.58 25.69 16.91 26.23Q17.34 28.32 16.1 29.39Q14.3 29.55 12.46 27.19Z"/>
    ${armored ? '<path fill="#976e50" d="M16.42 26.05L17.14 26.21Q17.46 28.38 16.11 29.5L15.51 29.38Q16.76 28.13 16.42 26.05"/>' : ''}${shoulder}`;
  return `<path fill="${arm}" d="M14.67 23.93C14.41 26.16 13.56 28.69 13.94 30.66Q14.43 33.57 14.39 35Q14 36.65 14.81 37.57Q15.81 38.59 15.98 37.45L16 36.23Q16.65 37.32 16.48 36L16 34.66Q16.07 31.54 16.65 29.4Q17.52 27.3 17.88 24.34Z"/>
  ${armored ? `<path fill="${skin}" d="M14.39 34L16.06 34Q16.68 35.27 16.56 36.75Q16.32 37.13 16.01 36.34L15.87 37.91Q15.36 38.78 14.46 37.53Q13.92 36.58 14.39 34"/>
    <path fill="${cuff}" d="M13.81 29.5Q15.62 29.24 16.87 28.79Q16.25 32 16.32 34.64L14.22 34.88Q14.19 32.7 13.81 29.5Z"/>
    <path fill="#976e50" d="M13.81 29.5Q15.62 29.24 16.87 28.79L16.74 29.54Q15.2 30.13 13.86 30.24Z"/>` : ''}${shoulder}
  ${glove ? `<path fill="${glove}" d="M14 33.24L16.6 33.13Q16.31 34.59 16.7 36.3Q16.8 37.2 16 36.64Q16.24 39 14.78 37.95Q13.8 37.23 14 33.24Z"/>` : ''}`;
}
