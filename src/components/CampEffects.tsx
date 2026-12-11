import { useId, type CSSProperties } from 'react';
import type { ClassName } from '../types/arcana';
import type { WeatherKind } from '../engine/atmosphere';
import { CAMP_MOUNTAIN_PATHS, CAMP_TREE_PATHS } from './campPixelArt';

const stars = [[30, 50], [53, 46], [63, 31], [78, 20], [92, 48], [103, 27], [117, 41], [132, 31], [148, 17], [156, 45], [168, 24], [199, 25], [208, 43], [222, 29]];

export type CampDayPhase = 'morning' | 'day' | 'evening' | 'night';
export type CampSceneId = 'camp-eldoria' | 'camp-frostfang' | 'camp-aetherium' | 'camp-ashen' | 'camp-moonveil';

export interface CampEffectsProps {
  dayPhase?: CampDayPhase;
  sceneId?: CampSceneId;
  weather?: WeatherKind;
  isWinter?: boolean;
  className?: ClassName;
  equippedWeapon?: string;
  isOnExpedition?: boolean;
  tasksAllDone?: boolean;
}

function resolveWeaponId(className: ClassName = 'Knight', equippedWeapon?: string): string {
  if (equippedWeapon) return equippedWeapon;
  switch (className) {
    case 'Mage': return 'runestaff';
    case 'Healer': return 'acolyte-scepter';
    case 'Rogue': return 'shadowdagger';
    case 'Bowman': return 'huntingbow';
    default: return 'ironsword';
  }
}

