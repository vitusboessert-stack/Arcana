import {forged} from '../sprites/paintedArt';
import { Locks, Cowl } from './TravellerArt';
import { classWeapon, crystalFork, gearFamilies, paintGear, staffHead } from '../sprites/paintedArt';
import { memo, useEffect, useId } from 'react';
import { ITEMS, PALETTES, normalizeAvatarHair, type HeroSave, type OwnedPet } from '../types/arcana';
import { mixHex, shadeHex } from '../sprites/PixelGrid';
import { rearHeadProfile } from '../sprites/portraitArt';
import { paintPet, paintPetFromBehind } from '../sprites/paintedPets';
import portalArt from '../assets/focus/portal.webp';
import libraryArt from '../assets/focus/library.webp';

const portalShape = 'M151 286C129 273 116 242 116 209C116 162 141 124 171 124C200 124 226 162 226 209C226 242 212 273 191 286';
const cloaks = { Mage: '#49305a', Knight: '#62444d', Healer: '#75806b', Rogue: '#494452', Bowman: '#606749' };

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

function Traveller({ save, seated }: { save: HeroSave; seated: boolean }) {
  const avatar = save.avatar;
  const skin = PALETTES.skin[avatar.skin] ?? PALETTES.skin[0];
  const hair = PALETTES.hair[avatar.hairColor] ?? PALETTES.hair[0];
  const style = normalizeAvatarHair(avatar.hair);
  const selected = save.costumeMode ? save.costume : save.equipped;
  const finish=save.legacy?.finishes[selected?.Weapon??''];
  const head = ITEMS.find(item => item.id === selected?.Head)?.sprite;
  const cloak = cloaks[save.className];
  const shade = shadeHex(cloak, .7);
  const light = mixHex(cloak, '#aa8c9c', .24);
  const weapon = ITEMS.find(item => item.id === selected?.Weapon)?.sprite ?? classWeapon[save.className];
  const staff = (gearFamilies.staff as readonly string[]).includes(weapon);
  const bow = [...gearFamilies.bow, ...gearFamilies.crossbow].some(id => id === weapon);
  const longHair = [5, 7, 16, 17, 18].includes(style);
  return <g className="focus-traveller">
    {!seated && <ellipse cx="16" cy="61" rx="14" ry="3" fill="#251a28" opacity=".4" />}
    {seated ? <g>
      {/* The tunic joins the seated hips to the shoulder behind the writing arm. */}
      <path d="M8 45Q7 29 12 17Q19 13 25 19C28 26 25 32 24 36Q24 41 26 45Q17 49 8 45Z" fill="#292338"/>
      <path d="M17 24Q21 31 25 30Q24 34 17 31ZM14 34Q18 37 24 35Q21 39 14 37Z" fill="#393049"/>
      <path d="M12 41Q18 42 24 39L25 42Q19 45 12 44Z" fill="#67463c"/>
      <path d="M21 40.5L23 40 23.5 42.4 21.5 43Z" fill="none" stroke="#bd946e" strokeWidth=".38"/>
      <path d="M12 42Q17 40 23 43L33 47Q36 49 35 54L32 71 27 72 26 68 28 54Q19 54 11 50Z" fill="#353039" />
      <path d="M9 45Q14 43 20 45L29 50Q31 52 29 57L26 74 20 75 19 70 22 56Q12 56 8 51Z" fill="#433b46" />
      <path d="M17 49Q24 49 28 52L24 55 21 68 22 55Z" fill="#554952" />
      <path d="M27 68L32 69 32 74 36 77 35 79 28 79 25 77Z" fill="#473437" />
      <path d="M20 70L26 71 25 77 30 80 29 82 21 82 17 80Z" fill="#513b3a" />
      <path d="M18 79L23 78 28 80 25 81 20 81Z" fill="#68504a" />
    </g> : <>
      <path d="M10 33Q17 32 22 34C23 39 21.7 46 22 51L17 52Q16 46 15.7 40C14 43 13 48 12 50L7 49Q9 42 10 33Z" fill="#231d30"/>
      <path d="M17 37Q20 37 22 36C22 40 20 46 21 49Q17 48 17 37" fill="#322a3c"/>
      <path d="M7.4 48L12 49Q10 55 11 58Q12 61 5 60Q3 59 5 57Q6.5 56 7.4 48ZM17 51L22 50Q21 57 23 58C24 59 28 59 27 62Q23 63 17 62Q18 56 17 51" fill="#38242c"/>
      <path d="M7 47Q10 48 13 48L12 51Q9 51 6.5 50ZM16.5 49.5Q19 50 22.8 49L22.4 52Q20 53 17 52.5Z" fill="#63413b"/>
      <path d="M4.4 59Q7 60 11.2 59L11 60Q7 61 4.5 60ZM17 61.6Q22 62.4 27 61.3L27 62.5Q24 63.5 17 62.8Z" fill="#201722"/>
      <path d="M11 17Q18 12 23 17C25 22 22 26 22.5 31Q23 34 24 36Q19 38 12 37Z" fill="#251e30"/>
      <path d="M15 30Q20 31 22.7 30L23 32Q20 33 15 32Z" fill="#69463b"/>
      <path d="M19.8 30.5H22V32.2H20Z" fill="none" stroke="#c48d63" strokeWidth=".35"/>
    </>}
    <g className={seated ? undefined : 'focus-portal-stance'}>
      {!seated && <g className="focus-portal-cape">
        <path d="M8 16C12 13 22 13 25 18C16 21 15 39 15 54C10 54 7 50 1 50Q-1 50-2 49C5 38 2 22 8 16Z" fill={cloak}/>
        <path d="M8 19C9 32 5 44 1 48Q6 39 8 19M6 50C12 43 11 31 17 24C12 33 15 44 6 50" fill={shade} opacity=".49"/>
        <path d="M-.8 48.5C5 47.5 9 52 14 52.5C14 38 15 21 25 18" fill="none" stroke="#bc886a" strokeWidth=".5"/>
        <path d="M12 22Q12 25 16 26Q12 26 11 30Q11 27 8 26Q11 26 12 22" fill="#d9a471"/>
      </g>}
      <g transform={seated ? 'translate(2 1) scale(.9)' : 'translate(4.3 3.9) scale(.7)'}>
      <path d={seated ? "M15 10L23 11 23 15 20 18 13 16Q15 13 15 10Z" : "M13 11L23 10 23 15 20 18 14 16Z"} fill={shadeHex(skin, .82)} />
      <g transform={seated ? 'rotate(11 18 14)' : 'rotate(-6 18 12)'}>
        <path d={seated ? "M10 7C10 3 14 0 19 0C24 0 26 4 26 8L25 11Q25 14 22 15L18 15Q13 14 11 11Z" : rearHeadProfile} fill={skin} />
        {style !== 14 && <>
          {longHair && <path d="M10 8H24L22 18 16 21 9 16Z" fill={hair}/>}
          <g transform="translate(8 0)"><Locks hair={hair}/></g>
          <path d="M23 10Q26 8 24 12L22 13Z" fill={mixHex(skin,'#ffba89',.38)}/>
        </>}
      </g>
      {!head || head === 'halo' ? <ellipse cx="18" cy="-2" rx="8" ry="2.2" fill="none" stroke="#e9c78e" strokeWidth="1.15" /> :
        head && ['hood', 'helm', 'paladinhelm', 'witchhat', 'rangerhat'].includes(head) &&
        <path d={head.endsWith('hat') ? 'M7 6L12 4 16-5 21-4 25 4 29 6 22 8 10 8Z' : 'M10 11L9 6 12 1 19-1 24 3 26 7 24 12 19 15 13 14Z'} fill={shade} />}
      </g>
      {!seated && <g transform="translate(6.8 12.6) rotate(-5 9 4) scale(.67 .56)"><Cowl cloth={cloak}/></g>}
      {seated ? <g>
        <path d="M21 19Q28 16 29 24C29 29 31 35 27 37Q22 38 20 25Z" fill={shade}/>
        <path d="M21 21Q28 16 28 27Q25 22 21 26Z" fill={cloak}/>
        <g className="focus-writing-forearm">
          <path d="M24 34Q28 32 32 28L35 31Q27 42 24 34" fill={shade} />
          <path d="M25 35Q30 32 31 30Q30 35 25 35" fill={light} />
          <path d="M32 29L33 28 35 31 34 32Z" fill="#ad815c" />
          <g className="focus-writing-hand">
            <path d="M33 29L34 27 36 27Q37 28 36 29L37 30 35 32Q34 33 33 31Z" fill={skin} />
            <path d="M34 28L36 27.5 36 29 34 30Z" fill={mixHex(skin, '#f2bb86', .28)} />
            <path d="M34 34L40 19" stroke="#c3a382" strokeWidth="1" strokeLinecap="round" />
            <path d="M36 26Q36 20 42 17Q41 22 38 24Z" fill="#ead6ad" />
          </g>
        </g>
      </g> : <>
        <path d="M20 21Q21 17 25 18C27 20 25 25 27 27L30 25.5 31 29C26 33 23.5 31 22.5 27Q22 23 20 21" fill="#211b2a"/>
        <path d="M21 20Q24 16 25.5 20Q23 19 23.5 25Q22 22 21 20" fill="#362c43"/>
        <path d="M27.6 26.6L30.6 25Q32 26 31.6 28.5L29 30Q29 28 27.6 26.6" fill="#67443d"/>
        {staff ? <g>
          <path d="M32 15H33L31 63H30Z" fill="#422a29"/>
          <path d="M32 16L30 62" stroke="#ac7857" strokeWidth=".28"/>
          <path d="M31.5 16H33V17H31.5ZM30 61H31V62H30Z" fill="#e4b576"/>
          <g transform="translate(32.5 16) scale(1.04) translate(-35.3 -19)" dangerouslySetInnerHTML={{__html: forged(weapon,weapon==='staff'||weapon==='wand' ? crystalFork(weapon) : '<g transform="translate(28.14 8.43) scale(.42)">'+staffHead(weapon)+'</g>',finish)}}/>
        </g> : <g transform={bow ? 'translate(32 26.5) scale(-.78 .78) translate(-23 -16)' : 'translate(32 26.5) rotate(-32) scale(.65) translate(-7 -26)'} dangerouslySetInnerHTML={{__html:forged(weapon,paintGear(weapon),finish)}}/>}
        <path d="M30 25.7Q31 24 33 24.4Q34.4 24.8 33.5 27.3L31 28.3Q30 27.6 30 25.7Z" fill={skin}/>
        <path d="M30.5 26Q31 23.8 33.5 25Q31.8 25 30.5 26" fill={mixHex(skin,'#efbf94',.55)}/>
      </>}
    </g>
  </g>;
}

