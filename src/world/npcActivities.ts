type Activity = 'watch' | 'cart' | 'signal' | 'supplies' | 'chart' | 'scope' | 'forge' | 'repair' |
  'fish' | 'read' | 'tides' | 'sew' | 'candle' | 'ward' | 'well' | 'restore' | 'train' |
  'herbs' | 'tracks' | 'carpentry' | 'roots' | 'samples' | 'rig' | 'orrery';

const activities: Record<string, Activity> = {
  'warden-lysa': 'watch', fenwick: 'cart', 'harbor-halda': 'signal', 'icecart-jorren': 'supplies',
  'magister-vey': 'chart', stellarch: 'scope', 'smith-ada': 'forge', 'slag-mender': 'repair',
  'fisher-mira': 'fish', 'archive-tender': 'read', 'pilot-runa': 'signal', 'captain-tess': 'rig',
  'tidekeeper-imo': 'tides', 'nacre-scribe-linn': 'chart', 'bell-keeper-sable': 'watch',
  'widow-nim': 'sew', 'scribe-orlo': 'read', 'quiet-mara': 'candle',
  'luma-caravan': 'supplies', 'waterwarden-ess': 'well', 'tablet-keeper-dao': 'restore', 'sunward-sira': 'train',
  'canopy-eira': 'herbs', 'hunter-oren': 'tracks', 'waterwright-pala': 'carpentry', 'root-keeper-ila': 'roots',
  'glass-runner-eli': 'samples', 'sky-pilot-adae': 'rig', 'orrery-veyra': 'orrery', 'caelum-warden': 'ward',
};

// Each square is one native pixel. The activity prop also identifies the scene with reduced motion.
const props: Record<Activity, readonly string[]> = {
  watch: ['..g..','..gm.','..g..','..g..','.mmm.','mmmmm'],
  cart: ['.bbb..','bbbbbb','bggggb','bbbbbb','.m..m.'],
  signal: ['..m...','.mggm.','.mggm.','..mm..','..b...','..b...'],
  supplies: ['.bbb..','bbgbb.','bbgbbb','bbgbgb','bbbbbb'],
  chart: ['.gggg.','ggmgmg','gmmggg','.bbbb.','.b..b.'],
  scope: ['...mmg','..mmg.','.mm...','..g...','.b.b..','b...b.'],
  forge: ['.ggg..','mmmmmm','.mmmm.','..mm..','.bbbb.'],
  repair: ['.gm.m.','..mm..','bbbbbb','bggggb','b....b'],
  fish: ['...b..','..b.g.','.b..g.','b...g.','.....g','..mmm.'],
  read: ['gg..gg','gggggg','gmgmgg','bbbbbb','b....b'],
  tides: ['..mm..','..mg..','..mg..','..mg..','.mmmmm','mm..mm'],
  sew: ['m....m','.bbbb.','bggggb','bbbbbb','.b..b.'],
  candle: ['..g...','..m...','..g...','..g...','.bbb..','mmmmm.'],
  ward: ['.mmmm.','mmggmm','mgmmgm','mmggmm','.mmmm.','..bb..'],
  well: ['..b...','.bbb..','.bgb..','.bgb..','mmmmmm','m.gggm','mmmmmm'],
  restore: ['..mmm.','.mmgmm','.mgmgm','.mmmm.','bbbbbb','b....b'],
  train: ['..b...','.ggg..','bbbbbb','.ggg..','..b...','.bbb..'],
  herbs: ['.m..m.','mm.mmg','.m..g.','bbbbbb','.bbbb.'],
  tracks: ['.mm...','..mm..','....mm','bb..m.','.bb...'],
  carpentry: ['.m.g..','..mm..','bbbbbb','.b..b.','b....b'],
  roots: ['..b...','..bmg.','.mbmm.','..b...','.bbb..','bb.bbb'],
  samples: ['.m..g.','mmg.gg','.m.mgg','bbbbbb','bggggb'],
  rig: ['..b...','bbbbb.','b.g.b.','b.g.b.','b..gg.','mmmmm.'],
  orrery: ['..gm..','.m.gm.','m.gg.m','.mg.m.','..gm..','..bb..','.bbbb.'],
};

const colors: Record<string,string> = { b:'#72513f', g:'#d6b682', m:'#82978e' };

export function npcActivity(id: string) {
  return activities[id];
}

export function paintNpcActivity(ctx: CanvasRenderingContext2D, id: string, x: number, y: number, size: number, now: number) {
  const activity = npcActivity(id);
  if (!activity) return 0;
  const unit = Math.max(1, Math.round(size / 27));
  const phase = Math.floor((now + id.length * 149) / 210) % 18;
  const px = Math.round(x + size * .14);
  const py = Math.round(y - unit * 7);
  const rows = props[activity];
  ctx.fillStyle = '#30363080';
  ctx.fillRect(px - unit, py + unit * (rows.length - 1), unit * 8, unit * 2);
  rows.forEach((row, sy) => {
    for (let sx = 0; sx < row.length; sx++) {
      if (row[sx] === '.') continue;
      ctx.fillStyle = colors[row[sx]];
      ctx.fillRect(px + sx * unit, py + sy * unit, unit, unit);
    }
  });
  if (!now) return 0;
  if (activity === 'fish' || activity === 'tides' || activity === 'well') {
    // Surface breaks and a dipping float, aligned to the bottom of the prop.
    ctx.fillStyle = '#9eb6b7';
    const width = 2 + phase % 4;
    ctx.fillRect(px + (4 - width) * unit, py + 6 * unit, width * unit, unit);
    return 0;
  }
  if (activity === 'forge' || activity === 'repair' || activity === 'carpentry' || activity === 'train') {
    const strike = phase < 4;
    ctx.fillStyle = colors.b;
    ctx.fillRect(px - unit, py + (strike ? 1 : -2) * unit, unit, 3 * unit);
    ctx.fillStyle = colors.m;
    ctx.fillRect(px - 2 * unit, py + (strike ? 1 : -2) * unit, 3 * unit, unit);
    if (activity === 'forge' && phase === 2) {
      ctx.fillStyle = '#ecad6e';
      ctx.fillRect(px + 3 * unit, py - unit, unit, unit);
    }
    return strike ? -unit : 0;
  }
  if (phase < 5) {
    ctx.fillStyle = colors.g;
    const lifted = ['signal','candle','ward','watch'].includes(activity);
    const column = lifted ? 2 : 1 + phase % 4;
    ctx.fillRect(px + column * unit, py + (lifted ? -1 : 2) * unit, unit, 2 * unit);
    return lifted || activity === 'scope' ? 0 : -unit;
  }
  return 0;
}
