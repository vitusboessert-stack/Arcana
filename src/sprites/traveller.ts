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
  const shadow = shadeHex(cloak, 0.87),
    fold = mixHex(cloak, '#baa0b5', 0.07),
    trim = mixHex(cloak, capeStyle === 'frostcloak' ? '#eefaff' : capeStyle === 'batcloak' ? '#a68bb8' : '#ffc18c', 0.62);
  const hairShadow = shadeHex(hair, 0.87),
    hairLight = mixHex(hair, '#b48992', 0.14);
  const locks = style === 0 || style === 2;
  const crown =
    'M19.96 11.88Q19.23 11.92 18.89 11.33Q19.63 11.51 19.88 10.74Q19.14 10.94 18.8 10.26Q19.82 10.44 20.06 9.31Q20.3 8.19 21.39 8.01Q20.97 7.99 20.8 7.46Q21.53 7.77 22.38 7.26Q23.56 6.46 24.67 7.16Q25.39 7.5 25.96 6.78Q26.03 7.49 25.39 7.73Q27.09 7.9 27.46 9.41Q27.83 10.4 28.5 10.06Q28.38 10.78 27.64 10.83Q27.79 11.54 28.45 11.46Q28.07 12.08 27.36 11.86';
  const fringe =
    'Q27.39 12.54 26.77 12.94Q26.93 11.87 26.34 11.08Q25.78 10.6 25.66 9.85Q25.56 10.87 24.43 11.08Q24.8 10.31 24.41 9.74Q23.85 10.78 22.47 11.23Q22.89 10.6 22.74 10.1Q22.29 10.87 21.19 11.32L21.15 10.7Q20.48 11.35 20.58 12.86Q19.94 12.47 19.96 11.88Z';
  const nape =
    'Q27.58 12.65 26.81 13.26Q26.83 12.49 26.38 12.22Q25.79 13.61 24.43 14.19L24.63 13.57Q22.85 14.46 21.68 13.61L21.91 14.21Q20.32 13.72 20.39 12.98Q19.91 13.16 19.57 12.83Q20.06 12.55 19.96 11.88Z';
  const hairArt = locks
    ? `<g class="rpg-hair"><g transform="${style === 2 ? 'translate(23.7 11) scale(1.08 1.07) translate(-23.7 -11)' : 'translate(0 0)'}">
 <path fill="${hair}" d="${crown + (rear ? nape : fringe)}"/>
 <path fill="${hairLight}" d="M20.19 9.94C20.91 7.84 22.36 8.08 22.99 7.62Q23.67 7.11 24.64 7.66Q23.63 7.55 23.07 8.12C22.25 8.74 21.23 8.25 20.19 9.94M25.31 8.15Q26.78 8.08 27.12 9.9Q26.59 8.75 25.31 8.15"/>
 <path fill="${hairShadow}" d="M20.16 10.91Q22.17 10.36 22.5 8.97Q21.72 10.29 20.16 10.91M24.96 8.52Q25.69 9.37 25 10.37Q26.17 9.59 24.96 8.52"/>
 </g></g>`
    : paintPortraitHair(style, hair);
  const head = `<g>
 <path fill="${shadeHex(skin, 0.86)}" d="M21.88 13H25.52Q25.38 15.72 26.13 16.3Q23.7 17.88 21.27 16.3Q22.02 15.72 21.88 13Z"/>
 <path fill="${skin}" d="M20.59 11.69C19.89 6.36 27.38 6.39 26.73 11.69C27.7 11.1 27.28 13.26 26.52 13.16C26.27 14.24 24.55 15.49 23.7 15.49C22.85 15.49 21.13 14.24 20.88 13.16C20.08 13.24 19.66 11.18 20.59 11.69"/>
 ${rear ? `<path fill="${style === 14 ? skin : hairShadow}" d="M20.55 10Q23.5 7 26.6 10L26.1 12.86Q24.62 14.9 21.5 14.31L20.69 13Z"/>` : ''}
 </g>`;
  const halo = `<ellipse cx="23.7" cy="5.93" rx="4.07" ry=".93" stroke="#f1cd90" stroke-width=".31" fill="none"/><path fill="#ead2fc" d="M23.7 4.58Q23.82 5.75 24.68 5.89Q23.81 6.06 23.7 7.18Q23.53 6.08 22.72 5.89Q23.55 5.71 23.7 4.58"/>`;
  // The edges of the mantle run behind the neck and meet at the clasp.
  const collar = `<path fill="${cloak}" d="M21.43 15.65C19.53 16.81 14.94 17.27 14.91 23.3Q17.34 21.68 19.17 20.42Q24.47 21.9 32.03 22.93Q30.99 17.08 25.96 15.65Q23.7 17.15 21.43 15.65Z"/>
 <path fill="${shadow}" d="M15.64 21.27Q17.95 17.95 21.4 16.28Q19.48 18.83 15.64 21.27M26.04 16.22Q28.47 20.37 31 21.45Q27.35 21.06 26.04 16.22"/>
 <path fill="none" stroke="${trim}" stroke-width=".21" d="M14.91 23.3Q17.34 21.68 19.17 20.42Q24.47 21.9 32.03 22.93"/>`;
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
 <path fill="${shadow}" d="M16.74 20C16 34 14.41 46 11.84 55.4Q11.63 56.62 12.93 56.1C18.6 54.1 25.15 56.72 30.51 55.08Q32.63 54.59 34.56 55.92Q35.6 56.5 35.26 55.22C32.36 43.73 31.41 32.9 30.39 20Z"/>
 <path fill="${cloak}" d="M16.74 20C14.88 32.2 14.31 42.7 9.49 52.54Q9.01 53.65 10.18 53.47Q13.2 53 15.57 51.79Q18.34 42.69 16.74 20M30.39 20C33.21 31.91 32.93 42.43 37.72 52.35Q38.25 53.62 36.95 53.36Q33.53 52.87 31.3 51.67Q28.74 41.66 30.39 20"/>
 <path stroke="${trim}" stroke-width="${border}" fill="none" d="M9.74 52.22Q12.46 51.88 15.8 50.56M31.1 50.48Q34.16 51.8 37.61 52.1"/></g>`;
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
  const depth = [0.47, 0.34, 0.59, 0.37, 0.23, 0.09, 0.43][eyes] ?? 0.47;
  return (
    [1, -1]
      .map(
        (
          sign,
          i,
        ) => `<g data-avatar-eye="${i ? 'far' : 'near'}" transform="translate(${i ? 25.61 : 21.76} 11.68) scale(${sign} 1)">
 <path d="M0 0Q.61 ${-depth} 1.17 .02Q.65 ${depth * 0.77} 0 0" fill="${iris}"/>
 <path d="M-.19-.43Q.25-.91 1.25-.56Q1.47-.36 1.15-.37Q.46-.59-.19-.43" fill="${mixHex(hair, '#231b20', .48)}"/></g>`,
      )
      .join('') +
    `<path d="M23.7 12.28Q23.65 12.67 23.93 12.79Q23.24 12.77 23.7 12.28M23.05 13.72Q23.7 13.85 24.35 13.72Q23.7 14.06 23.05 13.72" fill="${shadeHex(skin, 0.72)}"/>`
  );
}
export function shirt(coat: string, shouldersOnly = false) {
  const hem = shouldersOnly ? 'L30 23H17Z' : 'Q28.25 28 29.55 35.35Q23.5 36.82 17.45 35.35Q18.75 28 17.1 23Z';
  return `<path fill="${coat}" d="M17.1 23L15.65 21.66Q16 18.03 18.72 17.42L21.96 16.16Q23.7 17.44 25.44 16.16L28.35 17.42Q31 18.03 31.35 21.66L29.9 23${hem}"/>`;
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
