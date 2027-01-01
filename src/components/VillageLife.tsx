import { visibleClock } from "../engine/visibleClock";
import {useEffect,useId,useState} from 'react';
import {useReducedMotion} from 'motion/react';
import {playSfx} from '../engine/sound';
import type {TimePhase} from '../engine/atmosphere';

type Job='child'|'guard'|'smith'|'baker'|'merchant'|'water'|'cart'|'walker';
export function Resident({job='walker',coat='#876399',walking=false}:{job?:Job;coat?:string;walking?:boolean}){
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
    <animateMotion path={path} calcMode={patrol?"linear":"paced"} keyPoints={patrol?'0;1;1':undefined} keyTimes={patrol?'0;.5;1':undefined} begin={delay+'s'} dur={duration} repeatCount="indefinite"/>
    <animate attributeName="opacity" values={patrol?'0;1;1;0;0':'0;1;1;0'} keyTimes={patrol?'0;.035;.46;.5;1':'0;.07;.92;1'} begin={delay+'s'} dur={duration} repeatCount="indefinite"/>
    <g transform={job==='child'?'scale(-.7 .7)':reverse?'scale(-1 1)':undefined}>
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
        schedule(3500+Math.random()*3500);
      },delay);
    }
    const stop = () => { clearTimeout(timer); clearTimeout(impact); };
    const start = () => {
      stop();
      if (!document.hidden && !document.documentElement.hasAttribute('data-scene-idle')) schedule(1800);
    };
    start();
    document.addEventListener('arcana:rest', stop);
    document.addEventListener('arcana:wake', start);
    return () => {
      stop();
      document.removeEventListener('arcana:rest', stop);
      document.removeEventListener('arcana:wake', start);
    };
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
        {[-76,-59,-36,42,62,78].map((angle,i)=><g key={i} transform={'translate(16 -11) rotate('+angle+')'}>
          <circle className="forge-chip" r={i % 2 ? 1.05 : 1.45} opacity="0" fill={i%2?"#ffad52":"#fff1a2"} style={{animationDuration:420+85*(i%3)+'ms',animationDelay:(560+i*9)+'ms'}}/>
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
      <g transform="translate(149 671)">
        <path d="M-11-43H6V0H-11Z" fill="#492b31"/>
        <path className="bakery-door" d="M-11-43H6V0H-11Z" fill="#83513b" stroke="#402a35"/>
        <Resident job="baker" coat="#b68267"/>
      </g>
      <g transform="translate(249 743) scale(-1 1)"><Resident job="water" coat="#8185ae"/></g>
      {!reduced && <Walk path="M239 684Q190 688 131 715" seconds={18} reverse delay={-6} job="merchant" coat="#91603f"/>}
    </>}
    {!night&&!evening&&(hour===12?
      <g transform="translate(251 529)"><Resident job="smith" coat="#a45c43"/><path d="M5-10h4v5H5Z" fill="#daa971"/></g>:
      <Smith sound={sound} reduced={reduced}/>)}
    {!night&&<g transform="translate(128 716)">
      {!morning&&<g transform="translate(0 -4)"><Resident job="merchant" coat="#91603f"/></g>}
      <path d="M-13-7H14L12 1H-12Z" fill="#7d4636"/>
      {!evening&&<>
       <path d="M-12-7V-28H12V-7" fill="none" stroke="#744735" strokeWidth="2"/>
       <path d="M-16-23L-11-30H11L16-23V-20H-16Z" fill="#a55349"/>
       <path d="M-9-30H-4L-5-20H-12ZM3-30H8L11-20H5Z" fill="#efd3a3"/>
       {[0,1,2,3,4].map(i=><circle key={i} cx={-9+i*4.5} cy="-8" r="2.3" fill={i%2?'#adbd70':'#ecab60'}>
        {!reduced&&i===3&&<animateTransform attributeName="transform" type="translate" values="0 0;0 0;2 -4;0 0" keyTimes="0;.8;.9;1" dur="7s" repeatCount="indefinite"/>}
       </circle>)}
      </>}
      {evening&&<path d="M-14-7V-12H11V-7Z" fill="#ae664d"/>}
    </g>}
    {!night&&!evening&&!reduced&&<Walk path="M235 682 Q187 691 163 680 L149 671" seconds={13} delay={-2} job="child" coat="#d28757"/>}
    {!night && !evening && !morning && <>
      <g transform="translate(246 750)"><Resident coat="#9e5653"/></g>
      <g transform="translate(265 749) scale(-1 1)"><Resident coat="#538483"/></g>
      {!reduced && <>
        <Walk path="M118 727Q147 707 177 699T236 683" seconds={25} delay={-8} job="cart" coat="#627f88"/>
        <Walk path="M264 706L276 674Q285 649 274 628Q260 598 222 567" seconds={22} delay={-10} reverse coat="#8d6452"/>
        <Walk path="M102 527Q169 523 216 527T277 531" seconds={20} delay={-9} coat="#70855d"/>
        <Walk path="M115 677Q169 693 238 681" seconds={10} delay={-4} cat/>
      </>}
    </>}
    {(evening||night)&&<>
      <ellipse cx="337" cy="729" rx="56" ry="14" fill="url(#watch-light)" opacity=".62"/>
      <circle cx="327" cy="700" r="40" fill="url(#watch-light)" opacity=".43"/>
      {reduced?<g transform="translate(202 523)"><Resident job="guard"/></g>:<>
        <Walk job="guard" path="M76 526Q138 530 202 523L211 506L232 485L231 478" delay={-5} seconds={28} coat="#525575"/>
        <Walk job="guard" path="M231 478L232 485L211 506L202 523Q138 530 76 526" delay={-33} seconds={28} reverse coat="#525575"/>
      </>}
    </>}
    {evening && !reduced && <>
      <Walk path="M140 682Q164 691 199 684L236 680" delay={-7} seconds={21} coat="#b17b53"/>
      <Walk path="M140 682Q164 691 199 684L236 680" delay={-4} seconds={21} coat="#77588d"/>
      <Walk path="M330 201L330 235L325 253Q312 263 292 269Q272 278 286 299" delay={-4} seconds={14} reverse coat="#657358"/>
    </>}
    {night && !reduced && <g clipPath={'url(#'+id+')'}><g className="tavern-guest" fill="#523444" opacity=".7">
      <circle cx="312" cy="699" r="4"/><ellipse cx="312" cy="710" rx="7" ry="9"/>
    </g></g>}
  </svg>;
}
