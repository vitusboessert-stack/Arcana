import { useId } from "react";
import {
  Arch,
  Bank,
  Ivy,
  Pool,
  Boulder,
  Lamp,
  Leaves,
  Oak,
  Valley,
} from "./SceneKit";

export function Clearing() {
  const id = useId();
  return (
    <svg
      viewBox="0 0 360 480"
      className="absolute inset-0 h-full w-full"
      preserveAspectRatio="none"
    >
      <defs>
        <clipPath id={id}>
          <path d="M0 0H360V265Q271 241 195 260L140 205 124 164 33 197 0 195Z" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        <Valley />
        <path fill="#70635c" d="M100 237Q208 215 360 238V276H100Z" />
        <Oak x={346} y={232} s={0.43} shade={2} />
        <Oak x={165} y={226} s={0.59} shade={3} />
        <Leaves x={176} y={232} shade={2} />
        <Leaves x={321} y={242} shade={2} />
        <Oak x={-9} y={210} s={2.26} shade={2} />
        <Leaves x={78} y={22} s={2.2} />
        <Leaves x={147} y={21} s={1.25} />
        <Leaves x={117} y={51} s={0.72} />
      </g>
      <path
        fill="#302636"
        d="M0 221V0H91Q85 31 34 89Q73 75 102 42Q141 22 188-3L177 15Q149 35 108 51C69 105 6 83 0 221Z"
      />
      <path
        fill="#68433f"
        d="M0 188Q6 101 73 81Q21 106 0 188M101 50Q116 32 159 22L111 46Z"
      />
      <Leaves x={194} y={3} s={1.48} shade={2} />
      <Leaves x={163} y={36} s={0.67} />
      <Leaves x={41} y={54} shade={2} />
      <Ivy x={153} y={34} s={0.69} angle={28} />
      <Ivy x={83} y={73} s={0.72} angle={42} />
      <Leaves x={359} y={-5} s={1.6} shade={2} />
      <Ivy x={341} y={5} s={0.61} />
      <path fill="#31263b" d="M0 270L34 202 124 166 190 265Q87 284 0 270Z" />
      <path fill="#59415b" d="M0 268Q41 225 46 197L124 166 72 256 45 251Z" />
      <path fill="#785b6d" d="M46 197L124 166Q79 186 47 213Z" />
      <path fill="#977065" d="M76 269L125 167 187 266 171 258 127 198Z" />
      <path
        fill="#e0a878"
        d="M76 269Q113 224 125 167Q146 217 185 263L168 251Q144 225 127 197Q127 238 113 262Z"
      />
      <path fill="#603d38" d="M108 261L127 196 173 250 187 267 141 263Z" />
      <path fill="#af6b48" d="M112 259L127 199 133 253Z" />
      <path
        fill="#e7b389"
        d="M126 179Q165 238 189 263L177 262Q141 224 126 179Z"
      />
      <path
        fill="none"
        stroke="#66504a"
        strokeWidth="1.2"
        d="M125 168L198 266"
      />
      <Pool x={50} y={215} w={42} h={49} color="#f9b553" alpha={0.31} />
      <path
        fill="#543d40"
        d="M122 161L130 171 128 175 118 163ZM133 160L123 178 121 172 130 158ZM25 186L30 186 32 286 27 286ZM17 192L63 190 63 193 17 197Z"
      />
      <path stroke="#3e313c" d="M51 191V203" />
      <Lamp x={51} y={221} s={0.74} />
      <path
        fill="#d6ae89"
        d="M80 207L83 217 91 219 81 221 76 233 76 222 68 219 77 217Z"
      />
      <path fill="#644540" d="M32 267L43 262H77V288L65 292H32Z" />
      <path fill="#976956" d="M32 267H65L77 262H43ZM32 269H64V283H32Z" />
      <path
        fill="#47323b"
        d="M38 266H42V292H38ZM55 266H59V292H55ZM65 268L77 264V288L65 292Z"
      />
      <Boulder x={340} y={282} s={0.93} />
      <Bank x={355} y={272} s={0.93} />
      <path
        fill="#312633"
        opacity=".54"
        d="M30 348Q69 324 124 335L192 353 174 361 124 357 159 391 139 400Z"
      />
      <path
        fill="#513638"
        d="M38 345L62 337 165 370Q180 384 164 402L145 403 37 363Z"
      />
      <path fill="#916150" d="M38 345L59 335Q117 350 165 370L151 383Z" />
      <path fill="#bc8460" d="M53 338L64 336 165 370 154 373Z" />
      <path fill="#70473c" d="M151 382L166 371Q181 389 162 401L150 397Z" />
      <path
        fill="#342932"
        opacity=".4"
        d="M47 348Q94 322 155 355L150 361 103 364Z"
      />
      <path
        fill="#6d493e"
        d="M139 385L156 374 171 382 169 398 151 405 135 398Z"
      />
      <path
        fill="none"
        d="M145 390Q152 378 164 385Q170 395 154 398L147 396 150 389 157 388"
        stroke="#4a3434"
        strokeWidth="1.8"
      />
      <path
        fill="#3e353e"
        opacity=".38"
        d="M22 343Q42 340 45 354L144 400 136 407 31 377Z"
      />
      <ellipse cx="169" cy="356" rx="23" ry="3.3" fill="#332935" opacity=".5" />
      <ellipse cx="269" cy="377" rx="45" ry="5" fill="#332935" opacity=".4" />
      <Boulder x={10} y={397} s={1.5} />
      <Boulder x={337} y={412} flip s={1.65} />
      <Bank x={34} y={419} s={1.5} shade={2} />
      <Bank x={309} y={421} s={1.42} shade={2} />
      <Boulder x={70} y={464} s={2.3} />
      <Leaves x={255} y={454} s={2} shade={2} />
    </svg>
  );
}

