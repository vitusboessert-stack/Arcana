import { paintPet } from './paintedPets';
import type { AchievementTier, BossArtKind, GearItem, OwnedPet } from '../types/arcana';
import { PixelGrid, SPRITE_INK, mixHex, shadeHex } from './PixelGrid';

export type { BossArtKind };

export function buildRestingPetSprite(pet: Pick<OwnedPet, 'sprite' | 'color'>) {
  const resting = pet.sprite !== 'snowman' && pet.sprite !== 'scarecrow';
  return { width: 28, height: 24, rects: paintPet(pet, resting) };
}

export function buildPetSprite(pet: Pick<OwnedPet, 'sprite' | 'color'> & { level?: number }) {
  return { width: 28, height: 24, rects: paintPet(pet, false) };
}

export function buildPetEggSprite(): { width: number; height: number; rects: string } {
  const g = new PixelGrid(20, 20);
  // Warm mossy twig nest
  g.ellipse(10, 16, 7, 3, '#6b4728');
  g.box(4, 15, 12, 2, '#8a5d36');
  g.box(5, 14, 3, 2, '#5c9652');
  g.box(12, 14, 3, 2, '#5c9652');
  // Speckled Arcane Egg
  g.ellipse(10, 10, 5, 6, '#dfd3f5');
  g.ellipse(9, 9, 3, 4, '#f3ecff');
  g.box(7, 6, 2, 3, '#ffffff');
  g.box(8, 12, 4, 3, '#b89ee6');
  // Glowing rune cracks
  g.box(9, 8, 2, 2, '#e8b84b');
  g.set(11, 10, '#e8b84b');
  g.set(12, 11, '#ffe48f');
  g.set(7, 11, '#a27df2');
  g.applyOutline(SPRITE_INK);
  return { width: 20, height: 20, rects: g.toSvgRects() };
}

export type AchievementBadgeId =
  | 'onb-create'
  | 'onb-complete'
  | 'onb-hatch'
  | 'onb-feed'
  | 'onb-gear'
  | 'boss'
  | 'streak'
  | 'clean'
  | 'lvl5'
  | 'lvl10'
  | 'pets'
  | 'guild'
  | 'challenge'
  | 'equipped'
  | 'focus'
  | 'map'
  | 'gold'
  | 'master'
  | 'star';

export function buildAchievementBadge(
  badge: AchievementBadgeId,
  unlocked: boolean,
  tier?: AchievementTier
): { width: number; height: number; rects: string } {
  const g = new PixelGrid(24, 24);
  const isOnboarding = badge.startsWith('onb-');

  if (isOnboarding) {
    // Pixel Shield Crest inspired by Habitica onboarding shields
    const rim = unlocked ? '#c7d4e6' : '#585c6b';
    const rimLight = unlocked ? '#f2f7ff' : '#73788a';
    const rimDark = unlocked ? '#7e8da3' : '#3a3d47';
    const face = unlocked ? '#7c8ba1' : '#2e313b';
    const faceHi = unlocked ? '#99a8bf' : '#3c404d';
    const glyph = unlocked ? '#ffe587' : '#858a99';
    const glyphHi = unlocked ? '#ffffff' : '#a8adbd';

    g.poly([[12, 2], [20, 6], [20, 14], [12, 21], [4, 14], [4, 6]], rim);
    g.poly([[12, 3], [19, 6], [19, 13], [12, 19], [5, 13], [5, 6]], face);
    g.poly([[12, 3], [12, 19], [5, 13], [5, 6]], faceHi);
    g.line(5, 6, 12, 3, rimLight, 1);
    g.line(12, 3, 19, 6, rimLight, 1);
    g.line(5, 13, 12, 20, rimDark, 1);
    g.line(12, 20, 19, 13, rimDark, 1);

    if (badge === 'onb-create') {
      g.line(8, 15, 15, 8, glyph, 2);
      g.set(16, 7, glyphHi);
      g.set(8, 16, '#d9d2be');
    } else if (badge === 'onb-complete') {
      g.box(8, 8, 8, 8, rimDark);
      g.box(9, 9, 6, 6, face);
      g.line(9, 12, 11, 14, unlocked ? '#74f0ad' : glyphHi, 1);
      g.line(11, 14, 15, 10, unlocked ? '#74f0ad' : glyphHi, 1);
    } else if (badge === 'onb-hatch') {
      g.ellipse(12, 12, 4, 5, glyph);
      g.ellipse(11, 10, 2, 3, glyphHi);
      g.set(10, 13, unlocked ? '#5cd6a6' : rimDark);
      g.set(13, 11, unlocked ? '#5cd6a6' : rimDark);
    } else if (badge === 'onb-feed') {
      g.box(11, 7, 2, 2, unlocked ? '#68d98a' : glyphHi);
      g.ellipse(12, 12, 4, 4, unlocked ? '#f07188' : glyph);
      g.set(10, 11, unlocked ? '#ffc2ce' : glyphHi);
    } else {
      g.box(7, 9, 5, 6, glyph);
      g.set(9, 11, rimDark);
      g.box(14, 10, 4, 2, glyphHi);
      g.box(15, 9, 2, 4, glyphHi);
    }
  } else {
    const tierPalettes = {
      Basic: { rim: '#c7b89c', hi: '#f2ead7', face: '#8a7a60', shade: '#594e3c' },
      Rare: { rim: '#60a5fa', hi: '#cce7ff', face: '#275ca6', shade: '#173766' },
      Epic: { rim: '#c084fc', hi: '#f0dbff', face: '#6d30a8', shade: '#431a6b' },
      Legendary: { rim: '#fb923c', hi: '#ffe5a3', face: '#b85314', shade: '#6e2d08' },
    };
    const pal = tier ? tierPalettes[tier] : tierPalettes.Basic;
    const coinRim = unlocked ? pal.rim : '#787268';
    const coinHi = unlocked ? pal.hi : '#9e978b';
    const coinFace = unlocked ? pal.face : '#4a4640';
    const coinShade = unlocked ? pal.shade : '#2e2b27';

    if (tier === 'Legendary') {
      // Octagonal Champion Medal for Legendary achievements
      g.poly([[8, 3], [16, 3], [21, 8], [21, 16], [16, 21], [8, 21], [3, 16], [3, 8]], coinRim);
      g.poly([[9, 5], [15, 5], [19, 9], [19, 15], [15, 19], [9, 19], [5, 15], [5, 9]], coinFace);
      g.line(9, 4, 15, 4, coinHi, 1);
    } else {
      g.ellipse(12, 12, 9, 9, coinRim);
      g.ellipse(12, 12, 7, 7, coinFace);
      g.line(7, 5, 15, 5, coinHi, 1);
      g.line(8, 19, 16, 19, coinShade, 1);
    }

    if (!unlocked) {
      g.box(10, 7, 4, 2, '#d8d2c7');
      g.box(13, 9, 2, 2, '#d8d2c7');
      g.box(11, 11, 2, 3, '#d8d2c7');
      g.box(11, 15, 2, 2, '#d8d2c7');
      g.box(9, 8, 1, 2, coinShade);
    } else if (badge === 'boss') {
      g.line(8, 16, 16, 8, '#eef6ff', 2);
      g.box(8, 13, 3, 3, '#ffd978');
    } else if (badge === 'streak') {
      g.poly([[12, 6], [16, 12], [14, 17], [10, 17], [8, 12]], '#ff8847');
      g.box(11, 12, 2, 4, '#fff294');
    } else if (badge === 'clean') {
      g.ellipse(12, 12, 3, 3, '#fff099');
      g.set(12, 7, '#fff099');
      g.set(12, 17, '#fff099');
      g.set(7, 12, '#fff099');
      g.set(17, 12, '#fff099');
    } else if (badge === 'lvl5') {
      g.box(11, 7, 2, 10, '#fff5b8');
      g.box(7, 11, 10, 2, '#fff5b8');
      g.box(10, 10, 4, 4, '#ffffff');
    } else if (badge === 'lvl10') {
      g.box(8, 13, 8, 3, '#fff099');
      g.box(8, 9, 2, 4, '#fff099');
      g.box(11, 8, 2, 5, '#ffffff');
      g.box(14, 9, 2, 4, '#fff099');
    } else if (badge === 'pets') {
      g.box(10, 12, 4, 4, '#ffe8b8');
      g.set(9, 10, '#ffe8b8');
      g.set(11, 9, '#ffe8b8');
      g.set(13, 9, '#ffe8b8');
      g.set(15, 10, '#ffe8b8');
    } else if (badge === 'guild') {
      g.box(9, 9, 6, 8, '#eef3ff');
      g.box(9, 7, 2, 2, '#eef3ff');
      g.box(13, 7, 2, 2, '#eef3ff');
      g.box(11, 13, 2, 4, coinShade);
    } else if (badge === 'challenge') {
      g.box(9, 8, 6, 5, '#fff3ad');
      g.box(11, 13, 2, 3, '#fff3ad');
      g.box(9, 16, 6, 1, '#fff3ad');
    } else if (badge === 'focus') {
      g.box(9, 7, 6, 2, '#ffe58f');
      g.poly([[10, 9], [14, 9], [12, 12]], '#9ef2ff');
      g.poly([[12, 12], [10, 15], [14, 15]], '#9ef2ff');
      g.box(9, 15, 6, 2, '#ffe58f');
    } else if (badge === 'map') {
      g.ellipse(12, 12, 4, 4, '#8ee8b5');
      g.box(11, 7, 2, 10, '#ffffff');
      g.box(7, 11, 10, 2, '#ffffff');
    } else if (badge === 'gold') {
      g.ellipse(12, 12, 4, 4, '#ffe066');
      g.box(11, 9, 2, 6, '#b87b14');
    } else if (badge === 'master') {
      g.poly([[12, 6], [17, 11], [15, 17], [9, 17], [7, 11]], '#fff3ad');
      g.box(11, 11, 2, 4, '#ff7747');
    } else if (badge === 'star') {
      g.box(11, 6, 2, 12, '#ffffff');
      g.box(6, 11, 12, 2, '#ffffff');
      g.box(9, 9, 6, 6, '#ffe57f');
    } else {
      g.poly([[12, 7], [16, 10], [15, 15], [12, 17], [9, 15], [8, 10]], '#8ce8ff');
      g.set(11, 10, '#ffffff');
    }
  }

  g.applyOutline(SPRITE_INK);
  return { width: 24, height: 24, rects: g.toSvgRects() };
}

