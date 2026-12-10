import { useId, type CSSProperties } from 'react';

const stars = [[30, 50], [53, 46], [63, 31], [78, 20], [92, 48], [103, 27], [117, 41], [132, 31], [148, 17], [156, 45], [168, 24], [199, 25], [208, 43], [222, 29]];

export function CampEffects() {
  const id = useId();
  return (
    <svg viewBox="0 0 240 144" className="camp-flames pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
      <defs>
        <radialGradient id={id + 'fire'}><stop stopColor="#ffad54" stopOpacity=".6" /><stop offset="1" stopColor="#ed6f39" stopOpacity="0" /></radialGradient>
        <radialGradient id={id + 'moon'}><stop stopColor="#d7ccff" stopOpacity=".24" /><stop offset="1" stopColor="#b9acff" stopOpacity="0" /></radialGradient>
      </defs>
      <circle cx="185" cy="33" r="31" fill={`url(#${id}moon)`} className="camp-moon-halo" />
      {[[42, 33], [58, 26]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="15" className="camp-lantern-halo" fill={`url(#${id}fire)`} style={{ animationDelay: `-${x * 19}ms` }} />)}
      {stars.map(([x, y], i) => <path key={x} d={`M${x} ${y - 1}h1v1h1v1h-1v1h-1v-1h-1v-1h1z`} fill="#ece0ff" opacity=".21" className="camp-star" style={{ animationDelay: `-${i * 391}ms` }} />)}
      <g shapeRendering="crispEdges">
        <path d="M177 106h5v-6h5v-2h22v2h5v9h-5v3h-27v-2h-5z" fill="#251922" />
        <path d="M180 104h3v-4h5v-2h20v2h-4v3h-10v2h-14z" fill="#986147" />
        <path d="M180 105h14v-2h11v7h-24v-2h-1z" fill="#51353a" />
        <path d="M183 105h12v1h-12zm7 3h12v1h-12zm-9-1h5v1h-5z" fill="#95604a" />
        <path d="M205 100h6v2h2v6h-2v2h-6v-2h-2v-6h2z" fill="#ba7d55" />
        <path d="M206 102h4v2h1v3h-2v1h-3v-2h-1v-3h1zm1 1v2h-1v1h3v-2h-1v-1z" fill="#744636" fillRule="evenodd" />
        <path d="M182 103h8v1h-8zm10-3h9v1h-9z" fill="#c08052" />
      </g>
      <ellipse cx="159" cy="105" rx="38" ry="25" fill={`url(#${id}fire)`} className="camp-fire-halo" />
      <g shapeRendering="crispEdges">
        <path d="M149 110h4v-2h10v2h5v2h-19z" fill="#6a3730" />
        <path d="M151 110h5v-1h7v1h3v1h-15z" fill="#f98350" className="camp-coals" />
        <g className="camp-flame-base">
          <path d="M152 109h-2v-3h-2v-5h2v-5h3v4h2v-5h2v-6h2v-5h2v7h2v7h2v-4h2v6h2v6h-3v3z" fill="#be4939" />
          <path d="M154 108v-2h-2v-5h3v1h2v-5h2v-6h2v7h2v4h2v4h-2v2z" fill="#ff9850" />
          <path d="M156 108v-4h2v-4h2v-4h1v6h2v5h-2v1z" fill="#ffe1a0" className="camp-flame-core" />
        </g>
        <path d="M156 104h-3v-7h-1v-6h2v4h2v4h2v6z" fill="#fb7945" className="camp-flame-tongue" />
        {Array.from({ length: 10 }, (_, i) => <rect key={i} x={151 + ((i * 7) % 17)} y={102 - i % 5} width={i % 3 === 0 ? 2 : 1} height="1" opacity="0" fill={i % 2 ? '#ffdb8d' : '#f6864a'} className="camp-ember" style={{ animationDuration: `${1100 + i * 143}ms`, animationDelay: `-${i * 293}ms`, '--ember-drift': `${(i % 5 - 2) * 3}px` } as CSSProperties} />)}
      </g>
    </svg>
  );
}
