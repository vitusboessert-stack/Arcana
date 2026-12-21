import { Arch, Ivy, Lamp, Oak } from "./SceneKit";
import { useId } from "react";
import { Plus } from "lucide-react";
import { plants } from "../engine/legacy";
import "./grovePlot.css";

// Anchors follow the four planting rows and the bends of the central path.
const plots = [
  [16, 65, 50],
  [84, 65, 50],
  [34, 74.5, 58],
  [70, 74.5, 58],
  [16, 84, 46],
  [82, 84, 46],
  [29, 93, 55],
  [74, 93, 55],
];
const sizes = [
  54, 85, 100, 40, 76, 92, 100, 50, 94, 60, 94, 91, 44, 45, 74, 95,
];

function Grass({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path
        fill="#534736"
        d="M-14 0Q-10 -3 -5 -2L-9 -10Q-4 -9 0 -3Q0 -10 6 -14L4 -4Q9 -8 15 -6L9 -1Z"
      />
      <path
        fill="#8c7946"
        d="M-7 -8Q-3 -6 0 0L-4 -3ZM2 -2Q1 -7 6 -14ZM4 -2Q8 -6 14 -6Z"
      />
    </g>
  );
}

function Brook() {
  return (
    <g transform="translate(0 -3) scale(.95 1)">
      <path
        fill="#584438"
        d="M-51 0Q-48 -16 -17 -15Q18 -22 45 -10Q65 5 31 11Q11 23 -32 12Q-54 8 -51 0"
      />
      <path
        fill="#45405c"
        d="M-48 0Q-40 -13 -16 -11Q28 -19 48 -4Q51 6 24 10Q7 18 -28 10Q-49 8 -48 0"
      />
      <path
        fill="#716081"
        d="M-40 1Q-24 -12 25 -7L4 -4L37 -2L-13 0L30 3L-23 6Z"
      />
      <path
        fill="#d09590"
        d="M1 -5L25 -6L13 -4L20 -3L3 -2L10 -4ZM-6 3L23 1L7 4L15 5L-15 7Z"
      />
      <path
        fill="#554455"
        d="M-55 1L-46 -10L-37 -9L-29 1L-39 5ZM23 11L33 4L48 5L46 12L34 15Z"
      />
      <path
        fill="#926a72"
        d="M-54 0L-46 -10L-37 -9L-43 -6ZM25 10L33 4L48 5L39 8Z"
      />
      <Grass x={-42} y={6} scale={0.68} />
      <Grass x={40} y={11} scale={0.75} />
    </g>
  );
}

