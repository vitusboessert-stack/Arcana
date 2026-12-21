import {
  AVATAR_DEFAULT,
  ITEMS,
  PALETTES,
  normalizeAvatarHair,
  type EquipSlot,
} from "../types/arcana";
import type { HeroRenderOptions } from "./heroSprite";
import { original } from "../engine/legacy";
import {
  previewWeapon,
  classCloth,
  classWeapon,
  gearColors,
  gearFamilies,
  forged,
  paintAppearanceEyewear,
  paintBeard,
  paintGear,
  paintWornHead,
} from "./paintedArt";
import { paintPortraitHair } from "./portraitArt";
import { mixHex } from "./PixelGrid";

export function standingStyle(opts: HeroRenderOptions) {
  const a = { ...AVATAR_DEFAULT, ...opts.avatar };
  const equipment = opts.costumeMode ? opts.costume : opts.equipped;
  const get = (slot: EquipSlot) =>
    opts.showGear === false
      ? undefined
      : ITEMS.find((i) => i.id === equipment?.[slot])?.sprite;
  const head = get("Head"),
    back = get("Back"),
    armor = get("Armor"),
    glasses = get("Eyewear"),
    accessory = get("Accessory"),
    off = opts.hideOffhand ? undefined : get("Off-hand");
  const w = opts.hideWeapon
    ? undefined
    : (get("Weapon") ??
      ((opts.showClassPreview || opts.equipped) && opts.showGear !== false
        ? classWeapon[opts.className]
        : undefined));
  const finish = opts.finishes?.[equipment?.Weapon ?? ""];
  const staff =
    (w === "staff" || w === "wand") &&
    !finish?.stage &&
    !finish?.metal &&
    !finish?.gem &&
    !finish?.rune;
  const visor = glasses === "visor" || (!glasses && a.glasses === 4);
  const hair = PALETTES.hair[a.hairColor] ?? PALETTES.hair[0],
    skin = PALETTES.skin[a.skin] ?? PALETTES.skin[0];
  const style = normalizeAvatarHair(a.hair);
  const hood =
    head === "hood" || head === "paladinhelm" || head === "pumpkinhelm";
  const layer = (transform: string, art: string) =>
    `<g transform="${transform}">${art}</g>`;
  let extra = "",
    behind = "";
  if (w && !staff) {
    const bow = [...gearFamilies.bow, ...gearFamilies.crossbow].some(
      (v) => v === w,
    );
    const sword = gearFamilies.sword.some((v) => v === w);
    const rod = gearFamilies.staff.some((v) => v === w);
    const transform = bow
      ? "scale(-.86 .86) translate(-23 -16)"
      : rod
        ? "scale(-1 1) translate(-25 -27) rotate(-13 25 32)"
        : `scale(-.85 .85) rotate(${sword ? -22 : 0}) translate(-7 -26)`;
    behind = layer(
      "translate(15.72 27.8) " + transform,
      rod
        ? previewWeapon(w, finish ?? original)
        : forged(w, paintGear(w), finish),
    );
  }
  if (off) extra += layer("translate(26 25) scale(.47)", paintGear(off));
  if (accessory)
    extra += layer("translate(23.8 29) scale(.22)", paintGear(accessory));
  if ([2, 3, 4, 6, 7, 8].includes(a.accessory))
    extra += layer(
      "translate(18 19) scale(.2)",
      paintGear(
        a.accessory === 6 ? "halo" : a.accessory === 7 ? "clover" : "gem",
      ),
    );
  let face = a.beard > 1 ? paintBeard(a.beard, hair, skin) : "";
  if (style !== 0 && style !== 4 && style !== 14 && !hood)
    face += layer(
      "translate(23.75 11.5) scale(1.06 1.24) translate(-23.75 -11.5)",
      paintPortraitHair(style, hair),
    );
  if (!visor && (glasses || a.glasses))
    face += layer(
      "matrix(.205 0 .015 .205 20.5 7.95)",
      glasses ? paintGear(glasses) : paintAppearanceEyewear(a.glasses),
    );
  if (head && head !== "halo")
    face += layer(
      hood
        ? "translate(23.9 9.9) scale(.49 .46) translate(-24 -18)"
        : "translate(24 9.45) scale(.51 .48) translate(-24 -17.8)",
      paintWornHead(head),
    );
  extra += layer("translate(2.65 -.7) scale(.9)", face);
  return {
    extra,
    behind,
    satchel:
      a.accessory === 5 ||
      (!a.accessory && !accessory && opts.className === "Mage"),
    staff,
    visor,
    halo: head === "halo" && !opts.hideHalo,
    haircut: hood ? 14 : style,
    skin,
    hair,
    stubble: a.beard === 1,
    eyes: a.eyes,
    iris: PALETTES.eye[a.eyeColor] ?? PALETTES.eye[0],
    cloak: (back && gearColors[back]) || classCloth[opts.className],
    coat: mixHex(
      (armor && gearColors[armor]) || PALETTES.top[a.top] || PALETTES.top[0],
      "#23202e",
      0.48,
    ),
    pants: mixHex(
      PALETTES.pants[a.pants] || PALETTES.pants[0],
      "#25222b",
      0.62,
    ),
  };
}
