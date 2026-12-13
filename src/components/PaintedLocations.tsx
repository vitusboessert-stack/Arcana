import { useId } from 'react';
import type { TimePhase, WeatherKind } from '../engine/atmosphere';

const skies: Record<TimePhase, [string, string, string]> = {
  dawn: ['#6b6594', '#d4a0ab', '#edbf9a'],
  day: ['#777eaa', '#b6adc4', '#d5baa4'],
  dusk: ['#61598b', '#a28bbc', '#efb49c'],
  night: ['#24233f', '#555179', '#8e748e'],
};

export function PaintedCamp({ phase, weather }: { phase: TimePhase; weather: WeatherKind }) {
  const id = useId();
  const [upper, middle, horizon] = skies[phase];
  const storm = weather === 'storm';
  const snow = weather === 'snow';
  return (
    <svg viewBox="0 0 360 420" preserveAspectRatio="none" className="painted-camp-art" aria-hidden="true">
      <defs>
        <linearGradient id={id + 'sky'} x2="0" y2="1">
          <stop stopColor={storm ? '#484757' : upper} />
          <stop offset=".62" stopColor={storm ? '#74707e' : middle} />
          <stop offset="1" stopColor={storm ? '#9a8991' : horizon} />
        </linearGradient>
        <radialGradient id={id + 'fire'}><stop stopColor="#edaa62" stopOpacity=".52" /><stop offset="1" stopColor="#edaa62" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="360" height="420" fill={`url(#${id}sky)`} />
      <path d="M239 67Q262 56 280 55Q293 41 319 39L360 30V53Q317 65 239 67ZM200 109Q216 103 230 104Q244 92 268 93L292 86 283 97Q263 104 200 109ZM16 168Q42 152 58 154Q72 159 84 158L117 171Q68 174 16 168Z" fill="#dbb9c3" opacity=".58" />
      {phase === 'night'
        ? <path d="M253 52A12 12 0 1 0 266 65A10 10 0 0 1 253 52Z" fill="#e1cfbf" />
        : <circle cx="181" cy="236" r="15" fill="#f3c595" />}
      <path d="M0 235 39 230 91 238 150 232 202 220 257 211 303 190 360 188V420H0Z" fill="#827b96" />
      <path d="M281 211 292 195 300 193 304 178 310 180 311 148 316 139 320 147 322 178 327 178 328 189 338 197 360 204Z" fill="#716b89" />
      <path d="M316 145 318 153 319 179 315 182Z" fill="#898099" />
      <g fill="none" stroke="#e0bfc4" opacity=".65"><circle cx="316" cy="153" r="23" /><circle cx="316" cy="153" r="16" /><path d="M287 153h58m-29-30v16" /></g>
      <circle cx="316" cy="153" r="1.8" fill="#f7d8b3" />
      <path d="M0 241 56 251 117 253 175 241 236 231 280 214 360 205V420H0Z" fill="#8b8977" />
      <path d="M137 270 146 248 251 248 262 267H251Q251 250 242 253Q237 254 236 267H226Q225 251 216 253Q209 253 208 267H198Q197 252 188 254Q181 255 180 270H169Q168 255 160 257Q153 258 152 270Z" fill="#767281" />
      <path d="M0 235Q41 229 76 255L121 281 187 280 247 266 360 253V420H0Z" fill={snow ? '#989aab' : '#777957'} />
      <path d="M356 213Q314 218 275 227Q246 234 286 238Q314 242 273 252L205 268Q190 273 231 279Q311 292 286 302Q257 316 185 323L203 308Q270 300 262 295Q248 288 208 283Q178 278 197 272L266 252Q304 242 280 240Q235 236 263 228Z" fill="#bd9b7a" />
      <path d="M0 318Q66 297 122 313Q195 324 249 312Q313 303 360 297V420H0Z" fill={snow ? '#b9b9c1' : '#77734e'} />
      <path d="M0 0H271Q263 17 239 16Q236 31 208 30Q204 44 179 43Q175 56 155 56Q152 73 128 72Q119 90 91 90Q74 109 52 102Q33 115 0 106Z" fill="#414237" />
      <path d="M0 0H224Q205 17 190 14Q183 32 156 26Q143 47 122 40Q110 61 85 51Q68 69 44 62Q20 78 0 71Z" fill="#505043" />
      <path d="M0 174V28L14 38 16 80 37 63 48 28 59 30 55 58 103 41 126 36 109 51 67 72 43 90 25 122Z" fill="#403733" />
      <path d="M0 173 24 118 48 80 66 66 108 49 55 73 28 97 0 130Z" fill="#59443b" />
      <g data-camp-tent="">
        <path d="M5 331Q51 318 96 320L177 329 167 341 67 345 13 339Z" fill="#534638" opacity=".39" />
        <path d="M39 272 33 263 36 261 42 268 46 260 49 262 45 273Z" fill="#675049" />
        <path d="M4 326Q24 306 42 272L111 247Q87 294 70 336Q54 332 43 335Q25 333 4 326Z" fill="#57405f" />
        <path d="M5 325Q24 308 42 272L60 266Q47 289 30 314L21 331Z" fill="#684b6a" />
        <path d="M42 272 111 247 103 262Q73 266 46 280Z" fill="#775776" />
        <path d="M63 265Q54 305 31 332M87 256Q79 294 59 331" stroke="#48374e" strokeWidth="1.15" fill="none" opacity=".71" />
        <path d="M56 272 78 264Q73 290 65 305L57 297 47 305Q54 289 56 272Z" fill="#896690" />
        <path d="M61 276 62.7 283 69 284 62 285.5 58.5 293 59.4 285.1 53.9 283.8 60 282.3Z" fill="#c6a9c8" />
        <path d="M68 336 110 247Q127 275 169 331L154 336 102 337Z" fill="#63463e" />
        <path d="M97 334Q109 312 114 269Q122 299 149 331L139 334Z" fill="#473533" />
        <path d="M109 250Q100 278 78 311L67 333 82 336 94 334Q107 303 112 256Z" fill="#cba17d" />
        <path d="M108 257Q97 290 77 315L70 332 77 333Q92 310 102 287Z" fill="#e1b695" />
        <path d="M113 253Q124 285 146 301Q149 313 155 333L163 331Q153 311 148 298Q126 273 113 253Z" fill="#d4aa87" />
        <path d="M114 255Q130 290 146 301L141 304Q123 293 114 255ZM146 305Q150 313 156 332L151 330Z" fill="#e4ba96" />
        <path d="M144 301 149 298 151 299.8 148 303.4 143.5 304Z" fill="#a77f68" />
        <path d="M109 247 100 235 104 232 112 243 118 232 123 235 114 248 168 331 164 333 111 252 71 334 67 333Z" fill="#684d42" />
        <path d="M105 245 112 242 115 245 108 249ZM107 249 114 246 115 248 109 251Z" fill="#b68e70" />
        <path d="M149 302 174 329M174 326 171 333" stroke="#987665" strokeWidth="1.3" strokeLinecap="round" />
        <path d="M30 318 70 318 78 325 76 338 30 338Z" fill="#574240" />
        <path d="M30 318 36 313 68 313 77 320 31 323Z" fill="#82604c" />
        <path d="M37 321h3v17h-3zm29 0h3v17h-3z" fill="#a87e5d" />
      </g>
      <g data-camp-seat="" aria-hidden="true">
        <ellipse cx="163" cy="340" rx="26" ry="5" fill="#584736" opacity=".35" />
        <path d="M135 325Q155 321 177 320L184 326 182 335 175 339 136 341 131 335Z" fill="#62493f" />
        <path d="M135 325Q159 321 177 320L183 325 177 329 135 333 131 331Z" fill="#8f6c55" />
        <path d="M143 331Q156 328 171 329L175 331 143 335ZM153 337 173 334 178 335 168 338Z" fill="#493a37" />
        <path d="M177 320 183 322 187 329 183 336 177 338 173 333 173 325Z" fill="#b08b65" />
        <path d="M177 325 181 324 184 329 181 333 177 334 175 330Z" fill="none" stroke="#7f5e50" strokeWidth="1.1" />
        <path d="M179 327 181 328 180 331 178 330Z" fill="#7f5e50" />
      </g>
      <g>
        <ellipse cx="204" cy="342" rx="57" ry="25" fill={`url(#${id}fire)`} />
        <ellipse cx="204" cy="347" rx="28" ry="8" fill="#55443d" />
        <path d="M181 343 192 337 222 343 226 348 185 349Z" fill="#98674b" />
        <g className="painted-camp-flame">
          <path d="M201 341Q181 338 190 319Q192 326 195 326Q192 314 200 306Q203 300 201 293Q217 304 213 316Q211 323 217 327Q217 321 222 317Q230 334 215 341Z" fill="#efaa58" />
          <path d="M201 340Q190 333 198 325Q202 330 204 331Q201 321 207 315Q208 325 214 329Q221 336 210 341Z" fill="#ffd38d" />
        </g>
        <path d="M175 345 180 340 187 341 189 347 184 350 175 349ZM188 347 194 342 201 343 202 350 197 352 189 351ZM202 349 207 343 215 343 220 348 216 353 204 353ZM220 346 226 341 231 343 234 348 227 351 220 350Z" fill="#655261" />
      </g>
      <g><path d="M313 270 321 266 319 331 312 334Z M279 275 332 278 332 283 279 281Z M304 280 318 298 314 301 299 281Z" fill="#694d43" /><path d="M287 279v9" stroke="#4d3c3b" strokeWidth="2" /><path d="M279 292 287 287 295 291 296 309 291 312 280 310Z" fill="#594341" /><path d="M282 294 292 293 293 307 282 308Z" fill="#e9b172" /><path d="M285 295 290 295 290 306 285 307Z" fill="#ffdb9d" /></g>
      <path d="M0 400 21 372 52 369 80 390 99 400 112 420H0ZM309 349 316 333 331 327 348 332 360 342V352Z" fill="#605264" />
      <path d="M21 372 52 369 79 390 51 386 30 390 12 383ZM316 333 331 327 348 332 335 340 316 341Z" fill="#8b6d74" />
      <path d="M0 399 12 395 24 404 36 397 50 404 72 399 86 409 111 404 137 410 173 402 200 411 232 404 269 412 305 401 332 405 360 395V420H0Z" fill="#4a4939" />
      {[[26,377],[321,389]].map(([x,y]) => <g key={x} transform={`translate(${x} ${y})`}><path d="M-5 25Q-4 9 2-4Q3 10-1 24ZM-3 15Q-16 13-16 2Q-8 5-3 15ZM-1 17Q7 6 14 9Q10 19-1 17Z" fill="#4c5440" /><path d="M0 0Q-7-8-3-11Q0-12 3-6Q6-15 10-13Q13-10 8-4Q15-4 15 0Q13 4 7 3Q9 11 4 10Q0 8 1 4Q-7 6-7 2Z" fill="#926c9d" /></g>)}
      {snow && <path d="M8 326 43 271 68 260 107 249 101 257 54 273 43 286 29 302ZM308 346 317 332 331 326 346 330 334 335Z" fill="#cfccd5" opacity=".86" />}
      {(weather === 'rain' || storm) && <g stroke="#cdd4e4" strokeWidth=".55" opacity=".49">
        {Array.from({ length: 28 }, (_, i) => <path key={i} d={`M${(i * 47) % 359} ${(i * 31) % 390}l-2 7`} />)}
      </g>}

    </svg>
  );
}

