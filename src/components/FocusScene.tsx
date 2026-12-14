import { memo, useEffect, useId } from 'react';
import { ITEMS, PALETTES, normalizeAvatarHair, type HeroSave, type OwnedPet } from '../types/arcana';
import { mixHex, shadeHex } from '../sprites/PixelGrid';
import { rearHeadProfile, rearHairCap, rearHairLight } from '../sprites/portraitArt';
import { paintPet } from '../sprites/paintedPets';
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
  const shade = shadeHex(cloak, .7);
  const light = mixHex(cloak, '#aa8c9c', .24);
  const hairRim = mixHex(hair, '#b08379', .34);
  const hairLight = mixHex(hair, '#776079', .24);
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
      <path d="M10 34L22 35 23 46 22 53 24 59 17 59 16 53 16 45 13 53 12 60 6 59 7 52Z" fill="#353039" />
      <path d="M17 53L22 53 24 58 27 60 22 62 18 59ZM7 54L13 54 12 61 6 61 5 59Z" fill="#4a3935" />
    </>}
    <g className={seated ? undefined : 'focus-portal-stance'}>
      <g className={seated ? undefined : 'focus-portal-cape'}>
        <path d={seated ? 'M12 15Q17 13 22 15L26 19Q28 22 26 27L23 36 23 44Q15 48 10 47C7 54 5 67 5 77Q-1 75-5 70C-3 59-2 48 1 36L5 24Q7 18 12 15Z' : 'M11 15L22 14 24 20 25 30 23 37 25 47 17 52 6 54-3 49 3 35 7 23Z'} fill={cloak} />
        <path d={seated ? 'M21 18Q25 19 26 23L23 36 23 44Q16 47 10 47L6 61 5 77 0 75Q0 58 5 43L13 34Z' : 'M14 22L17 31 13 46 6 53-3 49 4 42Z'} fill={shade} />
        <path d={seated ? 'M8 21Q12 22 16 24C10 33 8 41 6 48L1 66 -3 69Q0 43 8 21Z' : 'M19 25L22 34 19 43 23 47 17 51 15 43Z'} fill={light} />
        {seated && <>
          <path d="M24 19Q20 21 18 26L14 39 10 46M3 42Q0 55-2 64" fill="none" stroke="#b18665" strokeWidth=".65" />
          <path d="M17 25Q15 34 11 39L8 42Q12 36 12 30Z" fill={mixHex(cloak, '#806782', .25)} />
          <path d="M7 25Q11 25 14 26Q8 38 6 48L4 57 3 48Q3 35 7 25Z" fill={mixHex(cloak, '#97809d', .18)} />
          <path d="M15 28Q14 36 11 42L7 46Q10 38 10 34Z" fill={mixHex(cloak, shade, .55)} />
          <path d="M-3.5 70Q.5 72.8 4.7 73.8" fill="none" stroke="#bc9676" strokeWidth=".45" strokeDasharray="1.1 1.2" />
          <path d="M9 49Q5 60 4 72L2 71Q2 58 9 49Z" fill={mixHex(cloak, '#2e263c', .42)} />
        </>}
        {seated && <path d="M-5 69Q-1 73 5 75L5 77Q-1 75-5 71Z" fill="#aa805f" />}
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
          {seated && <path d="M9 6Q12 4 13 2Q17-2 21-1Q24-1 26 3L27 4Q24 3 23 2Q18-1 14 3Q12 6 9 6Z" fill={hairRim} />}
          {seated && <path d="M10 10Q14 8 17 4Q20 2 23 4Q21 4 19 7Q16 10 13 11ZM15 13Q19 11 21 8L24 6Q23 9 20 11L18 13Z" fill={mixHex(hair, '#807081', .17)} />}
          <path d="M23 10Q25 9 24 12L22 13Z" fill={shadeHex(skin, .88)} />
          {seated && <path d="M11 7Q15 6 17 3Q19 2 21 3M14 11Q18 9 20 6M18 12Q21 10 22 8" fill="none" stroke={hairRim} strokeOpacity=".44" strokeWidth=".46" strokeLinecap="round" />}
          {seated && <path d="M23 10.5Q24.3 9.5 24.3 11Q23.8 12 23 12Z" fill={mixHex(skin, '#ebbb92', .24)} />}
        </>}
      </g>
      {head === 'halo' ? <ellipse cx="18" cy="-2" rx="8" ry="2.2" fill="none" stroke="#dac097" strokeWidth="1.1" /> :
        head && ['hood', 'helm', 'paladinhelm', 'witchhat', 'rangerhat'].includes(head) &&
        <path d={head.endsWith('hat') ? 'M7 6L12 4 16-5 21-4 25 4 29 6 22 8 10 8Z' : 'M10 11L9 6 12 1 19-1 24 3 26 7 24 12 19 15 13 14Z'} fill={shade} />}
      <path d={seated ? "M7 17Q10 13 14 13Q18 16 22 14Q26 15 26 19Q21 20 17 25Q11 24 6 20Z" : "M8 16L13 13 18 16 23 14 25 18 22 23 16 24 9 21 5 20Z"} fill={shade} />
      <path d={seated ? "M7 17Q10 14 14 14Q19 17 23 15L25 17Q21 17 17 21Q12 21 7 18Z" : "M8 16L13 14 19 17 24 15 23 19 17 21 10 19Z"} fill={light} />
      {seated && <path d="M8 17Q10 14 14 14Q19 16 22 15M9 20Q13 23 17 23Q21 19 25 18" fill="none" stroke={mixHex(cloak, '#ba8b79', .38)} strokeWidth=".55" strokeLinecap="round" />}
      {seated && <path d="M7 18Q12 22 16 22Q20 19 24 18M22 20Q21 24 18 27" fill="none" stroke={mixHex(light, '#d4a686', .27)} strokeWidth=".53" strokeLinecap="round" />}
      {seated ? <g className="focus-writing-arm">
        <path d="M22 21Q24 19 27 21L29 25 28 31 32 28 35 31 30 36Q27 38 25 35L23 32 22 26Z" fill={shade} />
        <path d="M23 22Q25 20 27 22L27 27 25 31 24 28Z" fill={cloak} />
        <path d="M26 34L31 30 32 32 29 35 27 36Z" fill={light} />
        <path d="M32 29L33 28 35 31 34 32Z" fill="#ad815c" />
        <path d="M33 29L34 27 36 27Q37 28 36 29L37 30 35 32Q34 33 33 31Z" fill={skin} />
        <path d="M34 28L36 27.5 36 29 34 30Z" fill={mixHex(skin, '#f2bb86', .28)} />
        <path d="M34 34L40 19" stroke="#c3a382" strokeWidth="1" strokeLinecap="round" />
        <path d="M36 26Q36 20 42 17Q41 22 38 24Z" fill="#c6a9d8" />
      </g> : <>
        <path d="M22 20L25 20 28 26 27 33 28 38 26 40 24 37 23 30Z" fill={shade} />
        <path d="M25 35L27 34 28 38 26 40 24 37Z" fill={skin} />
        <path d="M10 18L12 17 23 37 21 38Z" fill="#927359" />
        <path d="M18 33L26 32 28 40 26 43 18 42 16 38Z" fill="#715142" />
        <path d="M18 33L26 32 27 37 23 39 17 37Z" fill="#a17a5d" />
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
        ? <g transform="translate(115 290)"><FoxFromBehind color={pet.color} /></g>
        : <g transform="translate(115 290)"><g className="focus-pet-idle" dangerouslySetInnerHTML={{ __html: paintPet(pet, false) }} /></g>)}
    </> : <>
      <ellipse cx="248" cy="233" rx="64" ry="49" fill={`url(#${id}-lamp)`} className="focus-lamp-light" />
      <ellipse cx="92" cy="345" rx="33" ry="7" fill="#302338" opacity=".37" />
      <path d="M75 286L81 285 77 327Q74 330 70 328Z" fill="#51353a" />
      <path d="M75 312L114 308V312L75 316Z" fill="#604039" />
      <path d="M67 291L91 276L126 273 128 283 102 303 68 298Z" fill="#70483f" />
      <path d="M67 291L91 276 126 273 102 293Z" fill="#99674f" />
      <path d="M81 284Q97 278 108 281L102 288 77 290Z" fill="#543941" opacity=".51" />
      <g transform="translate(112 231)">
        <path d="M2 5Q17 0 29 5Q42-2 57 0L52 17Q39 17 27 21Q14 17 0 19Z" fill="#614052" />
        <path d="M3 4Q17 0 29 5Q42-2 56 0L51 15Q39 15 27 19Q13 15 1 17Z" fill="#b89570" />
        <path d="M4 3Q17-1 29 4L27 17Q14 13 3 15ZM29 4Q42-3 54-1L50 13Q39 13 27 17Z" fill="#e1c49b" />
        <path d="M29 4L27 17M8 6Q16 4 25 7M7 10Q15 8 24 11M33 6Q41 2 49 2M33 9Q41 5 47 5" fill="none" stroke="#a2856b" strokeWidth=".65" strokeLinecap="round" />
        <path d="M2 17Q15 15 27 19Q39 15 51 15M28 18L29 5" fill="none" stroke="#997256" strokeWidth=".55" />
        <path d="M28 17L31 16L30 22L28 21L26 22Z" fill="#9c657e" />
        <path d="M7 5L8 4L9 5L8 6ZM47 9L48 8L49 9L48 10Z" fill="#a97a58" />
        <path d="M7 12Q14 10 21 12M32 12Q38 9 43 9M12 14Q16 13 19 14" fill="none" stroke="#aa8a6c" strokeWidth=".48" />
        <path className="focus-book-page" d="M29 4Q42-3 54-1L50 13Q39 13 27 17Z" fill="#e8cda4" stroke="#b89976" strokeWidth=".65" />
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
