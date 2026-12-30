import { visibleClock } from "../engine/visibleClock";
import { PetSprite } from "./PixelSprite";
import { Gazette } from './Gazette';
import { weekday } from '../engine/marketDays';
import {VillageLife} from './VillageLife';
import { VillageMarker } from './VillageMarker';
import { Advent } from './Advent';
import { TavernView } from './TavernView';
import { VillageEffects } from './VillageEffects';
import { HouseView } from './HouseView';
import { navigatePage } from './pageMotion';
import { playDoor, sceneSounds } from '../engine/sound';
import type { TimePhase } from '../engine/atmosphere';
import { useEffect, useState } from 'react';
import { Compass, MapPinned, ChevronRight, Coins, Sparkle, Clock3, ArrowLeft, Check, Lock, ArrowUpDown, X } from 'lucide-react';
import type { HeroSave, RealmSection } from '../types/arcana';
import { getActivePet, maxHp, today } from '../engine/game';
import { collect, depart, minutes, prices, regionOf, reward, unlock, village, villageClimate } from '../engine/village';
import { CompanionMotionSheet } from './CompanionMotionSheet';
import town from '../assets/village.webp';
import fountain from '../assets/village-fountain.svg';
import { FilledIcon } from './FilledIcon';
import './village.css';

export function VillageSwitch({ de, active, villageOpen, toggle, camp }: {
  de:boolean; active: boolean; villageOpen: boolean; toggle: () => void; camp: () => void;
}) {
  const label = villageOpen ? 'Camp' : de ? 'Dorf' : 'Village';
  return <div className="v-switch">
    <button className="section-trigger ui-touch flex w-full flex-col items-center justify-center gap-1 rounded-full py-1 text-secondary"
      type="button" aria-current={active ? "page" : undefined} aria-label={active ? label : 'Camp'} onClick={active ? toggle : camp}>
      <span className="dock-home"><FilledIcon name="camp" className="ui-dock-icon"/></span>
      <span aria-hidden="true" className="ui-dock-label">
        <ArrowUpDown className="v-switch-arrow" size={12} strokeWidth={2.5}/>
        {active ? label : "Camp"}
      </span>
    </button>
    {!active && <button type="button" className="v-switch-hit" aria-label={label} onClick={toggle} />}
  </div>;
}

const places = [
  ['Gazette','Chronik','gazette',47,30],
  ['House','Haus', 'camp', 20, 28],
  ['Expeditions','Expeditionen', 'trailMap', 82.6, 21.5],
  ['Advent','Advent', 'present', 56, 44],
  ['Hall of Honour','Ruhmeshalle', 'hall', 21, 56],
  ['Forge','Schmiede', 'anvil', 80, 56],
  ['Shop','Laden', 'purse', 17, 84],
  ['Trial Building','Prüfungshalle', 'shield', 45, 75],
  ['Tavern','Taverne', 'tankard', 83, 84],
] as const;

type Props = { save: HeroSave; update: (fn: (s: HeroSave) => void) => void };
type Place = typeof places[number][0];
const links: Partial<Record<Place, RealmSection>> = { Forge: 'The Forge', Shop: 'Market', 'Hall of Honour': 'Hall of Honour', 'Trial Building': 'Challenges' };