export function buildItemSprite(sprite: GearItem['sprite']): {
  width: number;
  height: number;
  rects: string;
} {
  const g = new PixelGrid(32, 32);

  if (sprite === 'sword' || sprite === 'copper-sword' || sprite === 'moonblade' || sprite === 'claymore') {
    const blade =
      sprite === 'moonblade'
        ? '#85b9ed'
        : sprite === 'copper-sword'
          ? '#d48255'
          : sprite === 'claymore'
            ? '#524f69'
            : '#b7c7d9';
    const edge =
      sprite === 'moonblade'
        ? '#e8f7ff'
        : sprite === 'copper-sword'
          ? '#ffc49e'
          : sprite === 'claymore'
            ? '#c084fc'
            : '#eef5fc';
    const guard =
      sprite === 'moonblade'
        ? '#70d9ff'
        : sprite === 'copper-sword'
          ? '#e0b863'
          : sprite === 'claymore'
            ? '#f0c45d'
            : '#dbb25c';
    g.line(8, 24, 24, 8, blade, sprite === 'claymore' ? 4 : 3);
    g.line(9, 23, 25, 7, edge, 1);
    g.line(8, 19, 13, 24, guard, 2);
    g.line(5, 27, 9, 23, '#6b4931', 2);
  } else if (sprite === 'halberd') {
    g.line(6, 27, 23, 8, '#785134', 2);
    g.poly([[18, 8], [26, 5], [25, 14], [20, 12]], '#9eb2c9');
    g.line(23, 6, 26, 6, '#eef6ff', 1);
    g.poly([[23, 8], [27, 4], [25, 9]], '#dce8f5');
  } else if (sprite === 'greataxe') {
    g.line(6, 26, 23, 9, '#6e4930', 2);
    g.poly([[16, 7], [26, 7], [25, 18], [18, 13]], '#e08943');
    g.poly([[19, 8], [26, 7], [25, 14]], '#ffd478');
    g.box(17, 10, 3, 3, '#fff5cc');
  } else if (sprite === 'katana') {
    g.line(9, 23, 25, 6, '#e0e6f0', 2);
    g.line(10, 22, 26, 6, '#ffffff', 1);
    g.box(8, 21, 5, 2, '#d9b559');
    g.line(5, 27, 9, 23, '#a62e46', 2);
  } else if (sprite === 'dagger' || sprite === 'dirk' || sprite === 'kris') {
    const blade = sprite === 'kris' ? '#49526b' : sprite === 'dirk' ? '#8c99ab' : '#7c6aa6';
    const edge = sprite === 'kris' ? '#86f0be' : sprite === 'dirk' ? '#dce6f2' : '#d8cef5';
    const hilt = sprite === 'kris' ? '#e0b85c' : '#a3405f';
    g.line(10, 22, 22, 10, blade, 2);
    g.line(11, 21, 23, 9, edge, 1);
    if (sprite === 'kris') {
      g.set(16, 15, '#ffffff');
      g.set(19, 12, '#86f0be');
    }
    g.line(9, 19, 13, 23, '#3c364d', 2);
    g.line(7, 25, 10, 22, hilt, 2);
  } else if (sprite === 'twinblades') {
    g.line(6, 22, 18, 10, '#8ba3bd', 2);
    g.line(7, 21, 18, 10, '#eef7ff', 1);
    g.line(14, 25, 26, 13, '#5ec299', 2);
    g.line(15, 24, 26, 13, '#b8ffe0', 1);
    g.box(6, 21, 3, 3, '#d9b559');
    g.box(14, 24, 3, 3, '#d9b559');
  } else if (
    sprite === 'staff' ||
    sprite === 'wand' ||
    sprite === 'froststaff' ||
    sprite === 'oakwand' ||
    sprite === 'emberstaff' ||
    sprite === 'archstaff' ||
    sprite === 'scepter' ||
    sprite === 'wardstaff' ||
    sprite === 'crozier' ||
    sprite === 'lumenstaff'
  ) {
    const shaft =
      sprite === 'froststaff'
        ? '#c2d8eb'
        : sprite === 'scepter' || sprite === 'crozier' || sprite === 'lumenstaff'
          ? '#d6b462'
          : sprite === 'wardstaff'
            ? '#688c5c'
            : '#8c613e';
    const orbOuter =
      sprite === 'wand' || sprite === 'archstaff'
        ? '#6b469c'
        : sprite === 'froststaff'
          ? '#4f8dc4'
          : sprite === 'emberstaff'
            ? '#b84228'
            : sprite === 'scepter' || sprite === 'lumenstaff' || sprite === 'crozier'
              ? '#4b8f73'
              : sprite === 'wardstaff'
                ? '#3d8759'
                : sprite === 'oakwand'
                  ? '#5c7a52'
                  : '#584182';
    const orbInner =
      sprite === 'wand' || sprite === 'archstaff'
        ? '#ff9ee0'
        : sprite === 'froststaff'
          ? '#a6f4ff'
          : sprite === 'emberstaff'
            ? '#ffb547'
            : sprite === 'scepter' || sprite === 'lumenstaff' || sprite === 'crozier'
              ? '#9cf7c8'
              : sprite === 'wardstaff'
                ? '#a7f589'
                : sprite === 'oakwand'
                  ? '#a3e8b5'
                  : '#72ebe8';
    g.line(7, 26, 21, 12, shaft, 2);
    g.ellipse(22, 10, sprite === 'oakwand' ? 3 : 4, sprite === 'oakwand' ? 3 : 4, orbOuter);
    g.ellipse(22, 10, sprite === 'oakwand' ? 2 : 3, sprite === 'oakwand' ? 2 : 3, orbInner);
    g.set(21, 9, '#ffffff');
    if (sprite === 'froststaff' || sprite === 'archstaff' || sprite === 'lumenstaff') {
      g.set(22, 5, '#ffffff');
      g.set(27, 10, '#ffffff');
    }
  } else if (sprite === 'mace') {
    g.line(7, 25, 19, 13, '#7a5233', 2);
    g.ellipse(21, 11, 5, 5, '#d9b559');
    g.ellipse(20, 10, 3, 3, '#fff0a8');
    g.set(25, 8, '#fff7cf');
    g.set(25, 14, '#fff7cf');
    g.set(18, 6, '#fff7cf');
  } else if (sprite === 'scythe') {
    g.line(8, 27, 21, 7, '#594238', 2);
    g.poly([[19, 6], [27, 9], [25, 18], [22, 12], [17, 10]], '#8c9eb5');
    g.line(21, 7, 26, 13, '#e3edfa', 1);
    g.set(20, 9, '#ff9447');
  } else if (sprite === 'candycane') {
    g.line(8, 25, 22, 11, '#f7f7fc', 3);
    g.line(10, 23, 12, 21, '#d93644', 3);
    g.line(14, 19, 16, 17, '#d93644', 3);
    g.line(18, 15, 20, 13, '#d93644', 3);
    g.box(7, 21, 5, 2, '#5cc474');
    g.line(5, 27, 9, 23, '#b82836', 2);
  } else if (sprite === 'bow' || sprite === 'shortbow' || sprite === 'longbow') {
    const wood = sprite === 'longbow' ? '#589c74' : sprite === 'shortbow' ? '#b88856' : '#9e6f40';
    const tip = sprite === 'longbow' ? '#b8ffe0' : '#cfe2ed';
    g.poly([[11, 5], [7, 12], [7, 20], [11, 27], [13, 25], [10, 19], [10, 13], [13, 7]], wood);
    g.line(13, 6, 13, 26, '#e6dec8', 1);
    g.line(9, 16, 25, 16, '#d9d0b4', 1);
    g.poly([[23, 14], [27, 16], [23, 18]], tip);
  } else if (sprite === 'crossbow' || sprite === 'arbalest') {
    const frame = sprite === 'arbalest' ? '#c9a44b' : '#8f6236';
    const bolt = sprite === 'arbalest' ? '#9be8ff' : '#dce8f5';
    g.line(7, 23, 22, 10, '#6e4930', 3);
    g.poly([[11, 8], [21, 8], [24, 18], [21, 19], [18, 11], [11, 11]], frame);
    g.line(12, 11, 21, 19, '#e6dec8', 1);
    g.line(15, 16, 26, 7, bolt, 2);
    g.set(26, 6, '#ffffff');
  } else if (sprite === 'shield' || sprite === 'buckler' || sprite === 'dragonshield') {
    if (sprite === 'buckler') {
      g.ellipse(16, 16, 9, 9, '#7a8a9e');
      g.ellipse(16, 16, 6, 6, '#b8c8db');
      g.ellipse(16, 16, 2, 2, '#e6be60');
    } else if (sprite === 'dragonshield') {
      g.box(8, 7, 16, 15, '#7a2c3b');
      g.box(10, 9, 12, 11, '#a83c50');
      g.box(8, 7, 16, 2, '#ebd074');
      g.box(10, 22, 12, 3, '#7a2c3b');
      g.box(14, 11, 4, 7, '#ffcf66');
    } else {
      g.box(8, 7, 16, 16, '#875a38');
      g.box(10, 9, 12, 12, '#ab784e');
      g.box(8, 7, 16, 2, '#9ca8b8');
      g.box(10, 23, 12, 3, '#875a38');
      g.box(14, 12, 4, 6, '#efd076');
    }
  } else if (sprite === 'book') {
    g.box(7, 7, 18, 18, '#66489e');
    g.box(9, 9, 14, 14, '#8763c7');
    g.box(21, 9, 3, 14, '#f0e7d8');
    g.box(13, 13, 4, 4, '#f5d47a');
  } else if (sprite === 'orb') {
    g.ellipse(16, 16, 8, 8, '#4684b5');
    g.ellipse(15, 14, 5, 5, '#8ce8ff');
    g.set(13, 12, '#ffffff');
    g.box(12, 23, 8, 3, '#d9b559');
  } else if (sprite === 'lantern') {
    g.box(14, 6, 4, 3, '#4c733d');
    g.ellipse(16, 17, 8, 8, '#eb7c28');
    g.ellipse(14, 15, 4, 5, '#ffa747');
    g.box(12, 14, 2, 2, '#fff194');
    g.box(18, 14, 2, 2, '#fff194');
    g.box(12, 19, 8, 2, '#fff194');
  } else if (sprite === 'helm' || sprite === 'paladinhelm') {
    const base = sprite === 'paladinhelm' ? '#c2cfde' : '#8d9cb0';
    const hi = sprite === 'paladinhelm' ? '#f0f6fc' : '#cbd7e6';
    g.box(7, 10, 18, 11, base);
    g.box(9, 11, 8, 4, hi);
    g.box(15, 13, 3, 5, sprite === 'paladinhelm' ? '#f0cc62' : '#72d5eb');
    if (sprite === 'paladinhelm') {
      g.box(14, 6, 4, 4, '#c9425b');
    }
  } else if (sprite === 'hood') {
    g.poly([[6, 22], [10, 8], [21, 8], [26, 22]], '#58428c');
    g.box(11, 13, 10, 7, '#291f42');
    g.box(9, 19, 14, 2, '#e3c06b');
  } else if (sprite === 'rangerhat') {
    g.poly([[8, 19], [11, 11], [16, 8], [21, 10], [23, 19]], '#4e7342');
    g.poly([[9, 18], [12, 11], [16, 9], [15, 18]], '#6c9c5d');
    g.box(5, 19, 22, 3, '#38542e');
    g.box(4, 20, 3, 2, '#273b20');
    g.box(25, 20, 3, 2, '#273b20');
    g.box(9, 17, 14, 2, '#b8864b');
    g.line(19, 15, 26, 7, '#e85d5d', 2);
    g.set(26, 6, '#ffa1a1');
  } else if (sprite === 'crown') {
    g.box(7, 16, 18, 6, '#e8bc4a');
    g.poly([[7, 16], [9, 9], [13, 16]], '#ffe175');
    g.poly([[13, 16], [16, 7], [19, 16]], '#ffe175');
    g.poly([[19, 16], [23, 9], [25, 16]], '#ffe175');
    g.box(15, 18, 2, 2, '#e84868');
  } else if (sprite === 'pumpkinhelm') {
    g.box(14, 7, 4, 3, '#4c733d');
    g.ellipse(16, 17, 9, 8, '#e36f1e');
    g.ellipse(14, 15, 4, 5, '#ff9940');
    g.box(11, 14, 3, 2, '#fff08a');
    g.box(18, 14, 3, 2, '#fff08a');
    g.box(12, 19, 8, 2, '#fff08a');
  } else if (sprite === 'witchhat') {
    // Crooked pointed wizard hat with curved wide brim, sash & star
    g.poly([[9, 19], [11, 12], [15, 6], [20, 4], [24, 6], [21, 9], [23, 19]], '#4d367a');
    g.poly([[10, 19], [12, 12], [16, 7], [19, 5], [15, 13], [14, 19]], '#6e50a8');
    g.poly([[19, 10], [22, 6], [20, 13], [22, 19], [18, 19]], '#332257');
    g.box(22, 5, 3, 2, '#4d367a');
    // Orange sash + gleaming gold buckle
    g.box(9, 17, 14, 2, '#eb802d');
    g.box(14, 16, 4, 3, '#ffe078');
    g.box(15, 17, 2, 1, '#7a4511');
    // Curved wide brim with dipped tips
    g.box(4, 19, 24, 3, '#3d2a63');
    g.box(6, 19, 11, 1, '#6e50a8');
    g.box(3, 20, 3, 2, '#2a1b47');
    g.box(26, 20, 3, 2, '#2a1b47');
    g.box(5, 21, 22, 1, '#2a1b47');
    // Tiny sparkle star
    g.set(14, 12, '#ffe885');
    g.set(15, 11, '#ffffff');
  } else if (sprite === 'santahat') {
    g.poly([[9, 18], [16, 7], [23, 14], [21, 18]], '#cf3244');
    g.box(7, 18, 17, 4, '#f5f7fc');
    g.ellipse(24, 15, 3, 3, '#ffffff');
  } else if (sprite === 'fedora') {
    g.box(9, 10, 14, 8, '#252630');
    g.box(11, 11, 5, 5, '#3b3d4d');
    g.box(9, 16, 14, 2, '#e8c468');
    g.box(4, 18, 24, 3, '#1c1d26');
    g.box(6, 18, 10, 1, '#3b3d4d');
  } else if (sprite === 'halo') {
    g.ellipse(16, 15, 9, 4, '#eab949');
    g.ellipse(16, 15, 6, 2, '#13111c');
    g.box(11, 11, 10, 2, '#fef08a');
    g.set(16, 9, '#ffffff');
  } else if (
    sprite === 'obsidian-suit' ||
    sprite === 'gilded-tuxedo' ||
    sprite === 'crimson-tailcoat' ||
    sprite === 'cyber-trench'
  ) {
    const body =
      sprite === 'gilded-tuxedo'
        ? '#ebe7dc'
        : sprite === 'crimson-tailcoat'
          ? '#6e1e34'
          : sprite === 'cyber-trench'
            ? '#1e2230'
            : '#22232c';
    const hi =
      sprite === 'gilded-tuxedo'
        ? '#ffffff'
        : sprite === 'crimson-tailcoat'
          ? '#992c4a'
          : sprite === 'cyber-trench'
            ? '#30374d'
            : '#363847';
    g.box(8, 7, 16, 17, body);
    g.box(9, 8, 5, 14, hi);
    if (sprite === 'cyber-trench') {
      g.box(10, 7, 12, 3, '#38bdf8');
      g.box(15, 10, 2, 11, '#38e8ff');
      g.box(8, 19, 16, 2, '#0f172a');
      g.box(15, 19, 2, 2, '#38e8ff');
    } else {
      g.poly([[12, 7], [20, 7], [16, 15]], '#f7f6f2');
      g.box(
        15,
        9,
        2,
        sprite === 'gilded-tuxedo' ? 3 : 6,
        sprite === 'gilded-tuxedo'
          ? '#eab949'
          : sprite === 'crimson-tailcoat'
            ? '#ffffff'
            : '#e11d48'
      );
      g.box(8, 20, 16, 2, '#181820');
      g.box(15, 20, 2, 2, '#eab949');
    }
  } else if (
    sprite === 'armor' ||
    sprite === 'steelplate' ||
    sprite === 'starrobe' ||
    sprite === 'shadowleather' ||
    sprite === 'verdanthide' ||
    sprite === 'autumncoat' ||
    sprite === 'holidaycoat'
  ) {
    const body =
      sprite === 'steelplate'
        ? '#8898ad'
        : sprite === 'starrobe'
          ? '#523d8c'
          : sprite === 'shadowleather'
            ? '#333845'
            : sprite === 'verdanthide'
              ? '#48734d'
              : sprite === 'autumncoat'
                ? '#a8512c'
                : sprite === 'holidaycoat'
                  ? '#b82e3f'
                  : '#576b8a';
    const hi =
      sprite === 'steelplate'
        ? '#cddae8'
        : sprite === 'starrobe'
          ? '#8267c9'
          : sprite === 'shadowleather'
            ? '#52596e'
            : sprite === 'verdanthide'
              ? '#6da36f'
              : sprite === 'autumncoat'
                ? '#db7c48'
                : sprite === 'holidaycoat'
                  ? '#e6495c'
                  : '#7a93b8';
    const trim =
      sprite === 'holidaycoat'
        ? '#ffffff'
        : sprite === 'starrobe'
          ? '#f0ce6e'
          : sprite === 'autumncoat'
            ? '#f0b856'
            : '#c9b385';
    g.box(8, 7, 16, 17, body);
    g.box(10, 9, 6, 13, hi);
    g.box(11, 7, 10, 3, trim);
    g.box(8, 19, 16, 2, sprite === 'holidaycoat' ? '#2c2529' : '#5c3f2e');
    g.box(15, 19, 3, 2, '#ebd07a');
  } else if (
    sprite === 'cape' ||
    sprite === 'crimsonmantle' ||
    sprite === 'batcloak' ||
    sprite === 'frostcloak'
  ) {
    const base =
      sprite === 'crimsonmantle'
        ? '#942e44'
        : sprite === 'batcloak'
          ? '#2f2442'
          : sprite === 'frostcloak'
            ? '#5ea8d6'
            : '#4a3b70';
    const hi =
      sprite === 'crimsonmantle'
        ? '#c74c66'
        : sprite === 'batcloak'
          ? '#644d8a'
          : sprite === 'frostcloak'
            ? '#a3e0ff'
            : '#7962b0';
    g.poly([[10, 7], [22, 7], [25, 25], [16, 27], [7, 25]], base);
    g.line(11, 9, 9, 24, hi, 1);
    g.box(11, 7, 10, 2, sprite === 'frostcloak' ? '#ffffff' : '#e3c06b');
  } else if (sprite === 'wings') {
    g.poly([[15, 16], [5, 7], [7, 19], [13, 22]], '#eef5fc');
    g.poly([[17, 16], [27, 7], [25, 19], [19, 22]], '#eef5fc');
    g.box(14, 15, 4, 4, '#ffd978');
  } else if (sprite === 'ravenwings') {
    g.poly([[15, 16], [4, 6], [6, 20], [13, 22]], '#231c33');
    g.poly([[17, 16], [28, 6], [26, 20], [19, 22]], '#231c33');
    g.line(7, 12, 13, 19, '#a855f7', 1);
    g.line(25, 12, 19, 19, '#a855f7', 1);
    g.box(14, 15, 4, 4, '#eab949');
  } else if (sprite === 'glasses' || sprite === 'monocle' || sprite === 'visor' || sprite === 'aviators') {
    if (sprite === 'monocle') {
      g.ellipse(16, 15, 6, 6, '#e8c45e');
      g.ellipse(16, 15, 4, 4, '#b8e8fa');
      g.line(21, 16, 23, 25, '#e8c45e', 1);
    } else if (sprite === 'visor') {
      g.box(6, 12, 20, 6, '#394159');
      g.box(8, 14, 16, 3, '#63ecff');
    } else if (sprite === 'aviators') {
      g.box(5, 11, 9, 8, '#e0be67');
      g.box(14, 13, 4, 2, '#e0be67');
      g.box(18, 11, 9, 8, '#e0be67');
      g.box(7, 13, 5, 4, '#1b1d2b');
      g.box(20, 13, 5, 4, '#1b1d2b');
      g.set(8, 14, '#9be8ff');
      g.set(21, 14, '#9be8ff');
    } else {
      g.box(6, 12, 8, 7, '#e0be67');
      g.box(14, 14, 4, 2, '#e0be67');
      g.box(18, 12, 8, 7, '#e0be67');
      g.box(8, 14, 4, 3, '#b0dcf0');
      g.box(20, 14, 4, 3, '#b0dcf0');
    }
  } else if (sprite === 'clover') {
    g.ellipse(13, 12, 3, 3, '#48b86b');
    g.ellipse(19, 12, 3, 3, '#5cd682');
    g.ellipse(13, 18, 3, 3, '#3b9c59');
    g.ellipse(19, 18, 3, 3, '#48b86b');
    g.line(16, 18, 18, 25, '#2d7a45', 2);
  } else if (sprite === 'bell') {
    g.poly([[10, 20], [13, 9], [19, 9], [22, 20]], '#f2c852');
    g.box(14, 7, 4, 2, '#d43b4a');
    g.ellipse(16, 21, 2, 2, '#b88528');
  } else if (sprite === 'ruby') {
    g.line(11, 6, 16, 11, '#e8c468', 1);
    g.line(21, 6, 16, 11, '#e8c468', 1);
    g.poly([[16, 11], [22, 17], [16, 25], [10, 17]], '#db3b59');
    g.poly([[16, 12], [19, 17], [16, 22], [13, 17]], '#ff8aa0');
    g.set(15, 15, '#ffffff');
  } else {
    g.line(11, 6, 16, 11, '#cbd6e3', 1);
    g.line(21, 6, 16, 11, '#cbd6e3', 1);
    g.poly([[16, 11], [22, 17], [16, 25], [10, 17]], '#5cc9d6');
    g.poly([[16, 12], [19, 17], [16, 22], [13, 17]], '#a8f7ff');
    g.set(15, 15, '#ffffff');
  }

  g.applyOutline(SPRITE_INK);
  return { width: 32, height: 32, rects: g.toSvgRects() };
}

