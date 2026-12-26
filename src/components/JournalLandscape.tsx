import { useId } from 'react';

const branches = [[292,64,26],[332,61,31],[359,51,23],[274,53,17],[305,36,28],[345,31,26],[323,20,20]];

export function JournalLandscape({mood=2}:{mood?:number}) {
  const id = useId().replace(/:/g,'');
  return <div className="journal-land" data-mood={mood} aria-hidden>
    <svg viewBox="0 0 400 200" preserveAspectRatio="none">
      <defs>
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
      <g fill="#392e35">
        <path d="M298 121Q327 110 307 83L279 57L313 78L305 43L323 78L351 48L330 82L363 67Q307 100 344 114L326 113L317 119L315 115Z"/>
        {branches.map(([x,y,r],i)=><g key={x} transform={`translate(${x} ${y}) scale(${r/25})`}>
          <path fill="#434348" d="M-26 1Q-32-10-19-16Q-16-27-5-25Q8-33 14-19Q27-19 26-6Q36 6 22 14Q20 25 8 22Q-3 32-13 20Q-30 23-26 1Z"/>
          <path fill={i%2?'#55574c':'#606052'} d="M-26 1Q-32-10-19-16Q-16-27-5-25Q8-33 14-19Q27-19 26-6Q22 4 12 1Q4 10-5 5Q-20 17-26 1Z"/>
          <path fill="#979064" opacity=".45" d="M-27-8Q-25-15-19-16Q-16-27-5-25Q8-33 14-19Q4-22 0-15Q-10-18-14-9Z"/>
        </g>)}
        <g transform="translate(250 111) rotate(-6)">
          <path d="M0 0h47v5H0zm0 7h47v4H0zm-3 6h51v3H-3zM2-2h3v24H2zm39 0h3v24h-3z"/>
          <path stroke="#d19d75" d="M0 0h47M-3 13h51"/>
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
