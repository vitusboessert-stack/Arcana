import { useId } from 'react';
import type { AtmosphereState } from '../engine/atmosphere';

const windPatches = [
  { x: 25, y: 1, width: 140, height: 45, origin: '98px 59px' },
  { x: 169, y: 7, width: 52, height: 48, origin: '191px 58px' },
  { x: 361, y: 70, width: 26, height: 47, origin: '373px 119px' },
  { x: 350, y: 291, width: 38, height: 52, origin: '369px 345px' },
  { x: 154, y: 449, width: 57, height: 69, origin: '181px 519px' },
];
const lanterns = [[52, 375], [168, 375], [273, 72], [249, 114], [45, 227], [137, 226]];

export function EstateAmbience({ art, atmosphere }: { art: string; atmosphere: AtmosphereState }) {
  const id = useId();
  const winter = atmosphere.season === 'christmas' || atmosphere.weather === 'snow';

  return (
    <svg className="estate-map-image" viewBox="0 0 390 585" preserveAspectRatio="none"
      data-phase={atmosphere.timePhase} aria-hidden="true">
      <defs>
        <image id={id + '-terrain'} href={art} width="390" height="585" />
        {windPatches.map(({ x, y, width, height }, index) => (
          <clipPath id={id + '-wind-' + index} key={x}>
            <rect x={x} y={y} width={width} height={height} />
          </clipPath>
        ))}
        <clipPath id={id + '-dummy'}>
          <rect x="69" y="324" width="32" height="31" />
        </clipPath>
        <clipPath id={id + '-water'}>
          <path d="M75 527h43v16h5v23h16v6h-15v5H71v-11h7v-21h-3z" />
        </clipPath>
        <radialGradient id={id + '-glow'}>
          <stop stopColor="#ffdc89" stopOpacity=".48" />
          <stop offset="1" stopColor="#ffab49" stopOpacity="0" />
        </radialGradient>
      </defs>

      <g className="estate-terrain">
        <use href={'#' + id + '-terrain'} />
        {windPatches.map(({ x, origin }, index) => (
          <g clipPath={`url(#${id}-wind-${index})`} key={x}>
            <use href={'#' + id + '-terrain'} className="estate-tree-sway"
              style={{ transformOrigin: origin, animationDelay: `-${index * 1.3}s` }} />
          </g>
        ))}
        <g clipPath={`url(#${id}-dummy)`}>
          <use href={'#' + id + '-terrain'} className="estate-dummy-sway" />
        </g>
        {winter && (
          <g shapeRendering="crispEdges">
            <path fill="#aec8dd" d="M253 52h12v-4h39v4h13v3h-18v-2h-34v3h-12zM304 35h15v3h-15zM87 157h20v5h-20zM72 173h10v3H72zM112 171h11v4h-11zM269 199h8v-4h9v-5h7v4h-4v5h-9v4h-11zM158 493h9v-5h7v-6h5v6h-5v7h-7v3h-9zM24 147h12v3H24zM350 152h13v3h-13zM210 499h12v4h-12z" />
            <path fill="#e0edf5" d="M263 48h39v2h-39zM304 35h15v2h-15zM87 157h20v2h-20zM15 560h13v2H15zM177 484h3v3h-3z" />
          </g>
        )}
      </g>

      <g className="estate-water" clipPath={`url(#${id}-water)`} shapeRendering="crispEdges">
        {Array.from({ length: 10 }, (_, index) => (
          <rect key={index} x={78 + index * 4} y={503 + (index * 11) % 31}
            width={index % 3 === 0 ? 2 : 1} height={7 + (index * 5) % 13} fill="#b9ebf5"
            className="estate-water-strand" style={{ animationDelay: `-${index * .17}s` }} />
        ))}
        <path className="estate-water-foam" fill="#d0f0f3" d="M78 568h9v-3h4v3h12v2h9v2H91v-2H78zm27 6h13v2h-13zm15-7h9v2h-9z" />
      </g>

      <g shapeRendering="crispEdges" fill="#c4c6cf">
        {Array.from({ length: 5 }, (_, index) => (
          <path key={index} className="estate-chimney-smoke" d="M307 32h3v-2h4v2h3v4h-3v2h-6v-2h-2v-3h1z"
            style={{ animationDelay: `-${index * 1.3}s` }} />
        ))}
      </g>

      <g className="estate-lanterns" data-lit={atmosphere.litWindows}>
        {lanterns.map(([x, y], index) => (
          <g key={x} className="estate-lantern" style={{ animationDelay: `-${index * .43}s` }}>
            <circle cx={x} cy={y} r={index < 2 ? 11 : 9} fill={`url(#${id}-glow)`} />
            <rect x={x - 1} y={y - 2} width="2" height="4" fill="#ffe5aa" shapeRendering="crispEdges" />
          </g>
        ))}
      </g>

      {winter && (
        <g shapeRendering="crispEdges" fill="#e5edf8">
          {Array.from({ length: 28 }, (_, index) => (
            <rect key={index} className="estate-snow-flake" x={(index * 97 + 13) % 390}
              y={(index * 83 + 20) % 585} width={index % 4 === 0 ? 2 : 1} height={index % 4 === 0 ? 2 : 1}
              style={{ animationDelay: `-${index * .64}s`, animationDuration: `${8 + (index % 5) * 1.4}s` }} />
          ))}
        </g>
      )}
    </svg>
  );
}
