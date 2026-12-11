import { WORLD_MAPS, type WorldMapId } from '../types/arcana';

const chapterFlags = new Map(WORLD_MAPS.map(({ id, accent }, index) => [id, {
  color: id === 'map-4' ? '#b54e4a' : accent,
  emblem: [
    ['010','111','010'], ['101','010','101'], ['010','101','010'],
    ['010','011','111'], ['001','010','100'], ['010','010','111'],
    ['111','010','010'], ['111','101','111'], ['101','111','010'],
    ['010','111','101'],
  ][index],
}]));

export function paintCastleBanner(ctx: CanvasRenderingContext2D, map: WorldMapId, x: number, y: number, extent: number, now: number) {
  const flag = chapterFlags.get(map);
  if (!flag) return;
  const unit = Math.max(1, Math.round(extent / 47));
  const top = Math.round(y - extent * .72);
  const left = Math.round(x + extent * .04);
  const flutter = now ? [0,1,1,0,-1,-1][Math.floor(now/150) % 6] : 0;
  ctx.fillStyle = '#292935';
  ctx.fillRect(left-unit,top-unit,3*unit,11*unit);
  ctx.fillStyle = '#bf9864';
  ctx.fillRect(left,top,unit,10*unit);
  for (let column=1;column<=9;column++) {
    const fold = column > 5 ? flutter : 0;
    ctx.fillStyle = '#302937';
    ctx.fillRect(left+column*unit,top+fold*unit-unit,unit,unit*(column > 7 ? 6 : 8));
    ctx.fillStyle = flag.color;
    ctx.fillRect(left+column*unit,top+fold*unit,unit,unit*(column > 7 ? 4 : 6));
  }
  ctx.fillStyle = '#fff0c1';
  flag.emblem.forEach((row,dy) => {
    for (let dx=0;dx<row.length;dx++) {
      if (row[dx] === '1') ctx.fillRect(left+(dx+3)*unit,top+(dy+1)*unit,unit,unit);
    }
  });
}
