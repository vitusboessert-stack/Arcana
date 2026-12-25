import { useEffect, useState } from 'react';
import { ArrowLeft, Beer, Castle, Check, Compass, Gift, Hammer, House, Landmark, Lock, Map, Repeat2, Store, Anvil, X } from 'lucide-react';
import type { HeroSave, RealmSection } from '../types/arcana';
import { earnRewards, maxHp, today } from '../engine/game';
import { collect, depart, minutes, prices, regionOf, reward, unlock, village } from '../engine/village';
import { CompanionMotionSheet } from './CompanionMotionSheet';
import town from '../assets/village.webp';
import campArt from '../assets/scenes/camp-eldoria.webp';
import './village.css';

export function VillageSwitch({ active, villageOpen, toggle, camp }: {
  active: boolean; villageOpen: boolean; toggle: () => void; camp: () => void;
}) {
  const label = villageOpen ? 'Tasks' : 'Village';
  return <div className="v-switch">
    <button type="button" aria-label={active ? label : 'Camp'} onClick={active ? toggle : camp}>
      <img src={villageOpen ? campArt : town} alt="" />
      {villageOpen && <Repeat2 size={22} />}
    </button>
    <button type="button" onClick={toggle}><Repeat2 size={12} />{label}</button>
  </div>;
}

const places = [
  ['House','Haus', House, 19, 29],
  ['Expeditions','Expeditionen', Map, 77, 24],
  ['Advent','Advent', Gift, 55, 46],
  ['Guild','Gilde', Landmark, 18, 54],
  ['Forge','Schmiede', Anvil, 83, 55],
  ['Shop','Laden', Store, 15, 79],
  ['Carpenter','Tischler', Hammer, 48, 74],
  ['Tavern','Taverne', Beer, 83, 80],
] as const;

type Props = { save: HeroSave; update: (fn: (s: HeroSave) => void) => void };
type Place = typeof places[number][0];
const links: Partial<Record<Place, RealmSection>> = { Forge: 'The Forge', Shop: 'Market', Guild: 'Challenges' };

