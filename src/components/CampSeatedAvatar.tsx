import { Locks, Cowl } from './TravellerArt';
import { ITEMS, PALETTES, normalizeAvatarHair, type HeroSave } from '../types/arcana';
import { mixHex, shadeHex } from '../sprites/PixelGrid';
import { paintWornHead } from '../sprites/paintedArt';

const capes = { Mage: '#49305a', Knight: '#62444d', Healer: '#75806b', Rogue: '#494452', Bowman: '#606749' };

export function CampSeatedAvatar({ save }: { save: HeroSave }) {
  const { avatar, className } = save;
  const skin = PALETTES.skin[avatar.skin] ?? PALETTES.skin[0];
  const litSkin = mixHex(skin, '#ffd2a1', .25);
  const hair = PALETTES.hair[avatar.hairColor] ?? PALETTES.hair[0];
  const haircut = normalizeAvatarHair(avatar.hair);
  const longHair = [5, 7, 16, 17, 18].includes(haircut);
  const loadout = save.costumeMode ? save.costume : save.equipped;
  const headgear = ITEMS.find(item => item.id === loadout?.Head)?.sprite;
  const cape = capes[className];
  const deep = shadeHex(cape,.58);
  const fold = mixHex(cape,'#c691c2',.24);
  return <svg className="block h-full w-full" viewBox="0 0 330 320" aria-hidden="true">
    <path d="M117 204Q168 177 222 149L250 153 270 193 299 236 252 237 221 207Q172 250 110 225Z" fill="#191520"/>
    <path d="M135 210L213 151Q249 132 254 159L262 192 219 199 218 185Q193 233 145 229Z" fill="#2d2535"/>
    <path d="M152 219L208 176 197 198 241 153 223 185 218 182 177 224Z" fill="#211d2c"/>
    <path d="M226 199L258 187 282 231 310 241 313 251 268 258 249 249Z" fill="#38252b"/>
    <path d="M235 210L257 202 271 234 253 241Z M275 236L305 241 286 243 268 252Z" fill="#563936"/>
    <path d="M222 194L259 182 267 200 251 212 229 214Z" fill="#684339"/>
    <path d="M223 196L245 204 266 191 267 201 247 212 229 214Z" fill="#492f30"/>
    <path d="M247 248L268 254 313 247 314 254 267 261 249 256Z" fill="#1c1621"/>
    <g className="camp-seated-sway">
      <path d="M114 46Q124 14 165 32L174 60 167 84 149 95 118 75Z" fill={skin}/>
      <path d="M121 58L164 48 156 69 166 84 124 81Z" fill={shadeHex(skin,.73)}/>
      <path d="M152 59Q160 52 160 65L155 69Z" fill={litSkin}/>
      {haircut!==14 && <g transform="translate(107 20) scale(3.85)">
        {longHair && <path d="M2 8H16L15 19 9 22 3 19Z" fill={hair}/>}
        <Locks hair={hair}/>
      </g>}
      {!headgear || headgear==='halo' ? <ellipse cx="145" cy="12" rx="32" ry="6.4" transform="rotate(-5 145 12)" fill="none" stroke="#ffd99e" strokeWidth="3"/> :
        <g transform="translate(82 -4) scale(3.7)" dangerouslySetInnerHTML={{__html:paintWornHead(headgear)}}/>}
      <path d="M118 98Q173 65 211 119L233 138 196 158 163 199 113 215Z" fill="#221c2e"/>
      <path d="M166 189L196 132 212 120 203 146Z" fill="#79503f"/>
      <path d="M204 116L231 124 241 141 223 146 193 139Z" fill={skin}/>
      <path d="M205 116L232 124 240 140 228 129Z" fill={litSkin}/>
      <path d="M170 110L207 110 218 120 196 149 165 137Z" fill="#32283e"/>
      <path d="M92 93Q156 54 204 109Q162 122 129 213L66 301 28 251 2 254 10 226Q58 201 92 93Z" fill={cape}/>
      <path d="M93 94L143 99 106 129 42 220 8 246 11 226Q64 182 93 94ZM63 299L75 252 157 124 203 108Q159 128 127 213Z" fill={deep}/>
      <path d="M21 228L58 207 115 119 83 189 49 231 33 244 2 254 9 235ZM69 279L100 213 80 237 61 259Z" fill={fold}/>
      <path d="M18 248L39 240 47 252 29 259ZM42 238L60 229 69 243 50 250Z" fill={cape}/>
      <path d="M30 251L65 297 125 213Q165 121 204 109" fill="none" stroke="#bb855e" strokeWidth="3.5"/>
      <path d="M105 131L109 149 125 155 106 160 95 178 96 159 80 151 99 148Z" fill="#c39068"/>
      <path d="M105 131L103 154 125 155 109 149Z" fill="#f9cc95"/>
      <g transform="translate(86 67) rotate(6) scale(3.7 3.55)"><Cowl cloth={cape}/></g>
    </g>
  </svg>;
}
