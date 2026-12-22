import { PALETTES, normalizeAvatarHair, type HeroSave } from '../types/arcana';
import { paintGear, paintWornHead, sceneOutfit } from '../sprites/paintedArt';
import { traveller, type Pose } from '../sprites/traveller';

export function posedTraveller(
  save: HeroSave,
  pose: Exclude<Pose, 'character'>,
) {
  const { avatar } = save;
  const { head, cape, back, cloak, coat, trousers } = sceneOutfit(save);
  const skin = PALETTES.skin[avatar.skin] ?? PALETTES.skin[0];
  const hair = PALETTES.hair[avatar.hairColor] ?? PALETTES.hair[0];
  const style = normalizeAvatarHair(avatar.hair);
  const model = traveller(skin, hair, style, cloak, coat, trousers, pose, cape);
  const hood =
    head === 'hood' || head === 'paladinhelm' || head === 'pumpkinhelm';
  const hat = !head
    ? ''
    : head === 'halo'
      ? model.halo
      : `<g transform="translate(23.7 9.8) scale(.51 .47) translate(-24 -17.8)">${paintWornHead(head)}</g>`;
  const profile = model.head + (hood ? '' : model.hairArt) + hat;
  const transforms = {
    camp: [
      'translate(145 49) rotate(8) scale(7.8)',
      'matrix(5.15 1.2 -2.57 5.25 146 75)',
    ],
    portal: [
      'translate(16.6 9) rotate(-5) scale(1.23)',
      'matrix(1.02 .11 -.17 .96 16 15)',
    ],
    study: [
      'translate(18 8) rotate(10) scale(1.56)',
      'matrix(1.19 .16 -.31 1.73 17 14)',
    ],
  }[pose];
  const part = (art: string, transform: string) => (
    <g transform={transform} dangerouslySetInnerHTML={{ __html: art }} />
  );
  return {
    skin,
    coat,
    trousers,
    head: part(profile, transforms[0] + ' translate(-23.7 -11)'),
    cape,
    mantle: part(
      cape ? model.cape + model.collar : back ? `<g transform="translate(7 12)">${paintGear(back)}</g>` : '',
      transforms[1] + ' translate(-23 -16)',
    ),
    legs: part(model.boots, 'translate(-9.2 -5.1) scale(1.04 1.11)'),
  };
}
