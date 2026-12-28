import {useId} from 'react';

const glass=[
  ['#293347','#418b91','#8acac1'],['#461f38','#ab394c','#ffac89'],
  ['#512838','#d87932','#ffdb8e'],['#31274e','#7454a3','#dbbcff']
];

function Flask({x,y,size,tint}:{x:number;y:number;size:number;tint:number}) {
  const [dark,mid,light]=glass[tint];
  return <g transform={`translate(${x} ${y}) scale(${size})`}>
    <path fill="#a76640" d="M-8 -72H8L6 -60H-6Z"/>
    <path fill="#db9a60" d="M-8 -72L6 -73L8 -70H-8Z"/>
    <path fill={dark} stroke={mid} strokeWidth="2" d="M-9 -63H9V-46Q10 -42 19 -35Q32 -20 16 -2Q0 2 -16 -2Q-32 -20 -19 -35L-9 -46Z"/>
    <path fill={mid} d="M-21 -26Q0 -21 21 -26Q24 -13 13 -4H-13Q-24 -14 -21 -26"/>
    <path fill={light} d="M-21 -26Q-4 -31 21 -26Q9 -21 -21 -26M-17 -30L-7 -42L-10 -32Z"/>
    <path fill={dark} opacity=".54" d="M12 -23L21 -26Q26 -13 13 -4H2Z"/>
    <path stroke="#ebbc84" strokeWidth="4" d="M-12 -61H12"/>
    <path stroke={light} strokeWidth="3" d="M-5 -57V-47M-16 -21L-13 -13"/>
  </g>;
}

// Coordinates follow the painted recesses, leaving the trailing ivy in front.
export function ShelfContents({variant}:{variant:number}) {
  const id=useId();
  if(!variant) return null;
  const paint=(name:string)=>`url(#${id}-${name})`;
  return <svg className="house-layer" viewBox="0 0 760 760" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <filter id={id+"-soft"}><feGaussianBlur stdDeviation="1.15"/></filter>
      <linearGradient id={id+'-wood'} x2=".28" y2="1">
        <stop stopColor="#1c101b"/><stop offset="1" stopColor="#44202a"/>
      </linearGradient>
      <linearGradient id={id+'-metal'} x2=".85" y2=".4">
        <stop stopColor="#925031"/><stop offset=".45" stopColor="#dbab70"/><stop offset="1" stopColor="#945134"/>
      </linearGradient>
      <radialGradient id={id+'-orb'} cx=".35" cy=".32" r=".7">
        <stop stopColor="#dacafa"/><stop offset=".46" stopColor="#8865b5"/><stop offset="1" stopColor="#372750"/>
      </radialGradient>
    </defs>
    <g transform="translate(435 230) scale(.5)" filter={paint("soft")}>
      <path fill={paint('wood')} d="M47 59L169 56L166 130L165 157L48 159ZM49 178L161 176L161 249L181 275L49 276Z"/>
      {[158,275].map(y=><ellipse key={y} cx="111" cy={y-4} rx="54" ry="5" fill="#190f1c" opacity=".7"/>)}
      {variant===1 && <>
        <Flask x={86} y={157} size={1.13} tint={0}/>
        <Flask x={137} y={156} size={.89} tint={1}/>
        <Flask x={77} y={274} size={.78} tint={2}/>
        <Flask x={124} y={274} size={1.14} tint={3}/>
      </>}
      {variant===2 && <>
        <path fill="#502336" d="M60 153V109Q60 87 83 87H135Q156 87 156 108V153Z"/>
        <path fill="#93412f" d="M61 113Q61 89 82 89H128Q110 94 113 113ZM62 122H113V148H62Z"/>
        <path fill="#61303a" d="M114 113Q114 90 135 90Q154 90 154 113Z"/>
        <path stroke={paint('metal')} strokeWidth="6" fill="none" d="M60 116H156M68 150V110Q68 92 85 90M110 151V110Q110 91 130 90M60 150H156"/>
        <path fill="#e5af65" d="M81 110H97V126L89 131L81 126Z"/>
        <circle cx="89" cy="119" r="3" fill="#4e2330"/>
        <path fill="#33817e" d="M56 235L76 205L105 220L113 248L89 272L63 263Z"/>
        <path fill="#79b39b" d="M56 235L76 205L86 232L105 220L76 205L83 217Z"/>
        <path fill="#22475a" d="M86 232L105 220L113 248L89 272Z"/>
        {[0,1,2,3,4].map(i=><g key={i} transform={`translate(${133+i%2*3} ${267-i*9})`}>
          <rect x="-21" width="42" height="7" fill={paint('metal')}/>
          <ellipse rx="21" ry="4" fill="#e9aa5d"/>
        </g>)}
      </>}
      {variant===3 && <>
        <path fill={paint('metal')} d="M85 156L103 146V132H115V146L133 156Z"/>
        <g transform="translate(109 107) rotate(32)" fill="none" stroke={paint('metal')} strokeWidth="5">
          <circle r="36"/><ellipse rx="15" ry="36"/><ellipse rx="48" ry="12"/>
          <path d="M0 -45V45"/>
        </g>
        <path fill="#eac082" d="M109 85L114 102L129 107L114 112L109 129L104 112L89 107L104 102Z"/>
        <circle cx="108" cy="231" r="33" fill={paint('orb')}/>
        <path fill="#dfc8ec" d="M84 227Q87 208 105 205L97 214ZM119 224L122 231L129 234L122 237L119 245L116 237L109 234L116 231Z"/>
        <path fill={paint('metal')} d="M76 246Q109 271 140 246L124 264L136 274H80L92 264Z"/>
      </>}
    </g>
  </svg>;
}