// The opening follows the portal animation in FocusScene.
export function Gateway() {
  const id = useId();
  return (
    <>
      <g transform="scale(.82 1.09)">
        <Valley />
      </g>
      <path fill="#605a64" d="M0 252L294 232V441H0Z" />
      <path fill="#86736e" d="M123 281L203 280 284 399 37 398Z" />
      <path fill="#545060" d="M0 191H67L83 165 258 164 268 207H294V266H0Z" />
      {[15, 49, 269].map((x) => (
        <g key={x} transform={`translate(${x} 211)`}>
          <path fill="#aa8294" d="M-11 27V0Q0-26 11 0V27Z" />
          <Arch x={0} y={0} scale={0.22} rise={126} />
        </g>
      ))}
      <Oak x={-13} y={270} s={2.41} shade={2} />
      <Leaves x={65} y={40} s={1.36} shade={2} />
      <Leaves x={267} y={38} s={1.4} />
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="#4c406e" />
          <stop offset=".56" stopColor="#917aba" />
          <stop offset="1" stopColor="#e7c6de" />
        </linearGradient>
      </defs>
      <path fill="#454052" d="M91 278V175C91 72 250 72 250 175V278Z" />
      <path fill={`url(#${id})`} d="M114 281V185C114 83 228 83 228 185V281Z" />
      <path
        fill="#776796"
        d="M116 232L147 217 177 235 210 212 227 221V272H116Z"
      />
      <path fill="#594e79" d="M116 254L201 228 227 235V271H116Z" />
      <path
        fill="#afa0ce"
        d="M138 267V212Q139 173 171 156Q204 173 204 212V267H198V211Q197 182 171 165Q145 182 144 211V267Z"
      />
      <path
        fill="#f2daba"
        d="M171 180L175 196 186 200 175 203 171 219 167 203 156 200 167 196Z"
      />
      <Arch x={171} y={174} scale={1.13} rise={91} />
      {[-1, 1].map((n) => (
        <g key={n} transform={`translate(${171 + n * 82} 161)`}>
          <path fill="#433c54" d="M-15 0H15V114H-15Z" />
          <path fill="#736778" d="M-13 0H9V111H-13Z" />
          <path fill="#94818a" d="M-16-4H16V2H-16ZM-16 98H16V106H-16Z" />
          <path
            fill="#513957"
            stroke="#b2896b"
            strokeWidth="1.4"
            d="M-11 6H10V57L0 68-11 57Z"
          />
          <path
            stroke="#d2a686"
            strokeWidth="1.3"
            fill="none"
            d="M0 22L6 34 0 46-6 34Z"
          />
        </g>
      ))}
      <path fill="#998596" d="M161 95L181 95 177 119H165Z" />
      <path
        fill="#d3ab83"
        d="M171 98L172 104 177 106 172 107 171 114 170 107 165 106 170 104Z"
      />
      <Ivy x={98} y={135} angle={18} />
      <Ivy x={115} y={116} s={0.73} angle={32} />
      <Ivy x={236} y={145} angle={-29} />
      <Ivy x={243} y={142} s={0.68} angle={16} />
      <Leaves x={107} y={131} s={0.65} />
      <Leaves x={121} y={110} s={0.45} />
      <Leaves x={239} y={151} s={0.47} />
      <Leaves x={250} y={139} s={0.68} />
      {[0, 1, 2, 3].map((i) => (
        <g
          key={i}
          transform={`translate(171 ${269 + i * 8}) scale(${1 + 0.14 * i} 1)`}
        >
          <path fill="#544b5d" d="M-60 0H60V8H-60Z" />
          <path fill="#99828a" d="M-54-3H54L60 1H-60Z" />
        </g>
      ))}
      <path fill="#6e6569" d="M65 300H225L251 319H38Z" />
      <path fill="#a1847c" d="M115 302H203L222 318H97Z" />
      <Pool x={172} y={263} w={104} h={88} color="#d2a7ff" alpha={0.37} />
      <Boulder x={56} y={293} s={1.31} />
      <Boulder x={279} y={295} s={1.4} flip />
      <Bank x={24} y={272} s={1.5} />
      <Bank x={256} y={279} s={1.17} />
      <Bank x={36} y={311} shade={2} />
      <Bank x={225} y={302} s={0.8} shade={2} />
      <Boulder x={4} y={340} s={1.92} />
      <Boulder x={268} y={349} flip s={1.4} />
      <path fill="#393641" d="M0 326L65 348 142 359 294 331V441H0Z" />
    </>
  );
}