export function PaintedHomeExterior({ sky, snow, lit }: { sky: readonly string[]; snow: boolean; lit: boolean }) {
  const id = useId();
  return <g aria-hidden="true">
    <defs><linearGradient id={id} x2="0" y2="1"><stop stopColor={sky[0]} /><stop offset="1" stopColor={sky[3]} /></linearGradient></defs>
    <path d="M0 0H440V282H0Z" fill={`url(#${id})`} />
    <path d="M0 129 57 112 112 139 177 116 245 124 302 102 362 111 440 78V251H0Z" fill="#77788c" />
    <path d="M0 155Q72 122 144 157Q204 178 289 147Q374 110 440 132V253H0Z" fill="#8b8b72" />
    <path d="M0 170Q82 157 158 177Q237 189 300 163Q381 145 440 164V282H0Z" fill={snow ? '#bdbbc6' : '#777854'} />
    <path d="M0 188Q57 184 100 188Q243 193 330 181Q395 167 440 181V282H0Z" fill="#50423c" />
    <path d="M0 233Q118 211 236 242Q333 255 440 228V282H0Z" fill="#41353a" />
    <path d="M0 282V260L58 250 81 264 130 258 179 282ZM322 282 366 250 398 256 440 224V282Z" fill="#51454e" />
    <path d="M0 0H105L83 11 65 11 52 22 33 21 24 32 0 43ZM440 0H376L389 9 409 13 423 24 440 26Z" fill="#494c40" />
    <path d="M0 16 22 7 52 3 35 14 19 24 0 60Z" fill="#514039" />
    <path d="M28 178 51 177 72 181 98 180 108 186 45 191 22 187Z" fill="#a18b7e" />
    <path d="M242 47V17H264V49Z" fill="#69616a" /><path d="M241 14H265V20H241ZM246 22H251V27H246ZM254 29H263V32H254Z" fill="#8e7d7e" />
    <path d="M29 56 176 9 323 56 313 62H39Z" fill="#3e2e39" />
    <path d="M39 54 176 12 310 54 276 55 176 25 73 56Z" fill="#745465" />
    <path d="M73 56 176 25 276 55Z" fill="#906370" />
    <path d="M79 48 121 35 157 32 120 46ZM201 25 251 42 239 43 213 35Z" fill="#a2757f" />
    <path d="M160 53V38L175 31 191 39V53Z" fill="#514049" />
    <path d="M165 51V40L175 35 186 40V51Z" fill={lit ? '#e5b279' : '#9d9fb5'} />
    <path d="M175 36V52M164 45H187" stroke="#6b4d50" strokeWidth="2" />
    {snow && <path d="M33 53 176 10 321 56 305 54 261 42 228 33 176 17 137 30 88 43 62 48Z" fill="#dad4db" />}
    <path d="M44 54H308V181H44Z" fill="#493733" />
  </g>;
}

