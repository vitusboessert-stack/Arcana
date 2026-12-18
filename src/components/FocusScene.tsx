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
      <path d="M11 20Q8 16 11 12L11 7L10 3L15 7L19 7L23 3L23 10Q25 12 21 15L22 21L20 23H14Z" fill={color} />
      <path d="M13 16Q12 11 15 10L21 10Q22 14 19 16L20 21L17 23H14Z" fill={mixHex(color, '#eab881', .28)} />
      <path d="M11 5L15 8L12 8ZM22 5L21 8H19Z" fill="#8e594f" />
      <path d="M11 10L16 12 22 10 20 14 16 16 12 14ZM13 17L16 19 20 16 19 21 16 23Z" fill={shadeHex(color,.72)}/>
      <path d="M12 8L16 7 20 8 17 9Z" fill={mixHex(color,'#ffdfa4',.42)}/>
    </g>
  </g>;
}

function Traveller({ save, seated }: { save: HeroSave; seated: boolean }) {
  const avatar = save.avatar;
  const skin = PALETTES.skin[avatar.skin] ?? PALETTES.skin[0];
  const hair = PALETTES.hair[avatar.hairColor] ?? PALETTES.hair[0];
  const style = normalizeAvatarHair(avatar.hair);
  const selected = save.costumeMode ? save.costume : save.equipped;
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
      <path d="M12 42Q17 40 23 43L33 47Q36 49 35 54L32 71 27 72 26 68 28 54Q19 54 11 50Z" fill="#353039" />
      <path d="M9 45Q14 43 20 45L29 50Q31 52 29 57L26 74 20 75 19 70 22 56Q12 56 8 51Z" fill="#433b46" />
      <path d="M17 49Q24 49 28 52L24 55 21 68 22 55Z" fill="#554952" />
      <path d="M27 68L32 69 32 74 36 77 35 79 28 79 25 77Z" fill="#473437" />
      <path d="M20 70L26 71 25 77 30 80 29 82 21 82 17 80Z" fill="#513b3a" />
      <path d="M18 79L23 78 28 80 25 81 20 81Z" fill="#68504a" />
    </g> : <>
      <path d="M6 31L23 28 25 46 22 59 16 59 14 42 9 59 3 59Z" fill="#231d30"/>
      <path d="M18 31L22 31 24 46 18 49 19 42Z" fill="#362b40"/>
      <path d="M4 47L11 48 9 59 10 62 2 62ZM16 47H24L23 58 29 61 28 63 17 63Z" fill="#31202b"/>
      <path d="M16 48L25 47 24 52 16 52ZM18 53H22L21 59 19 60Z" fill="#603d39"/>
      <path d="M4 60L8 59 10 61H3ZM20 61L23 59 28 61Z" fill="#53363a"/>
      <path d="M12 17L23 15 27 31 16 34Z" fill="#211a2a"/>
      <path d="M17 26L26 25 26 28 16 29Z" fill="#69463b"/>
      <path d="M22 26H24V28H22Z" fill="none" stroke="#c48d63" strokeWidth=".35"/>
    </>}
    <g className={seated ? undefined : 'focus-portal-stance'}>
      {!seated && <g className="focus-portal-cape">
        <path d="M7 15Q21 8 27 18L20 24Q13 40 14 57L-7 47Q0 33 2 20Z" fill={cloak}/>
        <path d="M2 20L7 16 5 30-5 44ZM12 21L21 16 8 40-5 47Z" fill={shade}/>
        <path d="M-7 47L1 40 4 45-2 48ZM1 48L7 41 11 46 6 52Z" fill={light}/>
        <path d="M-6 46L13 55Q12 32 19 24L26 17M13 38L9 44 13 54" fill="none" stroke="#bc886a" strokeWidth=".52"/>
        <path d="M10 22L11 25 14 26 11 27 9 30 9 27 6 26 9 25Z" fill="#d9a471"/>
      </g>}
      <g transform={seated ? 'translate(2 1) scale(.9)' : 'translate(6 4.6) scale(.66)'}>
      <path d={seated ? "M15 10L23 11 23 15 20 18 13 16Q15 13 15 10Z" : "M13 11L23 10 23 15 20 18 14 16Z"} fill={shadeHex(skin, .82)} />
      <g transform={seated ? 'rotate(11 18 14)' : undefined}>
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
      {!seated && <g transform="translate(5 12) scale(.77 .6)"><Cowl cloth={cloak}/></g>}
      {seated ? <g>
        <path d="M21 19L25 18 28 21 29 24 28 30 29 34 27 37 24 36 22 31 20 25Z" fill={shade} />
        <path d="M21 21L25 20 27 22 26 27 24 30 22 27Z" fill={cloak} />
        <path d="M21 20L25 19 28 22 27 23 24 21 21 22Z" fill={light} />
        <g className="focus-writing-forearm">
          <path d="M24 34L27 32 32 28 35 31 30 36Q27 38 25 36Z" fill={shade} />
          <path d="M25 35L31 30 32 32 28 35 26 36Z" fill={light} />
          <path d="M32 29L33 28 35 31 34 32Z" fill="#ad815c" />
          <g className="focus-writing-hand">
            <path d="M33 29L34 27 36 27Q37 28 36 29L37 30 35 32Q34 33 33 31Z" fill={skin} />
            <path d="M34 28L36 27.5 36 29 34 30Z" fill={mixHex(skin, '#f2bb86', .28)} />
            <path d="M34 34L40 19" stroke="#c3a382" strokeWidth="1" strokeLinecap="round" />
            <path d="M36 26Q36 20 42 17Q41 22 38 24Z" fill="#ead6ad" />
          </g>
        </g>
      </g> : <>
        <path d="M22 17Q25 15 27 19L29 23 32 22 33 25Q26 30 24 25L20 21Z" fill="#211b2a"/>
        <path d="M23 18L26 18 27 22 25 24Z" fill="#362c43"/>
        <path d="M28 23L31 22 32 26 29 27Z" fill="#67443d"/>
        {staff ? <g>
          <path d="M32 15H33L31 63H30Z" fill="#422a29"/>
          <path d="M32 16L30 62" stroke="#ac7857" strokeWidth=".28"/>
          <path d="M31.5 16H33V17H31.5ZM30 61H31V62H30Z" fill="#e4b576"/>
          <g transform="translate(32.5 16) scale(1.04) translate(-35.3 -19)" dangerouslySetInnerHTML={{__html: weapon==='staff'||weapon==='wand' ? crystalFork(weapon) : '<g transform="translate(28.14 8.43) scale(.42)">'+staffHead(weapon)+'</g>'}}/>
        </g> : <g transform={bow ? 'translate(32 23) scale(-.78 .78) translate(-23 -16)' : 'translate(32 23) rotate(-32) scale(.65) translate(-7 -26)'} dangerouslySetInnerHTML={{__html:paintGear(weapon)}}/>}
        <path d="M30 22L32 21 34 21 34 24 31 25Z" fill={skin}/>
        <path d="M31 22L33 21 34 22Z" fill={mixHex(skin,'#efbf94',.55)}/>
      </>}
    </g>
  </g>;
}

// The mantle falls over the chair back while the writing arm stays on the desk.
function ReadingCape({cloth}:{cloth:string}) {
  const shade = shadeHex(cloth,.62);
  const light = mixHex(cloth,'#b68ab6',.28);
  return <g>
    <path d="M75 213Q97 197 112 220L94 240Q82 286 87 342L30 321Q49 289 58 240Z" fill={cloth}/>
    <path d="M58 240L75 217 59 283 32 320ZM94 227L80 281 74 308 85 340 62 325 66 274Z" fill={shade}/>
    <path d="M31 320L45 300 56 315 46 326ZM58 316L71 298 83 314 71 330Z" fill={light}/>
    <path d="M39 317L45 310 49 317 44 322Z" fill={shade}/>
    <path d="M33 320L86 341Q78 288 93 240Q104 220 113 221" stroke="#be8668" strokeWidth="1.6" fill="none"/>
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
      <g transform="translate(78 187) scale(2.1)"><Traveller save={save} seated={false} /></g>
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
