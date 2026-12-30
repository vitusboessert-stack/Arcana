import type { GearItem } from '../types/arcana';
import { inventoryArt } from '../sprites/paintedArt';
import type { ReactNode } from 'react';

const gold = '#d6a65c', light = '#ffe1a0', brass = '#94603d', ink = '#392c35';
const ivory = '#ebd7b1', silver = '#bdbecc', steel = '#77758a', wood = '#ad7350';
const red = '#cd6151', lilac = '#a98ace', teal = '#6cb7ab', blue = '#658eb9';

function layer(fill: string, d: string) {
  return <path fill={fill} d={d}/>;
}
function disc(fill: string, r: number, cx = 24, cy = 24) {
  return <circle fill={fill} r={r} cx={cx} cy={cy}/>;
}
function star(x: number, y: number, size: number, color = light) {
  return <g transform={`translate(${x} ${y}) scale(${size / 10})`}>
    {layer(color,'M0-10 3-3 9 0 3 3 0 10-3 3-9 0-3-3Z')}
    {layer(gold,'M0 0 9 0 3 3 0 10Z')}
  </g>;
}
const blade = <>
  {layer(wood,'M22 2H26V16H22Z')}{disc(gold,3,24,4)}
  {layer(silver,'M19 14H29V36L24 45 19 36Z')}
  {layer('#f5ece1','M19 14H24V43L19 36Z')}
  {layer(gold,'M13 11H35L36 16 24 15 12 16Z')}
</>;
const horns = <>
  {layer(gold,'M17 25Q-3 22 10 6Q8 16 19 15ZM31 25Q51 22 38 6Q40 16 29 15Z')}
  {layer(brass,'M4 16L17 21V26Q6 23 4 16M44 16L31 21V26Q42 23 44 16')}
  {layer(light,'M10 6L6 17 4 16ZM38 6L42 17 44 16Z')}
</>;
const crown = <>
  {layer(gold,'M4 13L16 20 24 6 32 20 44 13 38 38H10Z')}
  {layer(brass,'M4 13L17 30H31L44 13 39 34H9Z')}
  {layer(light,'M9 33H39V37H9ZM16 20L24 6V21Z')}
  {layer(red,'M24 18L29 24 24 30 19 24Z')}
</>;
function potion(color: string) {
  return <>
    {layer(wood,'M18 2H30V12H18Z')}
    {layer(silver,'M15 8H33V13H30V18C49 29 39 45 24 45S-1 29 18 18V13H15Z')}
    {layer(color,'M12 26Q18 23 24 26T36 26C43 45 5 45 12 26Z')}
    {layer(light,'M15 9H33V12H15Z')}
    {disc(ivory,3,17,23)}{star(28,33,6)}
  </>;
}

export function MarketGearArt({ sprite, rarity }: Pick<GearItem, 'sprite' | 'rarity'>) {
  const accent = rarity === 'Epic' ? lilac : rarity === 'Rare' ? blue : rarity === 'Uncommon' ? teal : gold;
  return <svg width="36" height="36" viewBox="0 0 48 48" aria-hidden="true">
    <g transform="translate(2 2) scale(1.36)" dangerouslySetInnerHTML={{ __html: inventoryArt(sprite) }} />
    {star(39,36,7,accent)}{star(43,27,3)}
  </svg>;
}