export function Village({save, update, open, phase,startTrip,consume}: Props & {startTrip:boolean;consume:()=>void;phase:TimePhase; open: (section: RealmSection, origin?: DOMRect) => void}) {
  const [toss,tossed]=useState<string>();
  const [wish,ask]=useState(false);
  const [place, choose] = useState<Place|undefined>(startTrip?'Expeditions':undefined);
  useEffect(()=>{if(startTrip)consume()},[startTrip]);
  const scene=place==='House'?null:place==='Tavern'?'tavern':'village';
  useEffect(() => {
    if (save.soundEnabled && scene) return sceneSounds(.4, phase, scene);
  }, [save.soundEnabled, phase, scene]);
  const de = save.language === 'de';
  const label = places.find(p => p[0] === place)?.[de ? 1 : 0];
  const state = village(save);
  const day = today();
  const {season,weather} = villageClimate(day);
  const used = state.innDay === day;
  const full = save.hp >= maxHp(save.level);
  const healing=weekday(day)===5?20:10;
  const meal = <>
    <h3>{de ? 'Eine warme Mahlzeit' : 'A warm meal'}</h3>
    <p>{de ? 'Einmal täglich' : 'Once a day'} · +{healing} HP</p>
    <button className="v-action" disabled={used || full} onClick={() => update(s => {
      const v = s.village = village(s);
      if (v.innDay !== day && s.hp < maxHp(s.level)) {
        v.innDay = day;
        s.hp = Math.min(maxHp(s.level), s.hp+healing);
      }
    })}>{used ? (de ? 'Morgen wieder' : 'Come back tomorrow') :
      full ? (de ? 'Volle Gesundheit' : 'Full health') : (de ? 'Essen' : 'Eat')}</button>
  </>;
  return <section className="camp-view-fit v-town" data-time={phase} data-season={season} data-weather={weather} aria-label={de?'Dorf':'Village'}>
    <svg className="v-town-art v-panorama" viewBox="0 0 887 1862" preserveAspectRatio="none" aria-hidden>
      <image href={town} width="887" height="1774"/>
      <svg y="1620" width="887" height="242" viewBox="0 1620 887 154" preserveAspectRatio="none">
        <image href={town} width="887" height="1774"/>
      </svg>
    </svg>
    <svg className="v-town-art" viewBox="0 0 887 1774" preserveAspectRatio="none" aria-hidden="true">
      {/* Unbroken curtain wall between the two western towers. */}
      <defs>
        <linearGradient id="v-masonry" x2="0" y2="1">
          <stop stopColor="#624c67"/><stop offset=".48" stopColor="#614a68"/><stop offset="1" stopColor="#574563"/>
        </linearGradient>
      </defs>
      <g transform="translate(320 210)">
        <path fill="url(#v-masonry)" d="M125 57h80v65l-34 36h-23l-23-30Z"/>
        <path fill="#69536f" d="M126 65l79-3v19l-79 2Z"/>
        <path fill="#604967" d="M126 84l40-1v16h-40Z"/>
        <path fill="#795d79" d="M127 40l72-3v9l-72 3Z"/>
        <path fill="#44344f" d="M125 47l78-3v17l-78 4Z"/>
        <path fill="#54405b" d="M151 46l15-.5v14l-15 1Z"/>
      </g>
    </svg>
    <button className="v-fountain" aria-label={de?'Wunschbrunnen':'Wishing fountain'} onClick={()=>ask(true)}>
      <img src={fountain} width={160} height={116} alt="" />
      <svg className="v-effects" viewBox="0 0 160 116" aria-hidden="true">
        <path className="well-flow" d="M53 37Q62 48 54 72M108 38Q100 55 110 72" fill="none" stroke="#bdcee3" opacity=".46" strokeWidth="1.7" strokeDasharray="6 4"/>
        {[42,65,105].map((x,i)=><g key={x} transform={'translate('+x+' '+(i===1?81:74)+')'}>
          <ellipse className="water-glint" rx="6" ry="1.6" style={{animationDelay:-i*1.6+'s'}}/>
          {weather==='rain' && <ellipse className="rain-ring" rx="11" ry="3" stroke="#d2ebff" fill="none" style={{animationDelay:-i*.32+'s'}}/>}
        </g>)}
        {season==='winter' && <path fill="#b6abc7" d="M30 84l3 13 2-12 3 7 1-6M117 86l2 12 3-13 3 8 2-10"/>}
        {toss===day && <circle className="wish-coin" cx="91" cy="76" r="4" fill="#ffc858" stroke="#fff1bd"/>}
      </svg>
    </button>
    {wish && <CompanionMotionSheet className="companion-sheet" label={de?'Wunschbrunnen':'Wishing fountain'} onClose={()=>ask(false)}>
      {dismiss=><div className="v-body">
        <header><h2>{de?'Wunschbrunnen':'Wishing fountain'}</h2><button data-sheet-close aria-label={de?'Schließen':'Close'} onClick={()=>dismiss()}/></header>
        <p>{state.wishDay===day?(de?'Dein Wunsch ruht im Wasser. Komm morgen wieder.':'Your wish rests in the water. Return tomorrow.'):(de?'Ein Wunsch pro Tag.':'One wish a day.')}</p>
        <button className="v-action" disabled={save.gold<1||state.wishDay===day} onClick={()=>{
          update(s=>{const v=s.village=village(s);if(s.gold>=1 && v.wishDay!==day){s.gold--;v.wishDay=day}});
          dismiss(()=>tossed(day));
        }}>{de?'Münze einwerfen · 1 Gold':'Make a wish · 1 Gold'}</button>
      </div>}
    </CompanionMotionSheet>}
    <VillageEffects season={season} weather={weather} town={town} />
    <VillageLife phase={phase} sound={save.soundEnabled && !place && !wish}/>
    {places.map(([name, german, icon, x, y]) => (
      <button className="v-pin" data-place={name} key={name} style={{ left: name === 'Expeditions' ? `min(${x}%, 100% - 56px)` : x+'%', top: name === 'Expeditions' ? `max(${y}%, 150px)` : `min(${y}%, var(--pin-limit, 100%))` }}
        onClick={event => {
          if (document.documentElement.dataset.pageMotion === 'village') return;
          // Keep the labels and medallions in the same snapshot as the scenery.
          const origin = event.currentTarget.getBoundingClientRect();
          const target = links[name];
          if (save.soundEnabled) playDoor(name==="Gazette"?"Shop":name);
          if (target) open(target, origin);
          else navigatePage(() => choose(name), false, origin);
        }}>
        <VillageMarker icon={icon} label={de ? german : name}
          alert={Boolean((name==='House'&&save.letters?.some(l=>!l.read))||(name === 'Expeditions' && state.trip) || (name === 'Advent' && state.giftDay !== day))}/>
      </button>
    ))}
    {place === 'Gazette' ? <Gazette save={save} update={update} close={()=>choose(undefined)} tavern={()=>choose('Tavern')}/> :
    place === 'Advent' ? <Advent save={save} update={update} close={() => choose(undefined)} /> :
    place === 'Tavern' ? <TavernView smith={phase==='dusk'||phase==='night'} save={save} update={update} close={() => choose(undefined)}
      open={section => { choose(undefined); open(section); }}>{meal}</TavernView> : place === 'House' ? <HouseView weather={weather} save={save} update={update} close={() => choose(undefined)}
      open={section => { choose(undefined); open(section); }}>
      <Rooms save={save} update={update} />
    </HouseView> : place === 'Expeditions' && <CompanionMotionSheet className="companion-sheet v-sheet" label={label} onClose={() => choose(undefined)}>
      {dismiss => <div className="v-body">
        <header><h2>{label}</h2><span>{save.gold} Gold</span>
          <button data-sheet-close aria-label={de ? 'Schließen' : 'Close'} onClick={() => dismiss()}><X size={18}/></button>
        </header>
        <Expeditions save={save} update={update}/>
      </div>}
    </CompanionMotionSheet>}
  </section>;
}

