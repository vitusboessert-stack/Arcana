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
      <path d="M17 21Q13 25 6 24Q1 24 1 21Q2 19 6 21Q10 23 14 20Z" fill={mixHex(color, '#7b4b3b', .32)} />
      <path d="M7 24Q1 24 1 21Q2 19 6 21L8 22Z" fill="#e1cfb1" />
    </g>
    <g className="focus-pet-idle">
      <path d="M11 20Q9 17 11 14C9 11 11 9 10 3Q13 4 15 7Q17 6 19 7Q21 4 23 3C23 9 25 11 21 15C25 24 15 25 11 20" fill={color}/>
      <path d="M11 5Q13 6 14 8L12 9ZM22 5Q22 8 21 9L19 8Z" fill="#8e594f"/>
      <path d="M11 12Q16 16 22 12Q17 19 11 12" fill={shadeHex(color,.82)}/>
      <path d="M12 17Q17 15 20 19Q15 17 14 22Z" fill={mixHex(color,'#ffdfa4',.23)}/>
    </g>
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
      {/* Keep the left forearm planted beneath the moving shoulder. */}
      <path fill={shadeHex(shoulderFabric,.8)} d="M15 15.9C6 15.5 4.2 21.7 0.6 28.8C-1.3 32.6 0 35 4 35L10 34L11 30L6 30Q9 25 15 23Z"/>
      <path fill={hand} d="M3.5 31Q6 29.5 10 30L12 32Q13 33 11 33L6 34Q3 35 3.5 31Z"/>
    </g>}
    <g className={seated ? undefined : 'focus-portal-stance'}>
      <g data-upper-body="">
        {figure.head}
        {seated ? <>
          <path fill={shoulderFabric} d="M15 15C6 14.2 2.2 17.7 1.9 24.5Q5 26.6 9 26.4L15 20Z"/>
          <path fill={mixHex(shoulderFabric,"#af8e82",.09)} d="M1.9 24.5Q2 18.5 8 16.3Q4 19 6 26Z"/>
          {/* Keep the whole back on the hip pivot, including the shirt hem. */}
          <path fill={coat} d="M14.8 14.8Q18 16.35 21.2 15C25 15.7 27.6 18.6 27.5 23.1C27.4 28.4 24.3 32.2 25 37.6Q25.3 40.5 26 43Q17 45.8 7.1 44C6.2 39 7.5 34.6 6.7 29.4C5.5 21.7 6.5 16.5 14.8 14.8Z"/>
          <path fill={shadeHex(coat, .91)} d="M22.6 24C22 31 18 35.7 12 36.9Q20 36.8 23.8 34Q21.7 38.8 16.1 40.4Q21 40.2 25 37.6C24.3 32.2 27.4 28.4 27.5 23.1Z"/>
        </> : !figure.cape && <path fill={coat} d="M7 23Q7.5 16 14 15Q16.5 17 19 15Q25.5 16 26 23L22 24H11Z"/>}
        {tabard && <path fill={tabard} d={seated ? "M11 16Q18 19 23 16L21 42H10Z" : "M11 16Q17 18 21 16L20 33L21 39L16 41L11 39L12 32Z"}/>}
        <g className={seated?undefined:"focus-portal-cape"}>{figure.mantle}</g>
      </g>
      {seated ? <g>
        <StudyReading finished={finished} studying={studying} skin={hand} cloak={shoulderFabric} />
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
export const FocusScene = memo(function FocusScene({ active, finished, studying, save, pet, progress=0 }: {
  progress?:number;
  active: boolean; finished: boolean; studying: boolean; save: HeroSave; pet: OwnedPet | null;
}) {
  const id = useId();
  useEffect(() => {
    const nextScene = new Image();
    nextScene.src = active ? portalArt : libraryArt;
    void nextScene.decode().catch(() => {});
  }, [active]);
  return <svg className="focus-scene" viewBox={active ? "0 20 294 570" : "0 -64 294 584"} preserveAspectRatio={active ? "xMidYMin slice" : "xMidYMid slice"} aria-hidden="true" data-studying={studying}>
    <defs>
      <radialGradient id={`${id}-portal`}><stop stopColor="#3c215b" stopOpacity=".16" /><stop offset=".76" stopColor="#ad6bde" stopOpacity=".04" /><stop offset="1" stopColor="#df9cf9" stopOpacity=".55" /></radialGradient>
      <radialGradient id={`${id}-lamp`}><stop stopColor="#ffc27e" stopOpacity=".31" /><stop offset="1" stopColor="#ffc27e" stopOpacity="0" /></radialGradient>
    </defs>
    <image id={id+"-room"} href={active ? libraryArt : portalArt} width="294" height="441" />
    {!active ? <>
      <svg y="-64" width="294" height="126" viewBox="0 0 294 62" preserveAspectRatio="none">
        <use href={'#'+id+'-room'}/>
      </svg>
      <svg y="351" width="294" height="169" viewBox="0 351 294 90" preserveAspectRatio="none">
        <use href={'#'+id+'-room'}/>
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
        <use href={'#'+id+'-room'}/>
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
    const arm = group.querySelector('[data-sleeve]')!;
    const shoulder = group.querySelector('[data-shoulder]')!;
    const torso = group.closest('.focus-traveller')!.querySelector('[data-upper-body]')!;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let last = performance.now();

    function draw(time: number) {
      // Reuse the page turn pivot for the final, heavier cover.
      if (finished) time = 12 + time * 1.8;
      const reach = ease(clamp((time - 12) / 1.1));
      const turn = ease(clamp((time - 13.1) / 1.85));
      const release = ease(clamp((time - (finished ? 14.92 : 14.18)) / .74));
      const angle = turn * Math.PI;
      const width = Math.cos(angle);
      const lift = -.72 * Math.sin(angle);
      // Rotate about the sloping spine. The printed spread stays underneath.
      leaf.setAttribute('transform',
        `translate(29 3) matrix(${width} ${lift} ${(width - 1) / 7} ${1 + lift / 7} 0 0) translate(-29 -3)`);
      leaf.setAttribute('opacity', !finished && turn === 1 ? '0' : '1');
      cover.style.display = finished && width < 0 ? '' : 'none';

      // Follow the lower corner with the fingertips, then let the leaf settle.
      const grip = reach * (1 - release);
      const x = 26 - (finished ? 18 * release : 0) + (27 + 23 * width - 8 - 26) * grip;
      const y = 17 + (finished ? 5 * release : 0) + (13 + 23 * lift - 17) * grip - 3 * Math.sin(Math.PI * reach);
      const lean = reach * (1 - turn) - (finished ? .7 * release : 0);
      torso.setAttribute('transform', `rotate(${6 * lean} 18 48)`);
      const sx = 1 + 5 * lean;
      const sy = -8 + lean;
      shoulder.setAttribute('transform', `translate(${sx + 7} ${sy + 9})`);
      const elbowX = 9 + 11 * lean;
      const elbowY = 15 - 10 * Math.sin(angle);
      arm.setAttribute('d', `M${sx} ${sy} Q${sx+2} ${sy+9} ${elbowX} ${elbowY} L${x} ${y}`);
      hand.setAttribute('transform', `translate(${x} ${y}) rotate(${-12 * grip})`);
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
      <path data-sleeve="" fill="none" stroke={shadeHex(cloak,.8)} strokeWidth="10" strokeLinejoin="round" strokeLinecap="round"/>
      <path data-shoulder="" d="M-14-6Q-11-17-4-13Q1-11 0-2Q-5-9-14-6" fill={cloak}/>
      <g data-reading-hand="">
        <path fill={skin} d="M-1-3Q2-5 5-4L9-3Q10-2 9-1L7-1Q10 0 8 1L6 2Q3 4 0 3Z"/>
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
