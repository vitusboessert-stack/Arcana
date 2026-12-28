import { useState } from 'react';
import { FireRim } from './FireRim';
import { posedTraveller } from './TravellerArt';
import type { HeroSave } from '../types/arcana';
import { mixHex, shadeHex } from '../sprites/PixelGrid';

export function CampSeatedAvatar({ save }: { save: HeroSave }) {
  const [cadence]=useState(()=>({nod:21+Math.random()*9,reach:30+Math.random()*12}));
  const { head, mantle, skin, coat, trousers, boot, glove, tabard } = posedTraveller(save, 'camp');
  return (
    <svg
      className="block h-full w-full"
      viewBox="0 0 330 320"
      aria-hidden="true"
    >
      <path
        fill={shadeHex(trousers, 0.79)}
        d="M114 186Q158 164 218 144Q244 133 249 160L267 222L227 231L204 177Q158 222 119 210Z"
      />
      <path
        fill={trousers}
        d="M85 190C130 190 183 164 219 145C243 133 253 148 257 165L265 198L232 207L218 178Q189 221 148 226C112 228 89 216 85 190"
      />
      <path
        fill={shadeHex(trousers, 0.84)}
        d="M155 213Q188 203 218 161Q206 195 155 213"
      />
      <path
        fill={boot ?? '#48302e'}
        d="M229 197L262 188L279 231Q281 236 301 239Q316 242 313 253Q288 262 251 254Z"
      />
      <path
        fill={boot ? mixHex(boot,'#d4b391',.23) : '#684638'}
        d="M225 191Q247 190 260 181L268 202Q250 212 233 212Z"
      />
      <path
        fill="#302026"
        d="M250 249Q279 257 313 247L313 254Q279 265 250 255Z"
      />
      <g className="camp-seated-sway">
        <g className="camp-head-tilt" style={{animationDuration:cadence.nod+'s'}}><FireRim>{head}</FireRim></g>
        <path
          fill={coat}
          d="M84 201C78 183 85 168 88 146C92 110 99 86 131 79Q145 86 159 81C185 83 201 99 210 124C188 143 167 156 160 190Q125 213 84 201Z"
        />
        <g className="camp-warm-hands" style={{animationDuration:cadence.reach+'s'}}>
        <path
          fill={skin}
          d="M201 111C221 116 241 120 242 138Q240 148 230 143L193 135Z"
        />
        <path
          fill={mixHex(coat, '#be907a', 0.055)}
          d="M149 107C158 86 184 89 216 112Q201 123 197 140C169 134 145 127 149 107Z"
        />
        {glove && <path fill={glove} d="M220 118Q248 124 242 142Q239 149 216 140Z"/>}
        </g>
        {tabard && <path fill={tabard} d="M112 85Q134 81 158 83Q135 145 129 201Q99 207 84 201Z"/>}
        <g className="camp-cloak">{mantle}</g>
      </g>
    </svg>
  );
}
