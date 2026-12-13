import { useId, type CSSProperties } from 'react';
import type { AtmosphereState } from '../engine/atmosphere';
import { usePixelatedSrc } from './PixelatedImage';

const windPatches = [
  { x: 25, y: 1, width: 140, height: 45, kind: 'tree' },
  { x: 169, y: 7, width: 52, height: 48, kind: 'tree' },
  { x: 361, y: 70, width: 26, height: 47, kind: 'tree' },
  { x: 350, y: 291, width: 38, height: 52, kind: 'tree' },
  { x: 154, y: 449, width: 57, height: 69, kind: 'tree' },
  { x: 48, y: 306, width: 20, height: 33, kind: 'banner' },
  { x: 149, y: 309, width: 18, height: 33, kind: 'banner' },
  { x: 69, y: 324, width: 32, height: 31, kind: 'dummy' },
] as const;
const lanterns = [[52, 375], [168, 375], [273, 72], [249, 114], [45, 227], [137, 226]];
const snowTiles = [18, 12].map((count, layer) =>
  Array.from({ length: count }, (_, index) => {
    const x = (index * 97 + layer * 43 + 13) % 388;
    const y = (index * 83 + layer * 27 + 20) % 583;
    const size = layer === 0 && index % 4 === 0 ? 2 : 1;
    return `M${x} ${y}h${size}v${size}h-${size}z`;
  }).join(''),
);

function bounds(x: number, y: number, width: number, height: number): CSSProperties {
  return {
    left: `${x / 3.9}%`,
    top: `${y / 5.85}%`,
    width: `${width / 3.9}%`,
    height: `${height / 5.85}%`,
  };
}

export function EstateAmbience({ art, atmosphere }: { art: string; atmosphere: AtmosphereState }) {
  const id = useId();
  const pixArt = usePixelatedSrc(art, 98, 147);
  const winter = atmosphere.season === 'christmas' || atmosphere.weather === 'snow';

  return (
    <div className="estate-map-image" data-phase={atmosphere.timePhase} aria-hidden="true">
      <img className="estate-terrain" src={pixArt} alt="" draggable={false} style={{ imageRendering: 'pixelated' }} />
      {windPatches.map(({ x, y, width, height, kind }, index) => (
        <div className="estate-wind-patch" key={x} style={bounds(x, y, width, height)}>
          <div className={`estate-wind-sprite estate-${kind}-sway`} style={{ inset: `${-200 / height}% ${-300 / width}%`, animationDelay: `-${index * .83}s` }}>
            <svg className="estate-terrain" viewBox={`${x - 3} ${y - 2} ${width + 6} ${height + 4}`}
              preserveAspectRatio="none" shapeRendering="crispEdges">
              <image href={pixArt} width="390" height="585" style={{ imageRendering: 'pixelated' }} />
            </svg>
          </div>
        </div>
      ))}
      {winter && (
        <svg className="estate-snow-cover estate-terrain" viewBox="0 0 390 585" preserveAspectRatio="none" shapeRendering="crispEdges">
          <path fill="#aec8dd" d="M253 52h12v-4h39v4h13v3h-18v-2h-34v3h-12zM304 35h15v3h-15zM87 157h20v5h-20zM72 173h10v3H72zM112 171h11v4h-11zM269 199h8v-4h9v-5h7v4h-4v5h-9v4h-11zM158 493h9v-5h7v-6h5v6h-5v7h-7v3h-9zM24 147h12v3H24zM350 152h13v3h-13zM210 499h12v4h-12z" />
          <path fill="#c6dbe8" d="M34 36h13v-4h13v3h12v3H48v3H34zM65 16h16v-4h14v4h13v3H85v3H65zM109 29h13v4h15v3h-28zM156 49h17v4h12v3h-29zM174 70h11v-3h10v4h11v3h-32zM365 18h10v-4h8v5h7v3h-25zM179 155h13v4h-13zM203 157h14v3h-8v4h-11v-3h5zM229 180h8v3h8v4h-10v-3h-6zM209 222h11v3h-6v4h-11v-3h6zM179 250h9v3h-4v6h-9v-4h4zM197 276h12v4h9v4h-13v-3h-8zM219 307h8v4h-5v5h-10v-3h7zM197 334h10v3h-7v4h-12v-3h9zM180 397h8v3h8v4h-10v-3h-6zM189 421h9v4h-8v4h-10v-4h9zM152 444h12v3h-8v5h-12v-4h8zM122 469h10v3h-6v6h-9v-4h5zM152 478h14v4h-14zM341 474h13v3h-13zM43 481h11v-3h12v4H54v3H43zM299 516h15v4h-15z" />
          <path fill="#e0edf5" d="M263 48h39v2h-39zM304 35h15v2h-15zM87 157h20v2h-20zM77 12h16v2H77zM203 157h8v2h-8zM219 307h6v2h-6zM15 560h13v2H15zM177 484h3v3h-3z" />
        </svg>
      )}

      <svg className="estate-water" style={bounds(69, 526, 71, 52)} viewBox="69 526 71 52"
        preserveAspectRatio="none" shapeRendering="crispEdges">
        <defs>
          <clipPath id={id + '-water'}>
            <path d="M75 527h43v16h5v23h16v6h-15v5H71v-11h7v-21h-3z" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${id}-water)`}>
          <path className="estate-water-strand" fill="#b9ebf5"
            d="M79 503h2v18h-2zM87 520h1v12h-1zM93 508h2v13h-2zM102 527h1v17h-1zM112 516h2v19h-2zM117 509h1v8h-1z" />
          <path className="estate-water-strand" fill="#b9ebf5" style={{ animationDelay: '-.72s' }}
            d="M81 515h1v10h-1zM85 506h1v19h-1zM96 525h1v12h-1zM104 510h2v17h-2zM114 528h2v11h-2z" />
          <path className="estate-water-foam" fill="#d0f0f3" d="M78 568h9v-3h4v3h12v2h9v2H91v-2H78zm27 6h13v2h-13zm15-7h9v2h-9z" />
        </g>
      </svg>

      {Array.from({ length: 5 }, (_, index) => (
        <span key={index} className="estate-chimney-smoke" style={{
          ...bounds(306, 30, 11, 8), animationDelay: `-${index * 1.3}s`,
        }} />
      ))}
      {lanterns.map(([x, y], index) => {
        const radius = index < 2 ? 11 : 9;
        return (
          <span key={x} className="estate-lantern" data-lit={atmosphere.litWindows} style={{
            ...bounds(x - radius, y - radius, radius * 2, radius * 2), animationDelay: `-${index * .43}s`,
          }} />
        );
      })}
      {winter && snowTiles.map((path, index) => (
        <svg key={index} className="estate-snow-layer" viewBox="0 0 390 1170" preserveAspectRatio="none"
          fill="#e5edf8" shapeRendering="crispEdges" style={{ animationDelay: `-${index * 4}s` }}>
          <path d={path} />
          <path d={path} transform="translate(0 585)" />
        </svg>
      ))}
    </div>
  );
}