function LeaningTreeWeapon({ className = 'Knight', equippedWeapon }: { className?: ClassName; equippedWeapon?: string }) {
  const weaponId = resolveWeaponId(className, equippedWeapon);

  // Staves & Scepters (leaning diagonally against left tree trunk: top (17,74) -> butt (26,112))
  if (
    weaponId === 'runestaff' ||
    weaponId === 'celestial-wand' ||
    weaponId === 'frost-staff' ||
    weaponId === 'apprentice-wand' ||
    weaponId === 'ember-rod' ||
    weaponId === 'astral-archstaff' ||
    weaponId === 'acolyte-scepter' ||
    weaponId === 'olive-wardstaff' ||
    weaponId === 'seraph-crozier' ||
    weaponId === 'lumen-relic-staff'
  ) {
    const shaft =
      weaponId === 'frost-staff'
        ? '#b8d4eb'
        : weaponId === 'acolyte-scepter' || weaponId === 'seraph-crozier' || weaponId === 'lumen-relic-staff'
          ? '#d6b462'
          : weaponId === 'olive-wardstaff'
            ? '#648a58'
            : '#7a5233';
    const orbOuter =
      weaponId === 'celestial-wand' || weaponId === 'astral-archstaff'
        ? '#6b469c'
        : weaponId === 'frost-staff'
          ? '#4f8dc4'
          : weaponId === 'ember-rod'
            ? '#b84228'
            : weaponId === 'acolyte-scepter' || weaponId === 'seraph-crozier' || weaponId === 'lumen-relic-staff'
              ? '#4b8f73'
              : weaponId === 'olive-wardstaff'
                ? '#3d8759'
                : weaponId === 'apprentice-wand'
                  ? '#5c7a52'
                  : '#503978';
    const orbInner =
      weaponId === 'celestial-wand' || weaponId === 'astral-archstaff'
        ? '#ff9ee0'
        : weaponId === 'frost-staff'
          ? '#a6f4ff'
          : weaponId === 'ember-rod'
            ? '#ffb547'
            : weaponId === 'acolyte-scepter' || weaponId === 'seraph-crozier' || weaponId === 'lumen-relic-staff'
              ? '#9cf7c8'
              : weaponId === 'olive-wardstaff'
                ? '#a7f589'
                : weaponId === 'apprentice-wand'
                  ? '#a3e8b5'
                  : '#5be3e6';
    return (
      <g shapeRendering="crispEdges">
        {/* Ground shadow */}
        <rect x="23" y="111" width="6" height="2" fill="#130f1a" opacity=".55" />
        {/* Dark outline behind leaning staff */}
        <path d="M15 72h5v5h-1v4h1v5h1v5h1v5h1v5h1v5h1v6h-4v-5h-1v-5h-1v-5h-1v-5h-1v-5h-1v-5h-1z" fill="#1c1524" />
        {/* Shaft leaning from (17,77) to (25,111) */}
        <path d="M17 77h2v4h1v5h1v5h1v5h1v5h1v5h1v5h-2v-5h-1v-5h-1v-5h-1v-5h-1v-5h-1v-5h-1z" fill={shaft} />
        <rect x="17" y="79" width="2" height="2" fill="#e0ba63" />
        {/* Glowing crystal orb head */}
        <rect x="15" y="72" width="5" height="5" fill={orbOuter} />
        <rect x="16" y="73" width="3" height="3" fill={orbInner} />
        <rect x="16" y="73" width="1" height="1" fill="#ffffff" />
      </g>
    );
  }

  // Bows & Crossbows leaning against the tree
  if (
    weaponId === 'huntingbow' ||
    weaponId === 'oak-shortbow' ||
    weaponId === 'windrunner-longbow' ||
    weaponId === 'hunter-crossbow' ||
    weaponId === 'starfall-arbalest'
  ) {
    const bowWood =
      weaponId === 'windrunner-longbow'
        ? '#589c74'
        : weaponId === 'oak-shortbow'
          ? '#b88856'
          : weaponId === 'starfall-arbalest'
            ? '#d9b559'
            : '#8f6236';
    const isCrossbow = weaponId === 'hunter-crossbow' || weaponId === 'starfall-arbalest';
    if (isCrossbow) {
      return (
        <g shapeRendering="crispEdges">
          <rect x="22" y="111" width="6" height="2" fill="#130f1a" opacity=".55" />
          <path d="M16 88h8v3h2v6h-1v15h-4v-14h-3v-3h-2z" fill="#1c1524" />
          <path d="M17 90h6v2h-2v19h-2v-19h-2z" fill="#6e4930" />
          <path d="M16 89h8v2h-8z" fill={bowWood} />
          <rect x="17" y="91" width="6" height="1" fill="#ebe3cc" />
          <rect x="19" y="88" width="2" height="3" fill={weaponId === 'starfall-arbalest' ? '#9be8ff' : '#dce8f5'} />
        </g>
      );
    }
    return (
      <g shapeRendering="crispEdges">
        <rect x="23" y="111" width="6" height="2" fill="#130f1a" opacity=".55" />
        {/* Curved bow outline */}
        <path d="M15 78h4v3h2v5h2v11h1v7h1v8h-4v-6h-1v-8h-2v-10h-2v-5h-1z" fill="#1c1524" />
        {/* Bow stave */}
        <path d="M16 79h2v4h2v5h1v10h1v7h1v6h-2v-5h-1v-8h-1v-9h-2v-5h-1z" fill={bowWood} />
        <rect x="19" y="92" width="2" height="4" fill="#59422c" />
        {/* Bowstring */}
        <path d="M18 80v6h1v7h1v8h1v9h-1v-8h-1v-8h-1v-7h-1z" fill="#ebe3cc" opacity=".9" />
      </g>
    );
  }

  // Daggers, Scythe, Katana (Rogue)
  if (
    weaponId === 'shadowdagger' ||
    weaponId === 'rusty-dirk' ||
    weaponId === 'viper-twinblades' ||
    weaponId === 'nightfang-kris' ||
    weaponId === 'reaper-scythe' ||
    weaponId === 'crimson-katana'
  ) {
    if (weaponId === 'reaper-scythe') {
      return (
        <g shapeRendering="crispEdges">
          <rect x="23" y="111" width="6" height="2" fill="#130f1a" opacity=".55" />
          <path d="M14 73h11v5h-3v2h-2v30h-4v-29h-2z" fill="#1c1524" />
          <path d="M18 77h2v34h-2z" transform="skewX(10)" fill="#4d3930" />
          <path d="M15 74h9v3h-4v2h-4z" fill="#9eb2c9" />
          <path d="M16 74h7v1h-7z" fill="#e3edfa" />
        </g>
      );
    }
    const blade =
      weaponId === 'nightfang-kris'
        ? '#455069'
        : weaponId === 'viper-twinblades'
          ? '#52a882'
          : weaponId === 'crimson-katana'
            ? '#dfe6f2'
            : weaponId === 'rusty-dirk'
              ? '#8c99ab'
              : '#5c4b82';
    const edge =
      weaponId === 'nightfang-kris'
        ? '#86f0be'
        : weaponId === 'viper-twinblades'
          ? '#b8ffe0'
          : weaponId === 'crimson-katana'
            ? '#ffffff'
            : '#cfc2f5';
    const hilt = weaponId === 'crimson-katana' ? '#a62e46' : weaponId === 'nightfang-kris' ? '#e0b85c' : '#a63f5f';
    const isKatana = weaponId === 'crimson-katana';
    return (
      <g shapeRendering="crispEdges">
        <rect x="23" y="111" width="5" height="2" fill="#130f1a" opacity=".55" />
        {isKatana ? (
          <>
            <path d="M16 77h4v5h1v5h1v5h1v6h2v4h-1v10h-4v-10h-2v-3h2v-5h-1v-6h-1v-5h-1v-6z" fill="#1c1524" />
            <path d="M17 78h2v5h1v6h1v6h1v6h-2v-6h-1v-6h-1v-6h-1z" fill={blade} />
            <path d="M17 78h1v5h1v6h1v6h1v5h-1v-5h-1v-6h-1v-6h-1z" fill={edge} />
            <rect x="19" y="100" width="5" height="2" fill="#d9b559" />
            <rect x="21" y="102" width="2" height="9" fill={hilt} />
          </>
        ) : (
          <>
            {/* Rogue twin blades / sleek dagger leaning upright at tree base */}
            <path d="M18 89h4v5h1v5h1v13h-4v-11h-2v-3h1v-4h-1z" fill="#1c1524" />
            <path d="M19 90h2v5h1v5h1v4h-2v-4h-1v-5h-1z" fill={blade} />
            <path d="M19 90h1v5h1v5h1v3h-1v-3h-1v-5h-1z" fill={edge} />
            <rect x="20" y="103" width="4" height="2" fill="#3a3447" />
            <rect x="21" y="105" width="2" height="6" fill={hilt} />
          </>
        )}
      </g>
    );
  }

  // Axes, Halberd, Mace, and Swords (Knight / default)
  if (weaponId === 'sunflare-axe' || weaponId === 'iron-halberd') {
    const isAxe = weaponId === 'sunflare-axe';
    return (
      <g shapeRendering="crispEdges">
        <rect x="23" y="111" width="6" height="2" fill="#130f1a" opacity=".55" />
        <path d="M14 75h8v8h-2v5h1v6h1v6h1v12h-4v-12h-1v-6h-1v-6h-1v-5h-2z" fill="#1c1524" />
        <path d="M17 77h2v6h1v6h1v6h1v6h1v10h-2v-10h-1v-6h-1v-6h-1v-6h-1z" fill="#6e4930" />
        <path d="M14 76h5v6h-4z" fill={isAxe ? '#e08943' : '#9eb2c9'} />
        <rect x="14" y="77" width="2" height="4" fill={isAxe ? '#ffd478' : '#edf5fc'} />
      </g>
    );
  }

  const isClaymore = weaponId === 'obsidian-claymore';
  const isMoonblade = weaponId === 'moonblade';
  const isCandy = weaponId === 'candycane-blade';
  const blade = isClaymore
    ? '#524f69'
    : isMoonblade
      ? '#6ca4de'
      : isCandy
        ? '#f7f7fc'
        : weaponId === 'steelblade'
          ? '#a9c1db'
          : '#8a99ad';
  const shine = isClaymore
    ? '#d09eff'
    : isMoonblade
      ? '#dcf2ff'
      : isCandy
        ? '#d93644'
        : '#eef5fc';
  const guard = isCandy ? '#5cc474' : isClaymore ? '#e8c468' : '#d4aa57';
  const grip = isCandy ? '#b82836' : isClaymore ? '#3e395e' : '#6e4c34';

  return (
    <g shapeRendering="crispEdges">
      {/* Ground shadow */}
      <rect x="23" y="111" width="6" height="2" fill="#130f1a" opacity=".55" />
      {/* Dark outline */}
      <path d="M15 76h5v5h1v5h1v5h1v6h1v4h2v3h-2v8h-4v-8h-2v-3h2v-4h-1v-6h-1v-5h-1v-5h-1z" fill="#1c1524" />
      {/* Diagonal Sword Blade leaning against tree */}
      <path d="M16 77h3v5h1v5h1v5h1v6h-2v-6h-1v-5h-1v-5h-1v-5h-1z" fill={blade} />
      <path d="M16 77h1v5h1v5h1v5h1v5h-1v-5h-1v-5h-1v-5h-1z" fill={shine} />
      {isCandy && (
        <>
          <rect x="17" y="81" width="2" height="2" fill="#d93644" />
          <rect x="19" y="89" width="2" height="2" fill="#d93644" />
        </>
      )}
      {/* Crossguard & Grip */}
      <rect x="19" y="98" width="6" height="2" fill={guard} />
      <rect x="21" y="100" width="2" height="10" fill={grip} />
      <rect x="21" y="110" width="3" height="2" fill={guard} />
    </g>
  );
}

