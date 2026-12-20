import { useId } from "react";

// Floor outlines in a 480 × 640 room, relative to the midpoint.
// Leave the steps, columns, drapery and plinths in the original artwork.
const gallery = `
M45 51H91V55H149V53H165V59H308V54H368V58H429V44H446V95L435 99V118H480V147L436 170L428 192L411 239L356 273L140 268L114 230L50 222L0 206V124L46 119Z
M51 93L88 84H131L153 92V102L148 104V150L153 154V169L111 176L47 169V155L54 150V104L50 103Z
M329 92L353 85H395L431 91V101L426 103V149L432 152V169L395 176L327 169V154L333 149V104L329 101Z
M210 82L223 78H257L271 82V87L266 89V103L271 105V110H210V105L215 103V89L210 87Z
M160 147L174 142H207L220 147V153L216 155V171L221 173V179H159V173L163 170V154L160 153Z
M260 147L273 142H307L321 147V153L317 155V171L321 173V179H259V173L263 170V154L260 153Z
M73 210L90 204H130L148 210V217L143 219V238L149 242V251H70V242L75 238V218L73 216Z
M331 210L349 204H389L406 210V217L401 219V238L408 242V251H329V242L334 238V218L331 216Z
M198 218L216 212H262L279 218V225L275 228V247L281 251V261H196V251L201 247V228L198 225Z`;
const original = `
M42 48H89V63H150V56H163V63L133 67V80H339V66L324 63V58H366V64H424V51H433V109L428 115V134H480V152L432 170L407 240L342 259L153 243L94 210L0 173V134H47V119L42 112Z
M52 105L84 99H127L156 105V115L151 117V148L156 153V168L115 174L48 167V152L56 148V116L52 114Z
M331 103L353 97H405L432 102V112L428 114V144L434 146V154L454 157V168L392 176L307 166V156L331 151V143L336 140V114L331 112Z`;

export function HallFloor({ expanded }: { expanded: boolean }) {
  const id = useId();
  return (
    <svg
      className="hall-floor"
      viewBox="0 0 480 320"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <filter id={id + "-shade"} x="-15%" y="-20%" width="130%" height="140%">
          <feGaussianBlur stdDeviation="3.5" />
        </filter>
        <clipPath id={id}>
          <path clipRule="evenodd" d={expanded ? gallery : original} />
        </clipPath>
      </defs>
      <g clipPath={"url(#" + id + ")"}>
        <path fill="#574057" d="M0 40H480V280H0Z" />
        <path fill="#675064" d="M0 120Q210 76 480 100V201L0 239Z" />
        <path fill="#795b6c" d="M63 181L376 87L469 111L179 200Z" />
        <path
          fill="#453248"
          opacity=".34"
          d="M0 136H480V138H0ZM0 192H480V195H0ZM117 138L80 192H83L120 138ZM268 195L281 269H285L271 195ZM315 98L333 136H335L317 98Z"
        />
        <g fill="#35273f" opacity=".57" filter={"url(#" + id + "-shade)"}>
          <ellipse cx="234" cy={expanded ? 58 : 75} rx="126" ry="15" />
          <ellipse cx="88" cy="166" rx="86" ry="16" />
          <ellipse cx="383" cy="165" rx="91" ry="15" />
          <ellipse cx="15" cy="121" rx="49" ry="18" />
          <ellipse cx="462" cy="118" rx="44" ry="18" />
          {expanded &&
            [
              [232, 108, 41],
              [183, 177, 40],
              [282, 177, 40],
              [98, 248, 55],
              [227, 258, 58],
              [354, 248, 55],
            ].map(([x, y, r]) => (
              <ellipse key={x} cx={x} cy={y} rx={r} ry={r / 5} />
            ))}
        </g>
        {!expanded && (
          <path
            fill="#b18576"
            d="M242 94L246 104L259 108L246 111L242 122L238 111L224 108L238 104Z"
          />
        )}
      </g>
    </svg>
  );
}
