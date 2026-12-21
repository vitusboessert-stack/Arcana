import { Leaves } from "./SceneKit";

// Each silhouette shares the same root line, including in the growth selector.
export function ElderTree({ stage }: { stage: number }) {
  return (
    <svg className="elder-tree" viewBox="0 0 200 166" aria-hidden="true">
      {stage < 2 ? (
        <>
          <path
            fill="#69413b"
            d="M46 166Q98 159 99 133Q117 89 92 40Q126 71 111 131Q103 156 151 166Z"
          />
          <path
            fill="#9a654b"
            d="M99 158Q123 103 105 72Q128 110 107 151L118 161Z"
          />
          <path
            fill="#724575"
            d="M101 71Q16 76 9 14Q77 4 101 71M109 86Q113 31 188 34Q172 92 109 86"
          />
          <path
            fill="#bd7ea9"
            d="M101 71Q73 28 9 14Q77 4 101 71M109 86Q113 31 188 34Q134 49 109 86"
          />
          {stage === 1 && (
            <path
              fill="#93558d"
              d="M101 126Q62 80 24 105Q51 136 101 126M96 48Q87 1 131 3Q135 33 96 48M111 116Q138 80 177 97Q150 131 111 116"
            />
          )}
        </>
      ) : (
        <>
          <Leaves x={104} y={54} shade={4} s={1.58} />
          <Leaves x={51} y={74} shade={4} s={1.08} />
          {stage >= 3 && <Leaves x={144} y={61} shade={4} s={1.23} />}
          <g
            transform={stage === 2 ? "translate(30 0) scale(.7 1)" : undefined}
          >
            <path
              fill="#47323b"
              d="M46 165Q101 152 82 115Q74 92 38 91Q60 89 31 70L53 81 49 67Q57 85 79 91L78 60 62 44Q80 56 85 67L93 39Q90 75 101 75Q118 47 105 28Q125 47 117 61L140 48Q106 79 111 99Q137 86 143 68L141 82 174 61Q160 84 169 90L157 83Q108 103 110 125Q119 157 154 165L126 160 135 166 90 161 75 166 77 161Z"
            />
            <path
              fill="#704944"
              d="M51 164Q113 147 86 106L99 115Q103 133 84 151L93 149Q80 163 51 164M95 114Q74 96 80 64Q81 83 99 88L114 56Q100 89 95 114"
            />
            <path
              fill="#935f50"
              d="M129 164Q85 139 104 112Q110 99 147 88Q104 111 113 132L128 151 118 149Z"
            />
            <path
              fill="#af785a"
              d="M114 138Q99 114 128 102Q104 118 114 138M74 158Q95 142 94 128Q102 143 74 158"
            />
          </g>
          <Leaves x={50} y={54} s={1.16} shade={4} />
          <Leaves x={136} y={39} s={1.24} shade={5} />
          <Leaves x={91} y={27} s={1.32} shade={5} />
          <Leaves x={70} y={71} s={0.78} shade={5} />
          {stage >= 3 && (
            <>
              <Leaves x={163} y={64} s={1.08} shade={5} />
              <Leaves x={32} y={80} s={0.85} shade={4} />
            </>
          )}
          {stage >= 4 && (
            <>
              <Leaves x={42} y={38} s={1.11} shade={5} />
              <path
                fill="#483039"
                d="M80 155Q87 110 57 100L35 102 22 97 46 97 30 85Q86 89 90 121Z"
              />
              <Leaves x={26} y={86} s={0.7} shade={5} />
              <path
                fill="#ad7256"
                d="M102 151Q126 129 147 139L164 153Q137 135 102 158Z"
              />
            </>
          )}
          {stage === 5 && (
            <g>
              <path
                fill="#e8bb85"
                d="M150 84V107H149V84ZM149 99L153 110 162 113 153 116 149 127 146 116 136 113 146 110Z"
              />
              <path
                fill="#fdd9a3"
                d="M85 68L88 75 85 81 82 75ZM41 54L44 61 41 66 38 61ZM118 51L121 56 118 62 115 56Z"
              />
            </g>
          )}
        </>
      )}
    </svg>
  );
}