const regions = [
  ['Eldoria','Windmill Vale','Sunlit Road','Crown Hill'],
  ['Moonveil','Fern Hollow','Whisper Falls','Emerald Bridge'],
  ['Frostfang','Pinewatch','Aurora Pass','The White Peak'],
  ['Glasswater','Pearl Bay','Siren Shoals','The Last Lighthouse'],
  ['Ashen Marches','Cinder Path','Obsidian Ridge','Ember Keep'],
  ['Aetherium','Starfall','Sky Gardens','Celestial Spire'],
];

const trailPosition=(i:number)=>({backgroundPosition:(i%2?'100%':'0%')+' '+Math.floor(i/2)*50+'%'});
function Expeditions({save, update}: Props) {
  const de = save.language === 'de';
  const [region, select] = useState<number>();
  const [now, tick] = useState(Date.now);
  const { unlocked, cleared, trip } = village(save);
  const distance=trip?Math.max(0,Math.min(1,(now-trip.start)/Math.max(1,trip.end-trip.start))):0;
  const remaining = trip ? Math.max(0, Math.ceil((trip.end-Math.max(now,trip.start))/1000)) : 0;
  useEffect(() => {
    if (!trip || !remaining) return;
    tick(Date.now());
    return visibleClock(()=>tick(Date.now()), 1000, trip.end);
  }, [trip?.end, remaining > 0]);
  const routesDe=['Windmühlental','Sonnenweg','Kronenhügel','Farnlichtung','Flüsterfälle','Smaragdbrücke','Kiefernwacht','Polarlichtpass','Weißer Gipfel','Schilfbuchten','Laterneninsel','Letzter Leuchtturm','Schlackenpfad','Obsidiangrat','Glutfeste','Sternenfall','Himmelsgärten','Himmelsspitze'];
  const name = (route: number) => de?routesDe[route]:regions[regionOf(route)][1+route%3];
  const loot = (route: number) => '+'+reward(route).xp+'\u00a0XP · +'+reward(route).gold+'\u00a0Gold';
  const available = region === undefined ? unlocked : [region];
  const routes = available.flatMap(i => [3*i,3*i+1,3*i+2]);
  const route = trip?.route ?? routes.find(id => !cleared.includes(id)) ?? routes[0];
  const lockedRegion = !trip && region !== undefined && !unlocked.includes(region);
  const launch = (id:number) => {
    const start = Date.now();
    tick(start);
    update(s => depart(s,id,start));
  };
  const status = !trip ? (de ? 'Startbereit' : 'Ready to launch') :
    remaining ? (de ? 'Unterwegs' : 'On expedition') : (de ? 'Ziel erreicht' : 'Arrived');
  return <>
    <section className="v-trip">
      <div className="atlas-label">{lockedRegion ? <Lock size={13}/> : <Compass size={15}/>}
        {lockedRegion ? (de ? 'Gesperrt' : 'Locked') : status}
      </div>
      <h3>{lockedRegion ? regions[region][0] : name(route)}</h3>
      {lockedRegion ? <p>{prices[region]} Gold</p> : <>
        <p>{regions[regionOf(route)][0]} · {minutes(route)} min</p>
        {!trip ? <button className="atlas-action" onClick={()=>launch(route)}>
          <MapPinned size={18}/>{de ? 'Expedition starten' : 'Launch expedition'}<ChevronRight size={17}/>
        </button> : <>
          <div className="travel-scene" role="progressbar" aria-label={name(route)} aria-valuenow={Math.floor(distance*100)}>
            <div className="travel-road">
              <div style={{width:distance*100+'%'}}/>
              <span className="travel-start"/><span className="travel-end"/>
              <span className="travel-companion" style={{left:distance*100+'%'}}><PetSprite className={remaining ? "trip-pet running" : "trip-pet"} pet={getActivePet(save) ?? save.pets[0] ?? {sprite:"fox",color:"#d98553"}}/></span>
            </div>
          </div>
          {!remaining && <button className="atlas-action" onClick={() => update(s => collect(s))}><Check size={18}/>{de ? 'Abholen' : 'Collect'} · {loot(route)}</button>}
        </>}
        {(!trip || !!remaining) && <div className="atlas-stats">
          {trip && <span><Clock3 size={14}/>{Math.floor(remaining/60)}:{String(remaining%60).padStart(2,'0')}</span>}
          <span><Sparkle size={14} fill="currentColor"/>+{reward(route).xp} XP</span>
          <span><Coins size={15}/>+{reward(route).gold} Gold</span>
        </div>}
      </>}
    </section>
    {region === undefined ? <h3>{de ? 'Regionen' : 'Regions'}</h3> :
      <button className="v-back" onClick={() => select(undefined)}><ArrowLeft size={17}/>{regions[region][0]}</button>}
    <div className="v-list" key={region ?? 'regions'}>
      {(region === undefined ? regions.map((_,i)=>i) : [region]).map(i => {
        const owned = unlocked.includes(i);
        const count = cleared.filter(id => regionOf(id) === i).length;
        const style = trailPosition(i);
        if (region === undefined) return <button className="v-land" key={i} onClick={() => select(i)}>
          <i style={style}/><h3>{regions[i][0]}</h3>
          {owned ? <><span>{count} / 3</span><progress max={3} value={count}/></> : <span><Lock size={14}/>{prices[i]} Gold</span>}
        </button>;
        if (!owned) return <div key={i}>
          <div className="v-land"><i style={style}/><h3>{regions[i][0]}</h3></div>
          <button className="v-action" disabled={save.gold < prices[i]} onClick={() => update(s => unlock(s,i))}>
            {de ? 'Freischalten' : 'Unlock'} · {prices[i]} Gold
          </button>
        </div>;
        return [0,1,2].map(j => {
          const id = i*3+j;
          const locked = j > 0 && !cleared.includes(id-1);
          return <button key={id} className="v-land" disabled={locked || !!trip} onClick={() => launch(id)}>
            <i style={{...style, transform:'scale('+(1+j*.22)+')',transformOrigin: j===1 ? 'left center' : 'right center'}}/>
            <h3>{cleared.includes(id) && <Check size={17}/>}{name(id)}</h3>
            <span>{minutes(id)} min · {loot(id)}</span>
            {locked ? <span><Lock size={13}/> {de ? 'Zuerst' : 'Complete'} {name(id-1)}</span> :
              !trip && <b>{de ? 'Starten' : 'Start'}</b>}
          </button>;
        });
      })}
    </div>
  </>;
}

function Rooms({save, update}: Props) {
  const de = save.language === 'de';
  const rooms = [['living','Hearth','Wohnzimmer'],['library','Library','Bibliothek'],
    ['training','Training hall','Trainingshalle'],['garden','Garden','Garten'],['basement','Cellar','Keller']] as const;

  return <>
    <h3>{save.home.houseName}</h3>
    {rooms.map(([id,en,german]) => {
      const level = save.home.rooms[id];
      const cost = (level+1)*50;
      return <div key={id} className="v-room">
        {de ? german : en} · Lv. {level}
        {level < 5 && <button disabled={save.gold < cost} onClick={() => update(s => {
          if (s.gold >= cost && s.home.rooms[id] === level) {
            s.gold -= cost;
            s.home.rooms[id]++;
          }
        })}>+1 · {cost} Gold</button>}
      </div>;
    })}
  </>;
}
