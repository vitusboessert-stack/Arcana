import { useId } from 'react';

const materials = {
  oak: ['#d1a87d','#98664e','#593d36'],
  slate: ['#c1bcb4','#827e83','#474452'],
  bronze: ['#f6d698','#bc905e','#79513d'],
  linen: ['#fff1cd','#e9cfaa','#b99275'],
  wine: ['#bb7966','#934c42','#613537'],
};

function illustrations(id: string) {
  const paint = (key: keyof typeof materials) => `url(#${id}-${key})`;
  return {
    gazette: () => <>
      <path fill={paint('oak')} d="M4 10h24v15H4zm2 15h3v5H6zm17 0h3v5h-3z"/>
      <path fill={paint('wine')} d="M1 10 16 2l15 8-1 3-14-6-14 6Z"/>
      <path fill={paint('linen')} d="m7 13 8-2 2 10-9 2zm12-1 7 1-1 9-7-1Z"/>
      <circle cx="16" cy="6" r="2" fill={paint('bronze')}/><path d="m9 16 5-1m-4 4 4-1m6-2 4 .5"/>
    </>,
    camp: () => <>
      <path fill={paint('linen')} d="M3 14 10 5l7 10v13L3 26Z"/>
      <path fill={paint('slate')} d="m17 15 12-2v12l-12 3Z"/>
      <path fill={paint('wine')} d="M10 5l12-1 9 9-14 2Z"/>
      <path fill={paint('oak')} d="M1 15 10 4l9 12-2 1-7-10-7 9Zm6 11v-7q2-2 5 0v8Z"/>
      <path fill={paint('slate')} d="M21 9V2h3l1 8Z"/>
      <path fill="#42333a" d="m21 18 5-1v5l-5 1Z"/>
      <path fill="none" strokeWidth=".75" d="M4 15l12 1M10 8v7l-3-3m3 3 3-3M5 16v10m10-10v11M14 6l5 7m-2-7 5 7"/>
      <path stroke="#e5c799" strokeWidth=".65" d="M23.5 18v4m-2-2 4-.8M9 20v5"/>
    </>,
    trailMap: () => <>
      <path fill={paint('oak')} d="M3 6l9-2 9 3 8-2 2 21-10 3-10-3-10 2Z"/>
      <path fill={paint('linen')} d="M4 4l8-2 9 3 7-2 2 21-9 3-10-3-9 2Z"/>
      <path fill="#82654c" opacity=".22" stroke="none" d="M12 3l9 3v20l-10-3Z"/>
      <path fill="none" strokeWidth=".6" d="m12 3-1 21M21 5v21M5 12l3-5 2 4 3-3 3 6M6 13l2-3 1 2m7 9 3-4 2 5 2-3 4 4"/>
      <path stroke="#688181" strokeWidth="1.3" fill="none" d="M4 18q9 2 12-6t10-3"/>
      <path strokeDasharray="1 2" fill="none" d="M7 22q0-8 8-6t9-4"/>
      <path stroke="#8b372d" strokeWidth="1.7" d="m22 9 5 5m-1-6-4 6"/>
    </>,
    present: () => <>
      <path fill={paint('wine')} d="m4 12 24-1v15l-10 4-14-3Z"/>
      <path fill="#503335" opacity=".45" d="m18 16 10-5v15l-10 4Z"/>
      <path fill={paint('bronze')} d="m9 15 4 1v13l-4-1Zm13 1 3-1v12l-3 1Z"/>
      <path fill="#738072" d="m2 10 11-3 17 2-1 5-11 4-16-3Z"/>
      <path fill={paint('bronze')} d="m3 10 11-4 16 3-12 4Z"/>
      <path fill="none" d="M18 13v5M8 11v5m4-5v6m10-5v4m4-5v4"/>
      <path fill={paint('wine')} fillRule="evenodd" d="M15 9C-5 8 9-7 15 6c7-13 20 1 0 3ZM12 7Q5 1 8 6ZM18 7q8-7 5-1Z"/>
    </>,
    hall: () => <>
      <path fill="none" strokeWidth="3" d="M9 8Q-5 4 12 18M23 8q14-4-3 10"/>
      <path fill="none" stroke="#d9b679" d="M9 8Q-5 4 12 18M23 8q14-4-3 10"/>
      <path fill={paint('bronze')} d="M7 5h18q-1 11-7 13l-1 3 5 4H10l5-4-1-3Q8 16 7 5Z"/>
      <ellipse fill={paint('oak')} cx="16" cy="5" rx="9" ry="2"/>
      <path fill="none" strokeWidth=".7" d="M8 9q8 3 16 0m-13 2 2 4m8-4-2 4m-5 4h4m-4 2h4"/>
      <path fill={paint('oak')} d="M9 24h14l2 5H7Z"/>
      <path stroke="#dfbe84" d="M13 26.5h6M10 10l2 4"/>
    </>,
    anvil: () => <>
      <path fill={paint('oak')} d="m9 22 16-1 2 7q-8 3-20 0Z"/>
      <path strokeWidth=".65" d="m10 24-1 4m5-3v4m8-5 1 5m2-5 1 4"/>
      <path fill={paint('slate')} d="M1 10h9V7h20v6l-7 3q-4 4 3 6v2H7v-2q9-4 3-7Q4 15 1 10Z"/>
      <path fill="#bcb6ad" d="m10 7 4-2h16v3l-20 2Z"/>
      <path fill="#464049" stroke="none" d="m12 15 10-1q-5 5 0 7l-10 1q5-4 0-7"/>
      <path stroke="#e3d1b4" strokeWidth=".75" d="M4 11l5 1m2 11 11-1m-9-11 13-1"/>
      <path strokeWidth=".65" d="m14 12 2-1m0 2 3-2m-2-4 2-1"/>
    </>,
    purse: () => <>
      <path fill={paint('oak')} d="M11 10 7 4l5 1 3-3 4 2 6-1-5 7C37 28 24 29 15 29S-4 27 11 10Z"/>
      <path fill="none" strokeWidth=".85" d="m12 5 2 5m5-6-2 6m-5 2q-6 6-5 10m8-10-3 6m6-6 3 5m-5-4v4"/>
      <path fill={paint('bronze')} d="m10 9 11-1v3l-11 1Z"/>
      <path fill="none" stroke="#e7c899" d="M11 14q-5 8-2 10m12-14q6 3 5 9"/>
      {[18,24].map(x=><g key={x}><circle fill={paint('bronze')} cx={x} cy={x===18?24:26} r="4.5"/><circle fill="none" strokeWidth=".55" cx={x} cy={x===18?24:26} r="3"/></g>)}
    </>,
    shield: () => <>
      <path fill={paint('bronze')} d="M16 2q6 4 13 4 0 18-13 24Q3 24 3 6q7 0 13-4Z"/>
      <path fill={paint('slate')} d="M16 5l10 3q-1 13-10 19Q7 21 6 8Z"/>
      <path fill={paint('wine')} d="m16 5 10 3-10 8-6 5q2 4 6 6Z"/>
      <path fill="none" stroke="#e2c396" strokeWidth=".8" d="m7 9 15 12m3-12L10 21M16 6v19"/>
      <circle fill={paint('bronze')} cx="16" cy="15" r="3"/>
      <path strokeWidth="1.4" d="M5 8h.1M27 8h.1M16 28h.1M16 4h.1"/>
    </>,
    tankard: () => <>
      <path fill={paint('slate')} fillRule="evenodd" d="M21 10Q39 5 26 23l-5 2Zm2 3v8q10-11 0-8Z"/>
      <path fill={paint('oak')} d="M5 8h17l2 19q-10 4-21 0Z"/>
      <path fill="none" strokeWidth=".85" d="M9 9 7 27m6-17v18m5-18 2 18M5 17l17 1"/>
      <path fill={paint('slate')} d="M4 9q9 3 19 0v4q-10 3-19 0ZM3 23q11 3 21 0v4q-10 4-21 0Z"/>
      <path fill={paint('linen')} d="M5 10Q2 5 8 5q3-5 8-1 7-2 7 5-1 2-5 1-4 0-5 2-2 1-3-2Z"/>
      <path fill="none" strokeWidth=".65" d="M8 8q1-2 3-1m4 1q2-3 4-1M7 25h1m11 0h1"/>
    </>,
  };
}