export function Garden() {
  return (
    <svg
      className="ls-world"
      viewBox="0 0 360 480"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <Valley day />
      <path fill="#90925f" d="M0 199Q49 165 171 217Q291 188 360 193V480H0Z" />
      <path fill="#747b4d" d="M0 220Q102 180 211 236Q282 201 360 210V287H0Z" />
      <path
        fill="#858960"
        d="M0 174Q86 161 175 204Q241 170 360 144V201Q309 191 265 209Q192 246 0 193Z"
      />
      <Oak x={32} y={233} s={1.94} />
      <Oak x={340} y={223} s={1.54} flip shade={1} />
      <path
        fill="#61483c"
        d="M0 218L232 242V249L0 227ZM301 223L360 218V226L301 230Z"
      />
      {[33, 81, 129, 177, 318, 353].map((x) => (
        <path key={x} fill="#775642" d={`M${x} ${210 + (x % 10)}h7v44h-7Z`} />
      ))}
      <path fill="#908553" d="M0 249Q92 222 188 246Q293 221 360 259V308H0Z" />
      <path
        fill="#deba89"
        d="M267 237Q204 259 279 264L192 303H162L253 272Q192 252 267 237Z"
      />
      <Arch x={266} y={191} scale={0.6} rise={84} />
      <Leaves x={244} y={165} s={0.61} shade={1} />
      <Leaves x={266} y={152} s={0.46} />
      <Ivy x={243} y={163} s={0.8} angle={20} />
      <Ivy x={283} y={155} angle={-27} s={0.85} />
      <Pool x={54} y={153} w={25} h={28} color="#ffbf62" alpha={0.48} />
      <Lamp x={54} y={166} s={0.8} />
      <path stroke="#392e35" d="M54 143V93" />
      <Lamp x={318} y={148} s={0.7} />
      <path stroke="#392e35" d="M318 128V90" />
      <Bank x={34} y={252} s={1.26} shade={1} />
      <Bank x={305} y={246} shade={1} />
      <Boulder x={102} y={273} s={1.1} />
      <Bank x={90} y={270} s={0.83} />
      <Boulder x={259} y={269} flip s={0.84} />
      <ellipse cx="171" cy="286" rx="88" ry="9" fill="#665e48" opacity=".67" />
      <path fill="#71606a" d="M104 272H256V283Q182 301 104 283Z" />
      <ellipse cx="180" cy="272" rx="76" ry="11" fill="#b8937b" />
      <path fill="#887072" d="M122 263H238V274Q180 286 122 274Z" />
      <ellipse cx="180" cy="264" rx="58" ry="9" fill="#cead90" />
      <ellipse cx="180" cy="264" rx="49" ry="6.5" fill="#54413c" />
      <path
        fill="none"
        stroke="#544451"
        d="M149 281V290M207 281V290M179 273V280"
      />
    </svg>
  );
}
