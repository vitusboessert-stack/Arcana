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
    </defs>
    {eaves.map(([x,y,scale]) => <g key={x} transform={`translate(${x} ${y}) scale(${scale})`}>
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
