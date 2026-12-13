import { useId } from 'react';
import type { RankDef, RankShieldShape } from '../types/arcana';

export type RankEmblemSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

const SIZE_CLASSES: Record<RankEmblemSize, string> = {
  xs: 'h-7 w-7',
  sm: 'h-9 w-9',
  md: 'h-13 w-13',
  lg: 'h-24 w-24',
  xl: 'h-44 w-44 sm:h-48 sm:w-48',
};

interface ShieldPaths {
  outer: string;
  inner: string;
  leftFacet: string;
  rightFacet: string;
  innerLeft: string;
  rivets: [number, number][];
  crest?: string;
  crestHighlight?: string;
  sideGuards?: string[];
}

function getShieldPaths(shape: RankShieldShape): ShieldPaths {
  switch (shape) {
    case 'classic':
      return {
        outer: 'M60 14 L96 22 L95 57 C94 82 78 100 60 110 C42 100 26 82 25 57 L24 22 Z',
        inner: 'M60 23 L87 29 L86 56 C85 77 73 91 60 99 C47 91 35 77 34 56 L33 29 Z',
        leftFacet: 'M60 14 L24 22 L25 57 C26 82 42 100 60 110 L60 99 C47 91 35 77 34 56 L33 29 L60 23 Z',
        rightFacet: 'M60 14 L96 22 L95 57 C94 82 78 100 60 110 L60 99 C73 91 85 77 86 56 L87 29 L60 23 Z',
        innerLeft: 'M60 23 L33 29 L34 56 C35 77 47 91 60 99 Z',
        rivets: [[30, 26], [90, 26], [30, 56], [90, 56], [60, 104]],
      };
    case 'notched':
      return {
        outer: 'M60 12 L74 17 L96 21 L96 34 L91 40 L92 61 C90 83 76 100 60 110 C44 100 30 83 28 61 L29 40 L24 34 L24 21 L46 17 Z',
        inner: 'M60 22 L86 28 L85 59 C84 78 72 91 60 99 C48 91 36 78 35 59 L34 28 Z',
        leftFacet: 'M60 12 L46 17 L24 21 L24 34 L29 40 L28 61 C30 83 44 100 60 110 L60 99 C48 91 36 78 35 59 L34 28 L60 22 Z',
        rightFacet: 'M60 12 L74 17 L96 21 L96 34 L91 40 L92 61 C90 83 76 100 60 110 L60 99 C72 91 84 78 85 59 L86 28 L60 22 Z',
        innerLeft: 'M60 22 L34 28 L35 59 C36 78 48 91 60 99 Z',
        rivets: [[29, 25], [91, 25], [33, 60], [87, 60], [60, 104]],
      };
    case 'faceted':
      return {
        outer: 'M60 12 L96 22 L98 44 L93 69 L77 95 L60 111 L43 95 L27 69 L22 44 L24 22 Z',
        inner: 'M60 21 L88 29 L89 45 L85 66 L72 88 L60 99 L48 88 L35 66 L31 45 L32 29 Z',
        leftFacet: 'M60 12 L24 22 L22 44 L27 69 L43 95 L60 111 L60 99 L48 88 L35 66 L31 45 L32 29 L60 21 Z',
        rightFacet: 'M60 12 L96 22 L98 44 L93 69 L77 95 L60 111 L60 99 L72 88 L85 66 L89 45 L88 29 L60 21 Z',
        innerLeft: 'M60 21 L32 29 L31 45 L35 66 L48 88 L60 99 Z',
        rivets: [[29, 25], [91, 25], [27, 45], [93, 45], [60, 105]],
      };
    case 'winged':
      return {
        outer: 'M60 14 L94 22 L93 58 C92 83 76 100 60 110 C44 100 28 83 27 58 L26 22 Z',
        inner: 'M60 23 L85 30 L84 57 C83 78 72 91 60 99 C48 91 37 78 36 57 L35 30 Z',
        leftFacet: 'M60 14 L26 22 L27 58 C28 83 44 100 60 110 L60 99 C48 91 37 78 36 57 L35 30 L60 23 Z',
        rightFacet: 'M60 14 L94 22 L93 58 C92 83 76 100 60 110 L60 99 C72 91 83 78 84 57 L85 30 L60 23 Z',
        innerLeft: 'M60 23 L35 30 L36 57 C37 78 48 91 60 99 Z',
        rivets: [[31, 26], [89, 26], [31, 58], [89, 58], [60, 104]],
        sideGuards: [
          'M27 28 L12 20 L16 36 L11 45 L20 52 L17 62 L27 65 Z',
          'M93 28 L108 20 L104 36 L109 45 L100 52 L103 62 L93 65 Z',
        ],
      };
    case 'crowned':
      return {
        outer: 'M60 15 L95 23 L94 59 C93 83 77 101 60 111 C43 101 27 83 26 59 L25 23 Z',
        inner: 'M60 24 L86 30 L85 58 C84 78 72 92 60 100 C48 92 36 78 35 58 L34 30 Z',
        leftFacet: 'M60 15 L25 23 L26 59 C27 83 43 101 60 111 L60 100 C48 92 36 78 35 58 L34 30 L60 24 Z',
        rightFacet: 'M60 15 L95 23 L94 59 C93 83 77 101 60 111 L60 100 C72 92 84 78 85 58 L86 30 L60 24 Z',
        innerLeft: 'M60 24 L34 30 L35 58 C36 78 48 92 60 100 Z',
        rivets: [[30, 27], [90, 27], [31, 59], [89, 59], [60, 105]],
        crest: 'M36 20 L40 9 L51 15 L60 6 L69 15 L80 9 L84 20 Z',
        crestHighlight: 'M38 19 L41 11 L51 16 L60 8 L60 17 Z',
      };
    case 'spired':
      return {
        outer: 'M60 13 L95 22 L95 57 C94 83 78 101 60 111 C42 101 26 83 25 57 L25 22 Z',
        inner: 'M60 22 L87 29 L86 56 C85 77 73 91 60 99 C47 91 35 77 34 56 L33 29 Z',
        leftFacet: 'M60 13 L25 22 L25 57 C26 83 42 101 60 111 L60 99 C47 91 35 77 34 56 L33 29 L60 22 Z',
        rightFacet: 'M60 13 L95 22 L95 57 C94 83 78 101 60 111 L60 99 C73 91 85 77 86 56 L87 29 L60 22 Z',
        innerLeft: 'M60 22 L33 29 L34 56 C35 77 47 91 60 99 Z',
        rivets: [[30, 26], [90, 26], [30, 57], [90, 57], [60, 105]],
        crest: 'M46 17 L60 5 L74 17 Z',
        crestHighlight: 'M48 16 L60 7 L60 15 Z',
        sideGuards: [
          'M26 24 L15 28 L19 46 L25 52 Z',
          'M94 24 L105 28 L101 46 L95 52 Z',
        ],
      };
    case 'imperial':
      return {
        outer: 'M60 14 L94 23 L93 60 C91 84 76 101 60 111 C44 101 29 84 27 60 L26 23 Z',
        inner: 'M60 23 L85 30 L84 59 C83 78 72 91 60 99 C48 91 37 78 36 59 L35 30 Z',
        leftFacet: 'M60 14 L26 23 L27 60 C29 84 44 101 60 111 L60 99 C48 91 37 78 36 59 L35 30 L60 23 Z',
        rightFacet: 'M60 14 L94 23 L93 60 C91 84 76 101 60 111 L60 99 C72 91 83 78 84 59 L85 30 L60 23 Z',
        innerLeft: 'M60 23 L35 30 L36 59 C37 78 48 91 60 99 Z',
        rivets: [[31, 27], [89, 27], [31, 60], [89, 60], [60, 105]],
        crest: 'M34 20 L38 10 L49 16 L60 6 L71 16 L82 10 L86 20 Z',
        crestHighlight: 'M36 19 L39 12 L49 17 L60 8 L60 18 Z',
        sideGuards: [
          'M26 26 L11 22 L15 38 L10 51 L21 59 L18 72 L28 76 Z',
          'M94 26 L109 22 L105 38 L110 51 L99 59 L102 72 L92 76 Z',
        ],
      };
    case 'cosmic':
      return {
        outer: 'M60 14 L94 23 L93 60 C91 84 76 102 60 112 C44 102 29 84 27 60 L26 23 Z',
        inner: 'M60 23 L86 30 L85 59 C84 79 72 92 60 100 C48 92 36 79 35 59 L34 30 Z',
        leftFacet: 'M60 14 L26 23 L27 60 C29 84 44 102 60 112 L60 100 C48 92 36 79 35 59 L34 30 L60 23 Z',
        rightFacet: 'M60 14 L94 23 L93 60 C91 84 76 102 60 112 L60 100 C72 92 84 79 85 59 L86 30 L60 23 Z',
        innerLeft: 'M60 23 L34 30 L35 59 C36 79 48 92 60 100 Z',
        rivets: [[31, 27], [89, 27], [31, 60], [89, 60], [60, 106]],
        crest: 'M33 20 L37 9 L49 15 L60 4 L71 15 L83 9 L87 20 Z',
        crestHighlight: 'M35 19 L38 11 L49 16 L60 6 L60 18 Z',
        sideGuards: [
          'M27 25 L9 18 L15 36 L8 49 L19 58 L15 73 L28 79 Z',
          'M93 25 L111 18 L105 36 L112 49 L101 58 L105 73 L92 79 Z',
        ],
      };
  }
}