const BIOME_PALETTES: Record<CampSceneId, {
  skyTop: string;
  skyMid: string;
  skyLow: string;
  farMtn: string;
  nearMtn: string;
  mtnMid: string;
  mtnLit: string;
  mtnEdge: string;
  mtnSnow: string;
  pineFar: string;
  pineNear: string;
  pineRim: string;
  trunkDark: string;
  trunkMid: string;
  trunkLit: string;
  trunkRim: string;
  leafDark: string;
  leafMid: string;
  leafEdge: string;
  leafTip: string;
  moonHalo: string;
}> = {
  'camp-eldoria': {
    skyTop: '#0d0b17',
    skyMid: '#1e1638',
    skyLow: '#3a2a5e',
    farMtn: '#23193f',
    nearMtn: '#150f28',
    mtnMid: '#36265c',
    mtnLit: '#4b3778',
    mtnEdge: '#7357ad',
    mtnSnow: '#baa2eb',
    pineFar: '#161129',
    pineNear: '#0f0b1d',
    pineRim: '#2e224f',
    trunkDark: '#1c1522',
    trunkMid: '#2f252e',
    trunkLit: '#48383b',
    trunkRim: '#694f4d',
    leafDark: '#130f22',
    leafMid: '#241a3b',
    leafEdge: '#3a2a5c',
    leafTip: '#5c458c',
    moonHalo: '#c2a8ff',
  },
  'camp-frostfang': {
    skyTop: '#0b101c',
    skyMid: '#192640',
    skyLow: '#35486e',
    farMtn: '#1f2e4a',
    nearMtn: '#121c2e',
    mtnMid: '#31476e',
    mtnLit: '#496391',
    mtnEdge: '#7da0d4',
    mtnSnow: '#d6e9ff',
    pineFar: '#131d30',
    pineNear: '#0c1321',
    pineRim: '#32486e',
    trunkDark: '#171724',
    trunkMid: '#2d3140',
    trunkLit: '#525465',
    trunkRim: '#73788f',
    leafDark: '#0f1624',
    leafMid: '#1d2b45',
    leafEdge: '#354c73',
    leafTip: '#5d7fb3',
    moonHalo: '#9cc7ff',
  },
  'camp-aetherium': {
    skyTop: '#0d0919',
    skyMid: '#231442',
    skyLow: '#40286b',
    farMtn: '#28164a',
    nearMtn: '#170c2e',
    mtnMid: '#3f256d',
    mtnLit: '#583891',
    mtnEdge: '#8a5fd1',
    mtnSnow: '#d3b5ff',
    pineFar: '#180d30',
    pineNear: '#0f071f',
    pineRim: '#3d226e',
    trunkDark: '#1a1324',
    trunkMid: '#2e243d',
    trunkLit: '#4c3e5e',
    trunkRim: '#6e5a85',
    leafDark: '#120b21',
    leafMid: '#251742',
    leafEdge: '#432a70',
    leafTip: '#6b47ad',
    moonHalo: '#cca6ff',
  },
  'camp-ashen': {
    skyTop: '#160b11',
    skyMid: '#331920',
    skyLow: '#5c2f2d',
    farMtn: '#361b21',
    nearMtn: '#211014',
    mtnMid: '#52292b',
    mtnLit: '#733b36',
    mtnEdge: '#ab5e50',
    mtnSnow: '#e6baaa',
    pineFar: '#211115',
    pineNear: '#13090c',
    pineRim: '#4a2528',
    trunkDark: '#1d141d',
    trunkMid: '#33222b',
    trunkLit: '#523839',
    trunkRim: '#75504a',
    leafDark: '#170d11',
    leafMid: '#2e181e',
    leafEdge: '#522b30',
    leafTip: '#804448',
    moonHalo: '#ffbaa1',
  },
  'camp-moonveil': {
    skyTop: '#0b0e1c',
    skyMid: '#1a2142',
    skyLow: '#2e3866',
    farMtn: '#1e2547',
    nearMtn: '#12172e',
    mtnMid: '#2f3a69',
    mtnLit: '#42528c',
    mtnEdge: '#7084cc',
    mtnSnow: '#bfd0ff',
    pineFar: '#131830',
    pineNear: '#0b0f1f',
    pineRim: '#2e3b70',
    trunkDark: '#171626',
    trunkMid: '#2b293d',
    trunkLit: '#48405c',
    trunkRim: '#685d82',
    leafDark: '#0f1326',
    leafMid: '#1d2547',
    leafEdge: '#36467d',
    leafTip: '#5c73ba',
    moonHalo: '#a3beff',
  },
};