const art: Record<string, ReactNode> = {
  'mana-tonic': potion(blue),
  'healing-elixir': potion(red),
  'market-frame': <>
    {layer(gold,'M5 5H43V43H5Z')}{layer(ink,'M9 9H39V39H9Z')}
    {layer(lilac,'M12 12H36V36H12Z')}{star(24,24,11)}{star(40,7,6)}
  </>,
  'mystery-chest': <>
    {layer(brass,'M3 22V16Q3 6 14 6H34Q45 6 45 16V22ZM5 24H43V42H5Z')}
    {layer(gold,'M3 18H45V22H3ZM5 38H43V42H5ZM10 7H14V38H10ZM34 7H38V38H34Z')}
    {layer(light,'M18 17H30V30H18Z')}{disc(ink,3,24,23)}{star(39,9,7)}
  </>,
  xp: <>{star(24,24,22,brass)}{star(24,22,19,gold)}{star(24,22,11,light)}</>,
  checkoff: <>
    {layer('#62478b','M24 1L44 12V34L24 47 4 34V12Z')}
    {layer(lilac,'M24 1L44 12 39 30 24 40 9 30 4 12Z')}
    {layer('#dfc4fa','M4 12L24 1 44 12 24 7Z')}
    {layer('#fff3cf','M9 23L14 18 21 25 34 11 39 16 21 35Z')}
  </>,
  water: <>
    {layer('#417fba','M24 2Q41 23 40 30A16 15 0 0 1 8 30Q8 22 24 2')}
    {layer('#76cce1','M24 2L29 25 20 39Q4 35 11 22Z')}
    {layer('#dcfaff','M13 26L22 11 17 29 12 32Z')}{star(34,29,6,'#dcfaff')}
  </>,
  book: <>
    {layer(wood,'M2 10H46V41H2Z')}{layer(ivory,'M4 6Q14 4 24 10Q34 4 44 6V36Q34 34 24 40Q14 34 4 36Z')}
    {layer('#c9ab7f','M24 10Q34 4 44 6V36Q34 34 24 40Z')}
    {layer(red,'M31 7L38 6V26L34 22 31 27Z')}{star(14,21,8,'#aa7445')}
  </>,
  training: <g transform="rotate(-36 24 24)">
    {layer(silver,'M1 21H47V27H1Z')}{layer(steel,'M5 14H13V34H5ZM35 14H43V34H35Z')}
    {layer(blue,'M10 9H17V39H10ZM31 9H38V39H31Z')}
    {layer('#b5daec','M10 9H17V15H10ZM31 9H38V15H31Z')}
    {layer('#425679','M10 32H17V39H10ZM31 32H38V39H31Z')}
  </g>,
  lotus: <>
    {layer(teal,'M2 24Q17 23 24 38Q31 23 46 24Q43 44 24 40Q5 44 2 24')}
    {layer('#9162ae','M6 12Q20 13 24 24Q28 13 42 12Q40 36 24 38Q8 36 6 12')}
    {layer('#ddb5e8','M24 3Q5 23 24 38Q43 23 24 3')}{layer(lilac,'M24 3V38Q43 23 24 3')}
    {star(24,25,7)}
  </>,
  music: <>
    {layer(gold,'M13 11L42 4V33H37V14L18 19V37H13Z')}{layer(light,'M13 11L42 4V8L13 15Z')}
    {disc(gold,8,10,36)}{disc(gold,8,34,32)}{disc(light,3,8,34)}{disc(light,3,32,30)}
  </>,
  fruit: <>
    {layer(wood,'M18 3L23 4 27 18H22Z')}{layer('#92b262','M24 12Q25 1 40 3Q37 14 24 12')}
    {layer(red,'M24 15Q5 6 5 25Q9 48 24 42Q39 48 43 25Q43 6 24 15')}
    {layer('#9e3d42','M41 16Q39 39 15 43L24 42Q39 48 43 25Z')}{layer('#ffb687','M10 26Q10 15 19 18L13 27Z')}
  </>,
  steps: <>
    {layer(wood,'M8 5H29L26 22 33 29Q46 29 46 40H6L10 22Z')}
    {layer(brass,'M10 22L28 15 26 22 18 34 6 37Z')}{layer(gold,'M6 5H31V12H6ZM9 20L28 17V23L9 26Z')}
    {layer(ink,'M5 37H46V43H22L19 40 17 43H5Z')}{star(19,21,6)}
  </>,
  coin: <>
    {disc(brass,20,24,25)}{disc(light,19,24,22)}{disc(gold,16,24,22)}{disc(brass,12,24,22)}
    {star(24,22,11)}{star(39,10,7)}
  </>,
  collection: <>
    {layer(brass,'M20 28H28L29 36H19Z M10 39H38V45H10Z')}
    {layer(gold,'M16 35H32L37 40H11Z M11 9H2Q2 26 18 26V22Q7 22 7 13H12ZM37 9H46Q46 26 30 26V22Q41 22 41 13H36Z')}
    {layer(gold,'M10 5H38L36 20Q34 29 24 32Q14 29 12 20Z')}
    {layer(brass,'M32 8H38L36 20Q34 29 24 32L30 22Z')}
    {layer(light,'M9 4H39V8H9ZM13 9H17L19 24 15 19ZM20 32H28V35H20Z')}
    {layer('#785076','M24 10L30 17 24 25 18 17Z')}
    {layer('#deb2f1','M24 10V18L18 17Z')}
  </>,
  'create-task': <>
    {layer(wood,'M5 9H36V42H5Z')}{layer(ivory,'M10 5H37V38H10Z')}
    {layer(brass,'M15 13H29V16H15ZM15 20H25V23H15Z')}
    {layer(teal,'M18 36L29 14Q33 6 45 4L41 18 35 20 39 21 32 28Z')}
    {layer('#386c71','M18 36L42 9 32 28Z')}
  </>,
  'complete-task': <>
    {layer('#518455','M17 4H31V17H44V31H31V44H17V31H4V17H17Z')}
    {layer('#83b465','M17 4H31L27 8V21H8L4 17H17Z')}
    {layer('#699c58','M21 8H27V21H40V27H27V40H21V27H8V21H21Z')}
    {layer('#365d43','M17 44L21 40H27L31 36V44ZM31 31L35 27H40L44 23V31Z')}
  </>,
  'buy-gear': <>
    {layer(wood,'M8 16Q8 1 24 3Q40 1 40 16L34 18Q34 7 24 8Q14 7 14 18Z')}
    {layer('#986044','M5 14H43L40 40 24 44 8 40Z')}
    {layer(wood,'M5 14H43L38 26 24 30 10 26Z')}
    {layer(gold,'M19 22H29V33H19Z')}{disc(ink,2,24,27)}
  </>,
  'basic-streak-3': <>{star(21,26,19)}{star(37,10,7)}{star(38,35,5)}</>,
  'basic-clean-3': <>
    {disc(gold,14,29,18)}{disc(light,10,29,18)}
    {layer(silver,'M10 39C0 39 0 25 10 25C13 12 30 14 32 26C45 23 46 39 36 39Z')}
    {layer('#f1e8da','M4 32Q3 25 10 25C13 12 30 14 32 26L23 23 16 32Z')}
  </>,
  'basic-lvl5': <g transform="rotate(40 24 24)">{blade}</g>,
  'basic-pets-2': <>
    {layer('#ca8755','M5 9L18 16H30L43 9 39 32 24 43 9 32Z')}
    {layer(ivory,'M9 29L19 31 24 38 29 31 39 29 24 43Z')}
    {disc(ink,2,16,26)}{disc(ink,2,32,26)}{disc(ink,3,24,36)}
  </>,
  'basic-home-1': <g transform="rotate(43 24 24)">
    {layer(wood,'M21 4H27V47H21Z')}{layer(brass,'M25 4H27V47H25Z')}
    {layer('#aaa091','M2 21Q21-6 46 21Q24 12 2 21Z')}
    {layer(ivory,'M2 21Q12 8 23 8V12Z')}{layer(gold,'M19 7H29V18H19Z')}
  </g>,
  'basic-equipped-3': <>
    {layer(steel,'M5 12L16 5Q24 17 32 5L43 12 37 22 34 20 37 41 24 44 11 41 14 20 11 22Z')}
    {layer(silver,'M5 12L16 5 24 16 32 5 43 12 32 14 24 27 16 14Z')}
    {layer(gold,'M12 31H36V36H12Z')}{disc(light,4,24,33)}
  </>,
  'rare-streak-7': <>
    {layer(red,'M23 44Q-3 40 12 15L15 24Q25 16 21 2Q34 10 33 22L38 16Q48 41 23 44')}
    {layer(gold,'M23 44Q8 38 21 24L23 29 28 16Q41 39 23 44')}
    {layer(light,'M24 44Q15 39 26 30L29 40Z')}
  </>,
  'rare-boss-1': <>
    {horns}<g transform="translate(13 -5) rotate(26 24 24)">{blade}</g>
    {layer(ivory,'M10 25Q11 12 24 13Q37 12 38 25L35 33 31 34 30 42H18L17 34 12 33Z')}
    {layer('#b99f79','M11 20L16 30 21 33 18 42 17 34 12 33 10 25Z')}
    {layer(ink,'M14 23L22 26Q16 34 14 23M34 23L26 26Q32 34 34 23M24 29L26 34H22ZM21 43V37L23 43ZM26 43V37L28 43Z')}
  </>,
  'rare-lvl10': <>
    {layer(gold,'M6 10L24 4 42 10 39 31 24 45 9 31Z')}
    {layer(blue,'M10 13L24 8 38 13 35 29 24 40 13 29Z')}
    {layer('#415580','M24 8L38 13 35 29 24 40Z')}{star(24,23,11)}
  </>,
  'rare-map-3': <>
    {layer(ivory,'M3 10L17 5 31 10 45 5V38L31 43 17 38 3 43Z')}
    {layer('#c4a174','M17 5L31 10V43L17 38Z')}
    {layer(teal,'M3 28L17 19 31 25 45 15V21L31 31 17 25 3 34Z')}
    {disc(red,5,33,21)}{disc(light,2,33,21)}
  </>,
  'rare-challenge-1': <>
    {disc(brass,19,21,27)}{disc(ivory,16,21,27)}{disc(red,12,21,27)}{disc(ivory,8,21,27)}{disc(red,4,21,27)}
    {layer(ink,'M20 28L34 10 38 14Z')}{layer(teal,'M32 16V9L41 1 40 8 47 7 39 16Z')}
  </>,
  'rare-daily-3': <>{star(24,15,13)}{star(11,33,10)}{star(37,33,10)}</>,
  'epic-streak-14': <>
    {layer(lilac,'M5 25L16 5H32L43 25 24 44Z')}
    {layer('#695181','M5 25H43L24 44Z')}{layer('#dcc2ef','M5 25L16 5H24L17 25Z')}
    {layer(light,'M2 24H14L20 13 27 30 31 22H46V26H34L26 39 20 22 17 28H2Z')}
  </>,
  'epic-boss-3': <>
    {horns}{layer(steel,'M11 39V19L24 8 37 19V39L28 43V30H20V43Z')}
    {layer(silver,'M11 19L24 8V25L11 22Z')}
    {layer(ink,'M12 22L24 26 36 22 33 29H15Z')}
    {layer(gold,'M24 8L28 21 24 37 20 21Z')}
  </>,
  'epic-focus-120': <>
    {layer('#88abbc','M10 7H38Q38 17 27 24Q38 31 38 41H10Q10 31 21 24Q10 17 10 7')}
    {layer(light,'M15 14H33L24 24ZM12 40L24 29 36 40Z')}
    {layer(wood,'M7 4H41V10H7ZM7 38H41V44H7Z')}{layer(gold,'M7 4H41V6H7ZM7 38H41V40H7Z')}
  </>,
  'epic-quests-50': <>
    {layer(brass,'M6 5H35Q43 5 42 15H35V42H9Z')}
    {layer(ivory,'M10 5H37Q32 8 33 15V42H10Z')}
    {layer(gold,'M4 33H29Q28 40 34 42H10Q4 42 4 33')}
    {layer(red,'M27 24H38L41 43 34 39 27 44Z')}{disc('#a43d41',9,32,24)}{star(32,24,6)}
    {layer(wood,'M14 12H27V15H14ZM14 19H21V22H14Z')}
  </>,
  'epic-home-15': <>
    {layer(wood,'M8 20H40V42H8Z')}{layer(ivory,'M11 20L24 9V40H11Z')}
    {layer(red,'M2 22L24 3 46 22 41 26 24 12 7 26Z')}
    {layer(ink,'M18 42V31Q24 23 30 31V42Z')}{disc(gold,3,24,21)}
  </>,
  'epic-pet-5': <>
    {disc(gold,5,8,20)}{disc(light,6,18,11)}{disc(light,6,31,11)}{disc(gold,5,40,20)}
    {layer(wood,'M8 36Q24 4 40 36Q40 45 24 40Q8 45 8 36')}{star(24,31,8)}
  </>,
  'legendary-streak-30': <>
    {layer(red,'M24 44L3 20 16 25 7 6 24 18 41 6 32 25 45 20Z')}
    {layer(gold,'M3 20L18 27 24 5 30 27 45 20 24 44Z')}{star(24,28,12)}
  </>,
  'legendary-boss-7': <>
    {horns}{layer('#885375','M9 18L17 12 24 3 31 12 39 18 35 32 24 45 13 32Z')}
    {layer(lilac,'M9 18L24 3 35 15 24 11 17 25ZM24 20L30 34 24 42 18 34Z')}
    {layer(light,'M12 21L21 26 15 27ZM36 21L27 26 33 27Z')}
    {layer(ink,'M19 32L23 36 20 36ZM29 32L25 36 28 36Z')}
  </>,
  'legendary-lvl20': crown,
  'legendary-arsenal-10': <>
    <g transform="rotate(138 24 24)">{blade}</g><g transform="rotate(-138 24 24)">{blade}</g>
    {disc(brass,7)}{star(24,24,6)}
  </>,
  'legendary-masterwork': <>
    {layer(steel,'M4 15H44V43H4Z')}{layer(silver,'M15 12H33V43H15Z')}
    {layer(lilac,'M1 18L9 6 17 18ZM31 18L39 6 47 18Z')}
    {layer(gold,'M12 14L24 1 36 14Z')}{layer(ink,'M18 43V34Q24 25 30 34V43ZM8 22H11V29H8ZM37 22H40V29H37Z')}
    {star(24,21,6)}
  </>,
  'legendary-skilltree-8': <>
    {layer(wood,'M14 43L21 35V28L6 16 20 21 24 4 27 21 42 16 27 29V35L34 43Z')}
    {disc(teal,7,10,18)}{disc(teal,7,38,18)}{disc('#8bbd78',9,24,11)}{star(24,26,8)}
  </>,
  'ash-standard': <>
    {layer(wood,'M8 4H12V46H8Z')}{layer(red,'M12 8H45L36 19 44 32H12Z')}
    {layer('#933d44','M12 8L19 32H12ZM36 19L44 32H31Z')}{disc(gold,4,10,5)}{star(24,20,10)}
  </>,
  'moon-compass': <>
    {disc(gold,6,24,7)}{disc(ink,3,24,7)}{disc(gold,19,24,26)}{disc('#384869',16,24,26)}
    {layer(ivory,'M12 39L20 21 29 30Z')}{layer(red,'M36 13L20 21 29 30Z')}{disc(light,3,24,26)}
  </>,
  'streak-30': <>
    {layer(gold,'M26 4A20 20 0 1 0 44 29Q15 40 26 4')}
    {layer(light,'M26 4Q-1 23 22 44A20 20 0 0 1 26 4')}{star(35,15,10)}
  </>,
  'focus-1500': <>
    {disc(brass,20)}{disc(light,18)}{disc('#534567',15)}
    {layer(gold,'M22 11H26V23L34 29 31 32 22 26Z')}{disc(ivory,3)}
    {layer(ivory,'M1 12L12 18 15 33 5 27ZM47 12L36 18 33 33 43 27Z')}
  </>,
  'raid-50': <>
    {layer(red,'M6 4H18L25 22H14ZM42 4H30L23 22H34Z')}
    {disc(brass,14,24,31)}{disc(gold,13,24,29)}{disc('#815267',10,24,29)}{star(24,29,9)}
  </>,
  'backdrops-4': <>
    {layer(gold,'M2 6H46V42H2Z')}{layer(blue,'M6 10H42V38H6Z')}{disc(light,5,32,18)}
    {layer('#425572','M6 30L18 15 34 38H6Z')}{layer(ivory,'M12 23L18 15 24 24 18 21Z')}
    {layer(teal,'M6 38L42 24V38Z')}
  </>,
};

