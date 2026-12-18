import { memo, useEffect, useId } from 'react';
import { ITEMS, PALETTES, normalizeAvatarHair, type HeroSave, type OwnedPet } from '../types/arcana';
import { mixHex, shadeHex } from '../sprites/PixelGrid';
import { rearHeadProfile, rearHairCap, rearHairLight, rearCollar, rearCollarLight } from '../sprites/portraitArt';
import { paintPet, paintPetFromBehind } from '../sprites/paintedPets';
import portalArt from '../assets/focus/portal.webp';
import libraryArt from '../assets/focus/library.webp';

const portalShape = 'M151 286C129 273 116 242 116 209C116 162 141 124 171 124C200 124 226 162 226 209C226 242 212 273 191 286';
const cloaks = { Mage: '#564262', Knight: '#62444d', Healer: '#75806b', Rogue: '#494452', Bowman: '#606749' };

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
  const weave = useId();
  const rim = seated ? '#ffbd84' : '#dbbaff';
  const shade = shadeHex(cloak, .7);
  const light = mixHex(cloak, '#aa8c9c', .24);
  const hairRim = mixHex(hair, '#b08379', .34);
  const hairLight = mixHex(hair, '#776079', .24);
  const longHair = [5, 7, 16, 17, 18].includes(style);
  return <g className="focus-traveller">
    <defs>
      <linearGradient id={weave} x2="1" y2=".2">
        <stop stopColor={shade} />
        <stop offset=".56" stopColor={cloak} />
        <stop offset="1" stopColor={mixHex(cloak, rim, .34)} />
      </linearGradient>
    </defs>
    {!seated && <ellipse cx="16" cy="61" rx="14" ry="3" fill="#251a28" opacity=".4" />}
    {seated ? <g>
      <path d="M12 42Q17 40 23 43L33 47Q36 49 35 54L32 71 27 72 26 68 28 54Q19 54 11 50Z" fill="#353039" />
      <path d="M9 45Q14 43 20 45L29 50Q31 52 29 57L26 74 20 75 19 70 22 56Q12 56 8 51Z" fill="#433b46" />
      <path d="M17 49Q24 49 28 52L24 55 21 68 22 55Z" fill="#554952" />
      <path d="M27 68L32 69 32 74 36 77 35 79 28 79 25 77Z" fill="#473437" />
      <path d="M20 70L26 71 25 77 30 80 29 82 21 82 17 80Z" fill="#513b3a" />
      <path d="M18 79L23 78 28 80 25 81 20 81Z" fill="#68504a" />
    </g> : <>
      <path d="M9 34L22 35 23 48 22.5 55 17 58 16 48 13 56 7 57 7.5 46Z" fill="#353039" />
      <path d="M17 53L22 53 24 59 26 60 24 62 17 62ZM7 54L13 54 13 59 12 62 5 62 5 60Z" fill="#3c302e" />
    </>}
    <g className={seated ? undefined : 'focus-portal-stance'}>
      <g className={seated ? undefined : 'focus-portal-cape'}>
        <path d={seated ? 'M12 15Q17 13 22 15L26 19Q28 22 26 27L23 36 23 44Q15 48 10 47C7 54 6 65 4 76Q-5 74-13 68C-9 58-5 46 0 34L5 24Q7 18 12 15Z' : 'M10 16L22 15 26 20 25 32 28 51 24 56 16 61 7 54 2 56 4 45 4 27Z'} fill={`url(#${weave})`} />
        <path d={seated ? 'M21 18Q25 19 26 23L23 36 23 44Q16 47 10 47L6 61 5 77 0 75Q0 58 5 43L13 34Z' : 'M10 22L15 25 13 45 8 54 2 56 4 45 4 27Z'} fill={shade} />
        <path d={seated ? 'M8 21Q12 22 16 24C10 33 8 41 6 48L1 66 -3 69Q0 43 8 21Z' : 'M21 25L24 35 25 49 17 55 18 48Z'} fill={light} />
        {!seated && <>
          <path d="M5 24Q14 29 23 22L18 32 16 48 13 28 7 44Z" fill={shade} opacity=".6" />
          <path d="M4 52L8 50 16 56 26 49M7 50L10 38M24 48L22 32" fill="none" stroke="#dfb883" strokeWidth=".55" />
        </>}
        {seated && <>
          <path d="M-10 66Q-4 50 0 36L6 25Q1 46-10 66Z" fill={light} />
          <path d="M-9 65Q-6 62-4 54L-5 65Z" fill={shade} />
          <path d="M18 22L20 24 16 34 11 47 7 63 5 77 2 75 4 63 9 46 14 33Z" fill={mixHex(cloak, '#b8a6c4', .39)} />
          <path d="M24 19Q20 21 18 26L14 39 10 46M3 42Q0 55-2 64" fill="none" stroke="#b18665" strokeWidth=".65" />
          <path d="M17 25Q15 34 11 39L8 42Q12 36 12 30Z" fill={mixHex(cloak, '#806782', .25)} />
          <path d="M7 25Q11 25 14 26Q8 38 6 48L4 57 3 48Q3 35 7 25Z" fill={mixHex(cloak, '#97809d', .18)} />
          <path d="M15 28Q14 36 11 42L7 46Q10 38 10 34Z" fill={mixHex(cloak, shade, .55)} />
          <path d="M-3.5 70Q.5 72.8 4.7 73.8" fill="none" stroke="#bc9676" strokeWidth=".45" strokeDasharray="1.1 1.2" />
          <path d="M9 49Q5 60 4 72L2 71Q2 58 9 49Z" fill={mixHex(cloak, '#2e263c', .42)} />
        </>}
        {seated
          ? <g fill="none" stroke="#b48b65" strokeWidth=".65" opacity=".8">
              <path d="M-12 66Q-4 72 4 73M-10 62l2.4-2.7 2.2 4.7-2.9 1.8-1.7-3.8Zm4.7 4 2.6-2.6 2 4.3-2.7 2-1.9-3.7Z" />
            </g>
          : <path d="M3 52L8 49 16 55 26 48 28 51 24 56 16 61 7 54 2 56Z" fill={light} />}

      </g>
      <path d="M16 28L17 32 21 33 17 34 16 38 15 34 11 33 15 32Z" fill="#b68e64" opacity=".7" />
      <path d={seated ? "M15 10L23 11 23 15 20 18 13 16Q15 13 15 10Z" : "M13 11L23 10 23 15 20 18 14 16Z"} fill={shadeHex(skin, .82)} />
      <g transform={seated ? 'rotate(11 18 14)' : undefined}>
        <path d={seated ? "M10 7C10 3 14 0 19 0C24 0 26 4 26 8L25 11Q25 14 22 15L18 15Q13 14 11 11Z" : rearHeadProfile} fill={skin} />
        {style !== 14 && <>
          <path d={seated ? (longHair
            ? 'M9 8Q10 5 8 5Q11 4 12 2Q14-1 20-1Q24-1 25 2L27 4 26 6Q27 8 24 11L22 12Q23 18 20 21L18 18Q16 23 11 20L12 17Q8 17 8 13Z'
            : 'M9 8Q11 6 8 5Q12 5 13 2Q16-2 21-1Q24-1 26 3L28 5 26 6Q27 8 25 10L23 9Q22 12 20 13L20 11Q18 15 14 15L14 13Q11 14 10 12L11 10 8 10Z')
            : longHair
            ? 'M10 8L11 4 15 1 21 0 25 3 26 7 24 11 22 13 22 18 17 21 11 18 9 14Z'
            : rearHairCap} fill={hair} />
          <path d={seated ? "M9 6Q12 5 13 3Q16-1 21 0Q24 0 26 4L24 3Q21 2 19 4Q16 8 12 9L13 6Z" : rearHairLight} fill={seated ? hairLight : mixHex(hair, '#a08a7f', .24)} />
          <path d="M11 10Q16 8 19 4L24 3Q21 4 20 7L14 12 16 9Z" fill={mixHex(hair, rim, .16)} />
          <path d="M15 1Q23-2 26 5L22 2Z" fill={mixHex(hair, rim, .42)} />
          {seated && <path d="M9 6Q12 4 13 2Q17-2 21-1Q24-1 26 3L27 4Q24 3 23 2Q18-1 14 3Q12 6 9 6Z" fill={hairRim} />}
          {seated && <path d="M10 10Q14 8 17 4Q20 2 23 4Q21 4 19 7Q16 10 13 11ZM15 13Q19 11 21 8L24 6Q23 9 20 11L18 13Z" fill={mixHex(hair, '#807081', .17)} />}
          <path d="M23 10Q25 9 24 12L22 13Z" fill={shadeHex(skin, .88)} />
          {seated && <path d="M11 7Q15 6 17 3Q19 2 21 3M14 11Q18 9 20 6M18 12Q21 10 22 8" fill="none" stroke={hairRim} strokeOpacity=".44" strokeWidth=".46" strokeLinecap="round" />}
          {seated && <path d="M23 10.5Q24.3 9.5 24.3 11Q23.8 12 23 12Z" fill={mixHex(skin, '#ebbb92', .24)} />}
        </>}
      </g>
      {!head || head === 'halo' ? <ellipse cx="18" cy="-2" rx="8" ry="2.2" fill="none" stroke="#e9c78e" strokeWidth="1.15" /> :
        head && ['hood', 'helm', 'paladinhelm', 'witchhat', 'rangerhat'].includes(head) &&
        <path d={head.endsWith('hat') ? 'M7 6L12 4 16-5 21-4 25 4 29 6 22 8 10 8Z' : 'M10 11L9 6 12 1 19-1 24 3 26 7 24 12 19 15 13 14Z'} fill={shade} />}
      <path d={seated ? "M6 17L11 13 15 13 19 15 23 14 26 17 26 19 22 20 17 25 10 23Z" : rearCollar} fill={shade} />
      <path d={seated ? "M7 17L11 14 14 14 19 17 23 15 25 17 21 18 17 22 10 21Z" : rearCollarLight} fill={light} />
      <path d={seated ? 'M8 19Q13 23 17 22L23 17' : 'M9 18L17 21 23 18'} fill="none" stroke="#e3b78c" strokeWidth=".48" />
      {seated && <path d="M8 17Q10 14 14 14Q19 16 22 15M9 20Q13 23 17 23Q21 19 25 18" fill="none" stroke={mixHex(cloak, '#ba8b79', .38)} strokeWidth=".55" strokeLinecap="round" />}
      {seated && <path d="M7 18Q12 22 16 22Q20 19 24 18M22 20Q21 24 18 27" fill="none" stroke={mixHex(light, '#d4a686', .27)} strokeWidth=".53" strokeLinecap="round" />}
      {seated ? <g>
        <path d="M21 19L25 18 28 21 29 24 28 30 29 34 27 37 24 36 22 31 20 25Z" fill={shade} />
        <path d="M21 21L25 20 27 22 26 27 24 30 22 27Z" fill={cloak} />
        <path d="M21 21L25 20 27 22 26 23 25 21Z" fill={mixHex(cloak, rim, .48)} />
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
            <path d="M36 26L42 17 40 22 38 23Z" fill="#bd895b" />
          </g>
        </g>
      </g> : <>
        <path d="M22 20L25 20 28 26 27 33 28 38 26 40 24 37 23 30Z" fill={shade} />
        <path d="M25 35L27 34 28 38 26 40 24 37Z" fill={skin} />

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
      <g transform="translate(78 246) scale(1.13)"><Traveller save={save} seated={false} /></g>
      {pet && (pet.sprite === 'fox'
        ? <g transform="translate(130 296) scale(.74)"><FoxFromBehind color={pet.color} /></g>
        : <g transform="translate(130 296) scale(.74)"><g dangerouslySetInnerHTML={{ __html: paintPetFromBehind(pet) }} /></g>)}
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
      {pet && <g transform="translate(133 311) scale(1.87)" dangerouslySetInnerHTML={{ __html: paintPet(pet, true) }} />}
    </>}
  </svg>;
});