// Coordinates in unified 240x400 canvas (camp-*.webp sits at y=256..400)
const skyStars: readonly [number, number, boolean?][] = [
  [84, 56], [108, 46], [134, 60, true], [154, 44], [192, 52], [216, 66],
  [58, 92], [96, 84, true], [122, 98], [142, 78], [202, 88, true], [222, 104],
  [76, 126], [106, 118, true], [138, 124], [164, 112], [214, 128],
  [66, 162], [92, 148], [156, 164], [208, 174], [48, 186], [220, 198],
  [72, 224], [186, 228], [206, 218], [52, 242], [228, 246],
];

const canopyFireflies: readonly [number, number][] = [
  [44, 212], [68, 232], [90, 216], [104, 244], [36, 172],
];

/**
 * Shared 240x400 background scene rendered BOTH behind .camp-landscape (z=0)
 * AND masked into CampEffects (y=-256) so the upper & lower halves share one
 * exact sky, mountain peak, clouds, and forest horizon with zero split.
 */
function CampUnifiedBackground({
  uid,
  dayPhase = 'night',
  sceneId = 'camp-eldoria',
  weather = 'clear',
  isWinter = false,
}: {
  uid: string;
  dayPhase?: CampDayPhase;
  sceneId?: CampSceneId;
  weather?: WeatherKind;
  isWinter?: boolean;
}) {
  const palette = BIOME_PALETTES[sceneId] ?? BIOME_PALETTES['camp-eldoria'];
  const isNight = dayPhase === 'night';
  const isEvening = dayPhase === 'evening';
  const isMorning = dayPhase === 'morning';
  const isDay = dayPhase === 'day';
  const snowyPeaks = isWinter || sceneId === 'camp-frostfang';

  const skyTop = isDay ? '#0e1e38' : isMorning ? '#151930' : isEvening ? '#130e24' : palette.skyTop;
  const skyMid = isDay ? '#225996' : isMorning ? '#4d4166' : isEvening ? '#4d2542' : palette.skyMid;
  const skyLow = isDay ? '#4c8bc9' : isMorning ? '#c27b6d' : isEvening ? '#9e474e' : palette.skyLow;

  const farMtn = isDay ? '#294973' : isMorning ? '#423459' : isEvening ? '#382042' : palette.farMtn;
  const nearMtn = isDay ? '#1b3354' : isMorning ? '#2b2140' : isEvening ? '#241430' : palette.nearMtn;
  const mtnMid = isDay ? '#386094' : isMorning ? '#584066' : isEvening ? '#4d294d' : palette.mtnMid;
  const mtnLit = isDay ? '#497bb5' : isMorning ? '#6d4b73' : isEvening ? '#633357' : palette.mtnLit;
  const mtnEdge = isDay ? '#8fc3f5' : isMorning ? '#f0a675' : isEvening ? '#d46c5c' : palette.mtnEdge;
  const mtnSnow = isDay ? '#e8f4ff' : isMorning ? '#ffd9c2' : isEvening ? '#e8a9b8' : palette.mtnSnow;

  const pineFar = isDay ? '#18304d' : isMorning ? '#261e38' : isEvening ? '#21132b' : palette.pineFar;
  const pineNear = isDay ? '#102136' : isMorning ? '#1b1529' : isEvening ? '#160c1f' : palette.pineNear;
  const pineRim = isDay ? '#2f5a8a' : isMorning ? '#4d3a69' : isEvening ? '#45224d' : palette.pineRim;
  const cloudFill = isDay ? '#eef7ff' : isMorning ? '#ffd7b8' : isEvening ? '#d4829c' : palette.mtnLit;
  const cloudRim = isDay ? '#ffffff' : isMorning ? '#ffeed9' : isEvening ? '#f2acc0' : palette.mtnSnow;

  return (
    <g>
      <defs>
        <linearGradient id={uid + 'skyGrad'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skyTop} />
          <stop offset="46%" stopColor={skyMid} />
          <stop offset="78%" stopColor={skyLow} />
          <stop offset="94%" stopColor={nearMtn} />
          <stop offset="100%" stopColor="#0d0d0f" />
        </linearGradient>
        <radialGradient id={uid + 'horizonMist'}>
          <stop stopColor={isEvening ? '#ea854b' : isMorning ? '#f5bc6c' : palette.moonHalo} stopOpacity=".22" />
          <stop offset="1" stopColor={skyLow} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Unified sky */}
      <rect x="0" y="0" width="240" height="400" fill={`url(#${uid}skyGrad)`} />

      {/* Atmospheric glow behind mountain & treeline */}
      <ellipse cx="132" cy="274" rx="120" ry="68" fill={`url(#${uid}horizonMist)`} />

      {/* Crisp twinkle stars + 1px starfield */}
      {(isNight || isEvening) && (
        <g shapeRendering="crispEdges">
          {skyStars.map(([x, y, cross], i) =>
            cross ? (
              <path
                key={x + '-' + y}
                d={`M${x} ${y - 2}h1v2h2v1h-2v2h-1v-2h-2v-1h2z`}
                fill="#f5efff"
                opacity={isEvening ? '.36' : '.72'}
                className="camp-star"
                style={{ animationDelay: `-${i * 421}ms` }}
              />
            ) : (
              <rect
                key={x + '-' + y}
                x={x}
                y={y}
                width="1"
                height="1"
                fill="#e8dcff"
                opacity={isEvening ? '.26' : '.58'}
                className="camp-star"
                style={{ animationDelay: `-${i * 347}ms` }}
              />
            )
          )}
          {isNight && (
            <g className="camp-shooting-star">
              <rect x="118" y="96" width="2" height="1" fill="#ffffff" />
              <rect x="115" y="95" width="3" height="1" fill="#d9ccff" opacity=".7" />
              <rect x="112" y="94" width="3" height="1" fill="#a894f5" opacity=".38" />
            </g>
          )}
        </g>
      )}

      {/* Layered 2x2-pixel clouds with shadowed undersides & lit upper billows */}
      <g shapeRendering="crispEdges" opacity={isNight ? '.42' : isEvening ? '.48' : '.56'}>
        <path d="M48 214h10v-4h12v-4h16v4h10v4h8v2H46v-2z" fill={cloudFill} />
        <path d="M68 206h16v2H68zm-12 4h10v2H56zm30 0h10v2H86z" fill={cloudRim} opacity=".6" />
        <path d="M46 214h58v2H46z" fill={farMtn} opacity=".55" />

        <path d="M160 194h12v-4h18v-2h14v4h12v2h8v2h-66v-2z" fill={cloudFill} />
        <path d="M188 188h14v2h-14zm-18 4h12v2h-12zm34 0h10v2h-10z" fill={cloudRim} opacity=".58" />
        <path d="M158 194h66v2h-66z" fill={farMtn} opacity=".52" />

        <path d="M144 226h14v-2h18v-2h10v2h10v2h8v2h-62v-2z" fill={cloudFill} opacity=".72" />
        <path d="M174 222h12v2h-12z" fill={cloudRim} opacity=".45" />
      </g>

      {/* Chunky 2x2-Pixel Alpine Mountains with Crag Shelves, Dark Ravines & Moonlit Summit */}
      <g shapeRendering="crispEdges">
        <path d={CAMP_MOUNTAIN_PATHS.farMtn} fill={farMtn} />
        <path d={CAMP_MOUNTAIN_PATHS.nearMtn} fill={nearMtn} />
        <path d={CAMP_MOUNTAIN_PATHS.mtnMid} fill={mtnMid} />
        <path d={CAMP_MOUNTAIN_PATHS.mtnLit} fill={mtnLit} />
        <path d={CAMP_MOUNTAIN_PATHS.mtnEdge} fill={mtnEdge} />
        <path
          d={CAMP_MOUNTAIN_PATHS.mtnSnow}
          fill={mtnSnow}
          opacity={snowyPeaks ? '.95' : '.82'}
        />
      </g>

      {/* Multi-Layered Pixel Pine Forest Horizon */}
      <g shapeRendering="crispEdges">
        <path d={CAMP_MOUNTAIN_PATHS.pineFar} fill={pineFar} />
        <path d={CAMP_MOUNTAIN_PATHS.pineFarRim} fill={mtnMid} />
        <path d={CAMP_MOUNTAIN_PATHS.pineNear} fill={pineNear} />
        <path d={CAMP_MOUNTAIN_PATHS.pineRim} fill={pineRim} />
        <path
          d={CAMP_MOUNTAIN_PATHS.pineSnow}
          fill={snowyPeaks ? mtnSnow : pineRim}
          opacity={snowyPeaks ? '.86' : '.72'}
        />
      </g>

      {/* Extended snowfall */}
      {(weather === 'snow' || isWinter) && Array.from({ length: 14 }, (_, i) => (
        <rect
          key={i}
          x={(i * 19 + 9) % 236}
          y={48 + ((i * 13) % 140)}
          width={i % 3 === 0 ? 2 : 1}
          height={i % 3 === 0 ? 2 : 1}
          fill="#eef6ff"
          opacity="0"
          className="camp-snow-flake"
          style={{
            animationDuration: `${3000 + (i % 5) * 420}ms`,
            animationDelay: `-${i * 349}ms`,
          }}
        />
      ))}
    </g>
  );
}

