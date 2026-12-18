import { mixHex, shadeHex } from '../sprites/PixelGrid';

export function Locks({ hair }: { hair: string }) {
  return <g>
    <path d="M-1 9Q2 8 3 5L1 5Q5 4 6 2L4 1Q8 2 10 0Q14-1 17 3L19 2 18 4 21 6 19 7 20 9 17 8 15 12 15 9 11 14 11 12 6 15 7 13 2 13 3 11 0 11 2 9Z" fill={hair}/>
    <path d="M0 9Q5 8 8 5L7 7 13 4Q9 9 5 10L6 9ZM5 12Q10 10 14 6L13 9 16 7 11 13 11 11 7 14Z" fill={shadeHex(hair,.6)}/>
    <path d="M2 6Q6 5 9 2L8 4Q12 0 16 4L13 3 8 6 9 4ZM11 8L16 4 18 6 16 5Z" fill={mixHex(hair,'#9982ac',.24)}/>
    <path d="M10 .7Q14-1 17 3L14 1.5Z" fill={mixHex(hair,'#f4bf99',.45)}/>
  </g>;
}

export function Cowl({ cloth }: {cloth:string}) {
  const edge = mixHex(cloth,'#d0a0c3',.32);
  return <g>
    <path d="M0 5L2 2 8 0 18 1 23 4 25 8 19 10 11 16 3 12Z" fill={shadeHex(cloth,.54)}/>
    <path d="M0 5L2 2Q9-1 20 2L24 6Q17 7 10 14L3 10Z" fill={cloth}/>
    <path d="M2 3Q8 7 18 3L23 5 17 5 8 9 3 7ZM1 6L9 12 19 7 10 14 4 11Z" fill={shadeHex(cloth,.73)}/>
    <path d="M1 5L2 2Q8-1 20 2L12 1 4 3 9 5 3 4 8 8Z" fill={edge}/>
  </g>;
}
