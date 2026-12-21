import { useId } from "react";
import { Arch, Lamp, Leaves, Ivy, Pool } from "./SceneKit";

function LightWindow({
  x,
  y,
  s = 1,
  portal = false,
}: {
  x: number;
  y: number;
  s?: number;
  portal?: boolean;
}) {
  const id = useId();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="#77769e" />
          <stop offset=".7" stopColor="#c99ca9" />
          <stop offset="1" stopColor="#f2bb93" />
        </linearGradient>
      </defs>
      <path fill="#302e44" d="M-37 0V-97Q-37-129 0-156Q37-129 37-97V0Z" />
      <path
        fill={`url(#${id})`}
        d="M-30-4V-97Q-30-124 0-145Q30-124 30-97V-4Z"
      />
      <path fill="#8b7790" d="M-30-24L-16-32 5-23 30-41V-3H-30Z" />
      <path fill="#625976" d="M-30-29L-3-14 30-23V0H-30Z" />
      {portal ? (
        <g>
          <path
            fill="#8d78bb"
            opacity=".4"
            d="M-30-4V-97Q-30-124 0-145Q30-124 30-97V-4Z"
          />
          <path
            stroke="#c6addb"
            strokeWidth="3"
            fill="none"
            d="M-26-4V-94Q-26-121 0-139Q26-121 26-94V-4"
          />
          <path
            fill="#f4dfcd"
            d="M0-111L3-96L12-92L3-89L0-74L-3-89L-12-92L-3-96Z"
          />
        </g>
      ) : (
        <path
          fill="#42394f"
          d="M-2-2V-90Q-2-100-31-114V-120Q-9-110 0-99Q7-111 30-120V-114Q2-101 2-90V-2ZM-31-60H31V-57H-31ZM-2-148H2V-96H-2Z"
        />
      )}
      <path fill="#7b6972" d="M-41-5H41V1H-41Z" />
      <path fill="#3f3546" d="M-38 1H38V8H-38Z" />
    </g>
  );
}

function Pier({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path fill="#4a4053" d="M-15-255H15V-30H23V0H-23V-30H-15Z" />
      <path fill="#655769" d="M-12-244H8V-28H-12ZM-18-23H13V-5H-18Z" />
      <path fill="#907677" d="M-15-240H-11V-29H-15ZM-23-31H23V-26H-23Z" />
      <path
        fill="#574858"
        d="M-23-255H23V-243L16-236H-16L-23-243ZM-25-9H25V0H-25Z"
      />
      <path
        fill="#84707a"
        d="M-23-246H23V-243H-23ZM-17-237H17V-233H-17ZM-25-9H25V-6H-25Z"
      />
    </g>
  );
}