export function RankEmblem({
  rank,
  size = 'md',
  animated = false,
  locked = false,
  className = '',
}: {
  rank: RankDef;
  size?: RankEmblemSize;
  animated?: boolean;
  locked?: boolean;
  className?: string;
}) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '');
  const shield = getShieldPaths(rank.shape);
  const showDetail = size === 'md' || size === 'lg' || size === 'xl';

  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center select-none ${SIZE_CLASSES[size]} ${
        animated ? 'animate-rank-float' : ''
      } ${locked ? 'opacity-45 grayscale-[0.55]' : ''} ${className}`}
    >
      {/* Ambient Radial Aura */}
      {(size === 'lg' || size === 'xl') && !locked && (
        <div
          className="pointer-events-none absolute inset-1 rounded-full blur-2xl"
          style={{
            background: `radial-gradient(circle, ${rank.coreHex}44 0%, ${rank.accentHex}18 48%, transparent 74%)`,
          }}
          aria-hidden="true"
        />
      )}

      <svg
        viewBox="0 0 120 120"
        fill="none"
        className="relative h-full w-full drop-shadow-[0_10px_22px_rgba(0,0,0,0.65)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`rfL-${uid}`} x1="18" y1="12" x2="62" y2="112" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={rank.frameLight} />
            <stop offset="55%" stopColor={rank.frameDark} />
            <stop offset="100%" stopColor="#1b1d24" />
          </linearGradient>
          <linearGradient id={`rfR-${uid}`} x1="102" y1="12" x2="58" y2="112" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={rank.frameDark} />
            <stop offset="65%" stopColor="#262831" />
            <stop offset="100%" stopColor="#121318" />
          </linearGradient>
          <radialGradient id={`rBg-${uid}`} cx="50%" cy="46%" r="55%">
            <stop offset="0%" stopColor={rank.coreHex} stopOpacity="0.46" />
            <stop offset="48%" stopColor={rank.innerBg} stopOpacity="0.98" />
            <stop offset="100%" stopColor="#090a0e" stopOpacity="1" />
          </radialGradient>
          <radialGradient id={`rGlow-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={rank.coreBright} stopOpacity="0.85" />
            <stop offset="50%" stopColor={rank.coreHex} stopOpacity="0.45" />
            <stop offset="100%" stopColor={rank.coreHex} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`rCore-${uid}`} x1="42" y1="34" x2="78" y2="82" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={rank.coreBright} />
            <stop offset="52%" stopColor={rank.accentHex} />
            <stop offset="100%" stopColor={rank.coreHex} />
          </linearGradient>
        </defs>

        {/* Celestial Halo behind Top Tier Shields */}
        {(rank.core === 'eternal' || rank.core === 'aurora') && (
          <circle
            cx="60"
            cy="58"
            r="49"
            stroke={rank.accentHex}
            strokeOpacity="0.28"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />
        )}

        {/* Integrated Heraldic Side Guards / Shield Wings */}
        {shield.sideGuards?.map((guardPath, idx) => (
          <path
            key={guardPath}
            d={guardPath}
            fill={idx === 0 ? `url(#rfL-${uid})` : `url(#rfR-${uid})`}
            stroke="#08090c"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        ))}

        {/* Integrated Top Heraldic Crown / Shield Crest */}
        {shield.crest && (
          <g>
            <path
              d={shield.crest}
              fill={rank.frameDark}
              stroke="#08090c"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            {shield.crestHighlight && (
              <path d={shield.crestHighlight} fill={rank.frameLight} fillOpacity="0.82" />
            )}
          </g>
        )}

        {/* Shield Outer Shadow Silhouette */}
        <path d={shield.outer} fill="#0b0c10" stroke="#08090c" strokeWidth="2.4" strokeLinejoin="round" />

        {/* 3D Left & Right Beveled Shield Rim */}
        <path d={shield.leftFacet} fill={`url(#rfL-${uid})`} strokeLinejoin="round" />
        <path d={shield.rightFacet} fill={`url(#rfR-${uid})`} strokeLinejoin="round" />

        {/* Metallic Specular Edge Highlight */}
        <path
          d={shield.outer}
          stroke={rank.frameLight}
          strokeOpacity="0.52"
          strokeWidth="1.1"
          strokeLinejoin="round"
        />

        {/* Forged Shield Corner & Point Rivets */}
        {showDetail &&
          shield.rivets.map(([rx, ry], idx) => (
            <g key={`${rx}-${ry}-${idx}`}>
              <circle cx={rx} cy={ry} r="2.1" fill="#0d0e13" />
              <circle cx={rx} cy={ry} r="1.4" fill={rank.frameLight} fillOpacity="0.88" />
            </g>
          ))}

        {/* Inner Shield Field */}
        <path
          d={shield.inner}
          fill={`url(#rBg-${uid})`}
          stroke={rank.frameLight}
          strokeOpacity="0.45"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />

        {/* Heraldic Halved Shield Plane (Dimidiation Depth) */}
        <path d={shield.innerLeft} fill="#ffffff" fillOpacity="0.04" />
        {showDetail && (
          <line
            x1="60"
            y1="24"
            x2="60"
            y2="98"
            stroke={rank.accentHex}
            strokeOpacity="0.18"
            strokeWidth="0.9"
          />
        )}

        {/* Crisp Inner Heraldic Trim Line */}
        <path
          d={shield.inner}
          stroke={rank.coreHex}
          strokeOpacity="0.55"
          strokeWidth="0.8"
          strokeLinejoin="round"
        />

        {/* Ambient Inner Boss Glow */}
        <circle cx="60" cy="57" r="21" fill={`url(#rGlow-${uid})`} />

        {/* Bespoke Heraldic Charge / Emblem */}
        {renderRankCore(rank, `url(#rCore-${uid})`, showDetail)}
      </svg>
    </div>
  );
}

