import { useId, type CSSProperties } from 'react';
import type { ClassName } from '../types/arcana';
import type { WeatherKind } from '../engine/atmosphere';

const stars = [[30, 50], [53, 46], [63, 31], [78, 20], [92, 48], [103, 27], [117, 41], [132, 31], [148, 17], [156, 45], [168, 24], [199, 25], [208, 43], [222, 29]];

export type CampDayPhase = 'morning' | 'day' | 'evening' | 'night';

export interface CampEffectsProps {
  dayPhase?: CampDayPhase;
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

export function CampEffects({
  dayPhase = 'night',
  weather = 'clear',
  isWinter = false,
  className = 'Knight',
  equippedWeapon,
  isOnExpedition = false,
  tasksAllDone = false,
}: CampEffectsProps) {
  const id = useId();
  const isNight = dayPhase === 'night';
  const isEvening = dayPhase === 'evening';
  const isMorning = dayPhase === 'morning';
  const isDay = dayPhase === 'day';

  return (
    <svg viewBox="0 0 240 144" className="camp-flames pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
      <defs>
        <radialGradient id={id + 'fire'}>
          <stop stopColor="#ffad54" stopOpacity={isDay ? '.35' : '.62'} />
          <stop offset="1" stopColor="#ed6f39" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id + 'moon'}>
          <stop stopColor="#d7ccff" stopOpacity=".28" />
          <stop offset="1" stopColor="#b9acff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id + 'sun'}>
          <stop stopColor={isMorning ? '#ffd385' : '#fff4b8'} stopOpacity={isMorning ? '.44' : '.34'} />
          <stop offset="1" stopColor={isMorning ? '#ff9d5c' : '#9ad8ff'} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id + 'skyTint'} x1="0" y1="0" x2="0" y2="1">
          {isMorning && (
            <>
              <stop offset="0%" stopColor="#353f75" stopOpacity=".46" />
              <stop offset="48%" stopColor="#c4717a" stopOpacity=".36" />
              <stop offset="85%" stopColor="#f5bc6c" stopOpacity=".24" />
              <stop offset="100%" stopColor="#f5bc6c" stopOpacity="0" />
            </>
          )}
          {isDay && (
            <>
              <stop offset="0%" stopColor="#2668ad" stopOpacity=".46" />
              <stop offset="56%" stopColor="#58a3db" stopOpacity=".30" />
              <stop offset="90%" stopColor="#9ed5f5" stopOpacity=".14" />
              <stop offset="100%" stopColor="#9ed5f5" stopOpacity="0" />
            </>
          )}
          {isEvening && (
            <>
              <stop offset="0%" stopColor="#2a1c4a" stopOpacity=".32" />
              <stop offset="52%" stopColor="#9c4257" stopOpacity=".36" />
              <stop offset="88%" stopColor="#ea854b" stopOpacity=".26" />
              <stop offset="100%" stopColor="#ea854b" stopOpacity="0" />
            </>
          )}
        </linearGradient>
      </defs>

      {/* Time-of-day atmospheric sky wash */}
      {!isNight && (
        <rect x="0" y="0" width="240" height="106" fill={`url(#${id}skyTint)`} />
      )}

      {/* Celestial body & sky details per time of day */}
      {(isMorning || isDay) && weather !== 'storm' && (
        <g>
          <circle cx={isMorning ? 196 : 185} cy={isMorning ? 52 : 29} r={isMorning ? 38 : 34} fill={`url(#${id}sun)`} />
          {/* Mask over the night crescent moon with sky tone + bright crisp pixel sun */}
          <circle cx="185" cy="33" r="14" fill={isMorning ? '#916375' : '#4a8ec7'} opacity={isDay ? '.85' : '.62'} />
          <circle cx={isMorning ? 196 : 185} cy={isMorning ? 52 : 29} r={isMorning ? 9 : 10} fill={isMorning ? '#ffcf70' : '#fff1a6'} opacity=".92" />
        </g>
      )}

      {isDay && (
        <g shapeRendering="crispEdges" opacity=".32" fill="#eef8ff">
          <path d="M88 22h18v3h4v3H84v-3h4z" />
          <path d="M132 16h14v2h4v3h-22v-3h4z" />
        </g>
      )}

      {(isNight || isEvening) && (
        <>
          <circle cx="185" cy="33" r="31" fill={`url(#${id}moon)`} className="camp-moon-halo" />
          {stars.map(([x, y], i) => (
            <path
              key={x}
              d={`M${x} ${y - 1}h1v1h1v1h-1v1h-1v-1h-1v-1h1z`}
              fill="#ece0ff"
              opacity={isEvening ? '.11' : '.21'}
              className="camp-star"
              style={{ animationDelay: `-${i * 391}ms` }}
            />
          ))}
        </>
      )}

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

      {/* Winter snow caps on tent roof & ridge */}
      {isWinter && (
        <g shapeRendering="crispEdges">
          {/* Pole cap puffs */}
          <rect x="56" y="57" width="3" height="2" fill="#e6f2ff" />
          <rect x="76" y="57" width="4" height="2" fill="#eef6ff" />
          {/* Ridge snow drift */}
          <path d="M52 64h26v2h-27z" fill="#f0f7ff" />
          <path d="M53 66h25v2h-26z" fill="#c7def5" />
          {/* Left roof snow blanket */}
          <path
            d="M52 66h6l-1 4h-2l-2 5h-2l-2 5h-2l-2 5h-2l-2 5h-2l-2 5h-3v-3l2-4h2l2-5h2l2-5h2l2-5h2l2-5h2z"
            fill="#dbeafa"
          />
          <path
            d="M52 66h3l-2 4h-2l-2 5h-2l-2 5h-2l-2 5h-2l-2 5h-2v-3l2-4h2l2-5h2l2-5h2l2-5z"
            fill="#f5faff"
          />
          {/* Right gable snow trim */}
          <path d="M77 62h3v3h2v4h2v4h2v4h2v3h-3v-3h-2v-4h-2v-4h-2v-4h-2z" fill="#eef6ff" />
          <rect x="78" y="65" width="2" height="3" fill="#b4d0ee" />
          <rect x="82" y="72" width="2" height="3" fill="#b4d0ee" />
          {/* Tiny frosted snow patch on foreground rocks */}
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

      {/* Campfire warmth & animated flames (extra cozy glow when all daily tasks are finished) */}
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

      {/* Weather animations (Rain / Storm / Gentle Winter Snowflakes) */}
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