export function buildMarketSupplySprite(id: string): {
  width: number;
  height: number;
  rects: string;
} {
  const g = new PixelGrid(32, 32);

  if (id === 'mystery-chest') {
    // Detailed pixel wooden & gold-banded Treasure Chest
    g.box(6, 10, 20, 14, '#7d4d27');
    g.box(8, 11, 16, 5, '#a36836');
    g.box(6, 16, 20, 2, '#422813');
    g.box(8, 18, 16, 5, '#8c582d');
    // Gold/Brass corner straps
    g.box(6, 10, 2, 14, '#d9b54e');
    g.box(24, 10, 2, 14, '#d9b54e');
    g.box(11, 10, 2, 14, '#c7a03c');
    g.box(19, 10, 2, 14, '#c7a03c');
    // Center Latch
    g.box(14, 14, 4, 5, '#e8e8f0');
    g.box(15, 16, 2, 2, '#5e5e6e');
  } else if (id === 'healing-elixir') {
    // Sparkling Golden-Ruby Healing Potion Flask
    g.box(13, 5, 6, 3, '#b57b4a');
    g.box(12, 8, 8, 3, '#e8f4fc');
    g.ellipse(16, 19, 7, 7, '#f5d55b');
    g.ellipse(15, 17, 5, 4, '#fff299');
    g.box(17, 18, 3, 3, '#eb547d');
    g.set(12, 17, '#ffffff');
    // Sparkles
    g.set(10, 9, '#ffd95e');
    g.set(22, 10, '#ffd95e');
    g.set(24, 15, '#fff5a8');
  } else if (id === 'pet-treats') {
    // Crimson & Leather Companion Saddle / Treat Pack
    g.poly([[10, 12], [18, 9], [23, 14], [21, 21], [11, 20]], '#c93e3e');
    g.poly([[12, 13], [17, 11], [20, 15], [13, 18]], '#eb5c52');
    g.box(10, 10, 4, 4, '#8c3b2b');
    g.box(17, 17, 3, 5, '#7a4829');
    g.box(17, 21, 4, 2, '#e8c45e');
    g.line(12, 19, 10, 25, '#59331c', 2);
    g.box(8, 24, 4, 2, '#c7ccd6');
  } else if (id === 'bounty-writ') {
    // Sealed Envelope / Scroll with Golden Coin Crest
    g.box(7, 14, 18, 11, '#f7f0d4');
    g.box(8, 15, 16, 9, '#fff9e6');
    g.line(7, 14, 16, 21, '#c9b385', 1);
    g.line(25, 14, 16, 21, '#c9b385', 1);
    g.box(14, 19, 4, 3, '#d93848');
    // Floating Gold Emblem above
    g.ellipse(16, 9, 3, 3, '#f2c249');
    g.set(15, 8, '#fff5a8');
  } else if (id === 'scroll-damage') {
    // Fiery Attack Scroll
    g.box(8, 7, 16, 18, '#f0dfc0');
    g.box(7, 7, 18, 3, '#c99c5b');
    g.box(7, 22, 18, 3, '#c99c5b');
    g.poly([[16, 11], [20, 16], [17, 20], [14, 20], [12, 16]], '#eb5738');
    g.box(15, 15, 2, 4, '#ffe169');
  } else {
    // Sapphire Mana Tonic
    g.box(13, 5, 6, 3, '#9c6e46');
    g.box(12, 8, 8, 3, '#dceef7');
    g.ellipse(16, 19, 7, 7, '#3b82f6');
    g.ellipse(14, 17, 4, 4, '#93c5fd');
    g.set(12, 16, '#ffffff');
  }

  g.applyOutline(SPRITE_INK);
  return { width: 32, height: 32, rects: g.toSvgRects() };
}

