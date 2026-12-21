import { mixHex, shadeHex } from '../sprites/PixelGrid';

export function Locks({ hair }: { hair: string }) {
  return <g>
    <path d="M-1 9Q2 8 3 5Q2 5 1 4.6C5 5 6 0 11 0Q15-.6 17 3Q18 3 19 2Q19 4 21 6Q19 6 20 9Q18 9 17 8Q17 10 15 12L15 10Q14 12 11 14L11 12.7Q9 14 6 14.6L7 13Q4 14 2 12.8L3 11Q1 11 0 10.6L2 9Z" fill={hair}/>
    <path d="M1 9C7 9 8 5 14 4Q10 5 8 8Q5 10 1 9M7 13Q11 12 15 7Q13 12 7 13" fill={shadeHex(hair,.79)}/>
    <path d="M3 6C8 4 9-2 16 3Q12 1 9 4Q6 6 3 6M11 7Q16 2 18 6Q16 4 11 7" fill={mixHex(hair,'#9982ac',.2)}/>
  </g>;
}

export function Cowl({ cloth }: {cloth:string}) {
  return <g>
    <path d="M.6 4Q1 .5 7 .4Q21-1 25 7C18 8 15 16 10 15.5Q2 14 .6 4" fill={cloth}/>
    <path d="M1 6C6 12 9 13 14 10Q19 6 25 7C17 8 15 16 10 15.5Q4 15 1 6" fill={shadeHex(cloth,.81)}/>
    <path d="M2 2C7 1 11 6 21 3Q14 7 6 4Q4 3 2 2" fill={mixHex(cloth,'#d0a0c3',.19)}/>
  </g>;
}
