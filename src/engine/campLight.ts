// Adjacent palettes blend for twenty minutes on either side of a boundary.
const palettes = [
  // hour, zenith, horizon, brightness, lantern, stars, fireflies, mist
  [5, '#384e91', '#a9ccff', .89, .25, .08, 0, .32],
  [7, '#ffbb99', '#ffe8ae', 1.06, 0, 0, 0, .16],
  [10, '#87c5ff', '#e6f6ff', 1.09, 0, 0, 0, 0],
  [15, '#acbbeb', '#ffda92', 1.04, 0, 0, 0, 0],
  [17, '#bd7a85', '#ffad50', 1, .32, 0, .22, 0],
  [19, '#583784', '#ba79ba', .9, .95, .6, 1, 0],
  [21, '#080c31', '#192152', .75, 1, 1, .24, 0],
] as const;

export function campLight(hour: number) {
  const time = hour < 5 - 1/3 ? hour + 24 : hour;
  let index = 0;
  while (index + 1 < palettes.length && time >= palettes[index+1][0] - 1/3) index++;
  const from = palettes.at(index)!;
  const blend = Math.max(0, Math.min(1, (time - from[0] + 1/3) * 1.5));
  const prev = palettes.at(index - 1)!;
  const mix = (i: 3|4|5|6|7) => prev[i] + (from[i] - prev[i]) * blend;
  const color = (i: 1|2) => `color-mix(in srgb, ${prev[i]}, ${from[i]} ${blend * 100}%)`;
  return {
    sky: `linear-gradient(${color(1)}, ${color(2)})`,
    brightness: mix(3), lantern: mix(4), stars: mix(5), flies: mix(6), mist: mix(7),
  };
}
