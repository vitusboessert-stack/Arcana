import { useId } from 'react';

// Position, scale and tilt of each leafy bough.
const branches = [
  [268,54,.78,-18],[291,43,1.02,7],[309,25,.93,-12],[343,24,1.04,12],
  [369,43,.82,21],[351,60,.98,-8],[321,49,.84,-20],[286,63,.64,15],
];

export function JournalLandscape({mood=2}:{mood?:number}) {
  const id = useId().replace(/:/g,'');
  return <div className="journal-land" data-mood={mood} aria-hidden>
    <svg viewBox="0 0 400 200" preserveAspectRatio="none">
      <defs>
        <linearGradient id={id+'leaves'} x2=".35" y2="1">
          <stop stopColor="#918361"/><stop offset=".52" stopColor="#65604e"/><stop offset="1" stopColor="#45434a"/>
        </linearGradient>
        <linearGradient id={id+'bark'}>
          <stop stopColor="#98735a"/><stop offset=".38" stopColor="#694d45"/><stop offset="1" stopColor="#443641"/>
        </linearGradient>
        <path id={id+'sprig'} d="M0 0Q-10 1-10-5Q-4-6 0-2Q-3-10 2-12Q6-8 3-2Q8-7 12-4Q10 1 3 1Q9 4 7 8Q2 7 0 3Q-6 9-9 6Q-7 2 0 0"/>
        <g id={id+'bough'}>
          <path fill={`url(#${id}leaves)`} d="M-27 2Q-31-8-19-11Q-19-19-9-17Q-1-25 8-16Q22-18 22-7Q34-2 26 6Q25 15 11 12Q7 22-6 15Q-19 19-19 10Q-30 11-27 2"/>
          {[-24,-15,-6,5,16,24].map((x,i)=>
            <use key={x} href={'#'+id+'sprig'} transform={`translate(${x} ${9-Math.abs(x)*.28+i%3*3}) rotate(${i*59}) scale(.86)`}
              fill={i%2?'#504c46':'#595549'}/>)}
          <use href={'#'+id+'sprig'} transform="translate(-18 -9) rotate(23)" fill="#8a795a"/>
          <use href={'#'+id+'sprig'} transform="translate(-5 -16) scale(.82)" fill="#9e875f"/>
          <use href={'#'+id+'sprig'} transform="translate(11 -11) rotate(52)" fill="#817455"/>
          <use href={'#'+id+'sprig'} transform="translate(-21 1) scale(.62)" fill="#b39568" opacity=".7"/>
        </g>
        <linearGradient id={id+'sky'} x2="0" y2="1">
          <stop stopColor="var(--sky)"/><stop offset=".56" stopColor="var(--light)"/>
        </linearGradient>
        <radialGradient id={id+'glow'}>
          <stop stopColor="#ffeba6"/><stop offset="1" stopColor="#ffc676" stopOpacity="0"/>
        </radialGradient>
        <path id={id+'pine'} d="M0 0l-4 10 2-1-5 9 4-1-6 10h18l-6-10 4 1-5-9 2 1Z"/>
      </defs>
      <rect width="400" height="200" fill={`url(#${id}sky)`}/>
      <g className="journal-sun">
        <circle cx="129" cy="86" r="72" fill={`url(#${id}glow)`}/>
        <circle cx="129" cy="86" r="15" fill="#fff5cc"/>
      </g>
      <g fill="#fff6e5" opacity=".46">
        <path d="M-5 53Q20 52 33 42Q46 34 66 49Q80 46 92 54Z"/>
        <path d="M136 65Q160 64 176 57Q187 51 207 61L241 66Z"/>
      </g>
      <path fill="#aaa1ae" d="M0 87Q34 69 44 74T72 83Q84 79 95 85L129 100Q184 73 195 77L222 64L260 83Q288 68 300 73L400 96V130H0Z"/>
      <path fill="#817f97" d="M0 85Q64 89 109 105Q178 98 199 79L222 64Q224 82 265 100L400 70V129H0Z"/>
      <path fill="#eee6dc" d="M193 79L199 78L222 64L244 75L225 71L219 74L218 71L204 80Z"/>
      <path fill="#666e82" d="M0 88Q48 83 83 103Q176 113 242 91L300 98L400 87V132H0Z"/>
      <path fill="#97a1b0" d="M0 109H329V176H0Z"/>
      <path fill="#fbe1bf" opacity=".68" d="M106 110h46l-32 2 21 2-47 1 30-2zm9 9h49l-44 2 15 3-36-1zm-67 9h67l-37 2z"/>
      <path fill="#505663" d="M0 95Q31 108 63 112T90 118L0 126ZM400 96Q262 96 175 115Q167 117 208 119T215 124L146 134H400Z"/>
      <g fill="#414854">
        {[0,11,18,28,39,53,213,226,234,248,260].map((x,i)=>
          <use key={x} href={'#'+id+'pine'} transform={`translate(${x} ${x<60?112:111}) scale(${.45+(i*7%9)/12}) translate(0 -27)`}/>)}
      </g>
      <path fill="var(--hill)" d="M0 151Q125 150 211 126Q314 103 400 91V200H0Z"/>
      <path fill="#343944" opacity=".48" d="M0 154Q123 149 217 135L194 144L400 108V200H0Z"/>
      <g fill="#493b40">
        <path opacity=".36" d="M244 135Q271 124 306 117L389 105Q371 116 328 121L314 126Z"/>
        {branches.slice(0,5).map(([x,y,r,angle])=>
          <use key={x} href={'#'+id+'bough'} transform={`translate(${x} ${y}) rotate(${angle}) scale(${r})`}/>)}
        <path fill={`url(#${id}bark)`} d="M295 121Q325 108 307 86Q298 73 269 70L294 71L278 49Q295 68 314 76Q318 61 299 37L321 58L337 28Q325 60 327 79Q346 72 364 41L352 66L373 57Q306 96 343 111L361 115L331 114L337 118L319 115L310 120L312 116Z"/>
        <path fill="#b58362" opacity=".57" d="M308 114Q325 104 306 82Q331 102 308 114M295 69L315 78L316 82Z"/>
        {branches.slice(5).map(([x,y,r,angle])=>
          <use key={x} href={'#'+id+'bough'} transform={`translate(${x} ${y}) rotate(${angle}) scale(${r})`}/>)}
        <g transform="translate(248 109) rotate(-6)">
          <ellipse cx="29" cy="23" rx="32" ry="2.4" opacity=".4"/>
          <path d="M3-2h3l2 24H4ZM42-2h3l2 24h-4ZM1 14h4l-3 10h-3ZM39 14h4l-2 10h-4Z"/>
          <rect width="49" height="6" rx="1" fill="#845e4c"/>
          <rect y="7" width="49" height="5" rx="1" fill="#735044"/>
          <path fill="#ae805c" d="M0 12H49L45 15H-5Z"/>
          <path fill="#64463e" d="M-5 15H45V18H-5Z"/>
          <path fill="#d8a574" opacity=".7" d="M0 0H48L2 1.5ZM0 7H39L0 8ZM-5 15H44L-4 16Z"/>
          <path fill="#593f39" d="M1 3Q9 2 24 4L12 4ZM34 9L48 8V10Z"/>
        </g>
        <path stroke="#302934" d="M281 70v17"/>
        <path d="M275 88l6-5 6 5-2 12h-8Z"/>
        <path fill="#ffd88a" d="M277 89h8l-1 9h-6Z"/>
        <circle cx="281" cy="94" r="16" opacity=".65" fill={`url(#${id}glow)`}/>
      </g>
    </svg>
    {mood<2 && <i className="journal-rain"/>}
    {mood>2 && <i className="journal-pollen"/>}
  </div>;
}
