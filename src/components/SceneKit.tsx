import { useId } from "react";

// Local coordinates are measured from the point where the object meets the ground.
export function Boulder({
  x,
  y,
  s = 1,
  flip = false,
}: {
  x: number;
  y: number;
  s?: number;
  flip?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <path fill="#322c39" opacity=".48" d="M-29 0Q-18-7 26-3L32 0 7 4-19 3Z" />
      <path fill="#504652" d="M-24 0L-19-12Q-16-17-8-19L7-21 19-16 24-2 8 1Z" />
      <path fill="#72606a" d="M-24 0L-19-12-8-19 6-14 2-3Z" />
      <path fill="#97818a" d="M-19-12Q-13-19 7-21L19-16 6-14-4-16Z" />
    </g>
  );
}

export function Leaves({
  x,
  y,
  s = 1,
  shade = 0,
}: {
  x: number;
  y: number;
  s?: number;
  shade?: number;
}) {
  const [dark, mid, light] = [
    ["#363840", "#535341", "#777041"],
    ["#464b40", "#69703e", "#999650"],
    ["#2c2b39", "#393748", "#565041"],
    ["#464152", "#635969", "#847386"],
    ["#473354", "#764a80", "#aa76a3"],
    ["#543a5c", "#95619c", "#d797b0"],
    ["#714548", "#af684b", "#da9953"],
  ][shade];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path
        fill={dark}
        d="M-32 4Q-35-5-21-9Q-25-14-14-15Q-8-23 1-17Q13-22 17-13Q28-14 26-6Q35-3 32 4Q26 11 17 9Q12 16 1 12Q-5 19-15 11Q-20 13-23 8Q-31 10-32 4"
      />
      <path
        fill={mid}
        d="M-32 2Q-33-6-21-9Q-24-15-14-15Q-7-23 1-17Q13-22 17-13Q28-13 26-6L18-7 15-3 8-4Q7 1-1-3Q-9 4-15 0L-21 4-24 1Z"
      />
      {[-28, -19, 9, 24].map((a, i) => (
        <path
          key={a}
          fill={i === 2 ? dark : mid}
          transform={`translate(${a} ${i % 2 ? -11 : -4}) rotate(${i * 68})`}
          d="M0 0Q-9 0-11-6Q-4-8 0 0Q-1-5 3-9Q7-4 0 0Q9-4 10 3Q2 5 0 0"
        />
      ))}
      <path
        fill={light}
        d="M-21-9Q-24-14-14-15Q-8-23 1-17L6-18 2-14-6-13-9-9-15-11ZM9-15Q15-16 18-12L14-10Z"
      />
    </g>
  );
}

export function Oak({
  x,
  y,
  s = 1,
  flip = false,
  shade = 0,
}: {
  x: number;
  y: number;
  s?: number;
  flip?: boolean;
  shade?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <Leaves x={-30} y={-75} shade={shade} />
      <Leaves x={33} y={-78} shade={shade} />
      <path
        fill="#382e37"
        d="M-20 1Q-5-5-8-41C-9-61-38-57-46-82Q-38-69-27-69L-34-90Q-24-68-5-62L-7-94 3-75 17-106Q17-88 7-69Q29-69 41-92L35-74 56-84Q48-73 30-66C-3-54 2-9 18-2L8-3 20 3 0 0-9 3-6-2Z"
      />
      <path
        fill="#63463e"
        d="M12 0Q-2-12-1-40Q2-63 26-64Q2-52 5-26Q5-9 12 0M-8-59L-29-68Q-14-65-8-59"
      />
      <Leaves x={-26} y={-97} s={1.24} shade={shade} />
      <Leaves x={8} y={-108} s={1.32} shade={shade} />
      <Leaves x={42} y={-98} s={1.05} shade={shade} />
      <Leaves x={11} y={-87} s={0.73} shade={shade} />
    </g>
  );
}

export function Bank({
  x,
  y,
  s = 1,
  shade = 0,
}: {
  x: number;
  y: number;
  s?: number;
  shade?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Leaves x={0} y={-7} s={0.67} shade={shade} />
      <Leaves x={23} y={-3} s={0.43} shade={shade} />
      <path
        fill="#777344"
        d="M-20 2Q-28-1-29-12Q-22-9-20-4Q-21-12-17-16L-16-3Q-12-11-6-9L-13 2ZM4 5L1-6 8 1Q11-9 17-10L12 4Z"
      />
      {[-5, 2, 6, 19].map((n, i) => (
        <g
          key={n}
          transform={`translate(${n} ${-7 - ((i * 7) % 11)}) scale(${i === 1 ? 1 : 0.71})`}
        >
          <path
            fill="#b18bb3"
            d="M0 0Q-6-3-3-4L0-2Q1-8 3-5L2-2Q7-3 4 0L1 1Q-3 5-2 1Z"
          />
          <circle r=".95" fill="#ecc694" />
        </g>
      ))}
    </g>
  );
}