export function buildSkillBadge(
  skillName: string,
  classColor: string
): { width: number; height: number; rects: string } {
  const g = new PixelGrid(24, 24);
  const frameOuter = mixHex(classColor, '#ffffff', 0.2);
  const frameBg = shadeHex(classColor, 0.34);
  const frameMid = shadeHex(classColor, 0.52);

  // Octagonal Arcane Skill Badge Backing
  g.poly([[6, 2], [18, 2], [22, 6], [22, 18], [18, 22], [6, 22], [2, 18], [2, 6]], frameOuter);
  g.poly([[7, 3], [17, 3], [21, 7], [21, 17], [17, 21], [7, 21], [3, 17], [3, 7]], frameBg);
  g.poly([[7, 4], [17, 4], [12, 12], [4, 15], [4, 7]], frameMid);

  if (skillName === 'Iron Guard') {
    // Steel Tower Shield with Golden Rim & Cyan Guard Glow
    g.poly([[12, 5], [18, 7], [17, 15], [12, 19], [7, 15], [6, 7]], '#cbd5e1');
    g.poly([[12, 6], [17, 8], [16, 14], [12, 17], [8, 14], [7, 8]], '#64748b');
    g.poly([[12, 6], [12, 17], [8, 14], [7, 8]], '#94a3b8');
    g.box(11, 8, 2, 7, '#64d2ff');
    g.box(9, 10, 6, 2, '#64d2ff');
    g.set(12, 10, '#ffffff');
    g.set(8, 8, '#facc15');
    g.set(16, 8, '#facc15');
  } else if (skillName === 'Valor Strike') {
    // Radiant Broadsword & Golden Slash Shockwave
    g.line(7, 17, 17, 7, '#e2e8f0', 2);
    g.line(8, 16, 17, 7, '#ffffff', 1);
    g.box(7, 14, 4, 2, '#facc15');
    g.box(6, 16, 2, 2, '#92400e');
    // Golden Crescent Slash Trail
    g.line(10, 6, 17, 13, '#fde047', 1);
    g.set(15, 6, '#ffffff');
    g.set(18, 10, '#fde047');
  } else if (skillName === 'Starfall') {
    // Cosmic Falling Star & Sparkles
    g.line(17, 6, 9, 14, '#a78bfa', 2);
    g.line(18, 7, 11, 14, '#e0f2fe', 1);
    g.poly([[9, 11], [12, 13], [14, 10], [13, 14], [16, 16], [12, 16], [10, 19], [9, 16], [6, 15], [9, 13]], '#fde047');
    g.set(10, 14, '#ffffff');
    g.set(6, 8, '#93c5fd');
    g.set(18, 16, '#c4b5fd');
  } else if (skillName === 'Meditation') {
    // Glowing Mana Lotus & Arcane Crystal
    g.poly([[12, 5], [15, 11], [12, 17], [9, 11]], '#64d2ff');
    g.poly([[12, 6], [14, 11], [12, 16], [10, 11]], '#e0f7ff');
    g.poly([[6, 14], [10, 13], [11, 18], [7, 18]], '#a78bfa');
    g.poly([[18, 14], [14, 13], [13, 18], [17, 18]], '#a78bfa');
    g.set(12, 9, '#ffffff');
  } else if (skillName === 'Sanctuary') {
    // Emerald Healing Cross & Radiant Drops
    g.box(10, 6, 4, 12, '#6ee7b7');
    g.box(6, 10, 12, 4, '#6ee7b7');
    g.box(11, 7, 2, 10, '#ecfdf5');
    g.box(7, 11, 10, 2, '#ecfdf5');
    g.set(7, 7, '#fde047');
    g.set(17, 7, '#fde047');
  } else if (skillName === 'Guardian Light') {
    // Golden Sun-Halo Shield
    g.ellipse(12, 12, 5, 5, '#fde047');
    g.ellipse(12, 12, 3, 3, '#fffbeb');
    g.box(11, 4, 2, 3, '#f59e0b');
    g.box(11, 17, 2, 3, '#f59e0b');
    g.box(4, 11, 3, 2, '#f59e0b');
    g.box(17, 11, 3, 2, '#f59e0b');
  } else if (skillName === 'Shadow Ambush') {
    // Twin Crossed Stealth Daggers
    g.line(6, 17, 17, 6, '#e2e8f0', 2);
    g.line(17, 17, 6, 6, '#cbd5e1', 2);
    g.box(6, 15, 3, 2, '#a78bfa');
    g.box(15, 15, 3, 2, '#a78bfa');
    g.set(12, 8, '#f43f5e');
  } else if (skillName === 'Lucky Hand') {
    // Gleaming Gold Coin & Four-Point Sparkle
    g.ellipse(12, 12, 6, 6, '#facc15');
    g.ellipse(12, 12, 4, 4, '#ca8a04');
    g.box(11, 9, 2, 6, '#fef08a');
    g.set(17, 6, '#ffffff');
    g.set(6, 17, '#fef08a');
  } else if (skillName === 'Deadeye') {
    // Bullseye Target Pierced by Arrow
    g.ellipse(12, 12, 6, 6, '#f8fafc');
    g.ellipse(12, 12, 4, 4, '#ef4444');
    g.ellipse(12, 12, 2, 2, '#fde047');
    g.line(18, 6, 12, 12, '#cbd5e1', 1);
    g.set(18, 6, '#4ade80');
    g.set(17, 5, '#4ade80');
  } else {
    // Steady Aim: Longbow & Drawn Arrow
    g.poly([[9, 5], [6, 9], [6, 15], [9, 19]], '#d97706');
    g.line(9, 6, 9, 18, '#e2e8f0', 1);
    g.line(7, 12, 18, 12, '#facc15', 1);
    g.poly([[16, 10], [19, 12], [16, 14]], '#e2e8f0');
  }

  g.applyOutline(SPRITE_INK);
  return { width: 24, height: 24, rects: g.toSvgRects() };
}