export function VillageMarker({icon,label,alert}: {icon:keyof ReturnType<typeof illustrations>;label:string;alert:boolean}) {
  const id = useId();
  return <>
    {alert && <svg className="v-alert" viewBox="0 0 18 42" aria-hidden>
      <path fill="#ffbf27" stroke="#5c321f" strokeWidth="2" d="M2 9C1-1 17-1 16 9l-3 16q-4 5-8 0ZM9 30a5.5 5.5 0 1 1-.01 0Z"/>
      <path stroke="#fff097" strokeWidth="2" strokeLinecap="round" d="M6 6v7"/>
    </svg>}
    <span><svg width="28" height="28" viewBox="0 0 32 32" aria-hidden stroke="#49312a"
      strokeWidth="1.18" strokeLinejoin="round" strokeLinecap="round">
      <defs>{Object.entries(materials).map(([name, colors]) => (
        <linearGradient key={name} id={`${id}-${name}`} x2="90%" y2="40%">
          {colors.map((color, index) => <stop key={color} offset={index * .5} stopColor={color}/>)}
        </linearGradient>
      ))}</defs>
      {illustrations(id)[icon]()}</svg></span>
    <b>
      <svg viewBox="0 0 100 26" preserveAspectRatio="none" aria-hidden>
        <path fill="#eed4b2" stroke="#482e27" strokeWidth="1.6" vectorEffect="non-scaling-stroke"
          d="M1 1H99V8Q92 13 99 18V25H1V18Q8 13 1 8Z"/>
        <path fill="#fff0d5" stroke="#9b6a50" strokeWidth=".85" vectorEffect="non-scaling-stroke"
          d="M4 4H96V7Q89 13 96 19V22H4V19Q11 13 4 7Z"/>
      </svg>
      {label}
    </b>
  </>;
}
