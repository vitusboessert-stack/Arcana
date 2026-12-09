const GLYPHS = {
  sword: '......xxx/.....xxxx/....xxx../...xxx.../.x.xx..../..xx...../..xxx..../.x..x..../x........',
  shield: '..xxxxx../xx.....xx/x..xxx..x/x..xxx..x/x..xxx..x/.x..x..x./.x.....x./..x...x../...xxx...',
  book: '........./xxx...xxx/x..x.x..x/x.x.x.x.x/x..x.x..x/x.x.x.x.x/x..x.x..x/xxx.x.xxx/....x....',
  wind: '.....xx../.......x./.xxxxxx../........./...xxxxx./........x/xxxx.xxx./........./.xxxx....',
  target: '...xxx.../..x...x../.x..x..x./x..x.x..x/x.x.x.x.x/x..x.x..x/.x..x..x./..x...x../...xxx...',
  scroll: '.xxxxxx../xx.....x./.x.xx..x./.x.....x./.x.xxx.x./.x.....x./.x.x...xx/.x.....xx/..xxxxxx.',
  coin: '..xxxxx../.x.....x./x..xxx..x/x.x.....x/x..xxx..x/x.....x.x/x..xxx..x/.x.....x./..xxxxx..',
  spark: '....x..x./....x.xxx/....x..x./...xxx.../xxxxxxx../...xxx.../....x..x./....x..../....x....',
  heart: '.xx...xx./xxxx.xxxx/xxxoxxxxx/xxxxxxxxx/.xxxxxxx./..xxxxx../...xxx.../....x..../.........',
  bolt: '.....xxx./....xxx../...xxx.../..xxxxx../.....xx../....xx.../...xx..../..xx...../..x......',
} as const;

export type SkillStatGlyph = keyof typeof GLYPHS;

export function SkillStatIcon({ glyph }: { glyph: SkillStatGlyph }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 9 9" shapeRendering="crispEdges">
      {GLYPHS[glyph].split('/').flatMap((row, y) => Array.from(row, (pixel, x) =>
        pixel === '.' ? null : <rect key={y * 9 + x} x={x} y={y} width="1" height="1" fill={pixel === 'o' ? '#fff0d3' : 'currentColor'} />,
      ))}
    </svg>
  );
}