/**
 * Always-visible Moon / Sun positioned cleanly in the upper-right sky pocket
 * so it is never cropped off-screen on short, tall, or landscape viewports.
 */
export function CampMoon({
  dayPhase = 'night',
  sceneId = 'camp-eldoria',
  weather = 'clear',
}: {
  dayPhase?: CampDayPhase;
  sceneId?: CampSceneId;
  weather?: WeatherKind;
}) {
  const id = useId();
  const palette = BIOME_PALETTES[sceneId] ?? BIOME_PALETTES['camp-eldoria'];
  const isNight = dayPhase === 'night';
  const isEvening = dayPhase === 'evening';
  const isMorning = dayPhase === 'morning';

  if ((isMorning || dayPhase === 'day') && weather === 'storm') return null;

  return (
    <svg
      viewBox="0 0 48 48"
      className="camp-stage-moon pointer-events-none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={id + 'mHalo'}>
          <stop stopColor={palette.moonHalo} stopOpacity={isEvening ? '.45' : '.52'} />
          <stop offset=".5" stopColor={palette.moonHalo} stopOpacity=".16" />
          <stop offset="1" stopColor={palette.moonHalo} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id + 'sHalo'}>
          <stop stopColor={isMorning ? '#ffd68a' : '#fff5bf'} stopOpacity=".58" />
          <stop offset=".55" stopColor={isMorning ? '#ff9d5c' : '#96d8ff'} stopOpacity=".2" />
          <stop offset="1" stopColor={isMorning ? '#ff9d5c' : '#96d8ff'} stopOpacity="0" />
        </radialGradient>
      </defs>

      {(isNight || isEvening) ? (
        <g>
          <circle cx="24" cy="24" r="23" fill={`url(#${id}mHalo)`} className="camp-moon-halo" />
          <g shapeRendering="crispEdges">
            {/* Crisp detailed pixel crescent moon */}
            <path
              d="M21 12h6v1h3v1h-4v1h-3v2h-2v2h-1v3v4h1v3h2v2h3v1h4v1h3v-1h1v2h-3v1h-5v1h-5v-1h-4v-2h-2v-3h-1v-6h1v-4h2v-3h3v-2h4z"
              fill="#fbf7ff"
            />
            <path
              d="M19 14h3v1h-2v2h-2v3h-1v6h1v3h2v2h2v1h-3v-1h-3v-2h-2v-3h-1v-6h1v-3h2v-2h3z"
              fill="#d5c4fa"
              opacity=".72"
            />
            {/* Tiny pixel crater & crescent tip sparkles */}
            <rect x="17" y="21" width="2" height="2" fill="#b79ef0" opacity=".65" />
            <rect x="20" y="29" width="2" height="1" fill="#b79ef0" opacity=".55" />
            <rect x="28" y="13" width="1" height="1" fill="#ffffff" />
            <rect x="33" y="29" width="1" height="1" fill="#ffffff" opacity=".8" />
            {/* Tiny companion stars beside moon */}
            <rect x="8" y="13" width="1" height="1" fill="#efe6ff" opacity=".75" />
            <rect x="39" y="15" width="1" height="1" fill="#efe6ff" opacity=".65" />
            <rect x="37" y="34" width="1" height="1" fill="#efe6ff" opacity=".55" />
          </g>
        </g>
      ) : (
        <g>
          <circle cx="24" cy="24" r="23" fill={`url(#${id}sHalo)`} />
          <g shapeRendering="crispEdges">
            <rect x="17" y="15" width="14" height="14" fill={isMorning ? '#ffcf70' : '#fff0a6'} />
            <rect x="15" y="17" width="18" height="10" fill={isMorning ? '#ffcf70' : '#fff0a6'} />
            <rect x="19" y="13" width="10" height="18" fill={isMorning ? '#ffcf70' : '#fff0a6'} />
            <rect x="19" y="17" width="8" height="8" fill="#fffbe0" opacity=".86" />
          </g>
        </g>
      )}
    </svg>
  );
}

