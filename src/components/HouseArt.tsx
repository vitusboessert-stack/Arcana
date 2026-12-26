import { useId } from 'react';
import type { HomeState } from '../types/arcana';
import { CampFlames } from './PaintedLocations';
import { AchievementArt } from './AchievementArt';

// Coordinates follow the square hearth artwork. Even-odd cutouts preserve the
// brass trim, woven stars and objects sitting on top of the furniture.
const outlines = {
  decor: `M267 190H414V331L342 379L268 331Z
    M273 203H410V329L342 371L273 329Z
    M278 209H405V326L342 365L278 326Z
    M342 229L348 261L366 250L355 270L381 277L355 284L366 304L348 292L342 327L335 292L318 303L329 284L302 277L329 270L317 250L335 261Z`,
  floor: `M40 729L139 616L640 615L733 729Z
    M108 712L149 636Q179 636 184 622H578Q589 636 626 636L670 712Z
    M117 706L154 640Q181 640 189 627H574Q584 640 623 640L660 706Z
    M380 637L390 655L415 649L404 660L441 663L403 667L415 679L390 672L380 691L371 672L345 678L357 667L321 663L358 660L345 649L371 655Z`,
  vase: `M17 518Q26 513 43 514L44 520H59L60 513Q81 512 86 517L97 550L83 598Q66 606 20 600L6 552Z
    M64 531L68 546L80 551L68 555L64 571L59 555L47 550L60 546Z`,
  furniture: `M191 461L222 449H296L310 452L317 452V457L370 455L429 456L429 449H446V453H470V449H487L521 456V477L505 478V504L499 505L502 563L505 569V589H477L469 580H425V566L429 562V504L420 503L415 479H237V504L230 506V565L237 572V595H202V571L206 566V505L201 504V479H191Z
    M448 504H470L467 563L447 560Z`,
  wall: `M229 150H546L582 209L601 200L608 155H627L603 311L563 325L578 367L590 376L576 438V492H567V513L543 517V540L550 541V579H505V478H522V454L486 448H469L455 432L485 390L479 378H531L539 408H553L548 378H555V268L565 256L547 238L555 211L523 184L506 205L487 183L462 203L478 223L458 233L463 249H447V260H455V368H450V378H461L467 405H452L443 448H433L438 433L434 412L431 395H371L368 413L362 448H340L333 424L326 422V399L319 375L307 401V422L297 424V449H221L190 461V580H91L98 550L87 512L59 515L66 478L102 495L104 479L66 457L102 447L77 429L191 425L190 406H184L188 241L218 245Z
    M237 479H415L420 503L429 504V562L425 566V579H237V572L230 565V506L237 504Z
    M448 504H470L467 563L447 560Z
    M191 478H201V504L206 505V566L202 571V579H191Z
    M243 196L256 185L267 190H417L425 184L438 196L424 208L415 204V331L420 364H404L402 341L342 379L279 340L280 363H264L268 330V202L256 207Z`,
};

export function FinishLayers({colors}: {colors: Record<keyof typeof outlines,string>}) {
  return (Object.keys(outlines) as (keyof typeof outlines)[]).map(key =>
    colors[key] && <svg key={key} className="house-layer house-tint" viewBox="0 0 760 760" preserveAspectRatio="none" aria-hidden="true">
      <path d={outlines[key]} fill={colors[key]} fillRule="evenodd"/>
    </svg>);
}

const collections = [
  ['healing-elixir','mana-tonic','water','lotus'],
  ['legendary-lvl20','rare-challenge-1','mystery-chest','moon-compass'],
];

const windows = [[53,293],[51,324],[58,324],[107,306],[117,306],[86,320],[86,345],[108,343],[123,343],[99,375],[109,375],[125,373]];
export function HouseEffects({finishes}: {finishes: HomeState['finishes']}) {
  const id = useId();
  const shelf = collections[(finishes?.shelf ?? 0)-1];
  const light = finishes?.light;
  return <svg className="house-layer" viewBox="0 0 760 760" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      {['#ffb24d','#bddaff','#ffe29c'].map((color,i) =>
        <radialGradient key={i} id={id+i}>
          <stop stopColor={color}/><stop offset="1" stopColor={color} stopOpacity="0"/>
        </radialGradient>)}
    </defs>
    {shelf && <g>
      <path fill="#251724" d="M456 259L548 254V371H456Z"/>
      {shelf.map((item,i) => <g key={item} transform={`translate(${460+i%2*40} ${269+Math.floor(i/2)*58}) scale(1.28)`}>
        <AchievementArt id={item}/>
      </g>)}
      {[310,368].map(y => <rect key={y} x="451" y={y} width="101" height="9" rx="2" fill="#84442b" stroke="#512735"/>)}
    </g>}
    {light === 1 && <path fill="#10295d" opacity=".22" d="M0 0H760V760H0Z"/>}
    {light === 2 && <path fill="#ffb749" opacity=".10" d="M0 0H760V760H0Z"/>}
    <ellipse cx="380" cy="111" rx="200" ry="215" fill={`url(#${id}0)`} opacity={light===2 ? .42 : .12}/>
    <g opacity={light===1 ? .95 : .52}>
      <ellipse cx="104" cy="207" rx="86" ry="82" fill={`url(#${id}1)`} className="house-moon"/>
      <circle cx="104" cy="207" r="13" fill="#fff6dc"/>
      <path d="M28 237L139 265L591 755H183Z" fill="#c8dcff" opacity={light===1 ? .10 : .03}/>
    </g>
    {windows.map(([x,y],i) => <g key={x+'-'+y} className="house-window" style={{animationDelay:-i*.83+'s'}}>
      <circle cx={x} cy={y} r="11" fill={`url(#${id}2)`} opacity=".4"/>
      <rect x={x-1.3} y={y-2} width="2.6" height="4" fill="#ffdb8d"/>
    </g>)}
    <ellipse className="painted-camp-flame" cx="663" cy="476" rx="170" ry="142" fill={`url(#${id}0)`} opacity=".34"/>
    <g transform="translate(335 29) scale(1.43 1.4)"><CampFlames/></g>
  </svg>;
}
