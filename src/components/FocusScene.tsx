import { PetSleepMarks } from './PetSleepMarks';
import { sleeveArt } from '../sprites/traveller';
import {forged, heldOffhand, sceneOutfit} from '../sprites/paintedArt';
import { posedTraveller } from './TravellerArt';
import { crystalFork, gearFamilies, paintGear, staffHead } from '../sprites/paintedArt';
import { memo, useEffect, useId, useRef } from 'react';
import { ITEMS, type HeroSave, type OwnedPet } from '../types/arcana';
import { mixHex, shadeHex } from '../sprites/PixelGrid';
import { paintPet, paintPetFromBehind } from '../sprites/paintedPets';
import portalArt from '../assets/focus/portal.webp';
import libraryArt from '../assets/focus/library.webp';
const portalShape = 'M151 286C129 273 116 242 116 209C116 162 141 124 171 124C200 124 226 162 226 209C226 242 212 273 191 286';
function FoxFromBehind({ color }: { color: string }) {
  return <g>
    <ellipse cx="14" cy="23" rx="13" ry="2" fill="#211622" opacity=".32" />
    <g className="focus-pet-tail">
      <path d="M17 16Q13 24 6 24Q.3 24 1 19Q2 16 6 19Q10 20 13 14Z" fill={mixHex(color, '#7b4b3b', .32)} />
      <path d="M7 23Q.8 25 1 19Q2 16 6 19L8 20Z" fill="#e1cfb1" />
    </g>
    <g className="focus-pet-idle">
      <path d="M11 20Q9 17 11 14C9 11 11 9 10 3Q13 4 15 7Q17 6 19 7Q21 4 23 3C23 9 25 11 21 15C25 24 15 25 11 20" fill={color}/>
      <path d="M11 5Q13 6 14 8L12 9ZM22 5Q22 8 21 9L19 8Z" fill="#8e594f"/>
      <path d="M11 12Q16 16 22 12Q17 19 11 12" fill={shadeHex(color,.82)}/>
      <path d="M12 17Q17 15 20 19Q15 17 14 22Z" fill={mixHex(color,'#ffdfa4',.23)}/>
    </g>
  </g>;
}
function Traveller({ save, seated, studying = false }: { save: HeroSave; seated: boolean; studying?: boolean }) {
  const figure=posedTraveller(save,seated?'study':'portal');
  const {skin, glove, boot, tabard}=figure;
  const hand = glove ?? skin;
  const selected = save.costumeMode ? save.costume : save.equipped;
  const finish=save.legacy?.finishes[selected?.Weapon??''];
  const { cloak, coat, trousers, trousersLight } = sceneOutfit(save);

  const weapon = ITEMS.find(item => item.id === selected?.Weapon)?.sprite;
  const offhand = ITEMS.find(item => item.slot === 'Off-hand' && item.id === selected?.['Off-hand'])?.sprite;
  const armored = Boolean(selected?.Armor);
  const hangingArm = seated ? '' : sleeveArt(coat, skin, armored, false, glove);
  const staff = (gearFamilies.staff as readonly string[]).includes(weapon ?? '');
  const bow = [...gearFamilies.bow, ...gearFamilies.crossbow].some(id => id === weapon);
  return <g className="focus-traveller">
    {!seated && <ellipse cx="16" cy="61" rx="14" ry="3" fill="#251a28" opacity=".4" />}
    {seated ? <g>
      <path d="M12 42Q17 40 23 43L33 47Q36 49 35 54L32 71 27 72 26 68 28 54Q19 54 11 50Z" fill="#353039" />
      <path d="M9 45Q14 43 20 45L29 50Q31 52 29 57L26 74 20 75 19 70 22 56Q12 56 8 51Z" fill={trousers} />
      <path d="M17 49Q24 49 28 52L24 55 21 68 22 55Z" fill={trousersLight} />
      <path d="M27 68L32 69 32 74 36 77 35 79 28 79 25 77Z" fill={boot ?? '#473437'} />
      <path d="M20 70L26 71 25 77 30 80 29 82 21 82 17 80Z" fill={boot ?? '#513b3a'} />
      <path d="M18 79L23 78 28 80 25 81 20 81Z" fill={boot ? mixHex(boot,'#d4b391',.23) : '#68504a'} />
    </g> : <>
      {figure.legs}
      <g transform={offhand && figure.cape ? "translate(9 17) rotate(14) scale(1.1 1.08) translate(-16 -18.5)" : "translate(-8.7 -3) scale(1.1 1.08)"} dangerouslySetInnerHTML={{
        __html: offhand ? heldOffhand(offhand, coat, skin, armored, glove) : hangingArm
      }}/>

      <path fill={coat} d="M9 23Q8 17 14 15H19Q25 17 24 23C22.6 28 22.8 32 23.6 36Q16.5 38 9.4 36C10.2 32 10.4 28 9 23Z"/>
    </>}
    {seated && <g>
      {/* Plant the left hand on the desk while the shoulders follow the quill. */}
      <path fill={shadeHex(coat,.79)} d="M14 18C7 16 3 23 0 30Q-1.5 34.8 3.5 35L11 34L12 30L6 30L15 23Z"/>
      <path fill={hand} d="M3.5 31Q6 29.5 10 30L12 32Q13 33 11 33L6 34Q3 35 3.5 31Z"/>
    </g>}
    <g className={seated ? undefined : 'focus-portal-stance'}>
      <g data-upper-body="">
        {figure.head}
        {seated ? <>
          {/* Keep the whole back on the hip pivot, including the shirt hem. */}
          <path fill={coat} d="M14.8 14.8Q18 16.35 21.2 15C25 15.7 27.6 18.6 27.5 23.1C27.4 28.4 24.3 32.2 25 37.6Q25.3 40.5 26 43Q17 45.8 7.1 44C6.2 39 7.5 34.6 6.7 29.4C5.5 21.7 6.5 16.5 14.8 14.8Z"/>
          <path fill={shadeHex(coat, .91)} d="M22.6 24C22 31 18 35.7 12 36.9Q20 36.8 23.8 34Q21.7 38.8 16.1 40.4Q21 40.2 25 37.6C24.3 32.2 27.4 28.4 27.5 23.1Z"/>
        </> : !figure.cape && <path fill={coat} d="M7 23Q7.5 16 14 15Q16.5 17 19 15Q25.5 16 26 23L22 24H11Z"/>}
        {tabard && <path fill={tabard} d={seated ? "M11 16Q18 19 23 16L21 42H10Z" : "M11 16Q17 18 21 16L20 33L21 39L16 41L11 39L12 32Z"}/>}
        <g className={seated?undefined:"focus-portal-cape"}>{figure.mantle}</g>
      </g>
      {seated ? <g>
        <StudyWriting studying={studying} skin={hand} cloak={figure.cape ? cloak : coat} />
      </g> : !weapon ?
        <g transform="translate(41 -3) scale(-1.1 1.08)" dangerouslySetInnerHTML={{__html: hangingArm}}/>
      : <>
        <path fill={armored ? shadeHex(coat,.91) : skin} d="M22.2 23C22.8 26 23.6 30.4 26.5 29.96Q28 29 27.4 27L25.8 22Z"/>
        <path fill={glove ?? (armored ? '#67463d' : skin)} d="M25.24 27.1Q27.31 26.59 30.7 25.3L31.53 27.81Q28.71 30.32 26.11 29.95Q24.55 29.19 25.24 27.1Z"/>
        {armored && <path fill="#976e50" d="M25.24 27.1L25.97 26.92Q25.47 28.7 26.89 29.94L26.11 29.95Q24.55 29.19 25.24 27.1Z"/>}
        <path fill={shadeHex(coat,.91)} d="M20.5 16Q25.8 16.9 26.3 23.85Q24.6 24.7 22.2 24.8Z"/>
        {staff ? <g>
          <path d="M32 15H33L31 63H30Z" fill="#422a29"/>
          <path d="M32 16L30 62" stroke="#ac7857" strokeWidth=".28"/>
          <path d="M31.5 16H33V17H31.5ZM30 61H31V62H30Z" fill="#e4b576"/>
          <g transform="translate(32.5 16) scale(1.04) translate(-35.3 -19)" dangerouslySetInnerHTML={{__html: forged(weapon,weapon==='staff'||weapon==='wand' ? crystalFork(weapon) : '<g transform="translate(28.14 8.43) scale(.42)">'+staffHead(weapon)+'</g>',finish)}}/>
        </g> : <g transform={bow ? 'translate(32 26.5) scale(-.78 .78) translate(-23 -16)' : 'translate(32 26.5) rotate(-32) scale(.65) translate(-7 -26)'} dangerouslySetInnerHTML={{__html:forged(weapon,paintGear(weapon),finish)}}/>}
        <path d="M30 25.7Q31 24 33 24.4Q34.4 24.8 33.5 27.3L31 28.3Q30 27.6 30 25.7Z" fill={hand}/>
        <path d="M30.5 26Q31 23.8 33.5 25Q31.8 25 30.5 26" fill={mixHex(hand,'#efbf94',glove ? .15 : .55)}/>
      </>}
    </g>
  </g>;
}
export const FocusScene = memo(function FocusScene({ active, studying, save, pet }: {
  active: boolean; studying: boolean; save: HeroSave; pet: OwnedPet | null;
}) {
  const id = useId();
  useEffect(() => {
    const nextScene = new Image();
    nextScene.src = active ? portalArt : libraryArt;
    void nextScene.decode().catch(() => {});
  }, [active]);
  return <svg className="focus-scene" viewBox={active ? "0 14 294 441" : "0 -20 294 441"} preserveAspectRatio="xMidYMid slice" aria-hidden="true" data-studying={studying}>
    <defs>
      <radialGradient id={`${id}-portal`}><stop stopColor="#3c215b" stopOpacity=".16" /><stop offset=".76" stopColor="#ad6bde" stopOpacity=".04" /><stop offset="1" stopColor="#df9cf9" stopOpacity=".55" /></radialGradient>
      <radialGradient id={`${id}-lamp`}><stop stopColor="#ffc27e" stopOpacity=".31" /><stop offset="1" stopColor="#ffc27e" stopOpacity="0" /></radialGradient>
    </defs>
    <image href={active ? libraryArt : portalArt} width="294" height="441" />
    {!active ? <>
      <path d={portalShape} fill={`url(#${id}-portal)`} stroke="#aa7ac5" strokeWidth="1.8" className="focus-portal-glow" />
      <path d={portalShape} pathLength="100" fill="none" stroke="#e0b9ec" strokeLinecap="round" strokeWidth="1.2" strokeDasharray="12 28 5 55" className="focus-portal-current" />
      <path d="M145 136Q165 119 189 131M224 226Q219 253 205 270M131 263Q120 244 117 221" fill="none" stroke="#df9dee" strokeWidth="1.2" strokeLinecap="round" className="focus-portal-glow" />
      <g fill="#e6bbfc" className="focus-portal-motes">
        <circle cx="127" cy="164" r="1.3" /><circle cx="204" cy="161" r=".9" /><circle cx="212" cy="239" r="1.2" /><circle cx="145" cy="274" r="1.3" /><circle cx="176" cy="259" r=".8" />
      </g>
      <g transform="translate(80.7 197.6) scale(1.932)"><Traveller save={save} seated={false} /></g>
      {pet && (pet.sprite === 'fox'
        ? <g transform="translate(160 280) scale(1.52)"><FoxFromBehind color={pet.color} /></g>
        : <g transform="translate(160 280) scale(1.52)"><g dangerouslySetInnerHTML={{ __html: paintPetFromBehind(pet) }} /></g>)}
    </> : <>
      <g className="focus-lamp-light" fill={`url(#${id}-lamp)`}>
        <ellipse cx="248" cy="233" rx="64" ry="49" />
        <ellipse cx="263" cy="219" rx="23" ry="28" />
        <ellipse cx="263" cy="219" rx="11" ry="15" fill="#ffedaa" opacity=".32" />
      </g>
      {/* Flame centres in the library artwork, in scene coordinates. */}
      {[[38, 156, 0.62], [47, 144, 1], [58.5, 157, 0.95]].map(([x, y, size]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${size})`}>
          <g className="focus-candle" style={{ animationDuration: `${4.6 + size * 2}s`, animationDelay: `-${x / 4}s` }}>
            <circle r="18" fill={`url(#${id}-lamp)`} />
            <path d="M0 3.5Q-2.8 3 0-4Q2.8 3 0 3.5" fill="#fff1b3" />
          </g>
        </g>
      ))}
      <ellipse cx="92" cy="345" rx="33" ry="7" fill="#302338" opacity=".37" />
      <path d="M75 286L81 285 77 327Q74 330 70 328Z" fill="#51353a" />
      <path d="M75 312L114 308V312L75 316Z" fill="#604039" />
      <path d="M67 291L91 276L126 273 128 283 102 303 68 298Z" fill="#70483f" />
      <path d="M67 291L91 276 126 273 102 293Z" fill="#99674f" />
      <path d="M81 284Q97 278 108 281L102 288 77 290Z" fill="#543941" opacity=".51" />
      <g transform="translate(112 231)" data-focus-book="">
        <path d="M1 7Q16 3 30 6Q43 1 59 3L55 22Q43 22 29 24Q15 22-1 23Z" fill="#332840" />
        <path d="M1 7Q16 3 30 6Q43 1 58 3L53 20Q41 19 29 22Q15 19 0 21Z" fill="#66506b" />
        <path d="M4 4Q17 0 29 4Q43-3 57 0L52 17Q39 16 28 20Q14 16 1 19Z" fill="#ba946d" />
        <path d="M4 2Q17-2 29 3L27 17Q14 13 3 16ZM29 3Q42-3 56 0L51 14Q39 13 27 17Z" fill="#ecd0a4" />
        <path d="M29 3L27 17" fill="none" stroke="#ac8867" strokeWidth=".56" strokeLinecap="round" />
        <path d="M37 20L44 19 43 35 40 33 37 36Z" fill="#6d507e" />
        <path d="M40.5 25L41 27 43 28 41 28.5 40 30 39.8 28.5 38 28 40 27Z" fill="#cca275" />
      </g>
      <ellipse cx="110" cy="331" rx="13" ry="2" fill="#302330" opacity=".27" />
      <g transform="translate(62 183) scale(1.82)"><Traveller save={save} seated studying={studying} /></g>
      <g>
        <path d="M96 295L128 278 128 285 103 305Z" fill="#90604b" />
        <path d="M100 295L127 278 127 281 102 298Z" fill="#b78160" />
        <path d="M123 286L128 283 128 335 123 338 119 336Z" fill="#79503f" />
        <path d="M125 286L128 283 128 335 125 337Z" fill="#a06c51" />
        <path d="M98 326L124 311 124 317 98 332Z" fill="#704a3e" />
        <ellipse cx="124" cy="337" rx="6" ry="1.5" fill="#302330" opacity=".5" />
        <path d="M67 254Q81 248 97 253L103 294 100 298 97 349 91 351 88 348 92 299 71 295 67 344 62 346 59 343 64 291Z" fill="#69453d" />
        <path d="M67 254Q81 247 97 253L98 257Q81 252 67 259Z" fill="#ad7a5a" />
        <path d="M71 261Q82 256 94 259L98 286 94 291 72 287Z" fill="#53373a" />
        <path d="M74 263Q83 260 92 262L96 286 92 288 75 285Z" fill="#8e5d49" />
        <path d="M74 264L77 263 78 283 93 287 92 288 75 285Z" fill="#75483f" />
        <path d="M84 267Q85 273 90 275Q85 276 85 282Q83 276 79 275Q83 273 84 267Z" fill="#624039" />
        <path d="M85 269Q86 273 90 275Q86 276 85 280Q85 276 82 275Z" fill="#a16b50" />
        <path d="M79 265L80 270M90 278L91 284" stroke="#a36c51" strokeWidth=".55" strokeLinecap="round" />
        <path d="M95 254L98 254 104 294 100 298 97 349 91 351 95 298 99 293Z" fill="#99664e" />
        <path d="M67 257L70 258 68 291 65 344 62 346 64 291Z" fill="#8d5d49" />
        <path d="M67 290L100 294 98 301 67 296Z" fill="#855743" />
        <path d="M68 291L100 294 99 296 68 293Z" fill="#ab7456" />
        <path d="M67 321L94 325 94 330 67 326Z" fill="#735043" />
        <path d="M70 255Q83 250 95 255M76 263L77 281M92 264L95 283M105 295L123 284M124 295L123 323M65 307L62 335" fill="none" stroke="#c18b64" strokeOpacity=".65" strokeWidth=".6" strokeLinecap="round" />
        <path d="M80 267L81 272M89 280L90 284M107 293L116 288M71 323L87 326" fill="none" stroke="#644137" strokeWidth=".55" strokeLinecap="round" />
        <circle cx="69" cy="294" r=".9" fill="#563a38" /><circle cx="96" cy="297" r=".9" fill="#563a38" />
        <ellipse cx="63" cy="345" rx="5" ry="1.5" fill="#302330" opacity=".55" />
        <ellipse cx="93" cy="350" rx="6" ry="1.5" fill="#302330" opacity=".55" />
      </g>
      {pet && <g transform="translate(138 290) scale(2.8)">
        <g className="camp-pet-breathe" dangerouslySetInnerHTML={{ __html: paintPet(pet, true) }} />
        <g transform="translate(5 4) scale(.85)"><PetSleepMarks /></g>
      </g>}
    </>}
  </svg>;
});

