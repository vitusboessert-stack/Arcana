import { memo, useEffect, useId } from 'react';
import { ITEMS, PALETTES, normalizeAvatarHair, type HeroSave, type OwnedPet } from '../types/arcana';
import { mixHex, shadeHex } from '../sprites/PixelGrid';
import { paintPet } from '../sprites/paintedPets';
import portalArt from '../assets/focus/portal.webp';
import libraryArt from '../assets/focus/library.webp';

const portalShape = 'M170 125C204 125 228 162 226 207C225 258 201 285 169 288C135 289 111 257 113 209C114 162 134 126 170 125Z';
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
    <path d={seated ? 'M9 34L22 35 33 43 31 56 26 57 25 46 16 45 8 42Z' : 'M11 34L23 36 23 49 24 58 27 60 21 62 17 58 16 46 14 54 13 61 8 61 9 55Z'} fill="#353039" />
    <path d={seated ? 'M18 45L24 45 25 54 29 57 27 59 22 58 20 53Z' : 'M17 53L22 53 24 58 27 60 22 62 18 59ZM8 54L14 54 13 61 8 61 7 59Z'} fill="#4a3935" />
    <path d={seated ? 'M10 15L22 14 26 23 24 35 17 43 4 41 2 37 6 26Z' : 'M11 15L22 14 24 20 25 30 23 37 25 47 17 52 6 54-3 49 3 35 7 23Z'} fill={cloak} />
    <path d={seated ? 'M18 21L19 33 16 41 5 41 9 32Z' : 'M14 22L17 31 13 46 6 53-3 49 4 42Z'} fill={shade} />
    <path d={seated ? 'M13 24L16 28 11 38 6 40 9 32Z' : 'M19 25L22 34 19 43 23 47 17 51 15 43Z'} fill={light} />
    <path d="M16 28L17 32 21 33 17 34 16 38 15 34 11 33 15 32Z" fill="#b68e64" opacity=".7" />
    <path d="M15 10L22 9 22 16 18 19 13 16Z" fill={shadeHex(skin, .82)} />
    <path d="M13 4L20 2 25 6 25 9 27 11 24 12 23 15 19 16 15 13 12 10Z" fill={skin} />
    {style !== 14 && <path d={longHair ? 'M10 9L11 4 15 1 21 0 25 4 26 7 21 6 21 10 18 13 18 17 13 19 10 16Z' : 'M10 9L11 4 14 2 16 0 22 1 25 4 26 7 22 6 21 10 18 11 18 14 14 14 12 11Z'} fill={hair} />}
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
  return <svg className="focus-scene" viewBox="0 0 294 441" preserveAspectRatio="xMidYMid slice" aria-hidden="true" data-studying={studying}>
    <defs>
      <radialGradient id={`${id}-portal`}><stop stopColor="#3c215b" stopOpacity=".16" /><stop offset=".76" stopColor="#ad6bde" stopOpacity=".04" /><stop offset="1" stopColor="#df9cf9" stopOpacity=".55" /></radialGradient>
      <radialGradient id={`${id}-lamp`}><stop stopColor="#ffc27e" stopOpacity=".31" /><stop offset="1" stopColor="#ffc27e" stopOpacity="0" /></radialGradient>
    </defs>
    <image href={active ? libraryArt : portalArt} width="294" height="441" />
    {!active ? <>
      <path d={portalShape} fill={`url(#${id}-portal)`} stroke="#b869eb" strokeWidth="4" className="focus-portal-glow" />
      <path d={portalShape} pathLength="100" fill="none" stroke="#f1bbff" strokeLinecap="round" strokeWidth="2" strokeDasharray="9 3 2 13" className="focus-portal-current" />
      <path d="M157 128Q196 116 218 172M224 227Q212 278 171 286M128 272Q103 247 113 198" fill="none" stroke="#df9dee" strokeWidth="2.5" strokeLinecap="round" className="focus-portal-glow" />
      <g fill="#e6bbfc" className="focus-portal-motes">
        <circle cx="127" cy="164" r="1.3" /><circle cx="204" cy="161" r=".9" /><circle cx="212" cy="239" r="1.2" /><circle cx="145" cy="274" r="1.3" /><circle cx="176" cy="259" r=".8" />
      </g>
      <g transform="translate(78 246) scale(1.13)"><Traveller save={save} seated={false} /></g>
      {pet && (pet.sprite === 'fox'
        ? <g transform="translate(115 290)"><FoxFromBehind color={pet.color} /></g>
        : <g transform="translate(115 290)" dangerouslySetInnerHTML={{ __html: paintPet(pet, false) }} />)}
    </> : <>
      <ellipse cx="248" cy="233" rx="64" ry="49" fill={`url(#${id}-lamp)`} className="focus-lamp-light" />
      <path d="M116 241L131 235 151 234 164 228 178 231 167 250 148 254 128 253Z" fill="#634637" />
      <path d="M118 239Q132 234 150 237L144 250Q128 246 113 249ZM150 237Q166 225 176 231L165 247Q153 245 144 250Z" fill="#d9b788" stroke="#91684d" strokeWidth=".7" />
      <path d="M122 240Q133 237 144 240M120 243Q132 240 141 243M151 240Q162 233 171 233M150 243Q160 237 168 236" fill="none" stroke="#997550" strokeWidth=".65" />
      <path className="focus-book-page" d="M147 248L151 237Q166 225 176 231L166 245Q158 245 147 248Z" fill="#f3d9ac" stroke="#ac805a" strokeWidth=".65" />
      <g transform="translate(69 194) scale(1.45)"><Traveller save={save} seated /></g>
      <path d="M66 239Q78 235 96 242L100 281 126 272 127 280 118 283 116 311H111L112 286 89 292 86 320 79 319 82 287 72 278Z" fill="#593e3c" stroke="#392c36" strokeWidth="1" />
      <path d="M68 240Q80 238 92 243L95 281 83 283 74 275Z" fill="#76534a" /><path d="M96 283L122 276 120 281 96 289Z" fill="#99715b" />
      {pet && <g transform="translate(119 306) scale(1.4)" dangerouslySetInnerHTML={{ __html: paintPet(pet, true) }} />}
    </>}
  </svg>;
});
