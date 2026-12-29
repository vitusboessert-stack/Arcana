import town from '../assets/village.webp';

export function GazetteFrame(){
  return <>
    <img className="v-town-art" alt="" src={town}/>
    <svg className="gazette-frame" viewBox="0 0 400 800" preserveAspectRatio="none" aria-hidden>
      <path fill="#342439" d="M22 201H378V800H344V701H56V800H22Z"/>
      <path fill="#694747" d="M30 219H370V800H354V690H46V800H30Z"/>
      <path fill="#573b40" d="M24 203H376V694H24Z"/>
      {[0,1,2,3,4,5,6,7].map(i=><rect key={i} x={32+i*42} y="208" width="41" height="470" fill={['#755052','#795354','#704d51'][i%3]}/>)}
      <path fill="#452f3b" d="M18 188 200 105 382 188V215H18Z"/>
      <path fill="#af7970" d="M65 184 200 123 335 184Z"/>
      <path fill="#67424a" d="M191 121H209V187H191ZM121 151 161 187H144L111 157ZM279 151 239 187H256L289 157Z"/>
      <path fill="#39283c" d="M0 183 200 90 400 183V201L200 110 0 201Z"/>
      <path fill="#776084" d="M0 178 200 86 400 178V190L200 98 0 190Z"/>
      <path className="gazette-cap" d="M0 177 200 84 400 177V184L200 93 0 184Z"/>
      <path fill="#946259" d="M14 185H386V197H14ZM13 675H387V691H13Z"/>
      <path fill="#be8970" d="M13 675H387V679H13ZM14 185H386V188H14Z"/>
      <path fill="#513749" stroke="#bb8767" strokeWidth="3" d="M174 132H226V171L200 191 174 171Z"/>
      <path fill="#efbb75" d="M200 139 205 154 218 159 205 163 200 178 195 163 182 159 195 154Z"/>
      {[66,334].map(x=><g key={x} transform={'translate('+x+' 193)'}>
        <path fill="#382937" d="M-2 0H2V29L22 43 17 85H-17L-22 43-2 29Z"/>
        <path className="gazette-pane" d="M-16 47H-2V79H-12ZM16 47H2V79H12Z"/>
        <path fill="#b38163" d="M-22 42H22V46H-22ZM-18 81H18V85H-18Z"/>
        <circle cy="1" r="4" fill="#d19d6a"/>
      </g>)}
    </svg>
  </>;
}
