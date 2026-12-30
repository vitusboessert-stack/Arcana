import { useState } from 'react';
import { FireRim } from './FireRim';
import { posedTraveller } from './TravellerArt';
import type { HeroSave } from '../types/arcana';
import { mixHex, shadeHex } from '../sprites/PixelGrid';

export function CampSeatedAvatar({ save }: { save: HeroSave }) {
  const [cadence]=useState(()=>({nod:21+Math.random()*9}));
  const { head, mantle, skin, coat, trousers, boot, glove, tabard } = posedTraveller(save, 'camp');
  const hide = boot ?? '#482f30';
  const hand = glove ?? skin;
  const shade = shadeHex(coat,.68);
  return (
    <svg
      className="block h-full w-full"
      viewBox="0 0 330 320"
      aria-hidden="true"
    >
      <path fill={shadeHex(trousers,.68)} d="M102 189L193 124Q209 103 222 118L231 131 238 211 210 218 195 165 148 207Z"/>
      <path fill={shadeHex(hide,.74)} d="M204 199L234 186 248 220 272 231 269 241 226 240Z"/>
      <path fill={trousers} d="M85 175L143 174Q180 167 222 143Q241 133 250 151L266 195 234 208 222 177Q180 226 145 226L107 222Q83 216 85 175Z"/>
      <path fill={shadeHex(trousers,.69)} d="M99 196L143 212 199 178 185 199 222 166 216 184 179 214 141 227 106 222ZM238 173L249 156 263 192 249 201Z"/>
      <path fill={mixHex(trousers,'#bc9485',.19)} d="M161 177L221 148 231 154 214 155Z"/>
      <path fill={hide} d="M231 197L261 187 277 227Q283 234 305 238L314 245 313 253 281 257 251 253 251 240Z"/>
      <path fill={shadeHex(hide,.68)} d="M233 199L251 201 259 223 252 218 266 239 286 244 314 245 314 253 281 258 263 251 261 255 250 254 250 238Z"/>
      <path fill={mixHex(hide,'#ca9173',.35)} d="M226 189L245 187 261 177 269 198 251 207 233 209ZM271 231L291 236 281 238Z"/>
      <path fill={shade} d="M128 93L155 92 187 116 204 140 191 151 166 125 139 128Z"/>
      <path fill="#be8656" d="M186 139L199 130 203 136 191 146Z"/>
      <path fill={shadeHex(hand,.82)} d="M191 146L201 137 217 140 228 146 225 149 218 148 210 154 197 157 187 153Z"/>
      <g className="camp-seated-sway">
        <g className="camp-head-tilt" style={{animationDuration:cadence.nod+'s'}}><FireRim>{head}</FireRim></g>
        <path fill={coat} d="M78 202L92 151 99 111Q107 84 132 78L156 79Q180 80 198 112L173 151 162 189 135 210Z"/>
        <path fill={shade} d="M94 148L129 170 157 140 128 188 164 172 143 207 78 202Z"/>
        <path fill="#bf8556" d="M81 194L141 204 158 190 153 201 140 209 79 199Z"/>
        <g>
          <path fill={coat} d="M145 103Q162 84 174 105L171 137 195 149 188 165Q147 161 144 149Z"/>
          <path fill={shade} d="M148 139L167 130 160 140 190 159 188 165 147 154Z"/>
          <path fill="#c89260" d="M149 131L172 125 172 132 147 138ZM188 145L195 149 189 165 182 164Z"/>
          <path fill={hand} d="M191 149L201 146 210 146 215 149 208 151 224 153 226 157 220 158 222 161 216 164 209 165 200 164 188 161Z"/>
          <path fill={shadeHex(hand,.78)} d="M202 162L216 163 208 165ZM207 157L222 158 219 159Z"/>
        </g>
        {tabard && <path fill={tabard} d="M112 85Q134 81 158 83Q135 145 129 201Q99 207 84 201Z"/>}
        <g className="camp-cloak">{mantle}</g>
      </g>
    </svg>
  );
}