export function PaintedMarketWall() {
  const tones = ['#463b49', '#4e414c', '#55454f', '#3d3544', '#493e4a'];
  return <svg viewBox="0 0 360 176" preserveAspectRatio="xMidYMid slice" className="market-wall-art" aria-hidden="true">
    <path d="M0 0H360V176H0Z" fill="#302936" />
    {Array.from({ length: 7 }, (_, row) => Array.from({ length: 9 }, (_, col) => {
      const x = col * 48 - (row % 2 ? 31 : 9);
      const y = row * 26 - 8;
      const slope = (row * 3 + col * 7) % 4;
      return <g key={`${row}-${col}`} transform={`translate(${x} ${y})`}>
        <path d={`M2 3 ${41 + slope} 2 47 7 45 24 6 25 0 20Z`} fill={tones[(row * 3 + col) % tones.length]} />
        <path d={`M2 3 ${41 + slope} 2 47 7 9 8 0 20Z`} fill="#75616d" opacity=".27" />
        <path d="M6 22 45 20 45 24 6 25Z" fill="#302936" opacity=".52" />
      </g>;
    }))}
    <path d="M108 176V78Q108 26 180 19Q252 26 252 78V176Z" fill="#28232f" />
    <path d="M98 176V78Q98 25 175 13L180 18 179 28Q116 37 114 78V176ZM246 176V78Q242 37 181 28L180 18 185 13Q262 25 262 78V176Z" fill="#685666" />
    <path d="M98 78 114 78M100 61 116 65M110 44 123 52M125 30 134 42M146 21 153 34M178 16 180 28M210 20 205 33M231 29 223 42M248 44 235 52M259 61 243 65M246 78 262 78M98 117H114M246 117H262" fill="none" stroke="#413846" strokeWidth="2" />
    <path d="M132 100 149 79 174 72 201 78 225 98 225 176H132Z" fill="#352c3f" />
    {[[21, 100], [270, 100]].map(([x, y], i) => <g key={x} transform={`translate(${x} ${y})`}>
      <path d="M0 24 65 23 73 27 68 32 4 32Z" fill="#705047" />
      <path d="M3 32H68L62 36H10Z" fill="#402e35" />
      <path d="M9 10 16 10 17 14 21 18 20 24 7 24 5 18 9 14Z" fill={i ? '#8e7198' : '#b47770'} />
      <path d="M30 7 34 7 34 13 40 17 41 22 26 23 27 17 30 13Z" fill={i ? '#789d91' : '#7b8fa8'} />
      <path d="M51 4H59V23H50Z" fill="#9c7c53" />
      <path d="M52 5H55V20H52Z" fill="#c6a378" />
      <path d="M10 10h6v2h-6zM30 6h5v2h-5z" fill="#bf9d73" />
    </g>)}
  </svg>;
}
