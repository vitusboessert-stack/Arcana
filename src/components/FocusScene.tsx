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
  const longHair = [5, 7, 16, 17, 18].includes(style);
  return <g className="focus-traveller">
    {!seated && <ellipse cx="16" cy="61" rx="14" ry="3" fill="#251a28" opacity=".4" />}
    <path d={seated ? 'M9 34L22 35 34 44 31 61 34 67 29 69 25 66 25 55 27 47 16 47 8 42Z' : 'M11 34L23 36 23 49 24 58 27 60 21 62 17 58 16 46 14 54 13 61 8 61 9 55Z'} fill="#353039" />
    <path d={seated ? 'M15 42L24 44 28 49 24 61 24 68 29 71 28 74 20 74 17 71 18 61 20 51 12 48Z' : 'M17 53L22 53 24 58 27 60 22 62 18 59ZM8 54L14 54 13 61 8 61 7 59Z'} fill="#4a3935" />
    <path d={seated ? 'M12 14L21 14 26 18 27 25 23 35 24 40 16 45 4 42 2 37 5 26 8 19Z' : 'M11 15L22 14 24 20 25 30 23 37 25 47 17 52 6 54-3 49 3 35 7 23Z'} fill={cloak} />
    <path d={seated ? 'M22 18L25 22 22 34 23 39 15 44 8 42 15 35 18 27Z' : 'M14 22L17 31 13 46 6 53-3 49 4 42Z'} fill={shade} />
    <path d={seated ? 'M9 21L16 23 14 32 8 39 4 38 6 29Z' : 'M19 25L22 34 19 43 23 47 17 51 15 43Z'} fill={light} />
    <path d="M16 28L17 32 21 33 17 34 16 38 15 34 11 33 15 32Z" fill="#b68e64" opacity=".7" />
    <path d={seated ? "M15 9L24 9 24 15 20 18 13 15Z" : "M15 10L22 9 22 16 18 19 13 16Z"} fill={shadeHex(skin, .82)} />
    <path d={seated ? "M14 4L21 2 25 6 25 10 26 12 24 13 23 15 20 16 15 13 12 10Z" : "M13 4L20 2 25 6 25 9 27 11 24 12 23 15 19 16 15 13 12 10Z"} fill={skin} />
    {style !== 14 && <path d={seated ? (longHair
      ? 'M10 9L11 5 15 1 21 0 25 3 26 7 24 10 21 11 21 16 17 20 11 18 9 15Z'
      : 'M10 9L11 5 15 1 21 0 25 3 26 7 24 10 22 10 21 13 18 15 13 14 10 12Z')
      : longHair ? 'M10 9L11 4 15 1 21 0 25 4 26 7 21 6 21 10 18 13 18 17 13 19 10 16Z' : 'M10 9L11 4 14 2 16 0 22 1 25 4 26 7 22 6 21 10 18 11 18 14 14 14 12 11Z'} fill={hair} />}
    {style !== 14 && <path d="M11 8L13 4 17 2 22 2 18 4 15 6Z" fill={mixHex(hair, '#a08a7f', .24)} />}
    {head === 'halo' ? <ellipse cx="18" cy="-2" rx="8" ry="2.2" fill="none" stroke="#dac097" strokeWidth="1.1" /> :
      head && ['hood', 'helm', 'paladinhelm', 'witchhat', 'rangerhat'].includes(head) &&
      <path d={head.endsWith('hat') ? 'M7 6L12 4 16-5 21-4 25 4 29 6 22 8 10 8Z' : 'M10 11L9 6 12 1 19-1 24 3 25 7 21 6 21 12 17 15Z'} fill={shade} />}
    <path d="M8 16L13 13 18 16 23 14 25 18 22 23 16 24 9 21 5 20Z" fill={shade} />
    <path d="M8 16L13 14 19 17 24 15 23 19 17 21 10 19Z" fill={light} />
    {seated ? <g className="focus-writing-arm">
      <path d="M22 22L25 20 29 25 28 29 32 29 33 32 28 34 24 31Z" fill={shade} />
      <path d="M31 29L34 28 37 29 36 31 33 33 31 32Z" fill={skin} />
      <path d="M34 31L40 19" stroke="#c3a382" strokeWidth="1" strokeLinecap="round" />
      <path d="M36 26L37 21 42 17 41 21 38 25Z" fill="#c6a9d8" />
    </g> : <>
      <path d="M22 20L25 20 28 26 27 33 28 38 26 40 24 37 23 30Z" fill={shade} />
      <path d="M25 35L27 34 28 38 26 40 24 37Z" fill={skin} />
      <path d="M10 18L12 17 23 37 21 38Z" fill="#927359" />
      <path d="M18 33L26 32 28 40 26 43 18 42 16 38Z" fill="#715142" />
      <path d="M18 33L26 32 27 37 23 39 17 37Z" fill="#a17a5d" />
    </>}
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
      <ellipse cx="100" cy="325" rx="39" ry="5" fill="#302435" opacity=".27" />
      <path d="M108 273L118 268 116 315 111 318 108 315 110 282 91 291 87 287Z" fill="#4a3439" />
      <path d="M67 274L96 279 119 269 122 274 120 280 95 290 68 282Z" fill="#6e483d" />
      <g transform="translate(120 231)">
        <path d="M2 5Q17 0 29 5Q42-2 57 0L52 17Q39 17 27 21Q14 17 0 19Z" fill="#5b4141" />
        <path d="M3 4Q17 0 29 5Q42-2 56 0L51 15Q39 15 27 19Q13 15 1 17Z" fill="#b89570" />
        <path d="M4 3Q17-1 29 4L27 17Q14 13 3 15ZM29 4Q42-3 54-1L50 13Q39 13 27 17Z" fill="#e1c49b" />
        <path d="M29 4L27 17M8 6Q16 4 25 7M7 10Q15 8 24 11M33 6Q41 2 49 2M33 9Q41 5 47 5" fill="none" stroke="#a2856b" strokeWidth=".65" strokeLinecap="round" />
        <path className="focus-book-page" d="M29 4Q42-3 54-1L50 13Q39 13 27 17Z" fill="#e8cda4" stroke="#b89976" strokeWidth=".65" />
      </g>
      <g transform="translate(62 183) scale(1.82)"><Traveller save={save} seated /></g>
      <path d="M65 241L69 239 77 277 73 314 68 317 65 314 70 280Z" fill="#523537" />
      <path d="M68 242Q76 235 96 239L100 273 94 281 72 275Z" fill="#68443c" />
      <path d="M68 242Q77 233 96 237L98 243Q82 240 71 247Z" fill="#a16b4e" />
      <path d="M73 248Q83 243 93 245L96 270 91 275 77 270Z" fill="#85553f" />
      <path d="M74 249L82 246 82 271 77 270ZM92 246L93 245 96 270 91 275Z" fill="#a36d50" opacity=".55" />
      <path d="M92 239L96 237 101 274 96 286 91 324 85 327 82 324 88 284 96 274Z" fill="#6e473e" />
      <path d="M85 324L91 287 96 285 91 324 85 327Z" fill="#925e47" />
      <path d="M93 279L116 270 121 271 120 277 94 287 91 285Z" fill="#a57153" />
      <path d="M94 284L120 275 120 278 94 289Z" fill="#754b3d" />
      {pet && <g transform="translate(126 319) scale(1.45)" dangerouslySetInnerHTML={{ __html: paintPet(pet, true) }} />}
    </>}
  </svg>;
});