const milestoneSeals: Record<string, [string, string]> = {
  'quill': ['create-task', teal],
  'ritual': ['basic-streak-3', blue],
  'ledger': ['complete-task', lilac],
  'oak': ['rare-streak-7', gold],
  'dawn': ['basic-clean-3', blue],
  'zenith': ['rare-daily-3', gold],
  'sand': ['epic-focus-120', teal],
  'tower': ['focus-1500', lilac],
  'library': ['epic-quests-50', gold],
  'hunter': ['epic-boss-3', lilac],
  'titan': ['raid-50', gold],
  'merchant': ['buy-gear', blue],
  'pack': ['basic-pets-2', blue],
  'guild': ['rare-challenge-1', lilac],
  'beacon': ['legendary-lvl20', gold],
  'treasure': ['mystery-chest', blue],
  'scribe': ['ash-standard', lilac],
};

export function AchievementArt({ id }: { id: string }) {
  const seal = milestoneSeals[id];
  return <svg viewBox="0 0 48 48" width="32" height="32" aria-hidden="true">
    {seal ? <>
      {disc(seal[1],22)}{disc(ink,20)}
      <g transform="translate(6 6) scale(.75)">{art[seal[0]]}</g>
      {star(39,38,8,seal[1])}{star(39,38,4)}
    </> : art[id] ?? crown}
  </svg>;
}

