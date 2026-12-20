import { useMemo } from 'react';
import { ChevronLeft, MapPin } from 'lucide-react';
import { WORLD_MAPS, WORLD_REGIONS, type HeroSave, type WorldRegionDef } from '../types/arcana';
import { isRegionUnlocked, xpNeeded } from '../engine/game';
import { HeroAvatar, PetSprite } from '../components/PixelSprite';

interface RegionalMapViewProps {
  save: HeroSave;
  onBack: () => void;
  onTravel: (regionId: string) => void;
}

type BiomePalette = {
  skyTop: string;
  skyMid: string;
  skyLow: string;
  horizon: string;
  mtFar: string;
  mtNear: string;
  groundDark: string;
  groundMid: string;
  groundLight: string;
  roadEdge: string;
  roadFill: string;
  accent: string;
  moon: string;
  treeDark: string;
  treeLight: string;
  stoneDark: string;
  stoneLight: string;
};

function getRegionPalette(region: WorldRegionDef): BiomePalette {
  switch (region.biome) {
    case 'Village':
      return {
        skyTop: '#161b33',
        skyMid: '#24294a',
        skyLow: '#3a345c',
        horizon: '#4e3f63',
        mtFar: '#23203b',
        mtNear: '#1a1d31',
        groundDark: '#233628',
        groundMid: '#2f4934',
        groundLight: '#3f6143',
        roadEdge: '#3e2d25',
        roadFill: '#785a44',
        accent: region.color || '#e8b84b',
        moon: '#fef08a',
        treeDark: '#1c3a2c',
        treeLight: '#2d5c43',
        stoneDark: '#474559',
        stoneLight: '#6e6a82',
      };
    case 'Dungeon':
      return {
        skyTop: '#110d1d',
        skyMid: '#1d1533',
        skyLow: '#2b1e47',
        horizon: '#3a2757',
        mtFar: '#19132b',
        mtNear: '#120f21',
        groundDark: '#1e1b29',
        groundMid: '#282436',
        groundLight: '#342f47',
        roadEdge: '#1a1824',
        roadFill: '#4d4861',
        accent: region.color || '#a78bfa',
        moon: '#ddd6fe',
        treeDark: '#201833',
        treeLight: '#342652',
        stoneDark: '#2e2b3f',
        stoneLight: '#4e4969',
      };
    case 'Castle':
      return {
        skyTop: '#101b2e',
        skyMid: '#1a2b47',
        skyLow: '#2b3e5e',
        horizon: '#405375',
        mtFar: '#19253b',
        mtNear: '#131d2e',
        groundDark: '#243038',
        groundMid: '#31414a',
        groundLight: '#40545e',
        roadEdge: '#2c303b',
        roadFill: '#646c7d',
        accent: region.color || '#60a5fa',
        moon: '#e0f2fe',
        treeDark: '#1c2f36',
        treeLight: '#2d4952',
        stoneDark: '#4b5563',
        stoneLight: '#9ca3af',
      };
    case 'Sanctuary':
      return {
        skyTop: '#0d152b',
        skyMid: '#152242',
        skyLow: '#22335c',
        horizon: '#314473',
        mtFar: '#15203b',
        mtNear: '#0f172b',
        groundDark: '#1a2738',
        groundMid: '#24364d',
        groundLight: '#314966',
        roadEdge: '#1e2c40',
        roadFill: '#536d8c',
        accent: region.color || '#38bdf8',
        moon: '#bae6fd',
        treeDark: '#163042',
        treeLight: '#244d66',
        stoneDark: '#3b4b69',
        stoneLight: '#6b82ab',
      };
    case 'Citadel':
      return {
        skyTop: '#1a0e18',
        skyMid: '#2b1524',
        skyLow: '#421d2d',
        horizon: '#5c2836',
        mtFar: '#26121f',
        mtNear: '#1a0d16',
        groundDark: '#21161d',
        groundMid: '#2e1e26',
        groundLight: '#3d2831',
        roadEdge: '#1f1519',
        roadFill: '#523a42',
        accent: region.color || '#fb923c',
        moon: '#fed7aa',
        treeDark: '#29151d',
        treeLight: '#45222d',
        stoneDark: '#3b2b33',
        stoneLight: '#694e5a',
      };
    default: // Forest
      return {
        skyTop: '#0f1426',
        skyMid: '#18223d',
        skyLow: '#243254',
        horizon: '#314366',
        mtFar: '#172338',
        mtNear: '#111b2c',
        groundDark: '#1c3323',
        groundMid: '#25442e',
        groundLight: '#32593b',
        roadEdge: '#3b2b22',
        roadFill: '#6e523d',
        accent: region.color || '#5ce09e',
        moon: '#fef9c3',
        treeDark: '#173624',
        treeLight: '#265438',
        stoneDark: '#3f4756',
        stoneLight: '#69748a',
      };
  }
}