// The mantle falls over the chair back while the writing arm stays on the desk.
function ReadingCape({cloth}:{cloth:string}) {
  const shade = shadeHex(cloth,.62);
  const light = mixHex(cloth,'#b68ab6',.28);
  return <g>
    <path d="M75 213Q97 197 112 220C83 228 78 286 87 342Q59 335 30 321Q49 289 58 240Z" fill={cloth}/>
    <path d="M58 240Q53 283 32 320Q49 280 58 240M81 242Q69 301 80 333Q57 311 81 242" fill={shade} opacity=".45"/>
    <path d="M47 321Q55 262 69 251Q60 271 47 321" fill={light} opacity=".46"/>
    <path d="M33 320Q53 330 86 341C77 282 83 228 112 220" stroke="#be8668" strokeWidth="1.6" fill="none"/>
    <path d="M72 234L75 244 84 248 73 251 68 262 66 251 57 247 68 244Z" fill="#d5a178"/>
    <g transform="translate(69 205) scale(1.6 1.45)"><Cowl cloth={cloth}/></g>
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
      <ellipse cx="248" cy="233" rx="64" ry="49" fill={`url(#${id}-lamp)`} className="focus-lamp-light" />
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
        <path d="M29 3L27 17M8 5Q16 3 25 6M7 8Q16 6 24 9M6 11Q14 9 23 12M33 5Q41 2 50 2M32 9Q41 6 49 6M32 12Q41 9 48 9" fill="none" stroke="#ac8867" strokeWidth=".56" strokeLinecap="round" />
        <path d="M43 3L44 6 47 7 44 8 42 11 42 8 39 7 42 6Z" fill="#ac815d" />
        <path d="M37 20L44 19 43 35 40 33 37 36Z" fill="#6d507e" />
        <path d="M40.5 25L41 27 43 28 41 28.5 40 30 39.8 28.5 38 28 40 27Z" fill="#cca275" />
        <path className="focus-book-page" d="M29 3Q42-3 56 0L51 14Q39 13 27 17Z" fill="#f3d9ae" stroke="#b89976" strokeWidth=".65" />
      </g>
      <ellipse cx="110" cy="331" rx="13" ry="2" fill="#302330" opacity=".27" />
      <g transform="translate(62 183) scale(1.82)"><Traveller save={save} seated /></g>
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
      <ReadingCape cloth={cloaks[save.className]} />
      {pet && <g transform="translate(138 290) scale(2.8)" dangerouslySetInnerHTML={{ __html: paintPet(pet, true) }} />}
    </>}
  </svg>;
});