export function FocusChest() {
  return <svg viewBox="0 0 48 48" aria-hidden="true">
    <g className="focus-chest-lid">
      {layer(brass,'M4 27V16L10 9H38L44 16V27Z')}
      {layer(gold,'M4 24V15L10 8H38L44 15V24Z')}
      {layer(light,'M4 15L10 8H38L35 11H12L7 17Z')}
      {layer('#624275','M8 23V16L13 12H35L40 16V23Z')}
      {layer('#372743','M12 22V17L15 15H33L36 17V22Z')}
      {layer(gold,'M21 7H27V13H21Z')}
    </g>
    <g className="focus-chest-light">
      {layer('#f3a442','M5 27L10 20H38L43 27Z')}
      {disc(gold,5,15,23)}{disc(light,5,32,22)}
      {layer(light,'M7 27L16 22 20 23 24 14 29 22 36 21 41 27Z')}
      {layer('#fff8d5','M12 27L20 24 24 19 28 24 37 27Z')}
    </g>
    {layer(brass,'M4 26H44L42 41 38 44H10L6 41Z')}
    {layer('#88589a','M6 28H42L40 40H8Z')}
    {layer('#533764','M6 28H42L40 40H31L36 31H14L8 40Z')}
    {layer(gold,'M8 28H13L14 40H9ZM35 28H40L39 40H34ZM6 39H42L39 42H9Z')}
    {layer(light,'M8 28H10L11 39H9ZM35 28H37L36 39H34Z')}
    {layer(gold,'M3 25H45V30H3Z')}
    {layer(light,'M3 25H45L42 27H3Z')}
    {layer(brass,'M16 30L24 23 32 30 24 40Z')}
    {layer(light,'M16 28L24 21 32 28 24 37Z')}
    {layer(gold,'M16 28H32L24 37Z')}
    {layer('#8053ab','M19 28L24 24 29 28 24 34Z')}
    {layer('#e5c6ff','M19 28L24 24V30Z')}
    <g className="focus-chest-stars">
      {star(24,13,8,'#fff5c2')}{star(9,11,4)}{star(37,6,4)}
    </g>
  </svg>;
}
