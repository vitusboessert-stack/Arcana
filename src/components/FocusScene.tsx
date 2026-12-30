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
  return <g data-painted-pet-rear="fox">
    <ellipse cx="14" cy="23" rx="13" ry="2" fill="#211622" opacity=".32" />
    <g className="focus-pet-tail">
      <path d="M17 21Q13 25 6 24Q1 24 1 21Q2 19 6 21Q10 23 14 20Z" fill={mixHex(color, '#7b4b3b', .32)} />
      <path d="M7 24Q1 24 1 21Q2 19 6 21L8 22Z" fill="#e1cfb1" />
    </g>
    <g className="focus-pet-idle"><g className="pet-gesture">
      <path d="M11 20Q9 17 11 14C9 11 11 9 10 3Q13 4 15 7Q17 6 19 7Q21 4 23 3C23 9 25 11 21 15C25 24 15 25 11 20" fill={color}/>
      <path d="M11 5Q13 6 14 8L12 9ZM22 5Q22 8 21 9L19 8Z" fill="#8e594f"/>
      <path d="M11 12Q16 16 22 12Q17 19 11 12" fill={shadeHex(color,.82)}/>
      <path d="M12 17Q17 15 20 19Q15 17 14 22Z" fill={mixHex(color,'#ffdfa4',.23)}/>
    </g></g>
  </g>;
}
function Traveller({ save, seated, finished = false, studying = false }: { save: HeroSave; seated: boolean; finished?: boolean; studying?: boolean }) {
  const figure=posedTraveller(save,seated?'study':'portal');
  const {skin, glove, boot, tabard}=figure;
  const hand = glove ?? skin;
  const selected = save.costumeMode ? save.costume : save.equipped;
  const finish=save.legacy?.finishes[selected?.Weapon??''];
  const { cloak, coat, trousers, trousersLight } = sceneOutfit(save);

  const shoulderFabric = figure.cape ? cloak : coat;
  const weapon = ITEMS.find(item => item.id === selected?.Weapon)?.sprite;
  const offhand = ITEMS.find(item => item.slot === 'Off-hand' && item.id === selected?.['Off-hand'])?.sprite;
  const armored = Boolean(selected?.Armor);
  const hangingArm = seated ? '' : sleeveArt(coat, skin, armored, false, glove);
  const staff = (gearFamilies.staff as readonly string[]).includes(weapon ?? '');
  const bow = [...gearFamilies.bow, ...gearFamilies.crossbow].some(id => id === weapon);
  return <g className="focus-traveller">
    {!seated && <ellipse cx="16" cy="61" rx="14" ry="3" fill="#251a28" opacity=".4" />}
    {seated ? <g>
      <path fill={shadeHex(trousers,.7)} d="M11 42L21 41 34 47 35 52 32 70 27 70 28 54 13 51Z"/>
      <path fill={trousers} d="M9 43Q16 42 28 49L30 53 26 71 20 71 22 55 12 53 7 49Z"/>
      <path fill={trousersLight} d="M14 47L27 51 23 55 21 53 24 52Z"/>
      <path fill={boot??'#452c30'} d="M27 64L33 65 32 74 37 77 36 79 28 79 25 75ZM20 66L27 68 24 76 30 80 29 82 20 82 17 80Z"/>
      <path fill={mixHex(boot??'#452c30','#cd9672',.37)} d="M27 62L34 63 33 67 26 66ZM19 64L28 66 27 70 18 68Z"/>
    </g> : <>
      {figure.legs}
      <g transform={offhand && figure.cape ? "translate(9 17) rotate(14) scale(1.1 1.08) translate(-16 -18.5)" : "translate(-8.7 -3) scale(1.1 1.08)"} dangerouslySetInnerHTML={{
        __html: offhand ? heldOffhand(offhand, coat, skin, armored, glove) : hangingArm
      }}/>

      <path fill={coat} d="M8 21L11 16 17 14 23 17 25 22 22 31 24 40 15 42 8 39 10 30Z"/>
      <path fill={shadeHex(coat,.72)} d="M9 21L15 30 21 26 17 32 16 41 9 39 11 31Z"/>
      <path fill="#ad7955" d="M9 31L23 30 23 32 9 33ZM8 38L16 41 24 39 24 40 16 42 8 39Z"/>
    </>}
    {seated && <g>
      {/* Keep the left forearm planted beneath the moving shoulder. */}
      <path fill={shadeHex(shoulderFabric,.74)} d="M14 16L6 18 0 30 1 35 10 34 10 30 6 29 13 22Z"/>
      <path fill={hand} d="M8 30L12 29 14 30 12 31 15 32 14 33 12 33 10 34 8 33Z"/>
    </g>}
    <g className={seated ? undefined : 'focus-portal-stance'}>
      <g data-upper-body=""><g className="reader-breath">
        {figure.head}
        {seated ? <>
          <path fill={coat} d="M1 25L5 18 14 14 20 15 26 19 28 25 23 36 25 45 14 48 5 46 7 35 6 26Z"/>
          <path fill={shadeHex(coat,.7)} d="M6 24L12 32 23 27 16 34 23 33 13 39 9 45 5 46 7 35Z"/>
          <path fill="#704638" d="M6 38L23 36 24 39 6 41Z"/>
          {!figure.cape && <path fill="#bb8758" d="M5 45L14 47 25 44 25 45 14 48 5 46Z"/>}
        </> : !figure.cape && <path fill={coat} d="M7 22L9 17 14 14 17 16 20 14 25 18 26 23 21 25 17 21 10 24Z"/>}
        {tabard && <path fill={tabard} d={seated ? "M11 16Q18 19 23 16L21 42H10Z" : "M11 16Q17 18 21 16L20 33L21 39L16 41L11 39L12 32Z"}/>}
      </g></g>
      {seated ? <g>
        <StudyReading finished={finished} studying={studying} skin={hand} cloak={shoulderFabric} />
        <g data-study-mantle=""><g className="reader-breath">{figure.mantle}</g></g>
      </g> : !weapon ?
        <g transform="translate(41 -3) scale(-1.1 1.08)" dangerouslySetInnerHTML={{__html: hangingArm}}/>
      : <>
        <path fill={coat} d="M20 16Q25 16 26 22L27 25 30 24 31 28 26.5 29.6Q24.5 30 23.7 28L21.8 23Z"/>
        <path fill={shadeHex(coat,.7)} d="M22.8 25Q25 28 27 27L30 26 30 28 26.5 29.6Q24.5 30 23.7 28Z"/>
        <path fill="#c18b58" d="M28 25L29 24 30 29 29 29Z"/>
        {staff ? <g>
          <path d="M32 15L33 15 31 63 30.4 63Z" fill="#422a29"/>
          <path d="M32 16L30 62" stroke="#ac7857" strokeWidth=".28"/>
          <path d="M31.5 16H33V17H31.5ZM30 61H31V62H30Z" fill="#e4b576"/>
          <g transform="translate(32.5 16) scale(1.04) translate(-35.3 -19)" dangerouslySetInnerHTML={{__html: forged(weapon,weapon==='staff'||weapon==='wand' ? crystalFork(weapon) : '<g transform="translate(28.14 8.43) scale(.42)">'+staffHead(weapon)+'</g>',finish)}}/>
        </g> : <g transform={bow ? 'translate(32 26.5) scale(-.78 .78) translate(-23 -16)' : 'translate(32 26.5) rotate(-32) scale(.65) translate(-7 -26)'} dangerouslySetInnerHTML={{__html:forged(weapon,paintGear(weapon),finish)}}/>}
        <path d="M30 25.7Q31 24 33 24.4Q34.4 24.8 33.5 27.3L31 28.3Q30 27.6 30 25.7Z" fill={hand}/>
        <path d="M30.5 26Q31 23.8 33.5 25Q31.8 25 30.5 26" fill={mixHex(hand,'#efbf94',glove ? .15 : .55)}/>
      </>}
      {!seated && <g className="focus-portal-cape">{figure.mantle}</g>}
    </g>
  </g>;
}
export const FocusScene = memo(function FocusScene({ active, finished, studying, save, pet, progress=0 }: {
  progress?:number;
  active: boolean; finished: boolean; studying: boolean; save: HeroSave; pet: OwnedPet | null;
}) {
  const id = useId();
  return <svg className="focus-scene" viewBox={active ? "0 20 294 570" : "0 -64 294 584"} preserveAspectRatio={active ? "xMidYMin slice" : "xMidYMid slice"} aria-hidden="true" data-studying={studying}>
    <defs>
      <radialGradient id={`${id}-portal`}><stop stopColor="#3c215b" stopOpacity=".16" /><stop offset=".76" stopColor="#ad6bde" stopOpacity=".04" /><stop offset="1" stopColor="#df9cf9" stopOpacity=".55" /></radialGradient>
      <radialGradient id={`${id}-lamp`}><stop stopColor="#ffc27e" stopOpacity=".31" /><stop offset="1" stopColor="#ffc27e" stopOpacity="0" /></radialGradient>
    </defs>
    <image id={id+"-room"} href={active ? libraryArt : portalArt} width="294" height="441" />
    {!active ? <>
      <svg y="-64" width="294" height="126" viewBox="0 0 294 62" preserveAspectRatio="none">
        <image href={active ? libraryArt : portalArt} width="294" height="441" />
      </svg>
      <svg y="351" width="294" height="169" viewBox="0 351 294 90" preserveAspectRatio="none">
        <image href={active ? libraryArt : portalArt} width="294" height="441" />
      </svg>
      <path d={portalShape} fill={`url(#${id}-portal)`} stroke="#aa7ac5" strokeWidth="1.8" className="focus-portal-glow" />
      <path d={portalShape} pathLength="100" fill="none" stroke="#e0b9ec" strokeLinecap="round" strokeWidth="1.2" strokeDasharray="12 28 5 55" className="focus-portal-current" />
      <path d="M145 136Q165 119 189 131M224 226Q219 253 205 270M131 263Q120 244 117 221" fill="none" stroke="#df9dee" strokeWidth="1.2" strokeLinecap="round" className="focus-portal-glow" />
      <g fill="#e6bbfc" className="focus-portal-motes">
        <circle cx="127" cy="164" r="1.3" /><circle cx="204" cy="161" r=".9" /><circle cx="212" cy="239" r="1.2" /><circle cx="145" cy="274" r="1.3" /><circle cx="176" cy="259" r=".8" />
      </g>
      <g transform="translate(80.7 197.6) scale(1.932)"><Traveller save={save} seated={false} /></g>
      {pet && (pet.sprite === 'fox'
        ? <g data-pet={pet.id} transform="translate(160 280) scale(1.52)"><FoxFromBehind color={pet.color} /></g>
        : <g data-pet={pet.id} transform="translate(160 280) scale(1.52)"><g dangerouslySetInnerHTML={{ __html: paintPetFromBehind(pet) }} /></g>)}
    </> : <>
      {/* Extend the rug under the floating controls without stretching the desk or pet. */}
      <svg y="344" width="294" height="246" viewBox="0 344 294 97" preserveAspectRatio="none">
        <image href={active ? libraryArt : portalArt} width="294" height="441" />
      </svg>
      <g className="focus-lamp-light" fill={`url(#${id}-lamp)`}>
        <ellipse cx="248" cy="233" rx="64" ry="49" />
        <ellipse cx="263" cy="219" rx="23" ry="28" />
        <ellipse cx="263" cy="219" rx="11" ry="15" fill="#ffedaa" opacity=".32" />
      </g>
      {/* Move each painted flame and wick down, clipping the wax at its fixed brass holder. */}
      {[[38,156,.62,169,4],[47,144,1,161,8],[58.5,157,.95,175,9]].map(([x,y,size,base,burn],index)=>{
        const fall=progress*burn;
        const clip=id+'-wax-'+index;
        const width=index===0?4:9;
        const left=index===0?36.8:x-width/2;
        return <g key={x}>
          <clipPath id={clip}><rect x={left} y={y-7} width={width} height={base-y+7}/></clipPath>
          <g clipPath={'url(#'+clip+')'}>
            <use href={'#'+id+'-room'} y={fall}/>
          </g>
          <g transform={'translate('+x+' '+(y+fall)+') scale('+size+')'}>
            <g className="focus-candle" style={{ animationDuration: (4.6+size*2)+'s',animationDelay:-x/4+'s' }}>
              <circle r="18" fill={'url(#'+id+'-lamp)'}/>
              <path d="M0 3.5Q-2.8 3 0-4Q2.8 3 0 3.5" fill="#fff1b3"/>
            </g>
          </g>
        </g>;
      })}
      <SeatedTraveller save={save} finished={finished} studying={studying} />
      {pet && <SleepingPet pet={pet} tucked={Math.floor(progress*5)%2===1} />}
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

function StudyReading({ skin, cloak, studying, finished }: { finished:boolean; skin: string; cloak: string; studying: boolean }) {
  const root = useRef<SVGGElement>(null);
  const elapsed = useRef(0);
  const closingTime = useRef(0);
  useEffect(() => {
    const group = root.current!;

    const cover = group.querySelector<SVGGElement>('[data-cover]')!;
    const leaf = group.querySelector('[data-leaf]')!;
    const hand = group.querySelector('[data-reading-hand]')!;
    const upperArm = group.querySelector('[data-upper-arm]')!;
    const forearm = group.querySelector('[data-forearm]')!;
    const shoulder = group.querySelector('[data-shoulder]')!;
    const torso = group.closest('.focus-traveller')!.querySelector('[data-upper-body]')!;
    const mantle = group.closest(".focus-traveller")!.querySelector("[data-study-mantle]")!;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let last = performance.now();

    function draw(time: number) {
      // Reuse the page turn pivot for the final, heavier cover.
      if (finished) time = 12 + time * 1.8;
      const reach = ease(clamp((time - 12) / 1.1));
      const turn = ease(clamp((time - 13.1) / 1.85));
      const release = ease(clamp((time - 13.97) / .91));
      const angle = turn * Math.PI;
      const width = Math.cos(angle);
      const lift = -.72 * Math.sin(angle);
      // Rotate about the sloping spine. The printed spread stays underneath.
      leaf.setAttribute('transform',
        `translate(29 3) matrix(${width} ${lift} ${(width - 1) / 7} ${1 + lift / 7} 0 0) translate(-29 -3)`);
      leaf.setAttribute('opacity', !finished && turn === 1 ? '0' : '1');
      cover.style.display = finished && width < 0 ? '' : 'none';

      // Push the near edge to vertical. Gravity finishes the turn while the
      // fingers return on the reader's side of the spine.
      const grasp = reach * (1 - release);
      const push = Math.min(angle, Math.PI / 2);
      const x = 26 + (20 + 21 * Math.cos(push) - 26) * grasp;
      const y = 17 - (4 + 14 * Math.sin(push)) * grasp - 3 * Math.sin(Math.PI * reach);
      const lean = reach * (1 - turn) - (finished ? .35 * release : 0);
      const tilt = `rotate(${6 * lean} 18 48)`;
      torso.setAttribute('transform', tilt);
      mantle.setAttribute('transform', tilt);
      const sx = 1 + 6 * lean;
      const sy = -8 + lean;
      shoulder.setAttribute('transform', `translate(${sx + 7} ${sy + 9})`);

      // Two-link elbow, always on the lower side of the shoulder-wrist axis.
      // Shorten the projected lengths as the arm points into the scene.
      const dx = x - sx, dy = y - sy;
      const span = Math.hypot(dx, dy);
      const depth = Math.sin(push) * grasp;
      const upper = 26 - 7 * depth, lower = 22 - 6 * depth;
      const along = (upper ** 2 - lower ** 2 + span ** 2) / (2 * span);
      const bend = Math.sqrt(Math.max(0, upper ** 2 - along ** 2));
      const ex = sx + (along * dx - bend * dy) / span;
      const ey = sy + (along * dy + bend * dx) / span;
      upperArm.setAttribute('d', `M${sx} ${sy}L${ex} ${ey}`);
      forearm.setAttribute('d', `M${ex} ${ey}L${x} ${y}`);
      const wrist = Math.atan2(y - ey, x - ex) * 180 / Math.PI;
      hand.setAttribute('transform', `translate(${x} ${y}) rotate(${wrist * .55 - 8 * grasp})`);
    }
    // The book and hand are stationary for the first twelve seconds.
    let wake: number | undefined;
    function schedule() {
      if (finished) {
        if (!motion.matches && !document.hidden && closingTime.current < 2.1)
          frame = requestAnimationFrame(tick);
        return;
      }
      if (!studying || motion.matches || document.hidden) return;
      if (elapsed.current < 12) {
        wake = window.setTimeout(() => {
          elapsed.current = 12;
          last = performance.now();
          frame = requestAnimationFrame(tick);
        }, (12 - elapsed.current) * 1000);
      } else {
        frame = requestAnimationFrame(tick);
      }
    }
    function tick(now: number) {
      if (finished) {
        closingTime.current += Math.min(80, now-last)/1000;
        last = now;
        draw(closingTime.current);
        schedule();
        return;
      }
      elapsed.current = (elapsed.current + Math.min(80, now - last) / 1000) % 16;
      last = now;
      draw(elapsed.current);
      schedule();
    }
    function start() {
      window.clearTimeout(wake);
      cancelAnimationFrame(frame);
      last = performance.now();
      if (!finished) closingTime.current = 0;
      if (finished && motion.matches) closingTime.current = 2.1;
      draw(finished ? closingTime.current : motion.matches ? 0 : elapsed.current);
      schedule();
    }
    start();
    motion.addEventListener('change', start);
    document.addEventListener('visibilitychange', start);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(wake);
      document.removeEventListener('visibilitychange', start);
      motion.removeEventListener('change', start);
    };
  }, [studying, finished]);

  return (
    <g ref={root} transform="scale(.54945055) translate(40 48)">
      {[false, true].map(turning => (
        <g key={String(turning)} data-leaf={turning ? '' : undefined}>
          {turning && finished && <path d="M29 3L57 0 53 18 26 21Z" fill="#654659"/>}
          {turning && <path d="M29 3Q42-3 56 0L51 14Q39 13 27 17Z" fill="#ecd0a4" stroke="#c5a27a" strokeWidth=".35" />}
          {rows.slice(turning ? 3 : 0, finished && !turning ? 3 : undefined).map(([x,y,u,v]) => (
            <path key={x} d={`M${x} ${y}Q${(x+u)/2} ${(y+v)/2-2} ${u} ${v}`} fill="none" stroke="#987350" strokeWidth=".68" strokeLinecap="round"/>
          ))}
          {turning && <g data-cover="" style={{display:'none'}}>
            <path d="M29 2L57 0 53 18 26 21Z" fill="#56354a" stroke="#bc8954" strokeWidth="1.2"/>
            <path d="M32 5L53 3 50 15 30 17Z" fill="none" stroke="#d6a565" strokeWidth=".7"/>
            <path d="M42 6L45 10 41 14 38 10Z" fill="#edca85"/>
          </g>}
        </g>
      ))}
      <g strokeLinecap="round" fill="none">
        <path data-upper-arm="" stroke={shadeHex(cloak,.8)} strokeWidth="10"/>
        <path data-forearm="" stroke={shadeHex(cloak,.74)} strokeWidth="8"/>
      </g>
      <path data-shoulder="" d="M-14-6Q-11-17-4-13Q1-11 0-2Q-5-9-14-6" fill={cloak}/>
      <g data-reading-hand="">
        <path fill={skin} d="M-1-3L3-5 6-5 5-3 10-3 10-2 6-1 10 0 9 1 6 1 7 2 4 3 0 3Z"/>
        <path fill={shadeHex(skin,.85)} d="M3-1Q6-1 9 0L8 .6Z"/>
        <path fill={shadeHex(cloak,.72)} d="M-4-5Q-1-4 0-4L1 4L-4 5Z"/>
      </g>
    </g>
  );
}

export function SeatedTraveller({save, studying, finished=false}: {save: HeroSave; studying: boolean; finished?: boolean}) {
  return <>
      <ellipse cx="92" cy="345" rx="33" ry="7" fill="#302338" opacity=".37" />
      <path d="M75 286L81 285 77 327Q74 330 70 328Z" fill="#51353a" />
      <path d="M75 312L114 308V312L75 316Z" fill="#604039" />
      <path d="M67 291L91 276L126 273 128 283 102 303 68 298Z" fill="#70483f" />
      <path d="M67 291L91 276 126 273 102 293Z" fill="#99674f" />
      <path d="M81 284Q97 278 108 281L102 288 77 290Z" fill="#543941" opacity=".51" />
      <g transform="translate(102 231)" data-focus-book="">
        {finished ? <>
          <path d="M1 6L30 5 28 24 -1 23Z" fill="#56354a"/>
          <path d="M4 2Q17-2 29 3L27 21Q14 19 1 21Z" fill="#ecd0a4"/>
          <path d="M10 20H14L13 32 11 30 9 32Z" fill="#906599"/>
        </> : <>
        <path d="M1 7Q16 3 30 6Q43 1 59 3L55 22Q43 22 29 24Q15 22-1 23Z" fill="#332840" />
        <path d="M1 7Q16 3 30 6Q43 1 58 3L53 20Q41 19 29 22Q15 19 0 21Z" fill="#66506b" />
        <path d="M4 4Q17 0 29 4Q43-3 57 0L52 17Q39 16 28 20Q14 16 1 19Z" fill="#ba946d" />
        <path d="M4 2Q17-2 29 3L27 17Q14 13 3 16ZM29 3Q42-3 56 0L51 14Q39 13 27 17Z" fill="#ecd0a4" />
        <path d="M29 3L27 17" fill="none" stroke="#ac8867" strokeWidth=".56" strokeLinecap="round" />
        <path d="M37 20L44 19 43 35 40 33 37 36Z" fill="#6d507e" />
        <path d="M40.5 25L41 27 43 28 41 28.5 40 30 39.8 28.5 38 28 40 27Z" fill="#cca275" />
        </>}
      </g>
      <ellipse cx="110" cy="331" rx="13" ry="2" fill="#302330" opacity=".27" />
      <g transform="translate(62 183) scale(1.82)"><Traveller save={save} seated finished={finished} studying={studying} /></g>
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
  </>;
}

export function SleepingPet({pet,tucked=false}: {pet: OwnedPet;tucked?:boolean}) {
  return <g transform="translate(138 290) scale(2.8)" className="focus-sleeper" data-tucked={tucked}>
    <g className="camp-pet-breathe" dangerouslySetInnerHTML={{ __html: paintPet(pet, true) }} />
    <g transform="translate(8.4 6) scale(.59)" opacity=".52"><PetSleepMarks /></g>
  </g>;
}