// Winding path waypoints across the 320x360 crisp pixel stage
const TRAIL_POINTS: readonly [number, number][] = [
  [36, 304],
  [84, 290],
  [146, 274],
  [214, 256],
  [258, 236],
  [226, 214],
  [162, 198],
  [112, 180],
  [148, 162],
  [208, 146],
];

function sampleTrailPoint(progress: number): { x: number; y: number } {
  const clamped = Math.max(0.06, Math.min(0.94, progress));
  const scaled = clamped * (TRAIL_POINTS.length - 1);
  const idx = Math.min(TRAIL_POINTS.length - 2, Math.floor(scaled));
  const frac = scaled - idx;
  const [x0, y0] = TRAIL_POINTS[idx];
  const [x1, y1] = TRAIL_POINTS[idx + 1];
  return {
    x: Math.round(x0 + (x1 - x0) * frac),
    y: Math.round(y0 + (y1 - y0) * frac),
  };
}

function PixelPine({ x, y, scale = 1, pal }: { x: number; y: number; scale?: number; pal: BiomePalette }) {
  const w = Math.round(14 * scale);
  const h = Math.round(24 * scale);
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect x={Math.round(w * 0.4)} y={Math.round(h * 0.72)} width={Math.max(2, Math.round(w * 0.2))} height={Math.round(h * 0.28)} fill="#3b261b" />
      <rect x={0} y={Math.round(h * 0.52)} width={w} height={Math.round(h * 0.24)} fill={pal.treeDark} />
      <rect x={Math.round(w * 0.12)} y={Math.round(h * 0.34)} width={Math.round(w * 0.76)} height={Math.round(h * 0.22)} fill={pal.treeLight} />
      <rect x={Math.round(w * 0.24)} y={Math.round(h * 0.16)} width={Math.round(w * 0.52)} height={Math.round(h * 0.2)} fill={pal.treeDark} />
      <rect x={Math.round(w * 0.36)} y={0} width={Math.round(w * 0.28)} height={Math.round(h * 0.18)} fill={pal.treeLight} />
    </g>
  );
}

