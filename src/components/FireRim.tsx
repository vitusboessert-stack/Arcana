import { useId, type ReactNode } from 'react';

// Reuse the animated silhouette, including the equipped headgear.
export function FireRim({children, pet=false}:{children:ReactNode;pet?:boolean}) {
  const id=useId();
  const size=pet?32:330;
  const headroom = pet ? 0 : 48;
  return <g>
    <defs>
      <linearGradient id={id+'heat'} gradientUnits="userSpaceOnUse" x1={pet?1:135} x2={pet?17:183}>
        <stop stopColor="#ffb059" stopOpacity={pet ? .31:0}/>
        <stop offset="1" stopColor="#ff9844" stopOpacity={pet?0:.35}/>
      </linearGradient>
      <mask id={id+'edge'} style={{maskType:'alpha'}}><use href={'#'+id}/></mask>
    </defs>
    <g id={id}>{children}</g>
    <rect className="fire-rim" y={-headroom} width={size} height={size + headroom} fill={'url(#'+id+'heat)'} mask={'url(#'+id+'edge)'}/>
  </g>;
}
