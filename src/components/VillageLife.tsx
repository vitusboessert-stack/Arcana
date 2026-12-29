import { visibleClock } from "../engine/visibleClock";
import {useEffect,useId,useState} from 'react';
import {useReducedMotion} from 'motion/react';
import {playSfx} from '../engine/sound';
import type {TimePhase} from '../engine/atmosphere';

type Job='guard'|'smith'|'baker'|'merchant'|'water'|'cart'|'walker';
function Resident({job='walker',coat='#876399',walking=false}:{job?:Job;coat?:string;walking?:boolean}){
  return <g strokeLinecap="round">
    <ellipse rx="8" ry="2" fill="#22142d75"/>
    <g stroke="#422c38" strokeWidth="3">
      <path className={walking?'stride':''} d="M-2-7L-3-1h1"/>
      <path className={walking?'stride other':''} d="M2-7L3-1h1"/>
    </g>
    <g className={walking?'walk-bob':'talk-bob'}>
      <path d="M-4-16Q0-19 4-16L6-5Q1-3-6-5Z" fill={coat} stroke="#37253f"/>
      <path d="M-4-15Q0-11 4-15V-12L0-10Z" fill="#deac76"/>
      <path d="M-4-11L-5-6H4L3-10Z" fill={job==='baker'?'#f3ddc1':job==='smith'?'#53302b':'#33254460'}/>
      <circle cy="-20" r="4.5" fill="#e2ab82"/>
      <path d="M-5-17Q-7-25 0-25Q5-25 5-21L0-22L-2-18Z" fill="#482d3c"/>
      <circle cx="3" cy="-19.5" r=".7" fill="#331f32"/>
      <path d="M-5-21Q-5-29 1-26Q5-27 6-22Z" fill={job==='guard'?'#988aa3':job==='baker'?'#fff1d6':coat}/>
      {job==='baker'&&<path d="M-5-23Q-10-30-4-29Q0-35 3-29Q10-30 6-23Z" fill="#ffead5"/>}
      <path d="M-3-14L-5-9L0-8M4-14L7-11" stroke={coat} fill="none" strokeWidth="3"/>
      {job==='guard'&&<g transform="translate(10 -9)">
        <circle r="19" fill="url(#watch-light)"/>
        <path d="M-3-4H3V4H-3Z" fill="#ffc25c" stroke="#563834"/>
        <path d="M-4-4L0-8L4-4Z" fill="#90603d"/><ellipse rx="1.5" ry="3" fill="#fff3ca"/>
      </g>}
      {job==='merchant'&&<path d="M1-16H12V-6H1ZM1-16L12-6M1-6L12-16" fill="#a26945" stroke="#5e3b36"/>}
      {job==='water'&&<g className="well-pail"><path d="M5-6Q8-17 12-6" fill="none" stroke="#4f3342"/><path d="M4-7H13L12 0H5Z" fill="#a67852" stroke="#553747"/></g>}
    </g>
    {job==='cart'&&<g>
      <path d="M-4-10L-33-8" stroke="#643e35" strokeWidth="2"/>
      <path d="M-35-16H-13L-16-6H-32Z" fill="#ae764c" stroke="#4a3037"/>
      <path d="M-33-12H-15M-28-16V-6" stroke="#613735"/>
      <g transform="translate(-23 -6)"><g className="wagon-wheel" stroke="#482d35" fill="#af8162"><circle r="6" strokeWidth="2"/><path d="M0-6V6M-6 0H6"/></g></g>
    </g>}
  </g>
}

function Walk({path,seconds,delay=0,reverse=false,coat,job,cat=false}:{path:string;seconds:number;delay?:number;reverse?:boolean;coat?:string;job?:Job;cat?:boolean}){
  const patrol=job==='guard';
  const duration=(patrol?seconds*2:seconds)+'s';
  return <g opacity="0">
    <animateMotion path={path} calcMode="linear" keyPoints={patrol?'0;1;1':undefined} keyTimes={patrol?'0;.5;1':undefined} begin={delay+'s'} dur={duration} repeatCount="indefinite"/>
    <animate attributeName="opacity" values={patrol?'0;1;1;0;0':'0;1;1;0'} keyTimes={patrol?'0;.035;.46;.5;1':'0;.07;.92;1'} begin={delay+'s'} dur={duration} repeatCount="indefinite"/>
    <g transform={reverse?'scale(-1 1)':undefined}>
      {cat?<g fill="#d48c59" stroke="#633e3a" className="walk-bob">
        <path d="M-6-6Q-13-7-11-14" fill="none" strokeWidth="2"/>
        <path d="M-7-2V-7Q-2-11 5-8L5-14L8-12L12-14V-7L8-5V0H5L4-4H-3L-4 0H-7Z"/>
      </g>:<Resident walking job={job} coat={coat}/>}
    </g>
  </g>;
}

