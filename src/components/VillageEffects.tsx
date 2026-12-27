import { useId } from 'react';
import { useReducedMotion } from 'motion/react';

// Coordinates follow village.webp as it stretches with the town.
const fires = [[355,210,7], [471,210,7], [396,634,13], [52,627,9], [151,627,9]];
const windows = [[153,299], [185,394], [437,429], [75,466], [199,596], [159,795], [409,876]];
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

export function VillageEffects() {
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
      <radialGradient id={id+'-smoke'}>
        <stop stopColor="#ede3fc" />
        <stop offset="1" stopColor="#ede3fc" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={id+'-ice'}>
        <stop stopColor="#faf4ff"/><stop offset="1" stopColor="#9699cc"/>
      </linearGradient>
      <linearGradient id={id+'-cloth'}>
        <stop stopColor="#40284e"/><stop offset=".48" stopColor="#915b81"/>
        <stop offset=".8" stopColor="#583861"/><stop offset="1" stopColor="#805678"/>
      </linearGradient>
    </defs>
    {eaves.map(([x,y,scale]) => <g key={x} transform={`translate(${x} ${y}) scale(${scale})`}>
      <path fill="#ccc1eb" d="M0 0Q5-3 12 0Q22-2 27 1L23 3L5 2Z"/>
      {[0,6,11,19,23].map((dx,i) => <path key={dx} fill={'url(#'+id+'-ice)'}
        d={`M${dx} 0h4l-2 ${[9,16,7,12,5][i]}Z`}/>)}
    </g>)}
    <g transform="translate(168 63)">
      <path stroke="#4d3449" strokeWidth="2.6" d="M0 -3V29"/>
      <circle cy="-3" r="3" fill="#edbe80"/>
      <g className="v-pennant">
        <path fill={'url(#'+id+'-cloth)'} stroke="#cf936f" strokeWidth="1.2"
          d="M0 0Q-12 -5 -24 0T-52 0L-42 11 -52 22Q-37 27 -24 22T0 22Z">
          {!reduceMotion && <animate attributeName="d" dur="4.8s" repeatCount="indefinite" calcMode="spline"
            keySplines=".42 0 .58 1;.42 0 .58 1;.42 0 .58 1;.42 0 .58 1"
            values="M0 0Q-12 -5 -24 0T-52 0L-42 11 -52 22Q-37 27 -24 22T0 22Z;
                    M0 0Q-12 1 -24 -2T-50 3L-41 14 -50 25Q-37 17 -24 20T0 22Z;
                    M0 0Q-12 5 -24 0T-52 0L-42 11 -52 22Q-37 17 -24 22T0 22Z;
                    M0 0Q-12 -1 -24 2T-51 -3L-40 8 -51 19Q-37 27 -24 24T0 22Z;
                    M0 0Q-12 -5 -24 0T-52 0L-42 11 -52 22Q-37 27 -24 22T0 22Z"/>}
        </path>
        <path fill="#f9cf90" d="M-14 4l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/>
      </g>
    </g>
    {chimneys.map(([x,y], i) => <g key={x} transform={`translate(${x} ${y})`}>
      {[0,1,2,3].map(n => <circle key={n} className="v-smoke" r="9" fill={'url(#'+id+'-smoke)'}
        style={{ animationDelay: -(n*1.4+i*.85)+'s' }} />)}
    </g>)}
    {windows.map(([x,y], i) => <ellipse key={x} cx={x} cy={y} rx="15" ry="19"
      className="v-shimmer" fill={glow} style={{ animationDelay: -i*1.3+'s' }} />)}
    {fires.map(([x,y,size], i) => <g key={x} transform={`translate(${x} ${y}) scale(${size/10})`}>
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
    {snowfall}
  </svg>;
}
