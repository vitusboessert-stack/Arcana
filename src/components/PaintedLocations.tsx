import { useId, useLayoutEffect, useRef } from 'react';
import { campImage } from '../sceneImages';
import type { TimePhase, WeatherKind } from '../engine/atmosphere';

import { campLight } from '../engine/campLight';

const presetHour = { dawn: 6, day: 12, dusk: 20, night: 23 };

export function PaintedCamp({ phase, weather, hour = presetHour[phase] }: { phase: TimePhase; weather: WeatherKind; hour?: number }) {
  const id = useId();
  const light = campLight(hour);
  const storm = weather === 'storm';
  const snow = weather === 'snow';
  const filter = `brightness(${light.brightness * (storm ? .82 : 1)}) saturate(${storm || snow ? .74 : 1})`;

  const canvas = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    // Paint all three bands in one frame, avoiding partial SVG <use> paints in WebKit.
    function paint() {
      const ctx = canvas.current?.getContext('2d');
      if (!ctx || !campImage.naturalWidth) return;
      const scale = campImage.naturalHeight / 480;
      function band(start: number, end: number, y: number, height: number) {
        ctx?.drawImage(campImage, 0, start * scale, campImage.naturalWidth, (end-start) * scale,
          0, y * 3, 1080, height * 3);
      }
      band(0, 105, 0, 195);
      band(105, 389, 195, 284);
      band(389, 480, 479, 201);
    }
    if (campImage.complete) paint();
    else campImage.addEventListener('load', paint);
    return () => campImage.removeEventListener('load', paint);
  }, []);

  return (
    <div className="painted-camp-art relative overflow-hidden bg-[#0d0d10] bg-cover" style={{backgroundImage:`url("${campImage.src}")`}} aria-hidden="true">
      <canvas ref={canvas} width={1080} height={2040}
        className="absolute inset-0 h-full w-full object-cover transition-[filter] duration-500" style={{filter}} />
      <div className="camp-sky" style={{background:light.sky, opacity: .35 + light.stars*.42}} />
      <svg viewBox="0 -90 360 680" preserveAspectRatio="xMidYMid slice" className="pointer-events-none absolute inset-0 h-full w-full">
        <defs>
          <radialGradient id={`${id}fireGlow`} cx="50%" cy="50%" r="50%">
            <stop stopColor="#ffca7a" stopOpacity=".46" />
            <stop offset=".48" stopColor="#ed9248" stopOpacity=".18" />
            <stop offset="1" stopColor="#ed9248" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${id}lanternGlow`} cx="50%" cy="50%" r="50%">
            <stop stopColor="#ffd78c" stopOpacity=".44" />
            <stop offset=".55" stopColor="#e89b4d" stopOpacity=".12" />
            <stop offset="1" stopColor="#e89b4d" stopOpacity="0" />
          </radialGradient>
        </defs>

        <g opacity={weather === 'clear' ? light.stars : 0} fill="#ffefdc">
          {Array.from({length:36}, (_,i) => <circle key={i} cx={12 + (i*137)%336} cy={8 + (i*i*7+i*11)%105} r={.4+i%4*.16}/>)}
        </g>
        <ellipse cx="180" cy="353" rx="255" ry="48" fill={`url(#${id}mist)`} opacity={light.mist}/>
        <defs>
          <radialGradient id={id+'mist'}>
            <stop stopColor="#d6e5fa"/><stop offset="1" stopColor="#c9dfff" stopOpacity="0"/>
          </radialGradient>
        </defs>
        <g opacity={weather === 'clear' ? light.stars : 0} stroke="#fff3dc" strokeLinecap="round">
          {[0,1].map(i=><g key={i} transform={i?'translate(290 66)':'translate(210 85)'}>
            <g className="camp-meteor" style={{animationDelay:i?'9s':'2s'}}>
              <path d="M0 0l24-12" opacity=".42"/><path d="M0 0l9-4.5" strokeWidth="1.4"/>
              <circle r="1.2" fill="white"/>
            </g>
          </g>)}
        </g>
        <ellipse cx="222" cy="304" rx="76" ry="52" fill={`url(#${id}fireGlow)`} className="painted-camp-flame" />
        <defs><radialGradient id={id+'cast'}><stop stopColor="#170d20" stopOpacity=".58"/><stop offset="1" stopColor="#170d20" stopOpacity="0"/></radialGradient></defs>
        <ellipse className="camp-cast" cx="51" cy="370" rx="66" ry="17" fill={`url(#${id}cast)`} transform="rotate(-19 76 375)"/>
        <g className="fire-rim" fill="none" strokeLinecap="round">
          <path d="M74 330Q120 351 171 369L173 376" stroke="#ffb655" strokeWidth="2" opacity=".48"/>
          <path d="M63 276L85 274Q92 274 92 286M81 287L91 286M70 289V293" stroke="#ffd17b" strokeWidth="1.25" opacity=".64"/>
        </g>
        <g className="camp-smoke" fill="#dbc9be">
          {[0,1,2,3].map(i => <ellipse key={i} cx={228+i%2*4} cy="282" rx="5" ry="8"
            style={{animationDelay: `-${i*1.7}s`}}/>)}
        </g>
        <CampFlames sparse />
        <rect x="46" y="211" width="10" height="13" rx="2" fill="#614331" opacity={(1-light.lantern)*.86}/>
        <g opacity={light.lantern}><g className="tent-light">
          <circle cx="51" cy="218" r="28" fill={`url(#${id}lanternGlow)`} />
          <rect x="46" y="211" width="10" height="13" rx="2" fill="#ffdd91" opacity=".47"/>
        </g></g>
        <g opacity={light.flies}>
        {light.flies > 0 && !storm && !snow && weather !== 'rain' &&
          [[28,275],[61,300],[111,221],[182,241],[276,260],[317,239],[336,284],[297,304],[78,374],[215,389]].map(([x,y],i) =>
            <g key={x} className="camp-firefly" style={{animationDelay:`-${i*2.71}s`,animationDuration:`${5+i%4*.87}s`}}>
              <circle cx={x} cy={y} r="5" fill={`url(#${id}lanternGlow)`}/>
              <circle cx={x} cy={y} r=".95" fill="#ffe7a3"/>
            </g>)}
        </g>

        {(weather === 'rain' || storm) && (
          <g stroke="#cdd4e4" strokeWidth=".65" opacity=".45">
            {Array.from({ length: 30 }, (_, i) => (
              <path key={i} d={`M${(i * 47) % 359} ${(i * 37) % 440}l-2.2 8`} />
            ))}
          </g>
        )}
        {snow && (
          <g fill="#ebe8f5" opacity=".72">
            {Array.from({ length: 24 }, (_, i) => (
              <circle key={i} cx={(i * 53 + 17) % 352} cy={(i * 41 + 23) % 410} r={(i % 3) * 0.45 + 0.7} />
            ))}
          </g>
        )}

        {/* Seamless Obsidian fade at the base */}
      </svg>
    </div>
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

export function CampFlames({ sparse = false } = {}) {
  return (
    <g className="camp-burn">
      <path fill="#ffbe60" opacity=".72" d="M216 322Q207 314 216 291Q216 302 221 302C217 284 232 276 230 262C245 280 226 292 239 305L244 295Q254 315 240 323Z"/>
      <path fill="#ffe699" d="M221 324Q213 317 218 304L223 310Q221 299 232 289Q229 300 236 307L239 303Q243 317 235 325Z"/>
      <path fill="#fff2b6" d="M226 324Q220 319 226 310L229 314L232 305Q238 319 233 324Z"/>
      {(sparse ? [218,234] : [218,234,226,242,222,237]).map((x,i) =>
        <circle key={x} cx={x} cy={301 + i % 3 * 6} r={i % 2 ? .8 : 1.15} fill="#ffe8ab"
          style={{ animationDelay: (sparse ? i * 6 : -i * .41) + 's' }}/>)}
    </g>
  );
}