export function buildHomeRoomIcon(roomId: string): {
  width: number;
  height: number;
  rects: string;
} {
  const g = new PixelGrid(32, 32);

  if (roomId === 'living') {
    // Cozy Brick Hearth + Doorway
    g.box(4, 6, 24, 21, '#3b2c36');
    g.box(4, 23, 24, 4, '#704b36');
    // Stone Fireplace
    g.box(15, 8, 11, 16, '#64748b');
    g.box(14, 15, 13, 2, '#94a3b8');
    g.box(17, 17, 7, 7, '#18141c');
    g.box(18, 19, 5, 5, '#fb923c');
    g.box(19, 20, 3, 4, '#fde047');
    // Oak Door
    g.box(6, 11, 7, 13, '#6b422e');
    g.set(11, 18, '#fbbf24');
  } else if (roomId === 'library') {
    // Tall Oak Bookcase & Glowing Rune Lamp
    g.box(5, 4, 15, 23, '#5c3b28');
    g.box(6, 5, 13, 21, '#261916');
    for (const sy of [7, 13, 19]) {
      g.box(6, sy + 4, 13, 2, '#7d523a');
      g.box(7, sy, 3, 4, '#ef4444');
      g.box(10, sy + 1, 2, 3, '#eab308');
      g.box(13, sy, 3, 4, '#38bdf8');
      g.box(16, sy + 1, 2, 3, '#a78bfa');
    }
    // Desk & Glowing Cyan Lamp
    g.box(21, 18, 7, 9, '#7d523a');
    g.box(23, 13, 4, 5, '#38bdf8');
    g.set(24, 14, '#e0f7ff');
  } else if (roomId === 'training') {
    // Weapon Rack + Archery Bullseye
    g.box(4, 9, 13, 17, '#5c3b28');
    g.box(5, 10, 11, 15, '#2b201b');
    g.box(7, 11, 2, 11, '#cbd5e1');
    g.box(6, 20, 4, 1, '#eab308');
    g.box(12, 13, 4, 6, '#2563eb');
    g.box(13, 15, 2, 2, '#fbbf24');
    // Target
    g.ellipse(23, 16, 5, 6, '#f5e6c8');
    g.ellipse(23, 16, 3, 4, '#dc2626');
    g.set(23, 16, '#fde047');
  } else if (roomId === 'garden') {
    // Raised Planter with Herbs & Glowing Moonflower
    g.box(4, 19, 24, 8, '#6b422e');
    g.box(5, 19, 22, 2, '#3d281e');
    g.box(7, 13, 5, 6, '#34d399');
    g.box(8, 10, 3, 4, '#6ee7b7');
    g.box(14, 11, 6, 8, '#22c55e');
    g.set(16, 10, '#f43f5e');
    g.box(22, 10, 5, 9, '#a78bfa');
    g.set(24, 12, '#fef08a');
    g.set(21, 7, '#fde047');
  } else if (roomId === 'trophy') {
    // Golden Chalice Trophy & Crimson Banner
    g.box(5, 5, 8, 14, '#9f1239');
    g.box(7, 7, 4, 7, '#facc15');
    g.box(14, 20, 13, 3, '#7d523a');
    g.box(17, 10, 7, 6, '#fbbf24');
    g.box(18, 9, 5, 2, '#fef08a');
    g.box(19, 16, 3, 4, '#d97706');
    g.box(17, 19, 7, 2, '#fbbf24');
  } else {
    // Alchemist Cellar (Basement): Stone Archway + Barrel + Potion Cauldron
    g.box(4, 6, 24, 21, '#2d293e');
    g.box(4, 6, 24, 3, '#4e4869');
    // Oak Barrel
    g.box(6, 14, 8, 11, '#8c5a3c');
    g.box(6, 16, 8, 2, '#cbd5e1');
    g.box(6, 21, 8, 2, '#cbd5e1');
    // Glowing Cauldron / Potion Flask
    g.ellipse(20, 20, 5, 5, '#334155');
    g.box(17, 15, 6, 2, '#4ade80');
    g.set(19, 12, '#a78bfa');
    g.set(22, 11, '#86efac');
  }

  g.applyOutline(SPRITE_INK);
  return { width: 32, height: 32, rects: g.toSvgRects() };
}

