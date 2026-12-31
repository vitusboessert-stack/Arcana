import { useState } from 'react';
import { FireRim } from './FireRim';
import { posedTraveller } from './TravellerArt';
import type { HeroSave } from '../types/arcana';
import { mixHex, shadeHex } from '../sprites/PixelGrid';

export function CampSeatedAvatar({ save }: { save: HeroSave }) {
  const [cadence]=useState(()=>({nod:21+Math.random()*9}));
  const { head, mantle, skin, coat, trousers, boot } = posedTraveller(save, 'camp');
  const hide = boot ?? '#482f30';
  const shade = shadeHex(coat,.68);
  return (
    <svg
      className="block h-full w-full" style={{overflow:"visible"}}
      viewBox="0 0 330 320"
      aria-hidden="true"
    >
      <ellipse cx="286" cy="236" rx="48" ry="7" fill="#301e28" opacity=".34"/>
      {/* The far knee sits below the arm, behind the nearer thigh. */}
      <path fill={shadeHex(trousers,.68)} d="M110 186Q157 164 198 142Q215 134 222 151L238 207 212 216 195 171 148 207Z"/>
      <path fill={shadeHex(hide,.74)} d="M207 194L234 183 257 211Q265 216 283 217L292 222 292 228Q273 233 241 228Z"/>
      <path fill={trousers} d="M85 175L140 171C173 162 207 137 229 139Q245 139 251 156L264 192 232 204 220 176C197 201 176 228 137 226L109 222Q85 217 85 175Z"/>
      <path fill={shadeHex(trousers,.69)} d="M102 198Q148 226 198 182L186 198 224 163 218 178Q173 237 122 224L106 220ZM222 172L240 153 232 170 249 195 232 202Z"/>
      <path fill={mixHex(trousers,'#bc9485',.13)} d="M158 172Q207 145 233 143L218 150 208 151Z"/>
      <path fill={hide} d="M231 197L261 187 282 219Q292 224 307 224L321 229 322 236Q310 243 273 239L272 231Z"/>
      <path fill={shadeHex(hide,.68)} d="M233 199L251 201 269 219 261 215 281 231Q300 236 322 231L322 237Q306 243 289 238L287 241 273 240 272 232Z"/>
      <path fill={mixHex(hide,'#ca9173',.35)} d="M226 189L245 187 261 177 269 198 251 207 233 209ZM280 220L303 226 292 227Z"/>
      <g className="camp-seated-sway">
        <g className="camp-head-tilt" style={{animationDuration:cadence.nod+'s'}}><FireRim>{head}</FireRim></g>
        <path fill={coat} d="M78 202Q91 157 101 118Q110 86 132 78L155 78C173 80 189 94 202 108L197 134Q170 154 164 190Q128 208 78 202Z"/>
        <path fill={shade} d="M94 148L129 170 180 129Q166 152 164 173L181 164 166 190Q129 210 78 202Z"/>
        {/* The elbow rests on the knee. The forearm turns away into the lap. */}
        <path fill={skin} d="M197 108C214 113 241 118 242 135Q243 145 235 145Q214 140 190 136Z"/>
        <path fill={shadeHex(skin,.82)} d="M198 126Q207 136 235 145L192 136Z"/>
        <path fill={coat} d="M152 82C174 83 195 102 216 113Q202 124 199 140L180 135 160 146Z"/>
        <path fill={shade} d="M172 104L191 123 184 121Q187 132 199 140L181 136 159 150Z"/>
        <g className="camp-cloak">{mantle}</g>
      </g>
    </svg>
  );
}
