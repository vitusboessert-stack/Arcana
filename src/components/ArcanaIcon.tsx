const paths = {
  camp: ['M10 1h2v1h6v2h2v3h-3v2h-4V7h-1v3h2v2h2v2h2v2h2v2h2v3h1v2H1v-2h1v-3h2v-2h2v-2h2v-2h2z', 'M11 13h2v2h2v3h2v3h-4v-3h-2v3H7v-3h2v-3h2z', 'M12 3h6v3h-2v1h-4z'],
  realm: ['M8 1h8v2h4v3h2v14h2v3H0v-3h2V6h2V3h4zm1 4v2H6v3H5v10h14V10h-1V7h-3V5z', 'M10 7h5v2h2v5h-2v2h-4v-2h-2v-4h2v4h3v-2h1V9h-5V7zM8 12H7v5h2v2h7v-2H9v-2H8z', 'M1 20h22v1H1zM10 2h4v2h-4z'],
  skill: ['M10 1h4v1h2v2h1v4h-1v2h-3v3h6v3h2v1h2v5h-2v1h-6v-1h-2v-5h2v-1h2v-1H7v1h2v1h2v5H9v1H3v-1H1v-5h2v-1h2v-3h6v-3H8V8H7V4h1V2h2zm0 3v4h4V4zM4 18v3h4v-3zm12 0v3h4v-3z', '', 'M11 5h2v2h-2zM5 19h2v1H5zm12 0h2v1h-2z'],
  quill: ['M17 2h5v4h-2v3h-2v3h-3v2h-3v3H8v2H5v-4h2v-3h2V9h2V7h3V4h3z', 'M17 4h3v2h-3v2h-3v3h-3v3H8v2H7v-2h2v-3h2V9h2V7h2V5h2z', 'M5 17h3v2H6v2H4v2H2v-3h2v-2h1z'],
  focus: ['M8 2h8v2h4v4h2v8h-2v4h-4v2H8v-2H4v-4H2V8h2V4h4zm1 2v2H6v3H4v6h2v3h3v2h6v-2h3v-3h2V9h-2V6h-3V4zM9 7h6v2h2v6h-2v2H9v-2H7V9h2zm1 2v2H9v2h1v2h4v-2h1v-2h-1V9z', '', 'M11 9h2v2h2v2h-2v2h-2v-2H9v-2h2z'],
  moon: ['M9 2h5v2h-3v3H9v6h2v3h3v2h5v-2h3v3h-2v2h-3v2H9v-2H5v-3H3v-4H2v-4h2V6h2V4h3z', 'M9 4h2v3H9v3H7v5h2v3H6v-2H5v-6h1V7h2V5h1z', 'M18 5h1v2h2v1h-2v2h-1V8h-2V7h2z'],
  journal: ['M2 5h3V3h5v1h4V3h5v2h3v15h-7v2H9v-2H2z', 'M5 5h5v1h1v13H9v-2H5zm8 1h1V5h5v12h-4v2h-2z', 'M6 8h4v1H6zm0 3h4v1H6zm0 3h4v1H6zm8-6h4v1h-4zm0 3h4v1h-4zm0 3h4v1h-4z'],
  map: ['M1 5h4V3h4v2h6v1h3V4h5v15h-4v2h-5v-2H9v-2H6v2H1z', 'M5 6h3v9H6v2H3V7h2zm5 1h4v10h-4zm6 1h3V6h2v11h-3v2h-2z', 'M15 9h2v1h1V9h2v2h-1v1h1v2h-2v-1h-1v1h-2v-2h1v-1h-1zM6 12h2v2H6zm4 1h2v2h-2z'],
  trophy: ['M5 3h14v2h4v6h-2v2h-3v2h-3v3h2v2h3v2H4v-2h3v-2h2v-3H6v-2H3v-2H1V5h4zm0 4H3v3h2zm14 0v3h2V7z', 'M7 5h10v7h-2v2H9v-2H7zM11 15h2v4h4v1H7v-1h4z', 'M11 6h2v2h2v2h-2v2h-2v-2H9V8h2z'],
} as const;

const colors: Partial<Record<keyof typeof paths, readonly [string, string, string]>> = {
  quill: ['#8f70b7', '#ceb4ed', '#efbe79'], focus: ['#b79ada', '#e4cff6', '#ffd08a'],
  moon: ['#8974b8', '#b6c8ed', '#e1c0f6'], journal: ['#aa765a', '#e9c398', '#a67863'],
  map: ['#a1aacf', '#50416b', '#f3bd75'], trophy: ['#db995b', '#865540', '#ffce80'],
};

export function ArcanaIcon({ name, className }: { name: keyof typeof paths; className?: string }) {
  const palette = colors[name] || ['currentColor', '#18151e', name === 'camp' ? '#e6b983' : 'currentColor'];
  return <svg viewBox="0 0 24 24" className={className} shapeRendering="crispEdges" aria-hidden="true">
    {paths[name].map((path, i) => path && <path key={i} d={path} fill={palette[i]} fillRule="evenodd" />)}
  </svg>;
}
