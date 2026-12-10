import { buildHeroSpriteLayers, type CharacterOutfitLayers, type HeroRenderOptions } from '../sprites/heroSprite';
import { SPRITE_INK, shadeHex, type PixelGrid } from '../sprites/PixelGrid';
import profiles from './npcProfiles.json';

const brass = '#c9a771';
const steel = '#9babb4';
const leather = '#62463a';

type Role = 'astronomer' | 'mage' | 'smith' | 'guard' | 'merchant' | 'coastal' | 'scribe' | 'herbalist';
type Profile = keyof typeof profiles;

// NPC layers are visual definitions. They do not have gear IDs or game stats.
function outfit(role: Role, cloth: string, id: string): CharacterOutfitLayers {
  const dark = shadeHex(cloth,.61);
  const gold = role === 'astronomer' ? steel : brass;
  return {
    back(g) {
      if (['astronomer','mage','guard','coastal'].includes(role)) {
        g.poly([[16,31],[32,31],[36,54],[30,57],[14,55],[12,51]],SPRITE_INK);
        g.poly([[18,33],[31,33],[34,54],[29,55],[15,53]],dark);
        g.line(16,39,14,53,cloth);
      } else if (role === 'merchant' || role === 'herbalist') {
        g.box(10,32,12,17,SPRITE_INK);
        g.box(11,33,8,14,leather);
        g.box(11,34,8,3,cloth);
      }
    },
    clothing(g) {
      if (role === 'smith') {
        g.poly([[21,33],[28,33],[29,50],[18,50],[18,45]],SPRITE_INK);
        g.poly([[22,34],[27,34],[28,48],[19,49]],leather);
        g.box(21,42,6,3,'#876451');
        g.set(22,35,brass);
        g.set(27,35,brass);
      } else if (role === 'guard') {
        g.box(15,34,7,5,SPRITE_INK);
        g.box(16,34,5,3,steel);
        g.box(26,35,6,5,dark);
        g.box(23,37,5,6,cloth);
        g.line(25,38,25,42,brass);
      } else if (role === 'astronomer' || role === 'mage') {
        g.poly([[19,34],[29,34],[31,49],[27,51],[18,49]],dark);
        g.line(20,35,19,48,cloth);
        g.line(28,35,29,48,cloth);
        g.box(20,45,9,2,cloth);
        g.box(23,39,3,1,gold);
        g.box(24,38,1,3,gold);
      } else {
        g.line(18,34,28,44,leather,2);
        g.box(22,44,8,4,leather);
        g.box(25,44,2,2,brass);
      }
    },
    head(g) {
      if (id === 'magister-vey') {
        g.poly([[14,19],[18,16],[22,7],[28,9],[31,16],[35,19]],SPRITE_INK);
        g.poly([[17,18],[21,15],[23,9],[27,11],[29,17],[32,18]],dark);
        g.line(20,16,30,17,brass);
        g.poly([[22,25],[31,25],[30,31],[27,35],[24,32]],'#c5bdc6');
        g.line(24,28,27,32,'#eee0d5');
      } else if (role === 'coastal' || role === 'merchant') {
        g.box(18,13,13,4,SPRITE_INK);
        g.box(19,13,11,3,cloth);
        g.box(17,17,16,2,dark);
        g.set(26,16,brass);
      } else if (role === 'astronomer') {
        g.set(20,16,steel);
        g.set(19,17,steel);
        g.set(21,17,steel);
        g.set(20,18,steel);
      } else if (role === 'guard') {
        g.box(18,16,13,3,SPRITE_INK);
        g.box(19,16,11,2,steel);
        g.set(24,17,cloth);
      }
    },
    held(g) {
      if (role === 'astronomer') {
        g.ellipse(37,34,5,5,SPRITE_INK);
        g.ellipse(37,34,4,4,steel);
        g.ellipse(37,34,3,3,dark);
        g.line(34,35,40,33,brass);
        g.set(37,34,'#e1c98d');
      } else if (role === 'mage') {
        g.line(38,19,36,55,SPRITE_INK,3);
        g.line(38,24,36,54,brass);
        g.poly([[38,12],[42,16],[41,22],[36,22],[34,17]],SPRITE_INK);
        g.poly([[38,14],[40,17],[39,20],[36,19]],cloth);
        g.set(38,16,'#e7ccff');
      } else if (role === 'smith') {
        g.line(32,45,40,34,leather,2);
        g.box(36,31,9,5,SPRITE_INK);
        g.box(37,31,7,3,steel);
      } else if (role === 'guard') {
        g.line(35,47,41,28,SPRITE_INK,3);
        g.line(36,43,41,28,steel);
        g.line(33,41,38,43,brass,2);
      } else if (role === 'coastal') {
        g.line(34,42,44,23,leather,2);
        g.line(44,23,44,38,'#9b9d9b');
        g.set(44,39,steel);
      } else {
        g.box(34,34,8,8,SPRITE_INK);
        g.box(35,35,6,6,role === 'scribe' ? '#b7a785' : leather);
        g.line(35,36,40,36,brass);
      }
    },
  };
}

function spriteUrl(rects: string, portrait: boolean) {
  const view = portrait ? '9 6 30 35' : '0 0 48 64';
  return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="48" height="${portrait ? 48 : 64}" viewBox="${view}" shape-rendering="crispEdges">${rects}</svg>`)}`;
}

export function mapHeroImage(options: HeroRenderOptions) {
  return spriteUrl(buildHeroSpriteLayers({ ...options, includeBackground:false, hideHalo:true }).charRects,false);
}

const cache = new Map<string,{ world: string; portrait: string }>();

export function npcImages(id: string) {
  const saved = cache.get(id);
  if (saved) return saved;
  const key = id as Profile;
  if (!Object.hasOwn(profiles,key)) return;
  const profile = profiles[key];
  const rects = buildHeroSpriteLayers({
    avatar:profile.avatar,className:'Mage',includeBackground:false,showGear:false,
    outfitLayers:outfit(profile.role as Role,profile.color,id),
  }).charRects;
  const images = {world:spriteUrl(rects,false),portrait:spriteUrl(rects,true)};
  cache.set(id,images);
  return images;
}