function BiomeLandmark({ region, pal }: { region: WorldRegionDef; pal: BiomePalette }) {
  if (region.biome === 'Village') {
    return (
      <g>
        {/* Timber Houses & Lantern Post */}
        <g transform="translate(182, 108)">
          <rect x="4" y="18" width="40" height="24" fill="#6e4a35" />
          <rect x="0" y="12" width="48" height="8" fill="#8f2d43" />
          <rect x="6" y="6" width="36" height="6" fill="#a83b54" />
          <rect x="14" y="2" width="20" height="4" fill="#bd4b65" />
          <rect x="34" y="0" width="6" height="10" fill={pal.stoneDark} />
          <rect x="18" y="26" width="10" height="16" fill="#3a2318" />
          <rect x="8" y="22" width="7" height="7" fill="#fde047" />
          <rect x="33" y="22" width="7" height="7" fill="#fde047" />
        </g>
        <g transform="translate(238, 118)">
          <rect x="2" y="14" width="30" height="18" fill="#7c563f" />
          <rect x="0" y="8" width="34" height="6" fill="#525b78" />
          <rect x="6" y="4" width="22" height="4" fill="#6b7699" />
          <rect x="12" y="20" width="8" height="12" fill="#3a2318" />
          <rect x="22" y="18" width="5" height="5" fill="#fde047" />
        </g>
        <PixelPine x={42} y={120} scale={1.1} pal={pal} />
        <PixelPine x={72} y={128} scale={0.9} pal={pal} />
        <PixelPine x={282} y={124} scale={1.0} pal={pal} />
      </g>
    );
  }
  if (region.biome === 'Dungeon') {
    return (
      <g>
        {/* Mossy Crypt Gate & Torches */}
        <g transform="translate(178, 106)">
          <rect x="4" y="8" width="46" height="36" fill={pal.stoneDark} />
          <rect x="0" y="4" width="54" height="6" fill={pal.stoneLight} />
          <rect x="10" y="0" width="34" height="4" fill={pal.stoneLight} />
          <rect x="16" y="18" width="22" height="26" fill="#0d0b14" />
          <rect x="18" y="14" width="18" height="4" fill="#181426" />
          <rect x="8" y="22" width="4" height="6" fill="#fb923c" />
          <rect x="9" y="20" width="2" height="3" fill="#fde047" />
          <rect x="42" y="22" width="4" height="6" fill="#fb923c" />
          <rect x="43" y="20" width="2" height="3" fill="#fde047" />
          <rect x="6" y="12" width="10" height="3" fill="#22c55e" opacity="0.65" />
          <rect x="34" y="34" width="12" height="4" fill="#22c55e" opacity="0.55" />
        </g>
        <PixelPine x={36} y={124} scale={1.0} pal={pal} />
        <PixelPine x={274} y={122} scale={1.15} pal={pal} />
      </g>
    );
  }
  if (region.biome === 'Castle') {
    return (
      <g>
        {/* Limestone Battlement Keep */}
        <g transform="translate(172, 92)">
          <rect x="4" y="22" width="58" height="36" fill={pal.stoneDark} />
          <rect x="8" y="14" width="12" height="44" fill={pal.stoneLight} />
          <rect x="46" y="14" width="12" height="44" fill={pal.stoneLight} />
          <rect x="22" y="6" width="22" height="52" fill={pal.stoneLight} />
          <rect x="22" y="2" width="6" height="4" fill={pal.stoneLight} />
          <rect x="30" y="2" width="6" height="4" fill={pal.stoneLight} />
          <rect x="38" y="2" width="6" height="4" fill={pal.stoneLight} />
          <rect x="32" y="-8" width="2" height="10" fill="#cbd5e1" />
          <rect x="34" y="-8" width="8" height="5" fill={pal.accent} />
          <rect x="27" y="36" width="12" height="22" fill="#1e222e" />
          <rect x="12" y="24" width="4" height="6" fill="#fde047" />
          <rect x="50" y="24" width="4" height="6" fill="#fde047" />
        </g>
        <PixelPine x={38} y={126} scale={1.0} pal={pal} />
        <PixelPine x={268} y={124} scale={1.0} pal={pal} />
      </g>
    );
  }
  if (region.biome === 'Sanctuary') {
    return (
      <g>
        {/* Astral Crystal Observatory */}
        <g transform="translate(176, 94)">
          <rect x="8" y="26" width="48" height="30" fill={pal.stoneDark} />
          <rect x="12" y="14" width="40" height="12" fill={pal.stoneLight} />
          <rect x="18" y="6" width="28" height="8" fill={pal.stoneLight} />
          <rect x="24" y="2" width="16" height="4" fill={pal.accent} />
          <rect x="44" y="0" width="10" height="6" fill="#e2e8f0" />
          <rect x="26" y="36" width="12" height="20" fill="#0f172a" />
          <rect x="28" y="38" width="8" height="16" fill={pal.accent} opacity="0.7" />
          <rect x="16" y="28" width="4" height="6" fill="#bae6fd" />
          <rect x="44" y="28" width="4" height="6" fill="#bae6fd" />
        </g>
        <PixelPine x={34} y={126} scale={1.0} pal={pal} />
        <PixelPine x={274} y={126} scale={1.0} pal={pal} />
      </g>
    );
  }
  if (region.biome === 'Citadel') {
    return (
      <g>
        {/* Volcanic Obsidian Spires */}
        <g transform="translate(172, 86)">
          <rect x="6" y="24" width="54" height="40" fill="#1f141b" />
          <rect x="10" y="10" width="10" height="54" fill="#301e29" />
          <rect x="46" y="10" width="10" height="54" fill="#301e29" />
          <rect x="24" y="0" width="18" height="64" fill="#3b2430" />
          <rect x="28" y="14" width="10" height="10" fill={pal.accent} />
          <rect x="30" y="16" width="6" height="6" fill="#fef08a" />
          <rect x="26" y="42" width="14" height="22" fill="#0f090d" />
          <rect x="28" y="44" width="10" height="18" fill="#ea580c" opacity="0.45" />
        </g>
        <PixelPine x={36} y={126} scale={0.95} pal={pal} />
        <PixelPine x={270} y={124} scale={1.0} pal={pal} />
      </g>
    );
  }
  // Forest: Ancient Waystone Shrine & Pine Grove
  return (
    <g>
      <g transform="translate(192, 114)">
        <rect x="4" y="16" width="24" height="18" fill={pal.stoneDark} />
        <rect x="8" y="6" width="16" height="12" fill={pal.stoneLight} />
        <rect x="12" y="2" width="8" height="4" fill={pal.stoneLight} />
        <rect x="14" y="10" width="4" height="6" fill={pal.accent} />
        <rect x="15" y="11" width="2" height="4" fill="#ffffff" />
      </g>
      <PixelPine x={34} y={118} scale={1.15} pal={pal} />
      <PixelPine x={56} y={124} scale={0.95} pal={pal} />
      <PixelPine x={242} y={116} scale={1.1} pal={pal} />
      <PixelPine x={274} y={122} scale={1.2} pal={pal} />
    </g>
  );
}