function Smith({sound,reduced}:{sound:boolean;reduced:boolean}){
  const [strike,hit]=useState(0);
  useEffect(()=>{
    if(reduced) return;
    let timer:number,impact:number;
    function schedule(delay:number){
      timer=window.setTimeout(()=>{
        if(!document.hidden && !document.documentElement.hasAttribute("data-scene-idle") && !document.querySelector('dialog[open]')){
          hit(n=>n+1);
          impact=window.setTimeout(()=>playSfx('distant-anvil',sound && !document.hidden && !document.querySelector('dialog[open]')),560);
        }
        schedule(15000+Math.random()*25000);
      },delay);
    }
    schedule(3200);
    return ()=>{clearTimeout(timer);clearTimeout(impact)};
  },[sound,reduced]);
  return <g transform="translate(290 527)">
    <Resident job="smith" coat="#a45c43"/>
    <path d="M9-10H25L21-6H18L20 0H10L13-6Z" fill="#41394a" stroke="#292235"/>
    <path d="M8-10H24" stroke="#efa163" strokeWidth="2"/>
    <g key={strike} className={strike?'smith-hit':''}>
      <g className="smith-arm">
        <path d="M3-13L16-13" stroke="#714433" strokeWidth="3"/>
        <rect x="13" y="-17" width="6" height="6" rx="1" fill="#92808a"/>
      </g>
      {!!strike && <>
        <circle className="forge-flash" cx="16" cy="-11" r="49" opacity="0" fill="url(#watch-light)"/>
        {[-55,-32,-8,22,51].map((angle,i)=><g key={i} transform={'translate(16 -11) rotate('+angle+')'}>
          <circle className="forge-chip" r="1.1" opacity="0" fill="#ffdf85" style={{animationDuration:340+60*i+'ms'}}/>
        </g>)}
      </>}
    </g>
  </g>;
}

export function VillageLife({phase,sound}:{phase:TimePhase;sound:boolean}){
  const reduced=!!useReducedMotion();
  const id=useId();
  const night=phase==='night',evening=phase==='dusk';
  const [hour,setHour]=useState(()=>new Date().getHours());
  useEffect(()=>{
    return visibleClock(()=>setHour(new Date().getHours()));
  },[]);
  const morning=phase==='dawn'||(phase==='day'&&hour>=5&&hour<11);
  return <svg className="v-effects v-life" viewBox="0 0 400 800" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <radialGradient id="watch-light"><stop stopColor="#fff3aa"/><stop offset=".34" stopColor="#ffa342" stopOpacity=".6"/><stop offset="1" stopColor="#ff8138" stopOpacity="0"/></radialGradient>
      <clipPath id={id}><rect x="319" y="691" width="16" height="19"/></clipPath>
    </defs>
    {morning && <>
      <g transform="translate(158 669)">
        <path d="M-11-43H6V0H-11Z" fill="#492b31"/>
        <path className="bakery-door" d="M-11-43H6V0H-11Z" fill="#83513b" stroke="#402a35"/>
        <Resident job="baker" coat="#b68267"/>
      </g>
      <g transform="translate(249 743) scale(-1 1)"><Resident job="water" coat="#8185ae"/></g>
      {!reduced && <Walk path="M279 703Q210 685 130 733" seconds={18} reverse delay={-6} job="merchant" coat="#91603f"/>}
    </>}
    {!night && !evening && <Smith sound={sound} reduced={reduced}/>}
    {!night && !evening && !morning && <>
      <g transform="translate(246 750)"><Resident coat="#9e5653"/></g>
      <g transform="translate(265 749) scale(-1 1)"><Resident coat="#538483"/></g>
      {!reduced && <>
        <Walk path="M114 737Q169 687 230 707L287 719" seconds={25} delay={-8} job="cart" coat="#627f88"/>
        <Walk path="M125 526L202 526Q245 522 286 540" seconds={20} delay={-9} coat="#70855d"/>
        <Walk path="M163 672Q223 688 266 674" seconds={10} delay={-4} cat/>
      </>}
    </>}
    {(evening||night)&&<>
      <ellipse cx="337" cy="729" rx="56" ry="14" fill="url(#watch-light)" opacity=".62"/>
      <circle cx="327" cy="700" r="40" fill="url(#watch-light)" opacity=".43"/>
      {reduced?<g transform="translate(232 531)"><Resident job="guard"/></g>:<>
        <Walk job="guard" path="M73 523Q156 545 212 520L240 480L204 451" delay={-5} seconds={28} coat="#525575"/>
        <Walk job="guard" path="M204 451L240 480L212 520Q156 545 73 523" delay={-33} seconds={28} reverse coat="#525575"/>
      </>}
    </>}
    {evening && !reduced && <>
      <Walk path="M218 700Q263 728 354 731" delay={-7} seconds={21} coat="#b17b53"/>
      <Walk path="M218 700Q263 728 354 731" delay={-4} seconds={21} coat="#77588d"/>
      <Walk path="M340 249Q305 264 284 318" delay={-4} seconds={14} reverse coat="#657358"/>
    </>}
    {night && !reduced && <g clipPath={'url(#'+id+')'}><g className="tavern-guest" fill="#523444" opacity=".7">
      <circle cx="312" cy="699" r="4"/><ellipse cx="312" cy="710" rx="7" ry="9"/>
    </g></g>}
  </svg>;
}
