import { Locks, Cowl } from './TravellerArt';
import { ITEMS, PALETTES, normalizeAvatarHair, type HeroSave } from '../types/arcana';
import { mixHex, shadeHex } from '../sprites/PixelGrid';
import { paintWornHead } from '../sprites/paintedArt';

const capes = { Mage: '#49305a', Knight: '#62444d', Healer: '#75806b', Rogue: '#494452', Bowman: '#606749' };

export function CampSeatedAvatar({ save }: { save: HeroSave }) {
  const { avatar, className } = save;
  const skin = PALETTES.skin[avatar.skin] ?? PALETTES.skin[0];
  const hair = PALETTES.hair[avatar.hairColor] ?? PALETTES.hair[0];
  const haircut = normalizeAvatarHair(avatar.hair);
  const longHair = [5, 7, 16, 17, 18].includes(haircut);
  const loadout = save.costumeMode ? save.costume : save.equipped;
  const headgear = ITEMS.find(item => item.id === loadout?.Head)?.sprite;
  const cape = capes[className];
  const deep = shadeHex(cape,.58);
  const fold = mixHex(cape,'#c691c2',.24);
  return <svg className="block h-full w-full" viewBox="0 0 330 320" aria-hidden="true">
    <path d="M117 204C166 185 204 142 238 147Q252 148 262 193L278 228Q253 245 222 202Q187 244 110 225Z" fill="#231e2b"/>
    <path d="M135 210C181 192 213 145 239 148Q254 150 260 190Q242 202 223 198L219 181Q206 218 147 229Z" fill="#2d2535"/>
    <path d="M226 199Q241 192 258 187L282 230C292 237 316 233 313 251Q284 263 250 252Z" fill="#422c2c"/>
    <path d="M222 194Q247 193 259 182L267 201Q253 214 230 213Z" fill="#604037"/>
    <path d="M248 249Q279 257 313 247L313 253Q279 265 250 255Z" fill="#251c26"/>
    <g className="camp-seated-sway">
      <path d="M114 46Q124 14 165 32L174 60 167 84 149 95 118 75Z" fill={skin}/>
      <path d="M121 58L164 48 156 69 166 84 124 81Z" fill={shadeHex(skin,.73)}/>
      <path d="M152 59Q160 52 160 65L155 69Z" fill={mixHex(skin, '#ffd2a1', .15)}/>
      {haircut!==14 && <g transform="translate(107 20) scale(3.85)">
        {longHair && <path d="M2 8H16L15 19 9 22 3 19Z" fill={hair}/>}
        <Locks hair={hair}/>
      </g>}
      {!headgear || headgear==='halo' ? <ellipse cx="145" cy="12" rx="32" ry="6.4" transform="rotate(-5 145 12)" fill="none" stroke="#ffd99e" strokeWidth="3"/> :
        <g transform="translate(82 -4) scale(3.7)" dangerouslySetInnerHTML={{__html:paintWornHead(headgear)}}/>}
      <path d="M118 98Q173 65 211 119L233 138 196 158 163 199 113 215Z" fill="#221c2e"/>
      <path d="M166 189L196 132 212 120 203 146Z" fill="#79503f"/>
      <path d="M204 116C216 120 238 121 241 140Q224 148 193 139Z" fill={skin}/>
      <path d="M170 110Q206 98 218 120Q200 127 196 149L165 137Z" fill="#32283e"/>
      <path d="M92 93C130 70 187 77 204 109C156 123 157 215 66 301Q44 275 28 251L2 254Q4 235 10 226C59 202 67 145 92 93" fill={cape}/>
      <path d="M11 226C60 205 66 138 92 93Q80 184 11 239ZM68 280Q129 200 146 140Q129 226 68 280" fill={deep} opacity=".42"/>
      <path d="M17 247C67 227 92 187 115 133Q86 221 17 247" fill={fold} opacity=".55"/>
      <path d="M30 251Q49 283 66 297C155 208 153 122 204 109" fill="none" stroke="#bb855e" strokeWidth="3.5"/>
      <path d="M105 131L109 149 125 155 106 160 95 178 96 159 80 151 99 148Z" fill="#c39068"/>
      <path d="M105 131L103 154 125 155 109 149Z" fill="#f9cc95"/>
      <g transform="translate(86 67) rotate(6) scale(3.7 3.55)"><Cowl cloth={cape}/></g>
    </g>
  </svg>;
}