export function buildHomeFurnitureIcon(furnitureId: string): {
  width: number;
  height: number;
  rects: string;
} {
  const g = new PixelGrid(32, 32);

  if (furnitureId === 'cottage-oak-bookcase') {
    g.box(3, 3, 26, 26, '#342329'); g.box(5, 5, 22, 22, '#704631');
    for (const y of [6, 13, 20]) {
      g.box(6, y + 5, 20, 2, '#c19162');
      for (let x = 7; x < 25; x += 3) g.box(x, y, 2, 5, ['#ab6063', '#87916b', '#d2a872'][(x + y) % 3]);
    }
  } else if (furnitureId === 'cottage-brass-lantern') {
    g.box(10, 4, 12, 21, '#382c35'); g.box(8, 24, 16, 3, '#91643f');
    g.box(12, 8, 8, 13, '#d78a44'); g.box(14, 11, 4, 8, '#ffe29c'); g.box(13, 2, 6, 4, '#a98055');
  } else if (furnitureId === 'cottage-hearth-armchair') {
    g.box(7, 5, 18, 19, '#683b58'); g.box(10, 7, 12, 10, '#9d6f89');
    g.box(3, 15, 5, 10, '#805138'); g.box(24, 15, 5, 10, '#805138');
    g.box(8, 19, 16, 7, '#aa778c'); g.box(5, 25, 4, 5, '#53372f'); g.box(23, 25, 4, 5, '#53372f');
  } else if (furnitureId === 'cottage-memory-trophy') {
    g.box(7, 6, 18, 4, '#956638'); g.box(10, 5, 12, 10, '#dab365');
    g.box(13, 15, 6, 4, '#b68645'); g.box(15, 19, 2, 5, '#e5c071');
    g.box(8, 24, 16, 4, '#704935'); g.box(12, 7, 4, 5, '#f4d893');
  } else if (furnitureId === 'cottage-antique-globe') {
    g.ellipse(16, 12, 11, 10, '#916241'); g.ellipse(16, 12, 8, 7, '#355463');
    g.line(9, 17, 22, 7, '#d6a86a', 2); g.line(12, 5, 21, 19, '#c69353', 2);
    g.box(14, 21, 4, 5, '#a7794c'); g.box(8, 26, 16, 3, '#674638');
  } else if (furnitureId === 'house-fern') {
    g.box(10, 19, 12, 8, '#995b47'); g.box(8, 18, 16, 3, '#bf825d');
    for (const [x, y] of [[6, 12], [10, 8], [14, 5], [19, 8], [24, 12]]) {
      g.line(16, 19, x, y, '#657d54', 2);
      g.box(x - 2, y, 4, 3, '#91a660');
    }
  } else if (furnitureId === 'house-pennant') {
    g.box(4, 4, 24, 3, '#99714c'); g.box(7, 7, 18, 16, '#884751');
    g.box(10, 23, 12, 3, '#884751'); g.box(13, 26, 6, 3, '#884751');
    g.box(14, 10, 4, 12, '#d9a968'); g.box(10, 14, 12, 4, '#d9a968');
  } else if (furnitureId === 'house-chest') {
    g.box(4, 12, 24, 14, '#5d3d35'); g.box(6, 9, 20, 8, '#a87751'); g.box(6, 19, 20, 5, '#89583d');
    g.box(9, 10, 2, 15, '#85868a'); g.box(21, 10, 2, 15, '#85868a'); g.box(14, 15, 4, 5, '#dda962');
  } else if (furnitureId === 'house-amethyst') {
    g.poly([[4, 23], [8, 12], [13, 16], [15, 3], [21, 8], [24, 12], [28, 23]], '#71518f');
    g.poly([[13, 20], [15, 3], [19, 8], [18, 22]], '#bc91d3');
    g.box(4, 23, 24, 4, '#625666'); g.box(7, 27, 18, 2, '#3c3349');
  } else if (furnitureId === 'house-clock') {
    g.box(7, 3, 18, 23, '#643e31'); g.box(5, 5, 22, 3, '#995e3f');
    g.box(10, 8, 12, 12, '#d4ba91'); g.box(15, 10, 2, 7, '#574137'); g.box(16, 15, 4, 2, '#574137');
    g.box(14, 22, 4, 5, '#c39059');
  } else if (furnitureId === 'oak-hearth') {
    // Brick Fireplace with Mantle & Roaring Fire
    g.box(6, 5, 20, 22, '#64748b');
    g.box(5, 13, 22, 3, '#94a3b8');
    g.box(8, 7, 5, 3, '#7c869c');
    g.box(18, 9, 5, 3, '#7c869c');
    g.box(10, 16, 12, 11, '#140f17');
    g.box(11, 24, 10, 3, '#5c3a28');
    g.box(12, 19, 8, 6, '#ea580c');
    g.box(14, 18, 4, 6, '#fde047');
    g.set(15, 21, '#ffffff');
  } else if (furnitureId === 'woven-rug') {
    // Embroidered Tapestry Rug
    g.poly([[4, 19], [9, 12], [28, 12], [24, 19]], '#b83b5e');
    g.poly([[7, 18], [10, 13], [25, 13], [22, 18]], '#f08a5d');
    g.poly([[12, 17], [14, 14], [20, 14], [18, 17]], '#ffe680');
    g.box(3, 19, 21, 2, '#e2e8f0');
  } else if (furnitureId === 'scholar-desk') {
    // Rune-Carved Desk + Open Spellbook + Glowing Lamp
    g.box(4, 15, 24, 3, '#82563c');
    g.box(6, 18, 3, 9, '#593827');
    g.box(23, 18, 3, 9, '#593827');
    g.box(8, 11, 9, 4, '#f5ead0');
    g.box(12, 11, 1, 4, '#c7b287');
    g.box(20, 9, 5, 6, '#38bdf8');
    g.box(21, 10, 3, 4, '#e0f7ff');
  } else if (furnitureId === 'star-telescope') {
    // Brass Astrolabe Telescope on Tripod
    g.line(16, 14, 10, 26, '#7d533c', 2);
    g.line(16, 14, 22, 26, '#7d533c', 2);
    g.line(16, 14, 16, 26, '#593827', 2);
    g.line(9, 14, 22, 8, '#e8b84b', 4);
    g.box(20, 6, 4, 4, '#93c5fd');
    g.set(21, 7, '#ffffff');
  } else if (furnitureId === 'iron-dummy') {
    // Sparring Automaton with Steel Helm & Buckler
    g.box(14, 20, 4, 7, '#63402e');
    g.box(10, 25, 12, 2, '#4a2f21');
    g.box(10, 12, 12, 9, '#c2956b');
    g.box(7, 13, 18, 3, '#7d533c');
    g.box(12, 5, 8, 7, '#94a3b8');
    g.box(14, 7, 4, 2, '#1e293b');
    g.box(22, 12, 4, 7, '#d97706');
  } else if (furnitureId === 'moon-planter') {
    // Luminous Moonflower Planter with Fireflies
    g.box(11, 19, 10, 7, '#7c4d35');
    g.box(10, 18, 12, 2, '#9c6447');
    g.box(15, 12, 2, 7, '#4ade80');
    g.ellipse(16, 10, 5, 4, '#a78bfa');
    g.ellipse(16, 10, 3, 2, '#e9d5ff');
    g.set(16, 10, '#fef08a');
    g.set(8, 8, '#fde047');
    g.set(24, 9, '#67e8f9');
  } else if (furnitureId === 'barrel-rack') {
    // Oak Reserve Barrels
    g.box(6, 16, 9, 10, '#8c5a3c');
    g.box(17, 16, 9, 10, '#784b31');
    g.box(11, 8, 10, 9, '#a36b48');
    g.box(6, 18, 9, 1, '#cbd5e1');
    g.box(17, 18, 9, 1, '#cbd5e1');
    g.box(11, 10, 10, 1, '#e8b84b');
    g.box(11, 14, 10, 1, '#e8b84b');
  } else {
    // Bubbling Alchemy Cauldron
    g.ellipse(16, 19, 7, 6, '#334155');
    g.box(10, 13, 12, 2, '#475569');
    g.box(11, 12, 10, 2, '#4ade80');
    g.box(12, 25, 8, 2, '#ea580c');
    g.set(14, 25, '#fde047');
    g.set(13, 8, '#a78bfa');
    g.set(18, 6, '#86efac');
    g.set(16, 10, '#67e8f9');
  }

  g.applyOutline(SPRITE_INK);
  return { width: 32, height: 32, rects: g.toSvgRects() };
}