// Three ridgelines in diminishing contrast. Each scene supplies its own horizon.
export function Valley({ day = false }: { day?: boolean }) {
  const id = useId();
  return (
    <>
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor={day ? "#8287a5" : "#373954"} />
          <stop offset=".62" stopColor={day ? "#d5c6c2" : "#9980a3"} />
          <stop offset="1" stopColor={day ? "#f6d8a1" : "#ffc08a"} />
        </linearGradient>
      </defs>
      <path fill={`url(#${id})`} d="M0 0H360V202H0Z" />
      <path
        fill="#f9c5be"
        opacity=".45"
        d="M84 112L128 109Q154 95 168 106Q182 104 196 111L230 112ZM213 86L252 81Q267 72 286 80L333 86ZM30 140L76 135Q105 122 115 134L159 138Z"
      />
      <circle cx="221" cy="172" r="14" fill="#ffe0ae" />
      <path
        fill={day ? "#a5a29a" : "#8b7794"}
        d="M0 158L47 133 113 157 155 147 212 175 277 148 303 154 360 129V240H0Z"
      />
      <path
        fill={day ? "#858c78" : "#6a607e"}
        d="M0 173Q66 128 153 175L199 190Q268 152 360 158V254H0Z"
      />
      <path
        fill={day ? "#777948" : "#52536a"}
        d="M0 167Q80 149 147 189Q224 221 360 144V280H0Z"
      />
      <path
        fill="#48475c"
        d="M278 178V153H283V145L287 138 291 145V150H296V132L294 132 300 117 306 132H304V139H310L315 129 319 140V146H325V135L330 126 334 135V169Z"
      />
      <path
        fill="#efb882"
        d="M299 134H301V138H299ZM286 146H288V149H286ZM312 144H314V147H312ZM329 138H331V141H329Z"
      />
      <path
        fill={day ? "#646b45" : "#49485b"}
        d="M0 206Q105 183 176 216Q276 167 360 148V270H0Z"
      />
      <path
        fill="#a89391"
        d="M316 163Q238 176 278 183Q312 189 253 202Q226 208 294 219L263 224Q194 209 251 199Q303 189 274 186Q238 178 316 163"
      />
    </>
  );
}

export function Arch({
  x,
  y,
  rise = 88,
  scale = 1,
  warm = false,
}: {
  x: number;
  y: number;
  rise?: number;
  scale?: number;
  warm?: boolean;
}) {
  const face = warm ? "#956655" : "#777083",
    edge = warm ? "#c08c68" : "#9c8a92";
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path
        fill="none"
        stroke="#3e374c"
        strokeWidth="21"
        d={`M-57 ${rise}V0A57 57 0 0 1 57 0V${rise}`}
      />
      {Array.from({ length: 13 }, (_, i) => (
        <g key={i} transform={`rotate(${((i - 6) * 180) / 13})`}>
          <path
            fill={
              i === 6
                ? edge
                : i % 3 === 0
                  ? warm
                    ? "#855948"
                    : "#686175"
                  : face
            }
            d={
              i === 6
                ? "M-8-72Q0-74 8-72L5-45H-5Z"
                : "M-7.7-68Q0-69 7.7-68L5.6-50H-5.6Z"
            }
          />
          <path fill={edge} opacity=".65" d="M-5.6-50L-6-53H6L5.6-50Z" />
        </g>
      ))}
      {[-1, 1].map((sign) => (
        <g key={sign} transform={`scale(${sign} 1)`}>
          <rect x="51" y="0" width="17" height={rise} fill={face} />
          <rect x="51" width="4" height={rise} fill={edge} />
          <rect x="63" width="5" height={rise} fill="#392d42" opacity=".4" />
          <path fill="#514657" d={`M48 1H71V8H48ZM47 ${rise - 10}h24v11H47Z`} />
          <path fill={edge} d={`M47-3H71V2H47ZM48 ${rise - 12}h22v4H48Z`} />
        </g>
      ))}
    </g>
  );
}

export function Lamp({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path fill="#3a303a" d="M-9 0V-3H-7V-21H-10L0-29 10-21H7V-3H9V0Z" />
      <path fill="#e69b57" d="M-5-20H5V-4H-5Z" />
      <path fill="#ffe2a0" d="M-4-20H2V-4H-4Z" />
    </g>
  );
}

// Trailing sprigs break up the edges of large canopy and masonry shapes.
export function Ivy({
  x,
  y,
  s = 1,
  angle = 0,
}: {
  x: number;
  y: number;
  s?: number;
  angle?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${s})`}>
      <path
        d="M0 0Q6 9 0 19T1 38"
        fill="none"
        stroke="#524436"
        strokeWidth="1.1"
      />
      {Array.from({ length: 10 }, (_, i) => (
        <path
          key={i}
          transform={`translate(${2.4 * Math.sin(i * 0.61)} ${i * 3.85}) scale(${(i % 2 ? 1 : -1) * (1 - i * 0.04)} ${1 - i * 0.039}) rotate(${((i * 17) % 52) - 28})`}
          fill={["#69613b", "#8c8146", "#555536", "#99834a"][i % 4]}
          d="M0 0Q8-3 10 7Q4 9 0 0Z"
        />
      ))}
    </g>
  );
}

export function Pool({
  x,
  y,
  w,
  h,
  color,
  alpha,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  alpha: number;
}) {
  const id = useId();
  return (
    <g>
      <defs>
        <radialGradient id={id}>
          <stop stopColor={color} stopOpacity={alpha} />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx={x} cy={y} rx={w} ry={h} fill={`url(#${id})`} />
    </g>
  );
}
