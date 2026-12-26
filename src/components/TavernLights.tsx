import { useId } from 'react';

export function TavernLights() {
  const id = useId();
  return <svg className="v-effects inn-light" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
    <defs><radialGradient id={id}>
      <stop stopColor="#fff5bc"/><stop offset="1" stopColor="#ffa534" stopOpacity="0"/>
    </radialGradient></defs>
    {[[570,253,86],[503,455,56],[853,397,57],[172,623,35],[263,701,40],[605,580,35],
      [44,538,12],[85,554,11],[139,571,10],[429,551,9],[482,547,10],[975,678,100]].map(([x,y,r],i) =>
      <circle key={x} cx={x} cy={y} r={r} fill={'url(#'+id+')'} style={{animationDelay:-i*1.3+'s'}}/>)}
    {[[172,630,5],[263,710,6],[605,588,5],[949,694,16],[970,694,25],[988,694,19]].map(([x,y,r],i) =>
      <g key={x} transform={`translate(${x} ${y}) scale(${r})`}>
        <path className="v-flame" fill="#fff4ac" style={{animationDelay:-i*1.4+'s'}}
          d="M-.45 0 Q-1 -1 0 -2.8 Q0 -2 .45 -1.3 Q1 -.4 .45 0Z"/>
      </g>)}
  </svg>;
}