export function RegionalMapView({ save, onBack, onTravel }: RegionalMapViewProps) {
  const de = save.language === 'de';
  const sortedRegions = useMemo(
    () => [...WORLD_REGIONS].sort((a, b) => a.reqLevel - b.reqLevel),
    []
  );
  const currentRegion =
    WORLD_REGIONS.find((r) => r.id === save.world.currentRegionId) ?? WORLD_REGIONS[0];
  const currentMap = WORLD_MAPS.find((m) => m.id === currentRegion.mapId);
  const unlockedRegions = useMemo(
    () => sortedRegions.filter((r) => isRegionUnlocked(save, r)),
    [sortedRegions, save]
  );

  const highestUnlocked = unlockedRegions[unlockedRegions.length - 1] ?? sortedRegions[0];
  const nextRegion = sortedRegions.find((r) => !isRegionUnlocked(save, r)) ?? null;
  const activePet = save.pets.find((p) => p.id === save.activePetId) ?? null;
  const regionIdx = Math.max(0, sortedRegions.findIndex((r) => r.id === currentRegion.id));

  const xpTotal = xpNeeded(save.level);
  const levelProgress = Math.max(0, Math.min(1, save.xp / Math.max(1, xpTotal)));

  // Automatic avatar position along the region trail based on level progress
  const regionProgress = useMemo(() => {
    if (currentRegion.id !== highestUnlocked.id || !nextRegion) return 0.9;
    const prevReq = currentRegion.reqLevel;
    const span = Math.max(1, nextRegion.reqLevel - prevReq);
    const ratio = (save.level - prevReq + levelProgress) / span;
    return Math.max(0.12, Math.min(0.88, ratio));
  }, [currentRegion.id, currentRegion.reqLevel, highestUnlocked.id, nextRegion, save.level, levelProgress]);

  const avatarPoint = sampleTrailPoint(regionProgress);
  const pal = getRegionPalette(currentRegion);

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label={de ? 'Zurück zum Reich' : 'Back to Realm'}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/[0.08] bg-[#18181b] text-[#f5f5f7] transition-colors hover:bg-[#242429]"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <div className="min-w-0">
            <p className="truncate text-[11px] font-semibold uppercase tracking-wider text-[#8e8e93]">
              {de ? currentMap?.nameDe || 'Regionale Karte' : currentMap?.name || 'Regional Map'}
            </p>
            <h1 className="truncate text-lg font-bold tracking-[-0.02em] text-[#f5f5f7]">
              {currentRegion.name}
            </h1>
          </div>
        </div>
        <span className="font-mono-num shrink-0 text-xs font-semibold text-[#a1a1aa]">
          {currentRegion.biome} · Lv. {currentRegion.reqLevel}+
        </span>
      </div>

      {/* Full-Stage Crisp Hand-Crafted Pixel Landscape (Current Region Only, No Camera Pan/Zoom) */}
      <div className="relative overflow-hidden rounded-2xl border border-white/[0.1] bg-[#0e101c] shadow-2xl">
        <svg
          viewBox="0 0 320 350"
          className="pixel-svg block h-auto w-full select-none"
          shapeRendering="crispEdges"
          aria-label={`${currentRegion.name} Pixel Map`}
        >
          {/* Layered Sky */}
          <rect x="0" y="0" width="320" height="44" fill={pal.skyTop} />
          <rect x="0" y="44" width="320" height="40" fill={pal.skyMid} />
          <rect x="0" y="84" width="320" height="36" fill={pal.skyLow} />
          <rect x="0" y="120" width="320" height="28" fill={pal.horizon} />

          {/* Crisp Pixel Stars */}
          {[
            [26, 18], [64, 34], [98, 12], [144, 28], [198, 16], [234, 38], [292, 20], [44, 62], [164, 54],
          ].map(([sx, sy], idx) => (
            <rect
              key={idx}
              x={sx}
              y={sy}
              width={idx % 3 === 0 ? 2 : 1}
              height={idx % 3 === 0 ? 2 : 1}
              fill={idx % 2 === 0 ? '#f8fafc' : pal.moon}
            />
          ))}

          {/* Crisp Pixel Moon (Full or Crescent depending on region) */}
          <g transform={`translate(${(regionIdx % 3) * -28}, ${(regionIdx % 2) * 8})`}>
            <rect x="258" y="20" width="18" height="18" fill={pal.moon} opacity="0.22" />
            <rect x="261" y="23" width="12" height="12" fill={pal.moon} />
            <rect x="263" y="21" width="8" height="16" fill={pal.moon} />
            {regionIdx % 2 === 0 && <rect x="266" y="22" width="9" height="10" fill={pal.skyTop} />}
          </g>

          {/* Distant Pixel Clouds */}
          <g opacity="0.55">
            <rect x={34 + (regionIdx % 4) * 10} y="42" width="36" height="6" fill={pal.skyLow} />
            <rect x={42 + (regionIdx % 4) * 10} y="38" width="20" height="4" fill={pal.horizon} />
            <rect x={162 + (regionIdx % 3) * 12} y="48" width="44" height="6" fill={pal.skyLow} />
            <rect x={172 + (regionIdx % 3) * 12} y="44" width="24" height="4" fill={pal.horizon} />
          </g>

          {/* Stepped Pixel Mountain Silhouette (Per-Region Ridge Shape) */}
          <g fill={pal.mtFar}>
            <rect x="0" y="122" width="116" height="26" />
            <rect x={12 + (regionIdx % 3) * 6} y="110" width="76" height="12" />
            <rect x={30 + (regionIdx % 3) * 8} y="98" width="40" height="12" />
            <rect x={42 + (regionIdx % 3) * 8} y="90" width="16" height="8" />
            <rect x="176" y="118" width="144" height="30" />
            <rect x={198 - (regionIdx % 2) * 10} y="104" width="104" height="14" />
            <rect x={220 - (regionIdx % 2) * 10} y="92" width="56" height="12" />
            <rect x={238 - (regionIdx % 2) * 10} y="84" width="22" height="8" />
          </g>
          <g fill={pal.mtNear}>
            <rect x={72 + (regionIdx % 3) * 14} y="126" width="132" height="24" />
            <rect x={96 + (regionIdx % 3) * 14} y="114" width="82" height="12" />
            <rect x={118 + (regionIdx % 3) * 14} y="104" width="38" height="10" />
          </g>

          {/* Ground Strata */}
          <rect x="0" y="144" width="320" height="206" fill={pal.groundDark} />
          <rect x="0" y="144" width="320" height="6" fill={pal.groundLight} />
          <rect x="0" y="162" width="320" height="64" fill={pal.groundMid} />
          <rect x="0" y="246" width="320" height="104" fill={pal.groundMid} />
          <rect x="0" y="294" width="320" height="56" fill={pal.groundDark} />

          {/* Regional Water Stream / Lava Fissure / Crystal Cluster */}
          {regionIdx % 3 === 1 && (
            <g>
              <rect x="0" y="220" width="96" height="10" fill={pal.stoneDark} />
              <rect x="0" y="222" width="94" height="6" fill="#2563eb" opacity="0.6" />
              <rect x="12" y="224" width="14" height="2" fill="#93c5fd" opacity="0.7" />
              <rect x="52" y="224" width="18" height="2" fill="#93c5fd" opacity="0.7" />
            </g>
          )}
          {regionIdx % 3 === 2 && (
            <g>
              <rect x="242" y="190" width="10" height="14" fill={pal.stoneDark} />
              <rect x="244" y="184" width="6" height="14" fill={pal.accent} />
              <rect x="254" y="194" width="6" height="10" fill={pal.stoneLight} />
            </g>
          )}

          {/* Ground Pixel Details (Grass & Pebbles) */}
          {[
            [18, 174], [64, 210], [278, 184], [292, 266], [24, 264], [96, 326], [246, 322],
          ].map(([gx, gy], i) => (
            <g key={`grass-${i}`}>
              <rect x={gx} y={gy} width="6" height="2" fill={pal.groundLight} />
              <rect x={gx + 2} y={gy - 2} width="2" height="2" fill={pal.accent} opacity="0.65" />
            </g>
          ))}

          {/* Biome Landmark Architecture */}
          <BiomeLandmark region={currentRegion} pal={pal} />

          {/* Winding Cobble / Dirt Pixel Trail */}
          {TRAIL_POINTS.slice(0, -1).map(([x0, y0], idx) => {
            const [x1, y1] = TRAIL_POINTS[idx + 1];
            const steps = 10;
            return Array.from({ length: steps }, (_, step) => {
              const t = step / steps;
              const px = Math.round(x0 + (x1 - x0) * t);
              const py = Math.round(y0 + (y1 - y0) * t);
              const passed = idx / (TRAIL_POINTS.length - 1) <= regionProgress;
              return (
                <g key={`road-${idx}-${step}`}>
                  <rect x={px - 10} y={py - 4} width="20" height="9" fill={pal.roadEdge} />
                  <rect
                    x={px - 8}
                    y={py - 3}
                    width="16"
                    height="6"
                    fill={passed ? pal.roadFill : pal.stoneDark}
                  />
                  {step % 2 === 0 && (
                    <rect x={px - 4} y={py - 1} width="4" height="2" fill={pal.stoneLight} opacity="0.55" />
                  )}
                </g>
              );
            });
          })}

          {/* Destination Milestone Marker at End of Trail */}
          <g transform={`translate(${TRAIL_POINTS[TRAIL_POINTS.length - 1][0] - 8}, ${TRAIL_POINTS[TRAIL_POINTS.length - 1][1] - 18})`}>
            <rect x="6" y="4" width="2" height="16" fill="#e2e8f0" />
            <rect x="8" y="4" width="10" height="6" fill={pal.accent} />
            <rect x="10" y="6" width="4" height="2" fill="#ffffff" />
          </g>

          {/* Foreground Framing Pines */}
          <PixelPine x={10} y={214} scale={1.1} pal={pal} />
          <PixelPine x={286} y={248} scale={1.15} pal={pal} />
        </svg>

        {/* Automatic Hero & Active Companion Positioned on Trail */}
        <div
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-full transition-all duration-500"
          style={{
            left: `${(avatarPoint.x / 320) * 100}%`,
            top: `${(avatarPoint.y / 350) * 100}%`,
          }}
        >
          <div className="relative flex items-end gap-1">
            <HeroAvatar
              avatar={save.avatar}
              className={save.className}
              finishes={save.legacy?.finishes} equipped={save.equipped}
              costume={save.costume}
              costumeMode={save.costumeMode}
              activeCosmetics={save.activeCosmetics}
              activePet={null}
              includeBackground={false}
              plainPortrait
              classNameWrapper="h-14 w-11 drop-shadow-[0_4px_6px_rgba(0,0,0,0.85)]"
            />
            {activePet && (
              <PetSprite
                pet={activePet}
                className="h-9 w-9 drop-shadow-[0_4px_6px_rgba(0,0,0,0.85)]"
              />
            )}
          </div>
        </div>
      </div>

      {/* Automatic Journey Progress & Description */}
      <div className="ui-card-radius border border-white/[0.08] bg-[#18181b] p-4 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#f5f5f7]">{currentRegion.name}</p>
            <p className="mt-0.5 text-xs leading-relaxed text-[#a1a1aa]">{currentRegion.desc}</p>
          </div>
          <span className="font-mono-num shrink-0 text-xs font-semibold text-[#e8b84b]">
            Lv. {save.level}
          </span>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-[#8e8e93]">
            <span>
              {nextRegion
                ? de
                  ? `Nächste Region: ${nextRegion.name} · Lv. ${nextRegion.reqLevel}`
                  : `Next region: ${nextRegion.name} · Lv. ${nextRegion.reqLevel}`
                : de
                  ? 'Alle Regionen erreicht'
                  : 'All regions reached'}
            </span>
            <span className="font-mono-num text-[#d4d4d8]">
              {save.xp} / {xpTotal} XP
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[#111114]">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${Math.round(regionProgress * 100)}%`,
                backgroundColor: pal.accent,
              }}
            />
          </div>
        </div>

        {/* Optional Visit Past Unlocked Regions */}
        {unlockedRegions.length > 1 && (
          <div className="space-y-2 border-t border-white/[0.06] pt-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8e8e93]">
              {de ? `Freigeschaltete Regionen (${unlockedRegions.length})` : `Unlocked Regions (${unlockedRegions.length})`}
            </p>
            <div className="arcana-scroll flex items-center gap-2 overflow-x-auto pb-1">
              {unlockedRegions.map((r) => {
                const isHere = r.id === currentRegion.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => onTravel(r.id)}
                    className={`inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                      isHere
                        ? 'border-white/30 bg-[#2d253d] text-[#f5f5f7]'
                        : 'border-white/[0.08] bg-[#141418] text-[#a1a1aa] hover:bg-[#202024] hover:text-[#f5f5f7]'
                    }`}
                  >
                    <MapPin className="h-3.5 w-3.5 shrink-0" style={{ color: r.color }} aria-hidden="true" />
                    <span className="whitespace-nowrap">{r.name}</span>
                    <span className="font-mono-num text-[10px] opacity-70">Lv.{r.reqLevel}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