export function CampSkyExtension({
  dayPhase = 'night',
  sceneId = 'camp-eldoria',
  weather = 'clear',
  isWinter = false,
}: {
  dayPhase?: CampDayPhase;
  sceneId?: CampSceneId;
  weather?: WeatherKind;
  isWinter?: boolean;
}) {
  const id = useId();
  return (
    <svg
      viewBox="0 0 240 400"
      className="camp-sky-svg camp-sky-canvas pointer-events-none"
      aria-hidden="true"
    >
      <CampUnifiedBackground
        uid={id}
        dayPhase={dayPhase}
        sceneId={sceneId}
        weather={weather}
        isWinter={isWinter}
      />
    </svg>
  );
}

export function CampUpperCanopy({
  dayPhase = 'night',
  sceneId = 'camp-eldoria',
  isWinter = false,
}: {
  dayPhase?: CampDayPhase;
  sceneId?: CampSceneId;
  isWinter?: boolean;
}) {
  const id = useId();
  const palette = BIOME_PALETTES[sceneId] ?? BIOME_PALETTES['camp-eldoria'];
  const isNight = dayPhase === 'night';
  const isEvening = dayPhase === 'evening';
  const isMorning = dayPhase === 'morning';
  const isDay = dayPhase === 'day';
  const snowy = isWinter || sceneId === 'camp-frostfang';

  const trunkDark = isDay ? '#222130' : isMorning ? '#261d2b' : isEvening ? '#241724' : palette.trunkDark;
  const trunkMid = isDay ? '#3d3947' : isMorning ? '#45343f' : isEvening ? '#422c34' : palette.trunkMid;
  const trunkLit = isDay ? '#62565c' : isMorning ? '#694e4c' : isEvening ? '#63423f' : palette.trunkLit;
  const trunkRim = isDay ? '#827173' : isMorning ? '#8a665d' : isEvening ? '#87574c' : palette.trunkRim;

  return (
    <>
      {/* 1:1 width-locked 1px-pixelated gnarled tree trunk, multi-branched limbs & individual pixel leaf sprigs */}
      <svg
        viewBox="0 0 240 400"
        className="camp-upper-canopy camp-sky-canvas pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={id + 'trunkFade'} x1="0" y1="268" x2="0" y2="296" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="white" stopOpacity="1" />
            <stop offset="50%" stopColor="white" stopOpacity=".7" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </linearGradient>
          <mask id={id + 'trunkMask'}>
            <rect x="0" y="0" width="240" height="268" fill="white" />
            <rect x="0" y="268" width="240" height="28" fill={`url(#${id}trunkFade)`} />
          </mask>
        </defs>

        {/* Continuous gnarled pixel trunk, bark grain, knots, limbs & forked twigs */}
        <g shapeRendering="crispEdges" mask={`url(#${id}trunkMask)`}>
          <path d={CAMP_TREE_PATHS.trunkDark} fill={trunkDark} />
          <path d={CAMP_TREE_PATHS.trunkFadeDark} fill={trunkDark} />
          <path d={CAMP_TREE_PATHS.trunkMid} fill={trunkMid} />
          <path d={CAMP_TREE_PATHS.trunkFadeMid} fill={trunkMid} />
          <path d={CAMP_TREE_PATHS.trunkLit} fill={trunkLit} />
          <path d={CAMP_TREE_PATHS.trunkFadeLit} fill={trunkLit} />
          <path d={CAMP_TREE_PATHS.trunkRim} fill={trunkRim} />
        </g>

        {/* Crisp 2x2-pixel leaf rosettes, floating outer leaves & dappled lantern glow */}
        <g shapeRendering="crispEdges">
          <path d={CAMP_TREE_PATHS.leafDark} fill={palette.leafDark} />
          <path d={CAMP_TREE_PATHS.leafMid} fill={palette.leafMid} />
          <path d={CAMP_TREE_PATHS.leafEdge} fill={palette.leafEdge} />
          <path d={CAMP_TREE_PATHS.leafTip} fill={palette.leafTip} />
          <path d={CAMP_TREE_PATHS.leafFire} fill={!isDay ? '#c77742' : palette.leafEdge} />
          <path d={CAMP_TREE_PATHS.frost} fill={snowy ? (isDay ? '#c7e0ff' : '#7b9ac7') : palette.leafTip} />
        </g>

        {/* Gentle fireflies drifting under the canopy at night/evening */}
        {(isNight || isEvening) && canopyFireflies.map(([x, y], i) => (
          <rect
            key={x + '-' + y}
            x={x}
            y={y}
            width="2"
            height="2"
            fill="#ffd97d"
            className="camp-firefly"
            style={{ animationDelay: `-${i * 710}ms` }}
          />
        ))}
      </svg>

      {/* Top-pinned soft header scrim so floating Camp header stays crisp over pixel leaves */}
      <svg
        viewBox="0 0 240 84"
        preserveAspectRatio="xMidYMin slice"
        className="camp-top-vignette pointer-events-none absolute inset-x-0 top-0 w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={id + 'hdrScrim'} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0d0b14" stopOpacity=".82" />
            <stop offset="65%" stopColor="#0d0b14" stopOpacity=".32" />
            <stop offset="100%" stopColor="#0d0b14" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="240" height="62" fill={`url(#${id}hdrScrim)`} />
      </svg>
    </>
  );
}

