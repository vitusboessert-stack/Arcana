import { useId } from 'react';

// Coordinates follow village.webp as it stretches with the town.
const fires = [[355,210,7], [471,210,7], [396,634,13], [52,627,9], [151,627,9]];
const windows = [[153,299], [185,394], [437,429], [75,466], [199,596], [159,795], [409,876]];
const chimneys = [[90,216], [173,344], [458,473], [215,656]];

export function VillageEffects() {
  const id = useId();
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
    </defs>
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
  </svg>;
}