export function Study() {
  return (
    <>
      <path fill="#393347" d="M0 0H294V441H0Z" />
      <path fill="#504359" d="M32 284V158Q32 29 147 20Q262 29 262 158V284Z" />
      <LightWindow portal x={116} y={201} s={0.86} />
      <LightWindow x={212} y={201} s={0.86} />
      <path fill="#362f46" d="M0 0H294V139Q265 51 172 53Q82 48 48 151H0Z" />
      <Pier x={164} y={235} s={0.69} />
      <Pier x={275} y={268} s={0.88} />
      <path
        fill="#513955"
        stroke="#ae856e"
        strokeWidth="1.3"
        d="M153 78H175V150L164 161 153 150Z"
      />
      <path
        fill="#d4ae95"
        d="M164 115L166 124 171 126 166 128 164 137 162 128 157 126 162 124Z"
      />
      <path fill="#2b2637" d="M0 36H74V277H0Z" />
      {[112, 155, 198, 241].map((y, r) => (
        <g key={y} transform={`translate(0 ${y})`}>
          {Array.from({ length: 8 }, (_, i) => (
            <g
              key={i}
              transform={`translate(${i * 8} 0) scale(1 ${0.65 + ((i * 7 + r * 3) % 5) * 0.08})`}
            >
              <rect
                y="-35"
                width="7"
                height="35"
                rx="1"
                fill={
                  ["#684653", "#66566a", "#474558", "#896151", "#5c6056"][
                    (i + r) % 5
                  ]
                }
              />
              <path
                fill="#bf935e"
                opacity=".58"
                d="M1-30H6V-29H1ZM1-7H6V-6H1Z"
              />
            </g>
          ))}
          <path fill="#684846" d="M0-2H70V5H0Z" />
          <path fill="#986952" d="M0-2H70V0H0Z" />
        </g>
      ))}
      <path fill="#52393c" d="M66 50H77V274H66Z" />
      <path fill="#362939" d="M0 55H77V67H0Z" />
      <path fill="#684846" d="M0 61H78V65H0Z" />
      <Ivy x={68} y={65} s={1.08} />
      <Ivy x={81} y={76} s={0.61} angle={-7} />
      <Ivy x={269} y={66} s={0.87} angle={20} />
      <Leaves x={65} y={61} s={0.86} />
      <Leaves x={77} y={81} s={0.41} />
      <Leaves x={278} y={62} s={1.21} />
      <path fill="#4c4051" d="M0 276H294V441H0Z" />
      <path fill="#73606a" d="M78 284H219L294 377V399H0V371Z" />
      <path fill="#4b3751" d="M56 304H233L294 398H0Z" />
      <path
        fill="none"
        stroke="#a88272"
        strokeWidth="2"
        d="M5 396L61 311H226L286 396"
      />
      <path fill="#503639" d="M24 253H269V338H249L242 277H48L44 338H24Z" />
      <path
        fill="#68473f"
        d="M30 259H264V280H30ZM25 273H35V335H25ZM249 277H257V335H249Z"
      />
      <path fill="#352b36" d="M12 250H282V260H12Z" />
      <path fill="#a57153" d="M12 251L37 221H257L282 251Z" />
      <path fill="#d69966" d="M109 248L162 222H256L275 248Z" opacity=".47" />
      <path fill="#ce9466" d="M12 251H282V253H12Z" />
      <path fill="#553b47" d="M190 225H230V239H190Z" />
      <path fill="#be9067" d="M195 227H230V231H195ZM193 233H227V237H193Z" />
      <path fill="#312738" opacity=".4" d="M237 235L253 231 276 247H253Z" />
      <Pool x={246} y={220} w={78} h={95} color="#ffc27a" alpha={0.29} />
      <Lamp x={247} y={236} s={1.34} />
      <path
        fill="#c2966e"
        d="M91 197H108V199H91ZM91 220H108V222H91ZM92 199H94V220H92ZM105 199H107V220H105Z"
      />
      <path fill="#e4be87" d="M94 202H105L100 209 105 219H94L99 209Z" />
    </>
  );
}