export function GrovePlot({
  slot,
  item,
  src,
  flowers,
  open,
}: {
  slot: number;
  item?: number;
  src?: string;
  flowers: string;
  open: () => void;
}) {
  const id = useId();
  const [x, y, bend] = plots[slot];
  const right = slot % 2 === 1;
  const width = 23 + Math.floor(slot / 2) * 2.2;
  const reach = (Math.abs(bend - x) * 100) / width;
  const path = item === 2,
    bridge = item === 5,
    pond = item === 6,
    lamp = item === 3,
    pavilion = item === 8;
  const span = sizes[item ?? 0];
  const base = bridge ? 42 : pavilion ? 44 : item === 4 ? 38 : lamp ? 15 : 22;
  return (
    <button
      type="button"
      className="grove-plot"
      style={{ left: x + "%", top: y + "%", width: width + "%" }}
      aria-label={item === undefined ? "Plant here" : plants[item]}
      onClick={open}
    >
      {item === undefined ? (
        <Plus />
      ) : (
        <svg
          className="grove-land"
          viewBox="-50 -100 100 110"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id={id}>
              <stop stopColor="#ffca67" stopOpacity=".85" />
              <stop offset="1" stopColor="#ffa544" stopOpacity="0" />
            </radialGradient>
          </defs>
          <g transform={right ? "scale(-1 1)" : undefined}>
            {!path && !pond && (
              <>
                <ellipse
                  style={{ filter: "blur(2px)" }}
                  cx="-10"
                  cy="2"
                  rx={base + 14}
                  ry="8"
                  fill="#392a42"
                  opacity=".34"
                />
                <ellipse
                  cy="-1"
                  rx={base}
                  ry="5"
                  fill="#302339"
                  opacity=".62"
                />
              </>
            )}
            {bridge && <Brook />}
            {pond && (
              <>
                <ellipse cy="-7" rx="55" ry="16" fill="#443541" opacity=".58" />
                <image
                  className="grove-prop"
                  href={src}
                  x="-54"
                  y="-35"
                  width="108"
                  height="42"
                  preserveAspectRatio="none"
                />
                <Grass x={-44} y={2} />
                <Grass x={34} y={6} scale={0.79} />
              </>
            )}
            {(path || pavilion || bridge) && (
              <g>
                {Array.from({ length: path ? 5 : 3 }, (_, i) => {
                  const start = path ? -37 : bridge ? 44 : 42;
                  const dx = Math.max(0, reach - start) / (path ? 5 : 3);
                  return (
                    <g
                      key={i}
                      transform={`translate(${start + (i + 0.5) * dx} ${Math.sin(i * 0.85) * 2 - 2}) rotate(${i % 2 ? 5 : -6}) scale(${dx / 19} ${path ? 0.68 : 0.54})`}
                    >
                      <path
                        fill="#62464a"
                        d="M-10 -3L9 -4L11 5L5 10H-8L-11 6Z"
                      />
                      <path
                        fill={i % 2 ? "#b18170" : "#a7756d"}
                        d="M-11 2L-6 -9L7 -8L11 2L6 7H-8Z"
                      />
                    </g>
                  );
                })}
              </g>
            )}
            {lamp && (
              <>
                <ellipse rx="55" ry="16" fill={"url(#" + id + ")"} />
                <circle cy="-21" r="35" fill={"url(#" + id + ")"} />
              </>
            )}
            {pavilion && (
              <>
                <path fill="#574154" d="M-53 -5H53V2L39 7H-38L-53 3Z" />
                <path fill="#ac7872" d="M-53 -5H53L37 1H-37Z" />
              </>
            )}
            {pavilion ? <g transform="translate(0 -45)">
              <path fill="#4a4053" d="M-40 41V-15H40V41H32V-7H-32V41Z"/>
              <Arch x={0} y={-4} scale={.49} rise={87}/>
              <path fill="#65475d" d="M-47-18Q-26-22 0-49Q22-24 47-18L36-14H-36Z"/>
              <path fill="#9b6874" d="M0-49Q-26-22-47-18L-19-21Z"/>
              <path fill="#c09b77" d="M-43-18H43V-14H-43ZM-43 37H43V43H-43Z"/>
              <Ivy x={-29} y={-17} s={.79}/>
              <Lamp x={1} y={6} s={.53}/>
            </g> : item===1 ? <Oak x={0} y={0} s={.68} shade={6}/>
            : lamp ? <Lamp x={0} y={0} s={1.46}/>
            : item===4 ? <g>
              <path fill="#55393a" d="M-33 0V-39H-28V-17H28V-39H33V0H27V-10H-27V0Z"/>
              <path fill="#8e5c44" d="M-35-38H35V-30H-35ZM-35-28H35V-21H-35ZM-38-15H38V-10H-38Z"/>
              <path fill="#bf875c" d="M-38-15L-31-19H31L38-15Z"/>
            </g> : !path && !pond && (
              <image
                href={src}
                x={-span / 2}
                y={-span + (bridge ? 2 : pavilion ? -3 : 2)}
                width={span}
                height={span}
                preserveAspectRatio="xMidYMax meet"
                className="grove-prop"
              />
            )}
            {lamp && (
              <circle cy="-20" r="18" fill={"url(#" + id + ")"} opacity=".48" />
            )}
            {path ? (
              <>
                <Grass x={-26} y={4} />
                <Grass x={30} y={9} scale={0.62} />
              </>
            ) : (
              !pond && (
                <>
                  <path
                    fill="#544837"
                    d={`M${-base - 12} 4l8 -3 7 2 5 -1 7 3 -11 3 -16 -1Z`}
                  />
                  <Grass x={-base - 6} y={6} scale={0.65} />
                  <Grass x={-base * 0.93} y={4} scale={0.87} />
                  <Grass x={base * 0.9} y={5} scale={0.74} />
                  <Grass x={base + 6} y={5} scale={0.47} />
                  {(pavilion || item === 7 || item === 4) && (
                    <image
                      href={flowers}
                      x={-base - 11}
                      y="-15"
                      width="22"
                      height="22"
                      className="grove-prop"
                    />
                  )}
                  <path fill="#746141" d={`M${-base} 4q5 -5 13 -2l7 2z`} />
                </>
              )
            )}
          </g>
        </svg>
      )}
    </button>
  );
}