export function Village({save, update, open}: Props & {open: (section: RealmSection) => void}) {
  const [place, choose] = useState<Place>();
  const de = save.language === 'de';
  const label = places.find(p => p[0] === place)?.[de ? 1 : 0];
  const state = village(save);
  const day = today();
  const gift = place === 'Advent';
  const used = (gift ? state.giftDay : state.innDay) === day;
  const full = save.hp >= maxHp(save.level);
  const house = place === 'House';
  const rooms = [['living','Hearth','Wohnzimmer'],['library','Library','Bibliothek'],
    ['training','Training hall','Trainingshalle'],['garden','Garden','Garten'],['basement','Cellar','Keller']] as const;

  return <section className="camp-view-fit v-town" aria-label="Village">
    <img className="v-town-art" src={town} alt="" />
    {places.map(([name, german, Icon, x, y]) => (
      <button className="v-pin" key={name} style={{ left: x+'%', top: y+'%' }}
        onClick={() => { const target = links[name]; if (target) open(target); else choose(name); }}>
        <span><Icon size={20} strokeWidth={2.3} /></span>
        <b>{de ? german : name}</b>
        {((name === 'Expeditions' && state.trip) || (name === 'Advent' && state.giftDay !== day)) && <i />}
      </button>
    ))}
    {place && <CompanionMotionSheet className="companion-sheet v-sheet" label={label} onClose={() => choose(undefined)}>
      {dismiss => <div className="v-body">
        <header><h2>{label}</h2><span>{save.gold} Gold</span>
          <button aria-label={de ? 'Schließen' : 'Close'} onClick={() => dismiss()}><X size={18}/></button>
        </header>
        {place === 'Expeditions' ? <Expeditions save={save} update={update}/> :
          house || place === 'Carpenter' ? <>
            <h3>{save.home.houseName}</h3>
            {rooms.map(([id,en,german]) => {
              const level = save.home.rooms[id];
              const cost = (level+1)*50;
              return <div key={id} className="v-room">
                {de ? german : en} · Lv. {level}
                {!house && level < 5 && <button disabled={save.gold < cost} onClick={() => update(s => {
                  if (s.gold >= cost && s.home.rooms[id] === level) {
                    s.gold -= cost;
                    s.home.rooms[id]++;
                  }
                })}>+1 · {cost} Gold</button>}
              </div>;
            })}
            {house && <button className="v-action" onClick={() => choose('Carpenter')}>{de ? 'Zum Tischler' : 'Visit carpenter'}</button>}
          </> : <>
            <h3>{gift ? (de ? 'Geschenk unter dem Baum' : 'A gift beneath the tree') : (de ? 'Eine warme Mahlzeit' : 'A warm meal')}</h3>
            <p>{de ? 'Einmal täglich' : 'Once a day'} · {gift ? '+10 XP · +10 Gold' : '+10 HP'}</p>
            <button className="v-action" disabled={used || (!gift && full)} onClick={() => update(s => {
              const v = s.village = village(s);
              if (gift && v.giftDay !== day) {
                v.giftDay = day;
                earnRewards(s, 10, 10, 'Advent');
              } else if (!gift && v.innDay !== day && s.hp < maxHp(s.level)) {
                v.innDay = day;
                s.hp = Math.min(maxHp(s.level), s.hp+10);
              }
            })}>{used ? (de ? 'Morgen wieder' : 'Come back tomorrow') : gift ? (de ? 'Auspacken' : 'Open gift') :
              full ? (de ? 'Volle Gesundheit' : 'Full health') : (de ? 'Essen' : 'Eat')}</button>
          </>}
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

function Expeditions({save, update}: Props) {
  const de = save.language === 'de';
  const [region, select] = useState<number>();
  const [now, tick] = useState(Date.now);
  const { unlocked, cleared, trip } = village(save);
  const remaining = trip ? Math.max(0, Math.ceil((trip.end-Math.max(now,trip.start))/1000)) : 0;
  useEffect(() => {
    if (!trip) return;
    const timer = window.setInterval(() => tick(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [trip?.end]);
  const name = (route: number) => regions[regionOf(route)][1+route%3];
  const loot = (route: number) => '+'+reward(route).xp+' XP · +'+reward(route).gold+' Gold';
  return <>
    {trip && <section className="v-trip">
      <strong><Compass size={18}/>{name(trip.route)}</strong>
      <progress max={trip.end-trip.start} value={Math.max(0,now-trip.start)} />
      {remaining ? <p>{Math.floor(remaining/60)}:{String(remaining%60).padStart(2,'0')} · {loot(trip.route)}</p>
        : <button className="v-action" onClick={() => update(s => collect(s))}>{de ? 'Abholen' : 'Collect'} · {loot(trip.route)}</button>}
    </section>}
    {region === undefined ? <h3>{de ? 'Regionen' : 'Regions'}</h3> :
      <button className="v-back" onClick={() => select(undefined)}><ArrowLeft size={17}/>{regions[region][0]}</button>}
    <div className="v-list" key={region ?? 'regions'}>
      {(region === undefined ? regions.map((_,i)=>i) : [region]).map(i => {
        const owned = unlocked.includes(i);
        const count = cleared.filter(id => regionOf(id) === i).length;
        const style = {backgroundPosition: (i%2 ? '100%' : '0%')+' '+Math.floor(i/2)*50+'%'};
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
          return <button key={id} className="v-land" disabled={locked || !!trip} onClick={() => {
            const start = Date.now();
            tick(start);
            update(s => depart(s,id,start));
          }}>
            <i style={{...style, transform:'scale('+(1+j*.22)+')',transformOrigin: j===1 ? 'left' : 'right'}}/>
            <h3>{cleared.includes(id) && <Check size={17}/>}{name(id)}</h3>
            <span>{minutes(id)} min · {loot(id)}</span>
            {locked ? <span><Lock size={13}/> {de ? 'Zuerst' : 'Complete'} {name(id-1)}</span> :
              !trip && <b>{de ? 'Starten' : 'Start'}</b>}
          </button>;
        });
      })}
    </div>
  </>;
}