export function Smithy() {
  return (
    <svg
      className="ls-world"
      viewBox="0 0 360 480"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path fill="#382e3b" d="M0 0H360V480H0Z" />
      <path fill="#51404a" d="M0 66H360V282H0Z" />
      {Array.from({ length: 8 }, (_, i) => (
        <path
          key={i}
          fill="#392e39"
          opacity=".43"
          d={`M0 ${81 + i * 27}h360v1H0Z M${i % 2 ? 26 : 3} ${81 + i * 27}v27h1v-27Zm92 0v27h1v-27Zm92 0v27h1v-27Zm92 0v27h1v-27Z`}
        />
      ))}
      <LightWindow x={109} y={187} s={0.8} />
      <LightWindow x={190} y={187} s={0.8} />
      <path fill="#332834" d="M0 0H360V31L246 55V221H229V58L0 89Z" />
      <path
        fill="#674440"
        d="M0 63L360 12V28L0 81ZM21 70H32V253H21ZM227 41H242V208H227Z"
      />
      <path fill="#4c3438" d="M31 75L87 56 31 124ZM184 40L237 88V109L166 43Z" />
      <path fill="#674349" d="M257 181L284 116V26H352V192Z" />
      <path fill="#774e44" d="M286 28H327V122L271 163L292 108Z" />
      <path fill="#381f29" d="M288 245V187C288 120 391 120 391 187V245Z" />
      <Arch x={336} y={187} scale={0.82} rise={70} warm />
      <path
        fill="#af5835"
        d="M299 240Q311 195 320 222Q311 190 339 180Q334 195 359 210V246Z"
      />
      <path fill="#503539" d="M257 240H360V299H247Z" />
      <path fill="#aa6750" d="M258 240H360V246H258Z" />
      <path fill="#322633" d="M0 117H80V124H0ZM19 188H77V194H19Z" />
      {[28, 48, 65].map((x, i) => (
        <g key={x} transform={`translate(${x} 120) rotate(${i * 6 - 5})`}>
          <path fill="#92614a" d="M-2 0H2V49H-2Z" />
          <path fill="#36303a" d="M-9 38H8V50H-9Z" />
          <path fill="#81727a" d="M-9 38H8V41H-9Z" />
        </g>
      ))}
      <path fill="#433342" d="M0 312H360V480H0Z" />
      <path fill="#63434a" d="M0 316H360L306 360 21 402Z" />
      <path fill="#352831" d="M0 255H277V341H0Z" />
      <path fill="#895d4b" d="M0 255H277L314 307H0Z" />
      <path fill="#563737" d="M0 306H314V324H0Z" />
      <path fill="#b07450" d="M0 305H314V309H0Z" />
      {[124, 235].map((x) => (
        <g key={x} transform={`translate(${x} 277)`}>
          <path fill="#392b38" d="M-46 17L-40 1H39L45 17Z" />
          <path fill="#59414a" d="M-39 1H40V9H-39Z" />
          <path fill="#b0785c" d="M-40 1L-35-2H34L40 1Z" />
        </g>
      ))}
      <g transform="translate(40 251)">
        <path
          fill="#352b35"
          d="M-40-47H34V-34Q13-32 13-20Q13-8 30-6V4H-27V-7Q-10-12-13-30Q-33-31-40-47Z"
        />
        <path fill="#655863" d="M-40-47H34V-40H-29ZM-27-7H29V-3H-27Z" />
        <path fill="#ad8372" d="M-40-47L-32-50H26L34-47Z" />
        <path fill="#9b6050" d="M30-34Q6-26 16-13Q1-25 19-34Z" />
      </g>
      <path fill="#372835" d="M18 326H53V410H18ZM243 323H267V422H243Z" />
      <path fill="#63423e" d="M-23 362Q16 351 47 360Q56 392 45 418H-21Z" />
      <ellipse cx={12} cy={361} rx={35} ry={7} fill="#966855" />
      <ellipse cx={12} cy={361} rx={30} ry={4} fill="#483338" />
      <path fill="#362d3a" d="M-8 369H49V375H-8ZM-8 402H48V408H-8Z" />
      <Pool x={337} y={219} w={107} h={117} color="#fc9345" alpha={0.44} />
      <Pool x={200} y={291} w={116} h={29} color="#ec9761" alpha={0.19} />
      <Lamp x={62} y={263} s={0.71} />
      <Pool x={62} y={252} w={41} h={54} color="#ffb34f" alpha={0.23} />
      <path
        fill="#342735"
        d="M0 369L53 367V376L0 378ZM302 390L360 376V386L302 400Z"
      />
    </svg>
  );
}

