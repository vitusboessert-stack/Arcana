const icons = {
  camp: <>
    <path fill="#c58b60" d="M21 13V5h4v12M6 14l10-9 10 9v14H6z"/>
    <path fill="#ffe1a2" d="M8 14l8-7 8 7v12H8z"/>
    <path fill="#ae5042" d="M2 15 16 2l14 13-3 3L16 8 5 18z"/>
    <path fill="#81503b" d="M13 28v-7a3 3 0 0 1 6 0v7z"/>
    <circle cx="16" cy="13" r="2" fill="#77abb3"/>
  </>,
  trailMap: <>
    <path fill="#f6ce82" d="M2 7l9-4 10 4 9-4v22l-9 4-10-4-9 4z"/>
    <path fill="#99ad80" stroke="none" d="M3 8l8-4v10l-8 6zm18 10 8-5v11l-8 4z"/>
    <path fill="none" opacity=".55" d="M11 4v20M21 8v20"/>
    <path fill="none" strokeDasharray="2 3" d="M6 23Q7 14 16 18t8-8"/>
    <path stroke="#a13930" strokeWidth="2.8" d="M21 8l5 5m0-5-5 5"/>
  </>,
  present: <>
    <path fill="#d15242" d="M16 10C-2 10 10-7 16 10c6-17 18 0 0 0Z"/>
    <path fill="#548d79" d="M5 13h22v15H5z"/>
    <path fill="#78b59a" d="M3 10h26v6H3z"/>
    <path fill="#e35b48" d="M13 10h6v18h-6z"/>
    <circle fill="#ffcf62" cx="16" cy="10" r="3"/>
  </>,
  hall: <>
    <path fill="#dc9233" d="M8 7H2q0 11 11 11h6Q30 18 30 7h-6L18 5z"/>
    <path fill="#ffd16a" d="M7 4h18q0 13-7 15v5h4v4H10v-4h4v-5Q7 17 7 4Z"/>
    <path fill="#985785" stroke="none" d="m16 6 1.7 3.7L22 10l-3.3 2.7 1 4L16 14.5l-3.7 2.2 1-4L10 10l4.3-.3Z"/>
    <path fill="#765041" d="M8 25h16v4H8z"/>
  </>,
  anvil: <>
    <path fill="#687385" d="M2 11h10l1-3h17v6l-7 3q-4 4 2 7l2 4H7l2-4q7-3 2-7Q5 17 2 11Z"/>
    <path fill="#adb9c4" d="M11 8h19v5H11z"/>
    <path fill="#39455b" stroke="none" d="M11 24q6-3 2-7h8q-4 3 1 7Z"/>
    <path stroke="#cb6828" strokeWidth="2.4" d="M6 7 4 4m6 1V2m5 3 2-2"/>
  </>,
  purse: <>
    <path fill="#ca8841" d="M11 10 7 3l7 2 4-3 7 2-5 7C38 29 24 30 16 30S-5 28 11 10Z"/>
    <path fill="#ffcf67" d="M9 8h14v4H9z"/>
    <circle cx="16" cy="21" r="6" fill="#ffd56c"/>
    <path fill="#b87125" stroke="none" d="m16 17 3 4-3 4-3-4z"/>
  </>,
  shield: <>
    <path fill="#e7ac56" d="M16 2q6 4 13 4 0 18-13 24Q3 24 3 6q7 0 13-4Z"/>
    <path fill="#71619f" d="M16 6l9 3q-1 12-9 17Q8 21 7 9Z"/>
    <path fill="#ffefc6" stroke="none" d="m16 8 2 6 5 1-5 2-2 6-2-6-5-2 5-1Z"/>
  </>,
  tankard: <>
    <path fill="none" strokeWidth="3.6" d="M22 11q9-3 7 5t-7 7"/>
    <path fill="#cc803a" d="M5 8h18v20H5z"/>
    <path stroke="#874633" d="M11 12v11m6-11v11"/>
    <path fill="#9398a3" d="M4 24h20v4H4z"/>
    <path fill="#fff5d6" d="M5 12Q0 6 7 5q4-6 9-1 7-2 8 4 1 5-7 3v5a2 2 0 0 1-4 0v-5Z"/>
  </>,
};

export function VillageMarker({icon,label,alert}: {icon:keyof typeof icons;label:string;alert:boolean}) {
  return <>
    {alert && <svg className="v-alert" viewBox="0 0 18 42" aria-hidden>
      <path fill="#ffbf27" stroke="#5c321f" strokeWidth="2" d="M2 9C1-1 17-1 16 9l-3 16q-4 5-8 0ZM9 30a5.5 5.5 0 1 1-.01 0Z"/>
      <path stroke="#fff097" strokeWidth="2" strokeLinecap="round" d="M6 6v7"/>
    </svg>}
    <span><svg width="28" height="28" viewBox="0 0 32 32" aria-hidden stroke="#49312a"
      strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">{icons[icon]}</svg></span>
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