export function CampEffects({
  dayPhase = 'night',
  sceneId = 'camp-eldoria',
  weather = 'clear',
  isWinter = false,
  className = 'Knight',
  equippedWeapon,
  isOnExpedition = false,
  tasksAllDone = false,
}: CampEffectsProps) {
  const id = useId();
  const isDay = dayPhase === 'day';
  const isMorning = dayPhase === 'morning';

  return (
    <svg viewBox="0 0 240 144" className="camp-flames pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
      <defs>
        <radialGradient id={id + 'fire'}>
          <stop stopColor="#ffad54" stopOpacity={isDay ? '.35' : '.62'} />
          <stop offset="1" stopColor="#ed6f39" stopOpacity="0" />
        </radialGradient>
        {/* Surgical mask: replaces sky, low moon, hills & city towers (y=0..98) while preserving tree, lanterns & tent */}
        <mask id={id + 'bgMask'}>
          <path
            d="M0 98 L30 98 L36 105 L108 105 L112 96 L142 96 L150 97 L176 93 L196 95 L220 96 L240 96 L240 0 L0 0 Z"
            fill="white"
          />
          {/* Left tree trunk & base shadow */}
          <path d="M0 10H18V22H24V31H21V44H17V64H16V86H18V102H0Z" fill="black" />
          {/* Overhanging lantern branch & both hanging lanterns */}
          <path d="M18 22h16v-2h14v-1h16v3h6v4h-8v2H46v2H32v2H18z" fill="black" />
          <rect x="38" y="24" width="8" height="15" fill="black" />
          <rect x="54" y="18" width="8" height="14" fill="black" />
          {/* Tent poles, crossbeam & triangular silhouette */}
          <rect x="56" y="59" width="3" height="6" fill="black" />
          <rect x="76" y="59" width="3" height="6" fill="black" />
          <rect x="58" y="63" width="20" height="2" fill="black" />
          <polygon points="55,62 80,62 109,108 30,108" fill="black" />
        </mask>
      </defs>

      {/* Seamless continuation of unified 240x400 sky, grand pixel mountain & pine forest behind tent & foreground */}
      <g mask={`url(#${id}bgMask)`}>
        <svg x="0" y="-256" width="240" height="400" viewBox="0 0 240 400">
          <CampUnifiedBackground
            uid={id + 'lower'}
            dayPhase={dayPhase}
            sceneId={sceneId}
            weather={weather}
            isWinter={isWinter}
          />
        </svg>
      </g>

      {/* Lantern halos (brightest at night & evening, subtle at morning, off/faint at bright midday) */}
      {!isDay && [[42, 33], [58, 26]].map(([x, y]) => (
        <circle
          key={x}
          cx={x}
          cy={y}
          r={isMorning ? 10 : 15}
          opacity={isMorning ? 0.45 : 1}
          className="camp-lantern-halo"
          fill={`url(#${id}fire)`}
          style={{ animationDelay: `-${x * 19}ms` }}
        />
      ))}

      {/* Foreground wildflowers, grass tufts, pebbles & warm firelight pool */}
      <g shapeRendering="crispEdges">
        <ellipse cx="145" cy="112" rx="46" ry="12" fill="#ffad54" opacity={isDay ? '.07' : '.14'} />
        <path d="M14 128h4v2h-4zm10 4h4v2h-4zm12-2h4v2h-4zm64 2h4v2h-4zm18 0h4v2h-4z" fill="#3a4c3b" opacity=".8" />
        <rect x="28" y="124" width="2" height="4" fill="#365c42" />
        <rect x="26" y="122" width="4" height="2" fill="#a888e0" />
        <rect x="28" y="122" width="2" height="2" fill="#e2d1ff" />
        <rect x="40" y="126" width="2" height="4" fill="#365c42" />
        <rect x="38" y="124" width="4" height="2" fill="#c4a6f7" />
        <rect x="218" y="122" width="2" height="4" fill="#365c42" />
        <rect x="216" y="120" width="4" height="2" fill="#a888e0" />
        <rect x="218" y="120" width="2" height="2" fill="#e2d1ff" />
        <rect x="226" y="125" width="2" height="3" fill="#365c42" />
        <rect x="224" y="124" width="4" height="2" fill="#c4a6f7" />
        <rect x="114" y="128" width="4" height="2" fill="#463a52" opacity=".75" />
        <rect x="132" y="130" width="4" height="2" fill="#3a3045" opacity=".7" />
        <path d="M204 129h4v2h-4zm14 3h6v2h-6z" fill="#3a4c3b" opacity=".75" />
      </g>

      {/* Winter snow caps on tent roof & ridge */}
      {isWinter && (
        <g shapeRendering="crispEdges">
          <rect x="56" y="57" width="3" height="2" fill="#e6f2ff" />
          <rect x="76" y="57" width="4" height="2" fill="#eef6ff" />
          <path d="M52 64h26v2h-27z" fill="#f0f7ff" />
          <path d="M53 66h25v2h-26z" fill="#c7def5" />
          <path
            d="M52 66h6l-1 4h-2l-2 5h-2l-2 5h-2l-2 5h-2l-2 5h-2l-2 5h-3v-3l2-4h2l2-5h2l2-5h2l2-5h2l2-5h2z"
            fill="#dbeafa"
          />
          <path
            d="M52 66h3l-2 4h-2l-2 5h-2l-2 5h-2l-2 5h-2l-2 5h-2v-3l2-4h2l2-5h2l2-5h2l2-5z"
            fill="#f5faff"
          />
          <path d="M77 62h3v3h2v4h2v4h2v4h2v3h-3v-3h-2v-4h-2v-4h-2v-4h-2z" fill="#eef6ff" />
          <rect x="78" y="65" width="2" height="3" fill="#b4d0ee" />
          <rect x="82" y="72" width="2" height="3" fill="#b4d0ee" />
          <rect x="29" y="108" width="12" height="2" fill="#cfe2f7" opacity=".82" />
          <rect x="101" y="109" width="8" height="2" fill="#cfe2f7" opacity=".75" />
        </g>
      )}

      {/* Hero's class / equipped weapon leaning against the background tree when in camp */}
      {!isOnExpedition && (
        <LeaningTreeWeapon className={className} equippedWeapon={equippedWeapon} />
      )}

      {/* Treasure chest positioned cleanly right of campfire & pet */}
      <g shapeRendering="crispEdges" transform="translate(9 0)">
        <path d="M177 106h5v-6h5v-2h22v2h5v9h-5v3h-27v-2h-5z" fill="#251922" />
        <path d="M180 104h3v-4h5v-2h20v2h-4v3h-10v2h-14z" fill="#986147" />
        <path d="M180 105h14v-2h11v7h-24v-2h-1z" fill="#51353a" />
        <path d="M183 105h12v1h-12zm7 3h12v1h-12zm-9-1h5v1h-5z" fill="#95604a" />
        <path d="M205 100h6v2h2v6h-2v2h-6v-2h-2v-6h2z" fill="#ba7d55" />
        <path d="M206 102h4v2h1v3h-2v1h-3v-2h-1v-3h1zm1 1v2h-1v1h3v-2h-1v-1z" fill="#744636" fillRule="evenodd" />
        <path d="M182 103h8v1h-8zm10-3h9v1h-9z" fill="#c08052" />
      </g>

      {/* Campfire warmth & animated flames */}
      <ellipse
        cx="159"
        cy="105"
        rx={tasksAllDone ? 44 : 38}
        ry={tasksAllDone ? 29 : 25}
        fill={`url(#${id}fire)`}
        className="camp-fire-halo"
      />
      <g shapeRendering="crispEdges">
        <path d="M149 110h4v-2h10v2h5v2h-19z" fill="#6a3730" />
        <path d="M151 110h5v-1h7v1h3v1h-15z" fill="#f98350" className="camp-coals" />
        <g className="camp-flame-base">
          <path d="M152 109h-2v-3h-2v-5h2v-5h3v4h2v-5h2v-6h2v-5h2v7h2v7h2v-4h2v6h2v6h-3v3z" fill="#be4939" />
          <path d="M154 108v-2h-2v-5h3v1h2v-5h2v-6h2v7h2v4h2v4h-2v2z" fill="#ff9850" />
          <path d="M156 108v-4h2v-4h2v-4h1v6h2v5h-2v1z" fill="#ffe1a0" className="camp-flame-core" />
        </g>
        <path d="M156 104h-3v-7h-1v-6h2v4h2v4h2v6z" fill="#fb7945" className="camp-flame-tongue" />
        {Array.from({ length: 10 }, (_, i) => (
          <rect
            key={i}
            x={151 + ((i * 7) % 17)}
            y={102 - (i % 5)}
            width={i % 3 === 0 ? 2 : 1}
            height="1"
            opacity="0"
            fill={i % 2 ? '#ffdb8d' : '#f6864a'}
            className="camp-ember"
            style={{
              animationDuration: `${1100 + i * 143}ms`,
              animationDelay: `-${i * 293}ms`,
              '--ember-drift': `${(i % 5 - 2) * 3}px`,
            } as CSSProperties}
          />
        ))}
      </g>

      {/* Weather animations */}
      {(weather === 'rain' || weather === 'storm') && (
        <g shapeRendering="crispEdges">
          {weather === 'storm' && <rect x="0" y="0" width="240" height="144" fill="#dbeafe" className="camp-storm-flash" />}
          {Array.from({ length: 22 }, (_, i) => (
            <rect
              key={i}
              x={(i * 19 + 7) % 236}
              y={(i * 13) % 40}
              width="1"
              height="6"
              fill="#9cc6f0"
              opacity="0"
              className="camp-rain-drop"
              style={{
                animationDuration: `${620 + (i % 5) * 90}ms`,
                animationDelay: `-${i * 137}ms`,
              }}
            />
          ))}
        </g>
      )}
      {(weather === 'snow' || isWinter) && (
        <g shapeRendering="crispEdges">
          {Array.from({ length: weather === 'snow' ? 20 : 10 }, (_, i) => (
            <rect
              key={i}
              x={(i * 23 + 11) % 236}
              y={(i * 11) % 30}
              width={i % 4 === 0 ? 2 : 1}
              height={i % 4 === 0 ? 2 : 1}
              fill="#eef6ff"
              opacity="0"
              className="camp-snow-flake"
              style={{
                animationDuration: `${2800 + (i % 6) * 450}ms`,
                animationDelay: `-${i * 317}ms`,
              }}
            />
          ))}
        </g>
      )}
    </svg>
  );
}


