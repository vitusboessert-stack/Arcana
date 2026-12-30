import { useId } from 'react';

// Position, scale and tilt of each leafy bough.
const branches = [
  [268,54,.78,-18],[291,43,1.02,7],[309,25,.93,-12],[343,24,1.04,12],
  [369,43,.82,21],[351,60,.98,-8],[321,49,.84,-20],[286,63,.64,15],
];

export function JournalLandscape({mood=2, miniature=false, panoramic=false}:{mood?:number; miniature?:boolean; panoramic?:boolean}) {
  const id = useId().replace(/:/g,'');
  return <div className="journal-land" data-mood={mood} aria-hidden>
    <svg viewBox={miniature ? '177 0 166 200' : panoramic ? '0 -152 400 352' : '0 0 400 200'} preserveAspectRatio="xMaxYMin slice">
      <defs>
        <linearGradient id={id+'leaves'} x2=".35" y2="1">
          <stop stopColor="var(--crown)"/><stop offset=".52" stopColor="#65604e"/><stop offset="1" stopColor="#45434a"/>
        </linearGradient>
        <radialGradient id={id+'meadow'} cx=".42" cy=".15" r=".78">
          <stop stopColor="#efc684" stopOpacity=".6"/>
          <stop offset=".53" stopColor="#857456" stopOpacity=".36"/>
          <stop offset="1" stopColor="#35363a" stopOpacity=".88"/>
        </radialGradient>
        <linearGradient id={id+'bark'} x1=".36" x2=".6" y1=".65" y2=".54">
          <stop stopColor="#98735a"/><stop offset=".38" stopColor="#694d45"/><stop offset="1" stopColor="#443641"/>
        </linearGradient>
        <path id={id+'sprig'} d="M0 0Q-10 1-10-5Q-4-6 0-2Q-3-10 2-12Q6-8 3-2Q8-7 12-4Q10 1 3 1Q9 4 7 8Q2 7 0 3Q-6 9-9 6Q-7 2 0 0"/>
        <g id={id+'bough'}>
          <path fill={`url(#${id}leaves)`} d="M-27 2Q-31-8-19-11Q-19-19-9-17Q-1-25 8-16Q22-18 22-7Q34-2 26 6Q25 15 11 12Q7 22-6 15Q-19 19-19 10Q-30 11-27 2"/>
          {[-24,-15,-6,5,16,24].map((x,i)=>
            <use key={x} href={'#'+id+'sprig'} transform={`translate(${x} ${9-Math.abs(x)*.28+i%3*3}) rotate(${i*59}) scale(.86)`}
              fill={i%2?'#504c46':'#595549'}/>)}
          <use href={'#'+id+'sprig'} transform="translate(-18 -9) rotate(23)" fill="#8a795a"/>
          <use href={'#'+id+'sprig'} transform="translate(-5 -16) scale(.82)" fill="var(--crown)"/>
          <use href={'#'+id+'sprig'} transform="translate(11 -11) rotate(52)" fill="#817455"/>
          <use href={'#'+id+'sprig'} transform="translate(-21 1) scale(.62)" fill="var(--crown)" opacity=".7"/>
        </g>
        <linearGradient id={id+'sky'} x2="0" y2="1">
          <stop stopColor="var(--sky)"/><stop offset={panoramic ? ".75" : ".56"} stopColor="var(--light)"/>
        </linearGradient>
        <radialGradient id={id+'glow'}>
          <stop stopColor="#ffeba6"/><stop offset="1" stopColor="#ffc676" stopOpacity="0"/>
        </radialGradient>
        <path id={id+'pine'} d="M0 0l-4 10 2-1-5 9 4-1-6 10h18l-6-10 4 1-5-9 2 1Z"/>
      </defs>
      <rect width="400" y={panoramic ? -152 : 0} height={panoramic ? 352 : 200} fill={`url(#${id}sky)`}/>
      {mood < 2 && <g fill={mood===0?'#202845':'#d0dae1'} opacity=".54">
        <path d="M0 20Q30 9 61 14Q85-12 125 6Q174 0 196 27L0 35Z"/>
        <path d="M142 49Q165 30 199 36Q232 12 278 31L343 49Z"/>
      </g>}
      {mood===4 && <path fill="#ffb37c" opacity=".24" d="M129 64L0-72V-28ZM129 64L248-152H195ZM129 64L48-152H12Z"/>}
      <g className="journal-sun" transform={mood===3?'translate(0 -48)':mood===4?'translate(0 -22)':undefined}>
        <circle cx="129" cy="86" r="72" fill={`url(#${id}glow)`}/>
        <circle cx="129" cy="86" r={mood===4?23:15} fill="#fff5cc"/>
      </g>
      <g fill="#fff6e5" opacity=".46">
        <path d="M-5 53Q20 52 33 42Q46 34 66 49Q80 46 92 54Z"/>
        <path d="M136 65Q160 64 176 57Q187 51 207 61L241 66Z"/>
      </g>
      <path fill="#a19aa8" d="M0 87C46 62 45 82 78 81S112 101 136 95Q170 81 193 76C207 72 214 64 222 64S250 80 263 80C283 80 285 66 319 76L400 96V130H0Z"/>
      <path fill="var(--ridge)" d="M0 86C62 87 95 109 127 102S199 82 219 65Q223 63 226 68Q238 86 266 96C308 87 359 74 400 70V129H0Z"/>
      <path fill="#e4dcd6" opacity=".72" d="M197 77C207 72 216 64 222 64Q227 64 242 73Q231 71 226 70C219 68 219 74 214 73Q209 73 197 77Z"/>
      <path fill="#676b7e" d="M0 88C58 84 67 104 109 105C181 106 214 91 242 92S289 104 400 87V132H0Z"/>
      <path fill="var(--lake)" d="M0 109H329V176H0Z"/>
      <path fill={mood<2?"#c3d6ee":"#fbe1bf"} opacity={mood===0 ? .18 : .68} d="M106 110h46l-32 2 21 2-47 1 30-2zm9 9h49l-44 2 15 3-36-1zm-67 9h67l-37 2z"/>
      {mood===1 && <path fill="#d9e4e9" opacity=".45" d="M0 94Q100 105 240 96L330 105H0ZM70 113L240 108L260 112Z"/>}
      {mood===3 && <path stroke="#415467" strokeWidth="1.5" fill="none" d="M61 24q5-2 9 3q3-5 9-5M88 15q4-2 7 2q2-4 7-4"/>}
      <path fill="#505663" d="M0 95Q31 108 63 112T90 118L0 126ZM400 96Q272 96 190 110Q175 112 197 114L235 117L270 123H400Z"/>
      <g fill="#414854">
        {[0,11,18,28,39,53,213,226,234,248,260].map((x,i)=>
          <use key={x} href={'#'+id+'pine'} transform={`translate(${x} ${x<60?112:111}) scale(${.45+(i*7%9)/12}) translate(0 -27)`}/>)}
      </g>
      <path fill="var(--hill)" d="M0 151Q125 150 211 126Q314 103 400 91V200H0Z"/>
      <path fill={`url(#${id}meadow)`} d="M0 151Q125 150 211 126Q314 103 400 91V200H0Z"/>
      <path fill="#e8bc81" opacity=".26" d="M62 158Q140 138 242 131Q179 136 168 144L202 143Q144 145 62 158"/>
      <path fill="#494638" opacity=".35" d="M0 173Q77 150 180 155Q240 132 400 116V200H0Z"/>
      <path fill="#38383e" opacity=".36" d="M0 163Q62 154 114 173Q224 156 400 141V200H0Z"/>
      <g fill="#56513d" opacity=".55">
        {[[72,153],[85,152],[208,131],[221,145],[296,132],[366,112],[371,111],[338,126],[113,158]].map(([x,y])=>
          <path key={x} transform={`translate(${x} ${y})`} d="M0 1L-4-2L0-1L1-5L3-1L7-4L5 0Z"/>)}
      </g>
      <g fill="#493b40">
        <path opacity=".36" d="M244 135Q271 124 306 117L389 105Q371 116 328 121L314 126Z"/>
        {branches.slice(0,5).map(([x,y,r,angle])=>
          <use key={x} href={'#'+id+'bough'} transform={`translate(${x} ${y}) rotate(${angle}) scale(${r})`}/>)}
        <path fill={`url(#${id}bark)`} d="M294 121Q317 113 310 92Q305 78 295 76Q275 73 270 63Q275 68 291 69L281 48Q292 68 311 74Q314 60 302 41Q315 53 319 61Q332 48 334 30Q336 46 325 65Q322 73 327 80Q346 71 363 40L353 64L374 55Q361 68 347 72Q324 83 329 101Q331 111 353 114Q338 113 325 116L317 119L318 116Q310 119 294 121Z"/>
        <path fill="#b47e5b" opacity=".57" d="M278 69Q301 73 309 82Q314 88 315 101Q309 81 295 77ZM299 119Q317 111 313 97Q321 112 299 119"/>
        <path fill="#48373c" opacity=".64" d="M319 116Q327 103 321 91Q324 81 351 69Q320 88 333 108L342 113Q326 110 319 116"/>
        <path fill="#63473d" d="M311 118Q319 111 318 104Q322 112 311 118M320 84Q311 73 318 61Q316 73 320 84"/>
        {branches.slice(5).map(([x,y,r,angle])=>
          <use key={x} href={'#'+id+'bough'} transform={`translate(${x} ${y}) rotate(${angle}) scale(${r})`}/>)}
        {/* Seen from behind the right-hand end. The seat projects toward the lake. */}
        <g transform="translate(231 104)">
          <path fill="#3d3340" opacity=".38" d="M1 28L41 18L82 20L31 35L12 34Z"/>
          <path fill="#45373a" d="M2 16H5L4 29H1ZM40 9H43V21H40ZM12 20L16 19L17 34H13ZM54 12H57L59 25H55Z"/>
          <path fill="#b3825e" d="M0 16L42 8L57 13L14 22Z"/>
          <path stroke="#725044" strokeWidth=".85" d="M5 18L47 10M9 20L52 11.5"/>
          <path fill="#634639" d="M0 16L14 22L57 13V16L14 25L0 19Z"/>
          <path fill="#946b50" d="M0 16L14 22V25L0 19Z"/>
          <path fill="#503a37" d="M12 8L60 0L59 5L12 13ZM11 15L59 7L58 11L11 20Z"/>
          <path fill="#88604a" d="M12 8L60 0L59 3L12 11ZM11 15L59 7L58 9L11 18Z"/>
          <path stroke="#d9ae81" strokeWidth=".8" d="M12 8L60 0M11 15L59 7M0 16L14 22"/>
          <path fill="#403339" d="M13 23L17 4L21 3L16 23ZM53 15L57-2L60-3L56 16Z"/>
          <path fill="#a57958" d="M13 22L17 4L18 4L14 22ZM53 14L57-2H58L54 14Z"/>
          <path fill="none" stroke="#514041" strokeWidth="1.7" strokeLinejoin="round" d="M3 17V10L15 15M43 8V3L55 7"/>
          <path fill="#cfaa7f" d="M1 10L3 9L16 14L14 15Z"/>
          <g fill="#bc9770">
            <circle cx="18" cy="9" r=".78"/><circle cx="16.5" cy="16" r=".78"/>
            <circle cx="57" cy="3" r=".72"/><circle cx="55.5" cy="9" r=".72"/>
          </g>
        </g>
        <path stroke="#302934" d="M281 70v17"/>
        <path d="M275 88l6-5 6 5-2 12h-8Z"/>
        <path fill="#ffd88a" d="M277 89h8l-1 9h-6Z"/>
        <circle cx="281" cy="94" r="16" opacity=".65" fill={`url(#${id}glow)`}/>
      </g>
    </svg>
    {!miniature && mood<2 && <i className="journal-rain"/>}
    {!miniature && mood>2 && <i className="journal-pollen"/>}
  </div>;
}
