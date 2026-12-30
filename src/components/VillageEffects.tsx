import { useId } from 'react';
import { useReducedMotion } from 'motion/react';

// Coordinates follow village.webp as it stretches with the town.
const fires = [[355,210,7], [471,210,7], [396,634,13], [52,627,9], [151,627,9]];
// Center and dimensions of the lit panes in the underlying illustration.
// Measured in the same 400 × 800 space as the walking paths, in lighting order.
const windows = [
  [158,477,9,11], [350,343,10,12], [52,239,12,14], [127,636,11,16],
  [188,446,7,9], [327,701,15,18], [122,239,10,12], [60,373,10,13],
  [290,593,7,9], [174,296,6,7], [351,255,7,9], [92,567,7,8],
];
const chimneys = [[90,216], [173,344], [458,473], [215,656]];

const eaves = [[142,279,1], [56,394,.72], [390,381,.63], [459,577,1.08], [245,731,1.16], [374,844,.92]];

// Repeat one half-height tile so the seam stays outside the viewport.
const snowfall = [18, 12, 8].map((seconds, layer) => (
  <g key={seconds} className="v-snow" style={{animationDuration: seconds+'s'}} fill="#faf6ff">
    {[-500, 0, 500].map(offset => (
      <g key={offset} transform={`translate(0 ${offset})`}>
        {Array.from({length: 22 - layer * 5}, (_, i) => (
          <circle key={i} cx={(i*197 + layer*91) % 546 - 23}
            cy={(i*133 + i*i*17 + layer*57) % 500}
            r={.95 + layer*.48 + (i%3)*.17} opacity={.36 + (i%5)*.1}/>
        ))}
      </g>
    ))}
  </g>
));

// Sample a travelling wave once. The pole stays fixed and both hems move together.
const pennantFrames = Array.from({length: 49}, (_, frame) => {
  const phase = (frame % 48) * Math.PI / 24;
  const y = (x: number) => (x / 52) * (4.5 * Math.sin(phase - x * .12)
    + .85 * Math.sin(2 * phase - x * .19));
  const point = (x: number, offset: number) => `${-x} ${(offset + y(x)).toFixed(2)}`;
  const hem = (start: number, step: number, offset: number) =>
    Array.from({length: 8}, (_, i) => {
      const x = start + i * step;
      const control = 2 * y(x + step / 2) - (y(x) + y(x + step)) / 2;
      return `Q${-x - step / 2} ${(offset + control).toFixed(2)} ${point(x + step, offset)}`;
    }).join('');
  return `M0 0${hem(0, 6.5, 0)}L${point(42, 11)}L${point(52, 22)}${hem(52, -6.5, 22)}Z`;
});

