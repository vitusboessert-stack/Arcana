import { mixHex, shadeHex } from "../sprites/PixelGrid";

import { PALETTES, normalizeAvatarHair, type HeroSave } from "../types/arcana";
import { paintWornHead, sceneOutfit } from "../sprites/paintedArt";
import { rearHeadProfile } from "../sprites/portraitArt";

// Rear three-quarter view. The collar anchor is (18,16) for all three poses.
export function TravellerHead({
  save,
  tilt = 0,
  warm = false,
}: {
  save: HeroSave;
  tilt?: number;
  warm?: boolean;
}) {
  const { avatar } = save;
  const skin = PALETTES.skin[avatar.skin] ?? PALETTES.skin[0];
  const hair = PALETTES.hair[avatar.hairColor] ?? PALETTES.hair[0];
  const cut = normalizeAvatarHair(avatar.hair);
  const long = [5, 7, 16, 17, 18].includes(cut);
  const short = [0, 6, 15].includes(cut);
  const { head } = sceneOutfit(save);
  const light = warm ? "#f4af72" : "#b6a0c1";
  return (
    <g>
      <path fill={shadeHex(skin, 0.8)} d="M13 10H22L23 17Q18 19 13 16Z" />
      <g transform={`rotate(${tilt} 18 14)`}>
        <path d={rearHeadProfile} fill={skin} />
        <path fill={mixHex(skin, light, 0.5)} d="M24 5Q26 7 25 11Q24 8 24 5Z" />
        {cut !== 14 && (
          <>
            {long && (
              <path
                d="M11 5H24Q23 13 25 18L21 17Q19 21 11 21L13 18 8 19Q11 15 11 5"
                fill={shadeHex(hair, 0.8)}
              />
            )}
            <path
              fill={hair}
              d={
                short
                  ? "M10 8C10-2 24-3 26 6L24 9 21 10 20 13Q10 15 10 8"
                  : "M9 7C11 2 14-1 19 .3Q24 0 26 4L28 5 25 6Q27 8 25 10L23 8Q23 12 19 13L20 11Q17 14 12 14L13 12Q10 13 7 10L10 9 7 8Z"
              }
            />
            <path
              fill={mixHex(hair, light, 0.23)}
              d="M10 7Q16-5 25 3Q19 1 16 4Q14 6 10 7Z"
            />
            {!short && (
              <path
                fill={shadeHex(hair, 0.73)}
                d="M9 10Q15 10 21 5Q18 11 9 10M13 13Q19 10 22 7Q21 12 13 13"
              />
            )}
          </>
        )}
        <path
          d="M23 9.5Q26 7.5 24.7 11Q23 12 23 9.5"
          fill={mixHex(skin, light, 0.25)}
        />
        {head === "halo" ? (
          <ellipse
            cx="18"
            cy="-2"
            rx="8"
            ry="2.2"
            fill="none"
            stroke="#e9c78e"
            strokeWidth=".95"
          />
        ) : (
          head && (
            <g
              transform="translate(-6 -12)"
              dangerouslySetInnerHTML={{ __html: paintWornHead(head) }}
            />
          )
        )}
      </g>
    </g>
  );
}

export function Cowl({ cloth }: { cloth: string }) {
  return (
    <g>
      <path
        d="M.6 4Q1 .5 7 .4Q21-1 25 7C18 8 15 16 10 15.5Q2 14 .6 4"
        fill={cloth}
      />
      <path
        d="M1 6C6 12 9 13 14 10Q19 6 25 7C17 8 15 16 10 15.5Q4 15 1 6"
        fill={shadeHex(cloth, 0.81)}
      />
      <path
        d="M2 2C7 1 11 6 21 3Q14 7 6 4Q4 3 2 2"
        fill={mixHex(cloth, "#d0a0c3", 0.19)}
      />
    </g>
  );
}
