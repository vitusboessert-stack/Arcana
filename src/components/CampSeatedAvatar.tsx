import { TravellerHead, Cowl } from './TravellerArt';
import { PALETTES, type HeroSave } from '../types/arcana';
import { mixHex, shadeHex } from '../sprites/PixelGrid';
import { sceneOutfit } from '../sprites/paintedArt';

export function CampSeatedAvatar({ save }: { save: HeroSave }) {
  const { avatar } = save;
  const skin = PALETTES.skin[avatar.skin] ?? PALETTES.skin[0];
  const { cloak: cape, coat, trousers, trousersLight } = sceneOutfit(save);
  const deep = shadeHex(cape,.58);
  const fold = mixHex(cape,'#c691c2',.24);
  return <svg className="block h-full w-full" viewBox="0 0 330 320" aria-hidden="true">
    <path d="M130 182Q214 139 239 171Q245 182 238 215L221 239 184 236 200 191 130 220Z" fill={shadeHex(trousers,.68)}/>
    <path d="M117 204C166 185 204 142 238 147Q252 148 262 193L278 228Q253 245 222 202Q187 244 110 225Z" fill={trousers}/>
    <path d="M135 210C181 192 213 145 239 148Q254 150 260 190Q242 202 223 198L219 181Q206 218 147 229Z" fill={trousersLight}/>
    <path d="M225 196Q241 192 258 187Q264 205 276 225Q280 231 294 232Q312 232 314 249Q292 257 250 253Q248 242 250 236Z" fill="#422c2c"/>
    <path d="M222 194Q247 193 259 182L267 201Q253 214 230 213Z" fill="#604037"/>
    <path d="M248 249Q279 257 313 247L313 253Q279 265 250 255Z" fill="#251c26"/>
    <g className="camp-seated-sway">
      <g transform="translate(75 20) scale(3.9)"><TravellerHead save={save} tilt={9} warm/></g>
      <path d="M118 98Q173 65 211 119L233 138 196 158 163 199 113 215Z" fill={coat}/>
      <path d="M166 189L196 132 212 120 203 146Z" fill="#79503f"/>
      <path d="M199 117Q218 116 230 127C242 129 250 135 247 146Q245 150 242 143L235 142Q225 147 213 144L192 138Z" fill={skin}/>
      <path d="M219 119L235 126 228 146 210 143Z" fill="#72483b"/>
      <path d="M233 126L228 146" stroke="#d99b67" strokeWidth="2.5"/>
      <path d="M170 110Q206 98 218 120Q200 127 196 149L165 137Z" fill={mixHex(coat, "#a89296", .24)}/>
      <path d="M92 93C130 70 187 77 204 109C156 123 157 215 66 301Q48 276 28 251Q13 254 2 250C30 223 66 171 74 127Q80 104 92 93" fill={cape}/>
      <path d="M11 226C60 205 66 138 92 93Q80 184 11 239ZM68 280Q129 200 146 140Q129 226 68 280" fill={deep} opacity=".42"/>
      <path d="M17 247C67 227 92 187 115 133Q86 221 17 247" fill={fold} opacity=".55"/>
      <path d="M30 251Q49 283 66 297C155 208 153 122 204 109" fill="none" stroke="#bb855e" strokeWidth="3.5"/>
      <path d="M105 131L109 149 125 155 106 160 95 178 96 159 80 151 99 148Z" fill="#c39068"/>
      <path d="M105 131L103 154 125 155 109 149Z" fill="#f9cc95"/>
      <path fill="none" stroke="#f3b488" strokeWidth="2.6" d="M151 82Q217 94 219 118M239 133Q248 136 247 145"/>
      <g transform="translate(86 67) rotate(6) scale(3.7 3.55)"><Cowl cloth={cape}/></g>
    </g>
  </svg>;
}
