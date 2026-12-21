import { garment } from '../sprites/garments';
import { Locks } from './TravellerArt';
import { PALETTES, normalizeAvatarHair, type HeroSave } from '../types/arcana';
import { mixHex, shadeHex } from '../sprites/PixelGrid';
import { paintWornHead, sceneOutfit } from '../sprites/paintedArt';

export function CampSeatedAvatar({ save }: { save: HeroSave }) {
  const { avatar } = save;
  const skin = PALETTES.skin[avatar.skin] ?? PALETTES.skin[0];
  const hair = PALETTES.hair[avatar.hairColor] ?? PALETTES.hair[0];
  const haircut = normalizeAvatarHair(avatar.hair);
  const longHair = [5, 7, 16, 17, 18].includes(haircut);
  const { head, cloak: cape, coat, trousers } = sceneOutfit(save);

  return <svg className="block h-full w-full" viewBox="0 0 330 320" aria-hidden="true">
    <g dangerouslySetInnerHTML={{__html:garment('bent', trousers, 110, 140, 205, 118, 53)}}/>

    <g className="camp-seated-sway">
      <path d="M114 46Q124 14 165 32L174 60 167 84 149 95 118 75Z" fill={skin}/>
      <path d="M121 58L164 48 156 69 166 84 124 81Z" fill={shadeHex(skin,.73)}/>
      <path d="M152 59Q160 52 160 65L155 69Z" fill={mixHex(skin, '#ffd2a1', .15)}/>
      {haircut!==14 && <g transform="translate(107 20) scale(3.85)">
        {longHair && <path d="M2 8H16L15 19 9 22 3 19Z" fill={hair}/>}
        {haircut===0 ? <g dangerouslySetInnerHTML={{__html:garment('locks',hair,-4,-3,24,21,65)}}/> : <Locks hair={hair}/>}
      </g>}
      {head==='halo' ? <ellipse cx="145" cy="12" rx="32" ry="6.4" transform="rotate(-5 145 12)" fill="none" stroke="#ffd99e" strokeWidth="3"/> :
        head && <g transform="translate(56 -20) scale(3.7)" dangerouslySetInnerHTML={{__html:paintWornHead(head)}}/>}
      <path d="M118 98Q173 65 211 119L233 138 196 158 163 199 113 215Z" fill={coat}/>
      <path d="M166 189L196 132 212 120 203 146Z" fill="#79503f"/>
      <path d="M204 116C216 120 238 121 241 140Q224 148 193 139Z" fill={skin}/>
      <path d="M170 110Q206 98 218 120Q200 127 196 149L165 137Z" fill={mixHex(coat, "#a89296", .24)}/>
      <g transform="translate(144 69) rotate(27)" dangerouslySetInnerHTML={{__html:garment('rear',cape,-80,0,160,212,90)}}/>

      <path d="M105 131L109 149 125 155 106 160 95 178 96 159 80 151 99 148Z" fill="#c39068"/>
      <path d="M105 131L103 154 125 155 109 149Z" fill="#f9cc95"/>

    </g>
  </svg>;
}