function renderRankCore(rank: RankDef, coreFill: string, showDetail: boolean) {
  switch (rank.core) {
    case 'ember':
      return (
        <g>
          <path d="M60 41 L71 57 L60 73 L49 57 Z" fill={coreFill} stroke={rank.coreBright} strokeWidth="1.1" />
          <path d="M60 41 L60 73 L49 57 Z" fill="#ffffff" fillOpacity="0.24" />
        </g>
      );
    case 'rune':
      return (
        <g>
          <path d="M60 38 L74 57 L60 77 L46 57 Z" fill={coreFill} stroke={rank.coreBright} strokeWidth="1.1" />
          <path d="M60 43 L60 72 M52 54 L68 60" stroke="#1f140a" strokeWidth="1.7" strokeLinecap="round" />
        </g>
      );
    case 'spark':
      return (
        <g>
          <path
            d="M60 37 L65 52 L79 57 L65 62 L60 78 L55 62 L41 57 L55 52 Z"
            fill={coreFill}
            stroke={rank.coreBright}
            strokeWidth="1.1"
          />
          <circle cx="60" cy="57" r="4" fill={rank.coreBright} />
        </g>
      );
    case 'fissure':
      return (
        <g>
          <path d="M60 37 L74 53 L68 75 L52 75 L46 53 Z" fill={coreFill} stroke={rank.coreBright} strokeWidth="1.1" />
          <path d="M60 37 L57 55 L64 60 L59 75" stroke="#0b2416" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      );
    case 'crystal':
      return (
        <g>
          <path d="M60 36 L75 56 L60 79 L45 56 Z" fill={coreFill} stroke={rank.coreBright} strokeWidth="1.2" />
          <path d="M60 36 L60 79 L45 56 Z" fill="#ffffff" fillOpacity="0.25" />
          {showDetail && (
            <>
              <path d="M45 56 L75 56" stroke={rank.coreBright} strokeWidth="0.9" strokeOpacity="0.8" />
              <path d="M53 46 L60 56 L66 67" stroke={rank.coreBright} strokeWidth="0.9" strokeOpacity="0.7" />
            </>
          )}
        </g>
      );
    case 'orb':
      return (
        <g>
          <ellipse cx="60" cy="57" rx="18" ry="8" transform="rotate(-24 60 57)" stroke={rank.coreBright} strokeWidth="1.3" strokeOpacity="0.75" />
          <circle cx="60" cy="57" r="11.5" fill={coreFill} stroke={rank.coreBright} strokeWidth="1.2" />
          <ellipse cx="56" cy="53" rx="3.5" ry="2.2" transform="rotate(-25 56 53)" fill="#ffffff" fillOpacity="0.65" />
        </g>
      );
    case 'star':
      return (
        <g>
          <path
            d="M60 35 L65 49 L79 49 L68 58 L73 73 L60 65 L47 73 L52 58 L41 49 L55 49 Z"
            fill={coreFill}
            stroke={rank.coreBright}
            strokeWidth="1.1"
          />
          <circle cx="60" cy="57" r="4.5" fill={rank.coreBright} />
        </g>
      );
    case 'prism':
      return (
        <g>
          <path d="M60 35 L76 48 L76 66 L60 79 L44 66 L44 48 Z" fill={coreFill} stroke={rank.coreBright} strokeWidth="1.2" />
          <path d="M60 35 L60 79 L44 66 L44 48 Z" fill="#ffffff" fillOpacity="0.24" />
          <path d="M60 44 L67 57 L60 70 L53 57 Z" fill={rank.coreBright} fillOpacity="0.85" />
        </g>
      );
    case 'solar':
      return (
        <g>
          <path
            d="M60 35 L64 46 L76 41 L71 53 L82 57 L71 61 L76 73 L64 68 L60 79 L56 68 L44 73 L49 61 L38 57 L49 53 L44 41 L56 46 Z"
            fill={coreFill}
            stroke={rank.coreBright}
            strokeWidth="1"
          />
          <circle cx="60" cy="57" r="7.5" fill={rank.coreBright} />
        </g>
      );
    case 'nova':
      return (
        <g>
          <path
            d="M60 34 L64 50 L80 44 L68 57 L80 70 L64 64 L60 80 L56 64 L40 70 L52 57 L40 44 L56 50 Z"
            fill={coreFill}
            stroke={rank.coreBright}
            strokeWidth="1.1"
          />
          <path d="M60 47 L67 57 L60 67 L53 57 Z" fill="#ffffff" />
        </g>
      );
    case 'hourglass':
      return (
        <g>
          <path d="M48 40 L72 40 L61 56 L72 74 L48 74 L59 56 Z" fill={coreFill} stroke={rank.coreBright} strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M46 40 L74 40 M46 74 L74 74" stroke={rank.coreBright} strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="60" cy="57" r="2.6" fill="#ffffff" />
        </g>
      );
    case 'crown':
      return (
        <g>
          <path d="M60 36 L75 56 L60 78 L45 56 Z" fill={coreFill} fillOpacity="0.45" stroke={rank.coreBright} strokeWidth="1" />
          <path
            d="M44 63 L46 47 L54 55 L60 43 L66 55 L74 47 L76 63 Z"
            fill={coreFill}
            stroke={rank.coreBright}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        </g>
      );
    case 'aurora':
      return (
        <g>
          <path d="M51 39 L58 46 L58 70 L51 76 L45 68 L45 46 Z" fill={coreFill} stroke={rank.coreBright} strokeWidth="1" />
          <path d="M69 39 L75 46 L75 68 L69 76 L62 70 L62 46 Z" fill={coreFill} stroke={rank.coreBright} strokeWidth="1" />
          <path d="M60 35 L65 57 L60 80 L55 57 Z" fill={rank.coreBright} />
        </g>
      );
    case 'eternal':
      return (
        <g>
          <circle cx="60" cy="57" r="17" stroke={rank.coreBright} strokeOpacity="0.65" strokeWidth="1.1" />
          <ellipse cx="60" cy="57" rx="21" ry="8" transform="rotate(28 60 57)" stroke={rank.accentHex} strokeWidth="1.2" />
          <ellipse cx="60" cy="57" rx="21" ry="8" transform="rotate(-28 60 57)" stroke={rank.coreBright} strokeWidth="1.2" />
          <path d="M60 36 L68 57 L60 78 L52 57 Z" fill={coreFill} stroke="#ffffff" strokeWidth="1.2" />
          <circle cx="60" cy="57" r="4.5" fill="#ffffff" />
        </g>
      );
  }
}