// Coordinates are local to the open book. The nib and ink share one timeline.
const rows = [
  [9, 5, 24, 6],
  [8, 9, 23, 10],
  [7, 13, 19, 13.5],
  [33, 6, 47, 4],
  [32, 10, 46, 8],
  [31, 14, 43, 12],
];
const clamp = (t: number) => Math.max(0, Math.min(1, t));
const ease = (t: number) => t * t * (3 - 2 * t);

function StudyWriting({ skin, cloak, studying }: { skin: string; cloak: string; studying: boolean }) {
  const root = useRef<SVGGElement>(null);
  const elapsed = useRef(0);
  useEffect(() => {
    const group = root.current!;
    const lines = group.querySelectorAll<SVGPathElement>('[data-ink]');
    const leaf = group.querySelector('[data-leaf]')!;
    const hand = group.querySelector('[data-quill]')!;
    const arm = group.querySelector('[data-sleeve]')!;
    const shoulder = group.querySelector('[data-shoulder]')!;
    const torso = group.closest('.focus-traveller')!.querySelector('[data-upper-body]')!;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let last = performance.now();

    function draw(time: number) {
      const turn = ease(clamp((time - 14) / 1.6));
      const angle = turn * Math.PI;
      const progress = (time - 1) / 2;
      lines.forEach((line, i) => {
        const cleared = i < 3 ? turn === 1 : turn >= 0.5;
        line.setAttribute('stroke-dashoffset', String(cleared ? 1 : 1 - clamp((progress - i) / 0.76)));
      });
      // Keep the fold anchored along the slanted spine as the leaf rises.
      const width = Math.cos(angle);
      const lift = -0.72 * Math.sin(angle);
      leaf.setAttribute(
        'transform',
        `translate(29 3) matrix(${width} ${lift} ${(width - 1) / 7} ${1 + lift / 7} 0 0) translate(-29 -3)`,
      );
      leaf.setAttribute('opacity', turn === 1 ? '0' : '1');

      const index = Math.min(5, Math.floor(Math.max(0, progress)));
      const [x0, y0, x1, y1] = rows[index];
      const [nx, ny] = rows[(index + 1) % rows.length];
      const pen = clamp((progress - index) / 0.76);
      const move = ease(clamp((progress - index - 0.76) / (index === 5 ? 0.56 : 0.24)));
      const x = x0 + (x1 - x0) * pen + (nx - x1) * move;
      const y =
        y0 +
        (y1 - y0) * pen -
        4 * pen * (1 - pen) +
        (ny - y1) * move -
        5 * Math.sin(move * Math.PI) -
        3 * (1 - clamp(time)) -
        3 * clamp((time - 13.7) / 0.6) +
        0.35 * Math.sin(pen * Math.PI * 12);
      // Lean from the hips once per page, keeping the nib in book coordinates.
      const lean = ease(clamp((time - 6.2) / 1.2)) - ease(clamp((time - 12.4) / 1.4));
      torso.setAttribute('transform', `rotate(${10 * lean} 18 48)`);
      const sx = -6 + 10 * lean;
      const sy = -9 + 3 * lean;
      shoulder.setAttribute('transform', `translate(${sx + 7} ${sy + 9})`);

      // Two fixed-length bones. Project the elbow toward the viewer for near strokes.
      const dx = x - 8 - sx;
      const dy = y - 4 - sy;
      const reach = Math.hypot(dx, dy);
      const upper = 21, lower = 19;
      const along = (reach * reach + upper * upper - lower * lower) / (2 * reach);
      const depth = Math.sqrt(Math.max(0, upper * upper - along * along));
      const bend = depth * (.38 + .62 * ease(clamp((reach - 11) / 24)));
      const ex = sx + (along * dx - bend * dy) / reach;
      const ey = sy + (along * dy + bend * dx) / reach;
      arm.setAttribute('d', `M${sx} ${sy} L${ex} ${ey} L${x - 8} ${y - 4}`);
      hand.setAttribute('transform', `translate(${x} ${y}) rotate(${3 * Math.sin(pen * Math.PI * 6)})`);
    }
    function tick(now: number) {
      elapsed.current = (elapsed.current + Math.min(80, now - last) / 1000) % 16;
      last = now;
      draw(elapsed.current);
      frame = requestAnimationFrame(tick);
    }
    function start() {
      cancelAnimationFrame(frame);
      last = performance.now();
      draw(motion.matches ? 12.6 : elapsed.current);
      if (studying && !motion.matches) frame = requestAnimationFrame(tick);
    }
    start();
    motion.addEventListener('change', start);
    return () => {
      cancelAnimationFrame(frame);
      motion.removeEventListener('change', start);
    };
  }, [studying]);

  return (
    <g ref={root} transform="scale(.54945055) translate(50 48)">
      {[0, 3].map((start) => (
        <g key={start} data-leaf={start ? '' : undefined}>
          {start === 3 && (
            <path d="M29 3Q42-3 56 0L51 14Q39 13 27 17Z" fill="#ecd0a4" stroke="#c5a27a" strokeWidth=".35" />
          )}
          {rows.slice(start, start + 3).map(([x, y, u, v], i) => (
            <path
              key={i}
              data-ink=""
              d={`M${x} ${y}Q${(x + u) / 2} ${(y + v) / 2 - 2} ${u} ${v}`}
              fill="none"
              stroke="#987350"
              strokeWidth=".68"
              pathLength="1"
              strokeDasharray="1 1"
              strokeDashoffset="1"
            />
          ))}
        </g>
      ))}
      <path
        data-sleeve=""
        fill="none"
        stroke={shadeHex(cloak, 0.7)}
        strokeWidth="11"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path data-shoulder="" d="M-14-6Q-11-17-4-13Q1-11 0-2Q-5-9-14-6" fill={cloak} />
      <g data-quill="">
        {/* The shaft rests in the web of the right hand. The thumb stays on the inside. */}
        <path fill={shadeHex(skin,.8)} d="M-10-6Q-9-11-6-10L-2-8Q0-7-1-4Q-2-1-6-2L-10-3Z"/>
        <path fill={skin} d="M-10-6Q-9-11-7-10L-4-7L-5-5Q-7-4-10-6"/>
        <g transform="rotate(-42)">
          <path d="M0 0L2-19" stroke="#825337" strokeWidth="1.25"/>
          <path d="M1-13C-2-19 1-27 8-33Q8-26 6-22L4-21L6-21Q5-16 1-13" fill="#f3dfb7"/>
          <path d="M.6-7Q1-22 7-31" stroke="#bd9163" strokeWidth=".7" fill="none"/>
        </g>
        <path fill={shadeHex(skin,.82)} d="M-10-5Q-8-10-5-10L-.7-8Q.9-6 0-5L-.6-3Q-1.4-.6-6-.95L-10-2Z"/>
        <path fill={skin} d="M-10-5Q-8-9.8-5-9.8L-1-8.1Q.6-6.8-.3-5.8L-1-5.6L-3.8-7L-1-5.15Q-.6-4.35-1.87-4L-4.4-5.5L-2.2-3.55Q-2.3-2.7-3.3-2.6L-5.18-3.98Q-3.66-2.14-4.95-1.83Q-7.3-1.32-10-2.7Z"/>
        <path d="M-13-8Q-11-9-10-10Q-9-5-6-1L-9 .5Q-12-3-13-8" fill="#a47a58"/>
      </g>
    </g>
  );
}