export function VillageEffects({season,weather,town}:{season:string;weather:string;town:string}) {
  const winter = season === 'winter';
  const id = useId();
  const reduceMotion = useReducedMotion();
  const glow = 'url(#' + id + '-light)';
  return <svg className="v-effects" viewBox="0 0 500 1000" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <radialGradient id={id+'-light'}>
        <stop stopColor="#fff9bd" />
        <stop offset=".38" stopColor="#ffb645" stopOpacity=".65" />
        <stop offset="1" stopColor="#ff942e" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={id+'-bough'}>
        <stop stopColor="white"/>
        <stop offset=".45" stopColor="white" stopOpacity=".85"/>
        <stop offset="1" stopColor="white" stopOpacity="0"/>
      </radialGradient>
      <radialGradient id={id+'-smoke'}>
        <stop stopColor="#ede3fc" />
        <stop offset="1" stopColor="#ede3fc" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={id+'-ice'}>
        <stop stopColor="#faf4ff"/><stop offset="1" stopColor="#9699cc"/>
      </linearGradient>
    </defs>
    {!reduceMotion && [[179,163],[321,173],[20,261],[18,348],[16,595]].map(([x,y],i)=>
      <g key={y}>
        <mask id={id+'-tip'+i} maskUnits="userSpaceOnUse" x={x-19} y={y-9} width="38" height="54">
          <ellipse cx={x} cy={y+18} rx="19" ry="27" fill={'url(#'+id+'-bough)'}/>
        </mask>
        <image className="v-tip" href={town} width="500" height="1000" preserveAspectRatio="none"
          mask={`url(#${id}-tip${i})`} style={{transformOrigin:x+'px '+(y+42)+'px', animationDelay:-i*1.7+'s'}}/>
      </g>)}
    {!winter && <g className="v-gardens">
      {[[19,329],[198,331],[347,344],[468,490],[23,488],[230,639],[301,659],[95,757],[339,783],[264,888],[107,938],[391,949]].map(([x,y],i)=>
        <g key={x} transform={`translate(${x} ${y}) scale(${i < 5 ? .72 : 1})`}>
          <ellipse rx="29" ry="5" fill="#281d36" opacity=".32"/>
          <path d="M-26 0Q-30-14-16-12Q-8-30 5-16Q20-23 21-10Q31-10 27 0Q3 5-26 0" fill="currentColor"/>
          <path d="M-26-5Q-23-17-15-11Q-7-29 5-15Q17-22 21-10Q13-15 5-9Q0-15-10-9Z" fill="#ffeaa6" opacity=".19"/>
          {season==='spring' && <path d="M-16-8h4m6-6h4m12 3h4m-11 4h3" stroke="#ffc7d5" strokeWidth="3" strokeLinecap="round"/>}
        </g>)}
    </g>}
    {winter && <g fill="#382343" opacity=".36">
      {Array.from({length:23},(_,i)=><ellipse key={i} cx={173+i*8} cy={882+Math.sin(i*.15)*18+(i%2)*6}
        rx="3" ry="1.65"/>)}
    </g>}
    <g className="v-reflections" fill={glow}>
      {[[52,658],[151,658],[396,660],[423,925],[154,916],[355,243],[471,243]].map(([x,y])=>
        <ellipse key={x} cx={x} cy={y} rx="54" ry="13"/>)}
    </g>
    {winter && eaves.map(([x,y,scale]) => <g key={x} transform={`translate(${x} ${y}) scale(${scale})`}>
      <path fill="#ccc1eb" d="M0 0Q5-3 12 0Q22-2 27 1L23 3L5 2Z"/>
      {[0,6,11,19,23].map((dx,i) => <path key={dx} fill={'url(#'+id+'-ice)'}
        d={`M${dx} 0h4l-2 ${[9,16,7,12,5][i]}Z`}/>)}
    </g>)}
    <g transform="translate(70 749)">
      <path stroke="#67454a" strokeWidth="3" strokeLinecap="round" d="M0 -2V40"/>
      <g className="v-pennant">
        <path fill="#955c92" d={pennantFrames[0]}>
          {!reduceMotion && <animate attributeName="d" dur="2.8s" repeatCount="indefinite"
            calcMode="linear" values={pennantFrames.join(';')}/>}
        </path>
      </g>
    </g>
    {chimneys.map(([x,y], i) => <g key={x} transform={`translate(${x} ${y})`}>
      {[0,1,2,3].map(n => <circle key={n} className="v-smoke" r="9" fill={'url(#'+id+'-smoke)'}
        style={{ animationDelay: -(n*1.4+i*.85)+'s' }} />)}
    </g>)}
    <g transform="scale(1.25)">
    {windows.map(([x,y,w,h],i)=><g key={x} style={{animationDelay:(.5+i*1.7)+'s'}}>
      <rect x={x-w/2} y={y-h/2} width={w} height={h} rx="1" fill="#473349" className="v-pane" style={{animationDelay:'inherit'}}/>
      <ellipse cx={x} cy={y} rx="15" ry="19" className="v-shimmer" fill={glow} style={{animationDelay:'inherit'}}/>
    </g>)}
    </g>
    {fires.map(([x,y,size], i) => <g key={x} transform={`translate(${x} ${y}) scale(${size/10})`}>
      <circle className="v-firelight" cy="-9" r="62" fill={glow}/>
      <circle cy="-9" r="25" fill={glow} opacity=".32"/>
      <g className="v-flame" style={{ animationDelay: -i*1.71+'s' }}>
        <path fill="#fff3a0" d="M-5 0 Q-9 -5 -4 -12 L-3 -7 Q2 -12 0 -19 Q11 -7 5 0Z"/>
      </g>
    </g>)}
    <g transform="translate(281 294)">
      <g className="v-star">
        <circle r="32" fill={glow}/>
        <path fill="#fffde5" d="M0 -18 L2 -2 L16 0 L2 2 L0 18 L-2 2 L-16 0 L-2 -2Z"/>
      </g>
    </g>
    {weather==='snow' && snowfall}
    {weather==='mist' && <ellipse cx="246" cy="415" rx="580" ry="360" opacity=".24" fill={'url(#'+id+'-smoke)'}/>}
    {weather==='rain' && <g stroke="#d2deef" opacity=".45">
      {Array.from({length:80},(_,i)=><path key={i} className="v-rain" style={{animationDelay:-i*.129+'s'}} d={`M${i*73%540} -12l-2 10`}/>)}
    </g>}
    {!winter && weather!=='rain' && <g fill={season==='autumn'?'#ed9953':season==='spring'?'#ffd1e3':'#ffea9c'}>
      {Array.from({length:18},(_,i)=><ellipse key={i} className="v-leaf" cx={i*137%500} cy="-4" rx={season==='summer'?1.6:3.6} ry="1.8"
        style={{animationDelay:-i*2.32+'s',animationDuration:(weather==='breeze'?9:17)+i%5+'s'}}/>)}
    </g>}
  </svg>;
}
