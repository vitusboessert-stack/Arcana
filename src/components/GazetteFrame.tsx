import overlook from '../assets/gazette.webp';
import {villageClimate} from '../engine/village';

function Sprig({season}:{season:string}){
  const winter=season==='winter',spring=season==='spring';
  const colors=season==='autumn'?['#d37638','#ebac57']:['#3d5a45','#71845a'];
  return <g>
    <path d="M14 90Q27 105 63 99T109 92" fill="none" stroke="#584234" strokeWidth="2"/>
    {Array.from({length: winter?23:10},(_,n)=>{
      const t=n/(winter?22:9);
      return <g key={n} transform={'translate('+(16+t*90)+' '+(91+9*Math.sin(t*3.2))+') rotate('+(n%2?45:130)+')'}>
        {winter?<path d="M0 0Q-3-8 1-16L2-4 5-13 3 0Z" fill={colors[n%2]}/>:
          <path d={season==='summer'?'M0 0Q-6 3-8-4L-5-4-6-9-2-8 0-14 3-8 7-9 5-4 8-4Q5 3 0 0':'M0 0Q-8-8 0-15Q8-6 0 0'} fill={colors[n%2]}/>}
      </g>
    })}
    {spring && [29,49,76,98].map((x,i)=><g key={x} transform={'translate('+x+' '+(i%2?98:102)+')'}>
      {[0,72,144,216,288].map(a=><ellipse key={a} transform={'rotate('+a+')'} cy="-3" rx="2.5" ry="3.4" fill={i%2?'#f0b4c4':'#fff4df'}/>)}
      <circle r="2" fill="#efb563"/>
    </g>)}
  </g>
}

export function GazetteFrame({date}:{date:string}){
  const {season}=villageClimate(date);
  return <div className="gazette-frame" aria-hidden>
    <img src={overlook} alt="" />
    <svg viewBox="0 0 400 400" preserveAspectRatio="none" style={{position:'absolute',inset:0,width:'100%',height:'50%',filter:'var(--sun,brightness(1))'}}>
      {[false,true].map(mirror=><g key={String(mirror)} transform={mirror?'translate(400 0) scale(-1 1)':undefined}>
        {season==='winter' && <path fill="#e0deef" d="M3 169Q12 150 37 151Q45 143 61 143L79 132Q91 126 115 125Q119 117 146 116L184 101L200 98V104L183 110L145 122Q139 130 133 125L117 130L96 136L84 138L63 149L41 156Q32 165 25 158Z"/>}
        <g transform="translate(-14 108) rotate(-20)"><Sprig season={season}/></g>
      </g>)}
    </svg>
  </div>;
}
