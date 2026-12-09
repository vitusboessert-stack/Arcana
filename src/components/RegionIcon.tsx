const REGION_MOTIFS: Record<string, string> = {
  'whispering-woods': 'M7 1h2v3h2v2h2v2h-2v1h3v3h-5v3H7v-3H2V9h3V8H3V6h2V4h2z',
  'oakhaven-village': 'M2 7h2V5h2V3h4v2h2v2h2v7h-5v-4H7v4H2zm2 2v3h2V9zm6 0v3h2V9z',
  'moss-catacombs': 'M3 14V6h2V3h6v3h2v8h-2V8H5v6zm4-9v2h2V5zm-1 6h4v3H6z',
  'sunspire-keep': 'M2 6h2v2h2V4h1V2h2v2h1v4h2V6h2v8H9v-3H7v3H2z',
  'astral-observatory': 'M11 1h3v3h-3zM8 3h3v3H8zM5 5h4v3H5zM2 7h4v3H2zm5 2h2v2h1v2h2v2h-2v-2H8v-2H7v2H5v2H3v-2h2v-2h2z',
  'obsidian-citadel': 'M2 2h3v3h2V2h2v3h2V2h3v9h-2v3H4v-3H2zm4 6v3h4V8z',
  'frosthaven-port': 'M7 1h2v3h2v2H9v5h3V8h2v4h-2v2H4v-2H2V8h2v3h3V6H5V4h2z',
  'siren-strait': 'M3 3h10v2h-2v2H9v2h2v3h2v2H3v-2h2V9h2V7H5V5H3zm4 7v2h2v-2z',
  'glacier-spire': 'M8 1h2v3h2v4h2v6H2v-3h2V7h2V4h2zm0 6v5h2V7z',
  'tempest-lighthouse': 'M6 3h4v2h2v4h-2v4h2v2H4v-2h2V9H4V5h2zm0 3v2h4V6zM0 5h3v2H0zm13 0h3v2h-3z',
  'wyrmbone-atoll': 'M2 4h3v2h6V4h3v3h-2v2h2v3h-3v-2H5v2H2V9h2V7H2z',
  'valkyrie-bastion': 'M1 3h3v2h2v2h4V5h2V3h3v5h-2v3h-3v2H9v2H7v-2H6v-2H3V8H1zm6 6v2h2V9z',
  'shattered-gate': 'M2 14V4h2V2h4v3H5v2H4v7zm9-12h3v12h-2V7h-2V5h1zm-4 5h2v2H7zm2 2h2v2H9zm-2 2h2v2H7z',
  'starforge-crucible': 'M2 7h12v3h-2v2h-2v2H6v-2H4v-2H2zm5-6h2v2h2v2H9v2H7V5H5V3h2z',
  'chrono-labyrinth': 'M2 2h12v12H7V8h4v2H9v2h3V4H4v8h1v2H2zm4 4h5v1H6z',
  'void-observatory': 'M1 7h2V5h3V3h4v2h3v2h2v2h-2v2h-3v2H6v-2H3V9H1zm5-1v4h4V6zm1 1h2v2H7z',
  'eclipse-throne': 'M2 3h2v3h3V4h2v2h3V3h2v6h-2v3h-2v2H6v-2H4V9H2zm5 5v2h2V8z',
  'eternity-apex': 'M7 1h2v3h2v3h2v3h2v4H1v-4h2V7h2V4h2zm0 6v4h2V7z',
  'cinder-road': 'M1 13h4v-2h2V9h2V7h2V5h3v2h-2v2h-2v2H8v2H6v2H1zm5-10h2v2H6zm-3 4h2v2H3zm8-6h2v2h-2z',
  'emberglass-foundry': 'M2 3h12v3h-3v2H9v3h3v3H4v-3h3V8H5V6H2zm8 4h2v2h-2z',
  'sunken-iron-throne': 'M3 2h3v2h4V2h3v7h-2v2h3v2h-4v2H6v-2H2v-2h3V9H3zm3 4v3h4V6z',
  'glasswater-harbor': 'M8 1h1v2h2v2h2v3H9v2h5v2h-2v2H4v-2H2v-2h6V8H4V6h2V3h2z',
  'mirrorfen-archive': 'M2 4h5l1 2 1-2h5v9H9l-1 2-1-2H2zm2 2v5h3V6zm5 0v5h3V6zM7 1h2v2H7z',
  'meridian-observatory': 'M7 1h2v2h3v2h2v6h-2v2H9v2H7v-2H4v-2H2V5h2V3h3zm0 4H5v2H4v2h1v2h2zm2 0v6h2V9h1V7h-1V5z',
};

export function RegionIcon({ regionId, className }: { regionId: string; className?: string }) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true" className={className}>
      <path d={REGION_MOTIFS[regionId]} fill="currentColor" />
    </svg>
  );
}