// Reuse the actual display coordinates so trophies and their bases stay aligned.
export function Gallery({
  slots,
  decor,
}: {
  slots: number[][];
  decor: number[];
}) {
  return (
    <svg
      className="ls-world"
      viewBox="0 0 360 480"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path fill="#353143" d="M0 0H360V480H0Z" />
      <path fill="#514758" d="M0 254V186Q11 17 180 14Q349 15 360 186V254Z" />
      <path fill="#433c50" d="M30 265V165Q30 37 180 32Q327 36 327 165V265Z" />
      <LightWindow x={173} y={215} s={1.04} />
      <LightWindow x={279} y={216} s={0.9} />
      <path fill="#6e5b67" d="M0 245H360V480H0Z" />
      <path
        fill="#836e73"
        d="M106 245H202L101 430H0V370ZM250 245H310L289 430H154Z"
      />
      <path
        fill="#43384b"
        opacity=".35"
        d="M0 280H360V282H0ZM0 325H360V327H0ZM0 384H360V387H0ZM116 245L12 410H15L118 245ZM230 245L314 410H318L232 245Z"
      />
      <path fill="#4e4151" d="M0 424Q180 442 360 424V480H0Z" />
      <Pool x={217} y={237} w={139} h={128} color="#e2af94" alpha={0.17} />
      <Pier x={43} y={257} />
      <Pier x={332} y={257} />
      <Ivy x={24} y={23} s={1.35} angle={11} />
      <Ivy x={310} y={20} angle={-31} />
      <Leaves x={33} y={17} s={1.7} shade={2} />
      <Leaves x={4} y={56} s={1.2} />
      <Leaves x={341} y={15} s={1.2} />
      {[-1, 1].map((sign) => (
        <g key={sign} transform={`translate(180 0) scale(${sign} 1)`}>
          <path
            fill="#302c41"
            d="M130 267L154 248 180 246V443L150 421Z"
            opacity=".28"
          />
          <path fill="#45394a" d="M0 249H56L79 268H0Z" />
          <path fill="#8c7171" d="M0 254H62L66 257H0ZM0 262H72L75 264H0Z" />
          {decor.includes(3) && (
            <g>
              <Pool x={86} y={238} w={46} h={66} color="#ffb76c" alpha={0.32} />
              <Lamp x={78} y={249} s={0.66} />
              <Lamp x={91} y={249} s={0.46} />
            </g>
          )}
          {decor.includes(4) && (
            <g transform="translate(164 313)">
              <ellipse cy="2" rx="21" ry="4" fill="#48394b" />
              <path fill="#594f64" d="M-15 0V-9H13V0Z" />
              <path
                fill="#878091"
                d="M-12-9L-7-43Q-21-60-2-71Q9-70 10-54L8-36 13-9Z"
              />
              <path
                fill="#c3a8a0"
                d="M-13-9L-9-40Q-17-53-4-68L-8-50 0-42-7-37-9-9Z"
              />
              <path fill="#49445a" d="M-10-55L-5-63 0-57-5-49Z" />
              <path fill="#776f83" d="M2-44Q10-66 17-65Q23-41 6-21Z" />
              <path
                fill="#ac98a0"
                d="M2-44Q9-65 17-65Q11-57 5-33ZM4-27L16-51Q11-32 4-27Z"
              />
              <path
                fill="#c3a8a0"
                d="M-13-44L-1-39 5-48 1-35-13-40ZM-15-10H14V-7H-15Z"
              />
            </g>
          )}
        </g>
      ))}
      {slots.map(([x, y, w], i) => {
        if (i === 5 || i === 6) return null;
        const height = i === 1 ? 42 : i > 6 ? 18 : i < 3 ? 30 : 46;
        const scale = i === 1 ? 1.16 : i > 6 ? 0.93 : 1.21;
        return (
          <g
            key={i}
            transform={`translate(${x * 3.6} ${y * 4.8}) scale(${(w * scale) / 10} 1)`}
          >
            <ellipse
              cx="-3"
              cy={height}
              rx="23"
              ry="4.5"
              fill="#342d43"
              opacity=".42"
            />
            <rect x="-16" width="32" height={height} fill="#473c50" />
            <rect x="-11" width="20" height={height} fill="#655564" />
            <rect x="9" width="7" height={height} fill="#796572" />
            <path
              fill="#44394b"
              d={`M-19 ${height - 5}H19V${height}H-19Z M-18 1H18V6H-18Z`}
            />
            <path
              fill="#85707b"
              d={`M-19 ${height - 5}l3-2H16l3 2ZM-18 1H18V4H-18Z`}
            />
            <path
              fill={decor.includes(1) ? "#c59769" : "#b0978d"}
              d="M-18 1L-13-3H13L18 1Z"
            />
            {i <= 4 && (
              <path
                fill="#59415d"
                stroke="#a18980"
                strokeWidth=".6"
                d="M-7 4H7V17L0 23-7 17Z"
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}
