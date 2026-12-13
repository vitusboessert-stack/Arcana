import { memo, useEffect, useId } from 'react';
import { ITEMS, PALETTES, normalizeAvatarHair, type HeroSave, type OwnedPet } from '../types/arcana';
import { mixHex, shadeHex } from '../sprites/PixelGrid';
import { paintPet } from '../sprites/paintedPets';
import portalArt from '../assets/focus/portal.webp';
import libraryArt from '../assets/focus/library.webp';

const portalShape = 'M151 286C129 273 116 242 116 209C116 162 141 124 171 124C200 124 226 162 226 209C226 242 212 273 191 286';
const cloaks = { Mage: '#564262', Knight: '#62444d', Healer: '#75806b', Rogue: '#494452', Bowman: '#606749' };

function FoxFromBehind({ color }: { color: string }) {
  return <g>
    <ellipse cx="14" cy="23" rx="13" ry="2" fill="#211622" opacity=".32" />
    <path d="M17 16Q13 24 6 24Q.3 24 1 19Q2 16 6 19Q10 20 13 14Z" fill={mixHex(color, '#7b4b3b', .32)} />
    <path d="M7 23Q.8 25 1 19Q2 16 6 19L8 20Z" fill="#e1cfb1" />
    <path d="M11 20Q8 16 11 12L11 7L10 3L15 7L19 7L23 3L23 10Q25 12 21 15L22 21L20 23H14Z" fill={color} />
    <path d="M13 16Q12 11 15 10L21 10Q22 14 19 16L20 21L17 23H14Z" fill={mixHex(color, '#eab881', .28)} />
    <path d="M11 5L15 8L12 8ZM22 5L21 8H19Z" fill="#8e594f" />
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
        {seated && <path d="M-5 69Q-1 73 5 75L5 77Q-1 75-5 71Z" fill="#aa805f" />}
      </g>
      <path d="M16 28L17 32 21 33 17 34 16 38 15 34 11 33 15 32Z" fill="#b68e64" opacity=".7" />
      <path d={seated ? "M15 10L23 11 23 15 20 18 13 16Q15 13 15 10Z" : "M13 11L23 10 23 15 20 18 14 16Z"} fill={shadeHex(skin, .82)} />
      <g transform={seated ? 'rotate(11 18 14)' : undefined}>
        <path d={seated ? "M10 7C10 3 14 0 19 0C24 0 26 4 26 8L25 11Q25 14 22 15L18 15Q13 14 11 11Z" : "M11 7Q11 2 17 1Q23 0 25 6L25 11 22 15 16 15 12 12Z"} fill={skin} />
        {style !== 14 && <>
          <path d={seated ? (longHair
            ? 'M9 8Q10 5 8 5Q11 4 12 2Q14-1 20-1Q24-1 25 2L27 4 26 6Q27 8 24 11L22 12Q23 18 20 21L18 18Q16 23 11 20L12 17Q8 17 8 13Z'
            : 'M9 8Q11 6 8 5Q12 5 13 2Q16-2 21-1Q24-1 26 3L28 5 26 6Q27 8 25 10L23 9Q22 12 20 13L20 11Q18 15 14 15L14 13Q11 14 10 12L11 10 8 10Z')
            : longHair
            ? 'M10 8L11 4 15 1 21 0 25 3 26 7 24 11 22 13 22 18 17 21 11 18 9 14Z'
            : 'M10 8L11 4 15 1 21 0 25 3 26 7 24 11 21 12 19 15 14 14 11 12Z'} fill={hair} />
          <path d={seated ? "M9 6Q12 5 13 3Q16-1 21 0Q24 0 26 4L24 3Q21 2 19 4Q16 8 12 9L13 6Z" : "M11 8L13 4 17 2 22 2 19 4 15 6Z"} fill={seated ? hairLight : mixHex(hair, '#a08a7f', .24)} />
          {seated && <path d="M9 6Q12 4 13 2Q17-2 21-1Q24-1 26 3L27 4Q24 3 23 2Q18-1 14 3Q12 6 9 6Z" fill={hairRim} />}
          <path d="M23 10Q25 9 24 12L22 13Z" fill={shadeHex(skin, .88)} />
        </>}
      </g>
      {head === 'halo' ? <ellipse cx="18" cy="-2" rx="8" ry="2.2" fill="none" stroke="#dac097" strokeWidth="1.1" /> :
        head && ['hood', 'helm', 'paladinhelm', 'witchhat', 'rangerhat'].includes(head) &&
        <path d={head.endsWith('hat') ? 'M7 6L12 4 16-5 21-4 25 4 29 6 22 8 10 8Z' : 'M10 11L9 6 12 1 19-1 24 3 26 7 24 12 19 15 13 14Z'} fill={shade} />}
      <path d={seated ? "M7 17Q10 13 14 13Q18 16 22 14Q26 15 26 19Q21 20 17 25Q11 24 6 20Z" : "M8 16L13 13 18 16 23 14 25 18 22 23 16 24 9 21 5 20Z"} fill={shade} />
      <path d={seated ? "M7 17Q10 14 14 14Q19 17 23 15L25 17Q21 17 17 21Q12 21 7 18Z" : "M8 16L13 14 19 17 24 15 23 19 17 21 10 19Z"} fill={light} />
      {seated ? <g className="focus-writing-arm">
        <path d="M22 22Q24 19 27 21Q30 24 29 28L33 28 34 32Q31 35 27 35Q23 34 23 30Z" fill={shade} />
        <path d="M25 25Q27 26 27 30L30 32 27 33Q24 32 24 29Z" fill={light} />
        <path d="M32 29L34 27 36 27Q37 28 36 29L37 30 35 32Q34 34 32 32Z" fill={skin} />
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
  }, [active]);
  return <svg className="focus-scene" viewBox={active ? "0 0 294 441" : "0 -20 294 441"} preserveAspectRatio="xMidYMid slice" aria-hidden="true" data-studying={studying}>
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
        : <g transform="translate(115 290)" dangerouslySetInnerHTML={{ __html: paintPet(pet, false) }} />)}
    </> : <>
      <ellipse cx="248" cy="233" rx="64" ry="49" fill={`url(#${id}-lamp)`} className="focus-lamp-light" />
      <ellipse cx="94" cy="348" rx="36" ry="7" fill="#312331" opacity=".36" />
      <path d="M78 279L84 278 82 329 77 332 74 330ZM116 279L122 277 119 329 115 333 111 331Z" fill="#503439" />
      <path d="M70 291L91 276 120 277 123 287 105 301 73 301Z" fill="#774c43" />
      <path d="M70 291L91 276 120 277 105 291Z" fill="#a16b52" />
      <g transform="translate(120 231)">
        <path d="M2 5Q17 0 29 5Q42-2 57 0L52 17Q39 17 27 21Q14 17 0 19Z" fill="#5b4141" />
        <path d="M3 4Q17 0 29 5Q42-2 56 0L51 15Q39 15 27 19Q13 15 1 17Z" fill="#b89570" />
        <path d="M4 3Q17-1 29 4L27 17Q14 13 3 15ZM29 4Q42-3 54-1L50 13Q39 13 27 17Z" fill="#e1c49b" />
        <path d="M29 4L27 17M8 6Q16 4 25 7M7 10Q15 8 24 11M33 6Q41 2 49 2M33 9Q41 5 47 5" fill="none" stroke="#a2856b" strokeWidth=".65" strokeLinecap="round" />
        <path className="focus-book-page" d="M29 4Q42-3 54-1L50 13Q39 13 27 17Z" fill="#e8cda4" stroke="#b89976" strokeWidth=".65" />
      </g>
      <g transform="translate(62 183) scale(1.82)"><Traveller save={save} seated /></g>
      <path d="M67 255Q79 248 99 252L106 287 101 299 98 352 93 356 88 353 92 303 73 298 69 344 64 349 59 346 65 291Z" fill="#624039" />
      <path d="M67 255Q79 248 99 252L100 258Q82 254 68 262Z" fill="#a67456" />
      <path d="M72 264Q83 258 96 261L100 282 95 289 73 285Z" fill="#8d5b49" />
      <path d="M72 264L77 262 78 281 95 289 73 285Z" fill="#71483f" />
      <path d="M67 257L72 260 74 293 69 344 64 349 65 294Z" fill="#815644" />
      <path d="M98 254L102 253 109 286 104 300 101 352 93 356 97 299 102 287Z" fill="#99654c" />
      <path d="M72 289L99 293 96 303 72 298Z" fill="#765044" />
      <path d="M71 289L99 292 98 295 71 293Z" fill="#a37055" />
      <path d="M71 321L94 326 94 331 70 327Z" fill="#67443d" />
      <ellipse cx="64" cy="348" rx="6" ry="1.7" fill="#302330" opacity=".55" />
      <ellipse cx="95" cy="355" rx="7" ry="1.7" fill="#302330" opacity=".55" />
      {pet && <g transform="translate(126 319) scale(1.45)" dangerouslySetInnerHTML={{ __html: paintPet(pet, true) }} />}
    </>}
  </svg>;
});
