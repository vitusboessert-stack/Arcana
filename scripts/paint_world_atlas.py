"""Rebuild Arcana's world textures. Run with Python 3 and Pillow from the repo root."""
import json
from pathlib import Path
from math import hypot, sin, tau
from random import Random
from PIL import Image, ImageChops, ImageColor, ImageDraw, ImageFilter

from shattered_gate_art import gate
from world_relief import FALLS, curve, relief, river_mask
from overworld_style import PALETTES, tree
from terrain_tiles import MATERIALS, make_tiles, tile_sample
from bit_landmarks import scenery
from natural_pixel_art import landscape_art, ridge, write_landmarks
import numpy as np

import sys
root = Path(__file__).resolve().parents[1]
world = json.loads((root / 'src/world/geography.json').read_text())
settlements = json.loads((root / 'src/world/settlements.json').read_text())
out = root / 'src/assets/world'
out.mkdir(parents=True, exist_ok=True)
W, H, CHUNK = (world[name] for name in ('width', 'height', 'chunk'))
rng = Random(749302)
OCEAN_SIZE = 768
if '--sprites-only' not in sys.argv:
    ocean = Image.new('RGB',(OCEAN_SIZE//2,OCEAN_SIZE//2))
    op = ocean.load()
    for y in range(ocean.height):
        for x in range(ocean.width):
            ax,ay = x*tau/ocean.width,y*tau/ocean.height
            crest = sin(17*ay+sin(5*ax)*.6)>.987 and sin(19*ax+5*ay)>.89
            op[x,y] = (39,68,93) if crest else (29,54,76)
    ocean.resize((OCEAN_SIZE,OCEAN_SIZE),Image.Resampling.NEAREST).save(out/'ocean.webp', lossless=True,method=4)
    biomes = world['biomes']
    colors = [[ImageColor.getrgb(c) for c in palette] for palette in PALETTES]

    def shade(rgb, level):
        return tuple(max(0, min(255, v + int(level))) for v in rgb)

    def mix(first, second, t):
        return tuple(round(a + (b - a) * t) for a,b in zip(first, second))

    def shore(points, roughness=8):
        result = []
        for (ax, ay), (bx, by) in zip(points, points[1:] + points[:1]):
            length = max(1, hypot(bx-ax, by-ay))
            count = max(1, int(length / 11))
            for i in range(count):
                offset = 0 if i == 0 else rng.uniform(-roughness, roughness)
                t = i / count
                result.append((round(ax+(bx-ax)*t+(by-ay)/length*offset), round(ay+(by-ay)*t-(bx-ax)/length*offset)))
        return result

    land = Image.new('L', (W,H))
    ld = ImageDraw.Draw(land)
    for island in world['land']:
        ld.polygon(shore(island), fill=255)
    for lake in world['lakes']:
        ld.polygon(shore(lake, 5), fill=0)

    rivers = river_mask(world,(W,H))
    land = ImageChops.subtract(land, rivers)
    coast = land.filter(ImageFilter.MaxFilter(29))
    surf = land.filter(ImageFilter.MaxFilter(13)).load()
    inner = land.filter(ImageFilter.MinFilter(13))
    lp, cp, ip = land.load(), coast.load(), inner.load()

    elevation, terrace = relief(world,land,rivers,settlements)
    Image.fromarray(elevation.astype('uint8')).save(root/'src/world/elevation.png',optimize=True)
    tiles = [[tile.load() for tile in variants] for variants in make_tiles()]
    wet_bank = rivers.filter(ImageFilter.MaxFilter(11)).load()
    river_edge = rivers.filter(ImageFilter.MaxFilter(5)).load()
    bank_colors = [ImageColor.getrgb(material[3]) for material in MATERIALS]
    # The height field remains a placement input. Its slopes do not color tiles.
    # Soft biome transitions and small pixel clusters break up broad areas of ground.
    district = Image.new('L', (W//2,H//2))
    dp = district.load()
    ground = Image.new('RGB', district.size)
    gp = ground.load()
    for y in range(H//2):
        for x in range(W//2):
            X,Y = x*2,y*2
            warp_x = X + 38*sin(Y/96)+15*sin(X/51+Y/83)
            warp_y = Y + 27*sin(X/120)+14*sin(Y/62)
            weights = sorted((((warp_x-zone['x'])**2+(warp_y-zone['y'])**2, n) for n, zone in enumerate(biomes)))
            n = weights[0][1]
            dp[x,y] = n
            if lp[X,Y]:
                material = n
                if n in (0,1) and X < 850 and Y < 795:
                    snow_edge = 476 + 25*sin(X/71) + 10*sin(X/19)
                    material = int(Y < snow_edge)
                base = tile_sample(tiles,material,x,y)
                if {n,weights[1][1]} == {2,3} and weights[1][0]-weights[0][0] < 13000:
                    ridge_edge = sin(X/9+Y/14) + sin(Y/11-X/31)
                    if ridge_edge > .44:
                        base = tile_sample(tiles,6,x,y)
                bank_bend = sin(X/14+sin(Y/19)) + sin(Y/31-X/42)
                if river_edge[X,Y] and bank_bend > -.60:
                    base = bank_colors[material]
                elif not ip[X,Y] and not wet_bank[X,Y] and bank_bend > .32:
                    base = bank_colors[material]
                gp[x,y] = base
            else:
                water = op[x % ocean.width,y % ocean.height]
                if rivers.getpixel((X,Y)) and cp[X,Y]:
                    gp[x,y] = (69,125,151) if sin(Y*.72+sin(X*.23))>.81 else (57,106,135)
                else:
                    ripple = sin(X/19+sin(Y/53))+sin(Y/26-X/81)*.53
                    if surf[X,Y] and ripple > -.65:
                        gp[x,y] = (85,144,191) if ripple > .7 else (70,126,177)
                    elif cp[X,Y] and ripple > -.83:
                        gp[x,y] = (51,91,121)
                    else:
                        gp[x,y] = water

    ground = ground.resize((W,H), Image.Resampling.NEAREST)
    d = ImageDraw.Draw(ground)
    # Shore foam is a sparse shallow-water accent. Leave inland clearing
    # surfaces quiet, especially on the overview.
    for _ in range(4600):
        x,y = rng.randrange(W-12),rng.randrange(H)
        if not lp[x,y] and cp[x,y] and not rivers.getpixel((x,y)):
            d.line((x,y,x+rng.randint(2,7),y),fill='#5187a0')

    # Paint a lava cut and the worn road network, then lay timber over every ford.
    lava = [tuple(p) for p in world['lava']]
    lava_run = [(x,y) for x,y,_ in curve(lava)]
    d.line(lava_run,width=17,fill='#493d3a',joint='curve')
    d.line(lava_run,width=8,fill='#644841',joint='curve')
    d.line(lava_run,width=3,fill='#925945',joint='curve')
    for i,(x,y) in enumerate(lava_run):
        if i%19 in (3,4,5):
            d.point((x,y),fill='#b17b56')
    road_mask = Image.new('L',(W,H))
    md = ImageDraw.Draw(road_mask)
    routes = world['roads'] + [path for group in settlements for path in group['paths']]
    routes.extend([
        [(477,344),(468,353),(459,359),tuple(world['anchors']['siren-strait'])],
        [(581,170),(602,151),(606,128),(604,117)],
    ])
    route_points = [[(x,y) for x,y,_ in curve(road)] for road in routes]
    for i,points in enumerate(route_points):
        md.line(points,width=23,fill=255,joint='curve')
        for j,(x,y) in enumerate(points):
            radius = (4 if i < len(world['roads']) else 3) + int(sin(j*.24)>.4)
            if lp[x,y]:
                biome = dp[x//2,y//2]
                shoulder = '#a49e95' if biome == 1 else '#89613f' if biome == 0 else '#93816c'
                d.ellipse((x-radius,y-radius,x+radius,y+radius),fill=shoulder)
                if j%7==3 and ip[x,y]:
                    d.point((x-radius,y+1),fill=colors[biome][0])
                    d.point((x+radius,y-1),fill=colors[biome][0])
        for j,(x,y) in enumerate(points):
            radius = (2 if i < len(world['roads']) else 1) + int(sin(j*.21)>.3)
            if lp[x,y]:
                biome = dp[x//2,y//2]
                dirt = '#beb4a5' if biome == 1 else '#a6784d' if biome == 0 else '#ad967c'
                d.ellipse((x-radius,y-radius,x+radius,y+radius),fill=dirt)
    # Build decks on the actual road/channel intersections. The dilation
    # carries decks into the banks before the dirt approach takes over.
    crossing = rivers.filter(ImageFilter.MaxFilter(9))
    causeways = ImageDraw.Draw(crossing)
    for points in route_points:
        entry = None
        for i,(x,y) in enumerate(points):
            if not lp[x,y]:
                if entry is None and i>0:
                    entry = i
            elif entry is not None:
                # Small straits get a timber crossing. Wide open sea remains a sea lane.
                if i-entry <= 14:
                    causeways.line(points[max(0,entry-1):i+2], fill=255, width=17, joint='curve')
                entry = None
    # Oakwater uses the road's actual intersection with the river. Give
    # that span a stone parapet while the other crossings retain timber.
    oakwater = Image.new('L',(W,H))
    ImageDraw.Draw(oakwater).rectangle((594,638,650,676),fill=255)
    stone_crossing = ImageChops.multiply(crossing,oakwater)
    for width,palette,mask in (
        (14,'#322b37',crossing),(10,'#97816c',crossing),(6,'#b39a79',crossing),
        (16,'#41444a',stone_crossing),(12,'#717a78',stone_crossing),(7,'#aab0a0',stone_crossing)
    ):
        layer = Image.new('L',(W,H))
        pen = ImageDraw.Draw(layer)
        for route in route_points:
            pen.line(route,fill=255,width=width,joint='curve')
        ground.paste(palette,mask=ImageChops.multiply(layer,mask))
    bridge_mask = ImageChops.multiply(rivers,road_mask)
    rect = bridge_mask.getbbox()
    if rect:
        for y in range(rect[1],rect[3],2):
            for x in range(rect[0],rect[2],2):
                if bridge_mask.getpixel((x,y)) and ground.getpixel((x,y)) == (179,154,121) and (x+y)%8 == 0:
                    d.line((x,y,x+1,y),fill='#6f5c55')
    for x in range(600,650,4):
        for y in range(639,676):
            if ground.getpixel((x,y)) == (170,176,160):
                d.point((x,y),fill='#848d85' if y%3==0 else '#bbc0ac')
    for group in settlements:
        for x,y,ex,ey in group['stairs']:
            length = max(1,hypot(ex-x,ey-y))
            for step in range(0,round(length),3):
                px,py = x+(ex-x)*step/length,y+(ey-y)*step/length
                nx,ny = (y-ey)*4/length,(ex-x)*4/length
                d.line((round(px-nx),round(py-ny),round(px+nx),round(py+ny)),fill='#4e4453',width=2)

    trees = {}
    for kind in ('broadleaf','pine','snow-pine'):
        for height in (18,22,26):
            trees[kind,height] = tree(kind).resize((height*6//7,height),Image.Resampling.NEAREST)
    anchors = list(world['anchors'].values())
    feature_points = []
    for _ in range(31500):
        x,y = rng.randrange(55,W-55),rng.randrange(65,H-30)
        if not ip[x,y] or road_mask.getpixel((x,y)) or any((x-a)**2+(y-b)**2 < 43**2 for a,b in anchors):
            continue
        n = dp[x//2,y//2]
        density = sin(x/68+sin(y/91)) + sin(y/72-x/124) + sin((x+y)/57)*.5
        if density > rng.uniform(.25,2.34):
            feature_points.append((y,x,n,density))
    # Leave room for the authored atlas scenes on the old geometry. Keep
    # consuming the same random values so scenery outside these clearings stays put.
    occupied = set()
    for y,x,n,density in sorted(feature_points):
        escape = ((1080,379,137),(475,690,96),(643,402,102))
        staged = any((x-a)**2+(y-b)**2 < r*r for a,b,r in escape)
        z = elevation[y//2,x//2]
        cell = (x//15,y//13)
        if staged or cell in occupied or z > 79 or terrace[y//2,x//2] > .24:
            continue
        if n in (0,1,2,4,5,7,8,9) and density > (.92 if n in (2,7) else .45):
            occupied.add(cell)
            snow = n == 1 and (z > 20 or y < 350)
            kind = 'snow-pine' if snow else 'pine' if n in (1,4,9) or rng.random() < .31 else 'broadleaf'
            art = trees[kind,rng.choice((18,22,26))]
            ground.paste(art,(x-art.width//2,y-art.height+2),art)
        elif n == 3 and density > 1.18 and (x*29+y*17)%9 < 2:
            occupied.add(cell)
            d.line((x,y,x+2,y-8),fill='#4c443c',width=2)
            d.line((x+1,y-4,x-2,y-6),fill='#62554a')
            d.line((x+2,y-6,x+4,y-8),fill='#62554a')
        elif z > 28 and rng.random() < .24:
            c = colors[n][2]
            d.polygon([(x-4,y),(x-2,y-3),(x+3,y-3),(x+5,y),(x+1,y+2)],fill=shade(c,-26))
            d.line((x-2,y-2,x+2,y-2),fill=shade(c,8))
        elif n in (0,2,4,5,8,9) and rng.random() < .24:
            leaf=shade(colors[n][0],-19)
            d.line((x-3,y-1,x-1,y,x+3,y-2),fill=leaf,width=2)
            d.point((x+1,y-2),fill=('#b2a581' if n != 2 else '#a59aab'))


    # Orchard at the west gate, windbreak above Frosthaven, and garden
    # beds between the Oakhaven paths. Keep the footprints off the roads.
    for x,y,kind in (
        (382,625,'broadleaf'),(395,626,'broadleaf'),(406,613,'broadleaf'),
        (407,639,'broadleaf'),(419,641,'broadleaf'),(430,629,'broadleaf'),
        (412,660,'broadleaf'),(424,663,'broadleaf'),(433,648,'broadleaf'),
        (462,636,'broadleaf'),(470,622,'broadleaf'),(492,631,'broadleaf'),
        (382,704,'broadleaf'),(394,708,'broadleaf'),(407,716,'broadleaf'),
        (520,717,'broadleaf'),(532,728,'broadleaf'),(543,716,'pine'),
        (620,343,'snow-pine'),(628,333,'snow-pine'),(606,330,'snow-pine'),
        (655,360,'snow-pine'),(668,351,'snow-pine'),(692,353,'snow-pine'),
        (693,421,'pine'),(706,430,'pine'),
    ):
        if ip[x,y] and not road_mask.getpixel((x,y)):
            art=trees[kind,22]
            ground.paste(art,(x-art.width//2,y-art.height+2),art)
    for y in range(7,H-7,13):
        for x in range(8,W-8,17):
            if not lp[x,y] or not wet_bank[x,y] or river_edge[x,y] or road_mask.getpixel((x,y)):
                continue
            if dp[x//2,y//2] in (0,4,5,8) and (x*37+y*13)%7 < 2:
                d.line((x,y,x-2,y-3),fill='#667448',width=1)
                d.line((x+1,y,x+2,y-5),fill='#8f975e',width=1)
                d.point((x+2,y-5),fill='#978355')
    # Old oak overlooking the Eldoria–Frostfang road. Individual crowns
    # read as one silhouette while still using the same leaf pixel clusters.
    ox,oy=521,616
    if ip[ox,oy]:
        d.ellipse((ox-16,oy-4,ox+22,oy+4), fill='#697847')
        d.polygon([(ox-6,oy),(ox-2,oy-16),(ox-15,oy-25),(ox-12,oy-30),
                   (ox,oy-20),(ox+10,oy-31),(ox+13,oy-27),(ox+4,oy-16),
                   (ox+5,oy),(ox+11,oy+2),(ox-11,oy+2)],fill='#624330')
        d.line((ox-4,oy,ox,oy-17,ox+7,oy-24),fill='#b28352',width=3)
        for dx,dy,height in ((-14,-21,23),(-3,-34,27),(10,-24,24),(-1,-18,21)):
            crown=tree('broadleaf').crop((0,0,18,17)).resize((height,height),Image.Resampling.NEAREST)
            ground.paste(crown,(ox+dx-crown.width//2,oy+dy-crown.height//2),crown)
    # Small irregular gardens along settlement approaches. Their furrows,
    # broken edges and vegetation stay on dry terrain outside the road mask.
    gardens=((453,718),(519,698),(952,879),(974,904),(2189,496),(2341,542),
             (2618,1435),(2676,1466),(1916,1500),(1984,1513))
    for x,y in gardens:
        for dy in range(0,12,2):
            for dx in range(0,21,2):
                px,py=x+dx,y+dy
                if (dy in (0,10) and dx in (0,2,18,20)) or not ip[px,py] or road_mask.getpixel((px,py)):
                    continue
                d.rectangle((px,py,px+1,py+1),fill=('#886e51' if dy%4 else '#a59265'))
                if dy%4==0 and dx%4==2:
                    d.point((px,py),fill='#696f43')

    # Slate terraces and eroded masonry on the paths around Shattered Gate.
    court = Random(1079366)
    for x,y,rx,ry in ((1079,366,56,28),(1060,328,21,12),(1159,392,28,18),(1010,428,32,14)):
        for dy in range(-ry,ry,2):
            for dx in range(-rx,rx,2):
                distance = (dx/rx)**2+(dy/ry)**2
                if distance > .8 + court.random()*.23 or not ip[x+dx,y+dy]:
                    continue
                if dy%6 == 0 or (dx+(dy//6)*6)%14 == 0:
                    color = '#5c4d69'
                else:
                    color = court.choice(('#71617f','#746582','#786786','#695a77'))
                d.rectangle((x+dx,y+dy,x+dx+1,y+dy+1),fill=color)
    for x,y in ((996,310),(1043,323),(1022,418),(1134,381),(1178,401),(1115,368),(1051,386),(1107,350)):
        if not ip[x,y]:
            continue
        d.polygon([(x-9,y),(x-7,y-5),(x-1,y-9),(x+6,y-7),(x+8,y),(x+3,y+3)],fill='#3a3149')
        d.polygon([(x-7,y-3),(x-2,y-8),(x+5,y-7),(x+2,y-3)],fill='#927e96')
        d.line((x-8,y+1,x-3,y+1),fill='#5d7269',width=2)

    # Ione's telescope overlooks the water from the southern stone shelf.
    d.line((1071,324,1068,332),fill='#3d3245',width=2)
    d.line((1071,324,1076,331),fill='#3d3245',width=2)
    d.line((1065,324,1075,319),fill='#382c43',width=5)
    d.line((1066,323,1075,319),fill='#b2948a',width=2)
    d.rectangle((1074,317,1076,320),fill='#d6c3a9')

    # The tributary falls from the eastern shelf onto the lower river bend.
    # The source, lip and plunge pool share the same channel mask.
    for course, lip_y in FALLS:
        x = course[2][0]
        d.polygon([(x-15,lip_y-3),(x+15,lip_y-4),(x+13,lip_y+8),(x-12,lip_y+11)],fill='#3a3548')
        d.line((x-13,lip_y-2,x+14,lip_y-3),fill='#8f819b',width=2)
        d.ellipse((x-10,lip_y+7,x+7,lip_y+16),fill='#4d7e87')
        d.polygon([(x-4,lip_y-4),(x+4,lip_y-5),(x+2,lip_y+5),(x-4,lip_y+11),(x-7,lip_y+9)],fill='#6fa7ad')
        d.line((x,lip_y-3,x-3,lip_y+10),fill='#b5d1d1',width=2)
        d.line((x-8,lip_y+11,x+4,lip_y+11),fill='#b5d1d1')

    # Illustrate the authored geographic formations, using their ground
    # contact as the anchor. Placement uses coast masks rather than paint.
    classic = Image.open(out/'rebuild/overworld.webp').convert('RGBA')
    formations = []
    for cell,x,y,width in json.loads((root/'src/world/classicTerrainComposition.json').read_text()):
        sx,sy = cell%4*96,cell//4*96
        formations.append((x,y,width,.82,classic.crop((sx,sy,sx+96,sy+96))))
    natural = [landscape_art(variant) for variant in range(3)]
    for cell,x,y,width in json.loads((root/'src/world/terrainComposition.json').read_text()):
        formations.append((x,y,width,.93,natural[(x//13+y//11)%3][cell]))
    for x,y,width,anchor,source in sorted(formations,key=lambda item:item[1]):
        if not ip[x,y] or road_mask.getpixel((x,y)):
            continue
        height = round(width*source.height/source.width)
        feature = source.resize((width,height),Image.Resampling.NEAREST)
        left,top = x-width//2,y-round(height*anchor)
        bounds = (left,top,left+width,top+height)
        # Keep dry features on land and let the existing paths show through.
        ground.paste(feature,(left,top),ImageChops.multiply(feature.getchannel('A'),land.crop(bounds)))

    # Fortresses share their existing world anchor with the shoulder
    # immediately behind them. Clip rock to land and preserve the approach.
    for index,(site,material,dx,dy,width) in enumerate(json.loads((root/'src/world/fortressSites.json').read_text())):
        x,y = world['anchors'][site] if isinstance(site,str) else site
        height = width//2
        feature = ridge(material,index%3).resize((width,height),Image.Resampling.NEAREST)
        left,top = x+dx-width//2,y+dy-height
        bounds = (left,top,left+width,top+height)
        access = Image.new('L',(width,height))
        local_x,local_y = x-left,y-top
        ImageDraw.Draw(access).rectangle((local_x-5,local_y-14,local_x+6,height),fill=255)
        mask = ImageChops.subtract(ImageChops.multiply(feature.getchannel('A'),land.crop(bounds)),
                                   ImageChops.multiply(access,road_mask.crop(bounds)))
        ground.paste(feature,(left,top),mask)

    # Small, non-interactive regional scenes. Offset only to nearby dry
    # ground when the authored patch meets a river or the trail shoulder.
    clearings = list(world['anchors'].values())
    clearings.extend((site['x'],site['y']) for group in settlements if not group['useRebuiltCottages'] for site in group['sites'])
    # Shared squares and the jetty read as infrastructure instead of markers.
    d.polygon([(174,828),(183,819),(202,822),(213,836),(196,848),(179,842)],fill='#a6926d')
    d.polygon([(308,306),(320,301),(332,306),(336,316),(322,322),(311,316)],fill='#baafb0')
    d.polygon([(828,1128),(840,1120),(858,1123),(870,1134),(853,1141),(830,1138)],fill='#a28868')
    for start_x,start_y,end_x,end_y in ((826,1140,817,1165),(869,1138,877,1167)):
        d.line((start_x,start_y,end_x,end_y),fill='#39313a',width=11)
        d.line((start_x,start_y,end_x,end_y),fill='#a08163',width=7)
        for y in range(start_y+2,end_y,3):
            x=round(start_x+(end_x-start_x)*(y-start_y)/(end_y-start_y))
            d.line((x-3,y,x+3,y+1),fill='#c0a184')
        d.rectangle((end_x+3,end_y-3,end_x+4,end_y+1),fill='#523e39')
    for composition in json.loads((root/'src/world/bitScenery.json').read_text()):
        biome = int(composition['map'].split('-')[1])-1
        for kind,x,y in composition['points']:
            for dx,dy in ((0,0),(-11,6),(12,7),(-10,16),(16,13)):
                px,py=x+dx,y+dy
                if (not ip[px,py] or road_mask.getpixel((px,py))
                        or any((px-ax)**2+(py-ay)**2 < 18**2 for ax,ay in clearings)):
                    continue
                art=scenery(kind,biome)
                box=(px-15,py-21,px+15,py+3)
                ground.paste(art,box[:2],ImageChops.multiply(art.getchannel('A'),land.crop(box)))
                break

    # Populate every district with scattered patches. Use a separate
    # seeded stream so adding scenery never moves the existing scenery.
    regional = (
        ('wood','wood','bush','bush','stones','garden','roots'),
        ('winter','winter','drift','drift','stones','crack'),
        ('stones','crystal','crack','totem','ruin','stump'),
        ('stones','crack','crack','ruin','stump','stones'),
        ('wood','reed','bush','wood','roots','stones'),
        ('reed','bush','wood','stones','ruin','reed'),
        ('crack','ruin','stones','stump','totem','crack'),
        ('stones','crack','ruin','bush','totem','stones'),
        ('wood','wood','bush','roots','reed','wood'),
        ('stones','crystal','drift','crack','totem','ruin'),
    )
    detail_rng = Random(51453)
    reserved = occupied.copy()
    shrine_cells = set()
    new_patches = []
    counts = [[0,0] for _ in regional]
    for gy in range(32,H-42,31):
        for gx in range(32,W-42,31):
            x,y = gx+detail_rng.randrange(23),gy+detail_rng.randrange(23)
            biome = dp[x//2,y//2]
            if ((x//15,y//13) in reserved or not ip[x,y] or road_mask.getpixel((x,y))
                    or any((x-ax)**2+(y-ay)**2 < 27**2 for ax,ay in clearings)
                    or terrace[y//2,x//2] > .25):
                continue
            shrine_sector = (biome,x//170,y//170)
            shrine = shrine_sector not in shrine_cells and detail_rng.random() < .19
            if shrine:
                shrine_cells.add(shrine_sector)
            elif detail_rng.random() < .17:
                continue
            kind = 'shrine' if shrine else detail_rng.choice(regional[biome])
            if kind == 'reed' and not wet_bank[x,y] and ip[x-6,y] and ip[x+6,y]:
                kind = 'bush'
            if kind in ('wood','winter') and (elevation[y//2,x//2] > 53 or
                    sum((u,v) in reserved for u,v in ((x//15-1,y//13),(x//15+1,y//13),(x//15,y//13+1))) > 1):
                kind = 'stones'
            reserved.add((x//15,y//13))
            counts[biome][int(shrine)] += 1
            new_patches.append((y,x,kind,biome))
    material_cache = {(kind,biome):scenery(kind,biome) for kind,biome in {(k,b) for _,_,k,b in new_patches}}
    for y,x,kind,biome in sorted(new_patches):
        feature = material_cache[kind,biome]
        bounds = (x-15,y-21,x+15,y+3)
        mask = ImageChops.multiply(feature.getchannel('A'),land.crop(bounds))
        ground.paste(feature,bounds[:2],ImageChops.subtract(mask,road_mask.crop(bounds)))
    print('Regional terrain patches and rune shrines (maps 1–10):',counts,flush=True)

    for y in range(0,H,CHUNK):
        for x in range(0,W,CHUNK):
            ground.crop((x,y,x+CHUNK,y+CHUNK)).save(out/f'land-{x//CHUNK}-{y//CHUNK}.webp', quality=89, method=3)

    ground.resize((W//2,H//2), Image.Resampling.NEAREST).save(out/'overview.webp', quality=89, method=3)

    # Each cover is an opaque pixel cloud bank over its district, with ragged fringe.
    # At runtime the renderer cross-fades the cover using persisted discovery.
    smaller = (W//4,H//4)
    land_fog = land.resize(smaller,Image.Resampling.NEAREST).filter(ImageFilter.MaxFilter(13))
    cloud_cell = Image.open(out/'rebuild/overworld.webp').convert('RGBA').crop((288,192,384,288))
    cloud_cell = cloud_cell.crop(cloud_cell.getbbox())
    cloud_rng = Random(829)
    fog_bounds = {}
    fog_fallback = {}
    for n in range(1,len(biomes)):
        clouds = Image.new('RGBA',smaller)
        district_mask = district.resize(smaller,Image.Resampling.NEAREST).point(lambda v: 255 if v==n else 0)
        cover = ImageChops.multiply(district_mask,land_fog)
        cloud_draw = ImageDraw.Draw(clouds)
        for y in range(0,smaller[1],14):
            for x in range(0,smaller[0],19):
                if not cover.getpixel((x,y)):
                    continue
                dx,dy=cloud_rng.randint(-6,6),cloud_rng.randint(-5,5)
                radius=cloud_rng.randint(19,31)
                cloud_draw.ellipse((x+dx-radius,y+dy-radius//2,x+dx+radius,y+dy+radius//2),
                                   fill='#a4b9d1')
        # This backing guarantees opacity exactly over protected land, even
        # where loosely arranged puffs have gaps between them.
        core=Image.new('RGBA',smaller,'#a4b9d1')
        clouds.paste(core,mask=cover)
        for y in range(3,smaller[1],15):
            for x in range(3,smaller[0],21):
                if not cover.getpixel((x,y)):
                    continue
                width=cloud_rng.randint(30,53)
                puff=cloud_cell.resize((width,max(1,width*cloud_cell.height//cloud_cell.width)),Image.Resampling.NEAREST)
                clouds.alpha_composite(puff,(x-width//2+cloud_rng.randint(-5,5),y-puff.height//2))
        bounds = clouds.getbbox()
        fog_bounds[biomes[n]['id']] = [v*4 for v in bounds]
        clouds.crop(bounds).save(out/f'fog-{n+1}.png', optimize=True)
        # Conservative 12-world-pixel silhouettes for frames where the
        # display texture is still loading. Include any covered source pixel.
        rows = []
        x0,y0,x1,y1 = bounds
        for y in range(y0,y1,3):
            run_start = None
            for x in range(x0,x1+3,3):
                covered = x < x1 and clouds.crop((x,y,min(x+3,x1),min(y+3,y1))).getbbox()
                if covered and run_start is None:
                    run_start = x
                if not covered and run_start is not None:
                    rows.append([run_start*4,y*4,(x-run_start)*4])
                    run_start = None
        fog_fallback[biomes[n]['id']] = rows
    (root/'src/world/fogFallback.json').write_text(json.dumps(fog_fallback,separators=(',',':'))+'\n')
    (root/'src/world/fogBounds.json').write_text(json.dumps(fog_bounds,indent=2)+'\n')

write_landmarks(out/'rebuild/refined.webp')

# Sprite strip. All landmarks use a 48 px cell and one consistent oblique shadow.
sprites = ('camp','village','crypt','keep','observatory','citadel','warden','merchant','mage','smith','fisher','quest','bridge','shrine','wreck','portal','arena','beacon','peddler','harbormaster','ice-merchant','stargazer','mender','archivist','reef-harbor','coral-temple','reef-arena','bell-tower','cloister','cathedral','oasis-bazaar','sand-vault','sun-temple','tree-market','terrace','root-sanctum','sky-dock','orrery','zenith','sloop','junk','caravan','herbalist','templar','pirate','astronomer','valley-cottage','winter-lodge','winter-harbor','forge-hall')
atlas = Image.new('RGBA',(48*len(sprites),48))
for index,kind in enumerate(sprites):
    art = Image.new('RGBA',(48,48))
    a = ImageDraw.Draw(art)
    def rect(x,y,w,h,c): a.rectangle((x,y,x+w-1,y+h-1),fill=c)
    def poly(points,c): a.polygon(points,fill=c)
    def house(x,y,w,h,roof,wall):
        rect(x,y,w,h,'#32303a')
        rect(x+1,y+2,w-2,h-3,wall)
        rect(x+w-4,y+2,3,h-3,'#705249')
        rect(x+2,y+5,1,h-6,'#675047')
        poly([(x-3,y+1),(x+w//2,y-9),(x+w+3,y+1),(x+w-1,y+4),(x-1,y+4)],'#302d3f')
        poly([(x-1,y),(x+w//2,y-8),(x+w,y),(x+w-2,y+2),(x+1,y+2)],roof)
        poly([(x-1,y),(x+w//2,y-8),(x+w//2,y+2),(x+1,y+2)],'#54566f')
        a.line((x+1,y+2,x+w-2,y+2),fill='#7c6870')
        rect(x+w//2-2,y+h-6,4,6,'#483941')
        rect(x+4,y+6,3,3,'#edc07c')
    a.ellipse((4,36,44,45),fill='#141923a2')
    if kind in ('sloop','junk'):
        poly([(3,34),(12,26),(40,25),(45,32),(39,39),(12,40)],'#382d3a')
        poly([(5,31),(40,29),(43,32),(37,36),(11,37)],'#845e4e')
        poly([(9,28),(39,27),(42,30),(10,32)],'#caa379')
        for x in range(13,38,5): rect(x,29,1,3,'#856553')
        rect(23,9,2,22,'#60483e')
        if kind=='sloop':
            poly([(24,10),(24,25),(38,24),(30,17)],'#e2d3ab')
            poly([(25,15),(25,23),(34,22)],'#b9a98e')
            rect(24,7,8,2,'#aa726d')
        else:
            rect(34,14,2,17,'#614643')
            poly([(13,12),(25,14),(28,22),(12,24),(9,20)],'#a87866')
            poly([(29,17),(39,18),(41,24),(29,26)],'#c08b71')
            for y in (16,20,23): rect(13,y,11,1,'#e1ac87')
        rect(11,41,20,1,'#799caa')
        rect(22,39,19,1,'#a4b9b8')
    elif kind in ('reef-harbor','tree-market','oasis-bazaar','sky-dock'):
        tint = {'reef-harbor':'#5d7d79','tree-market':'#557652','oasis-bazaar':'#a98356','sky-dock':'#6d6483'}[kind]
        if kind=='tree-market':
            rect(21,12,7,28,'#665843')
            a.ellipse((4,5,39,27),fill='#587854')
            a.ellipse((7,6,34,20),fill='#8a9865')
        house(5,26,17,13,tint,'#987e69')
        house(24,21,17,15,tint,'#b49a7b')
        for x in (13,24,36):
            rect(x,35,3,7,'#6c5347')
        rect(8,34,34,3,'#ad8b71')
        if kind=='oasis-bazaar':
            poly([(7,25),(10,20),(28,20),(31,25)],'#bc8965')
            for x in (11,16,21,26): rect(x,21,2,4,'#ecd0a0')
        if kind=='sky-dock':
            rect(26,12,2,10,'#b6b6c1')
            poly([(28,12),(36,14),(32,16),(28,16)],'#a89ac1')
    elif kind in ('reef-arena','coral-temple','sun-temple','sand-vault','root-sanctum','zenith','cloister','cathedral','terrace','bell-tower','orrery'):
        palettes = {
          'reef-arena':('#4b706d','#8aa48a'),'coral-temple':('#776880','#b5969c'),
          'sun-temple':('#9c7049','#d1a26d'),'sand-vault':('#89684e','#c3a484'),
          'root-sanctum':('#475e45','#829476'),'zenith':('#5c6288','#a1b3cd'),
          'cloister':('#60566f','#998591'),'cathedral':('#75617b','#b2a1ae'),
          'terrace':('#5b7668','#91a08e'),'bell-tower':('#685874','#a98d9e'),
          'orrery':('#636a89','#afa3c0')}
        tint,light = palettes[kind]
        if kind in ('cathedral','bell-tower','cloister'):
            towers = [(5,20,8),(19,7,12),(35,18,8)] if kind!='bell-tower' else [(15,10,19)]
            for x,y,w in towers:
                rect(x,y,w,38-y,'#3b3046')
                rect(x+1,y+1,w-3,36-y,tint)
                poly([(x-2,y),(x+w//2,y-7),(x+w+2,y)],light)
                rect(x+w//2-1,y+6,3,6,'#dbc18d')
            rect(16,30,18,10,tint)
        elif kind in ('root-sanctum','reef-arena','terrace'):
            for x,y in ((6,25),(14,18),(20,13),(30,16),(37,25)):
                rect(x,y,5,37-y,tint)
                rect(x,y,3,2,light)
            for x in (4,13,35): rect(x,36,9,3,light)
            if kind=='root-sanctum':
                poly([(20,37),(18,26),(15,21),(11,17),(20,18),(25,8),(27,22),(34,18),(31,28),(30,37)],'#78635a')
                a.ellipse((11,9,35,20),fill='#88a478')
        elif kind in ('orrery','zenith'):
            rect(13,26,24,13,tint)
            for radius in (13,10):
                a.ellipse((24-radius,18-radius//2,24+radius,18+radius//2),outline=light,width=2)
            rect(23,8,3,19,'#9b93b4')
            a.ellipse((19,13,28,21),fill='#b7d0cf')
            rect(20,33,7,6,'#322c43')
        else:
            for x,y,w in [(4,34,40),(7,28,34),(11,22,26),(15,16,18)]:
                rect(x,y,w,7,tint); rect(x,y,w,2,light)
            rect(18,23,11,14,'#483642')
            for x in (12,31): rect(x,24,3,12,light)
        for x in range(7,44,6): rect(x,39,4,1,light)
        rect(10,41,29,2,tint)
    elif kind=='camp':
        poly([(4,37),(16,15),(35,37)],'#352936')
        poly([(6,36),(17,17),(25,36)],'#ac8358')
        poly([(17,17),(34,36),(26,36)],'#70534b')
        poly([(13,36),(17,25),(22,36)],'#382838')
        rect(33,38,10,3,'#77504b')
        poly([(35,38),(33,34),(37,30),(38,24),(41,32),(43,35),(40,38)],'#e08c54')
        rect(37,34,3,4,'#ffe0a2')
    elif kind == 'valley-cottage':
        house(9,24,26,17,'#414e6c','#bb895c')
        rect(26,14,4,10,'#655356')
        rect(26,14,4,2,'#9b8980')
        rect(12,33,5,3,'#ecbe7e')
        rect(28,32,5,3,'#d7a96a')
        a.line((10,39,34,39),fill='#775346')
    elif kind in ('winter-lodge','winter-harbor'):
        if kind == 'winter-harbor':
            rect(6,33,36,6,'#5b4b42')
            for x in range(7,42,5):
                rect(x,33,2,7,'#ad936f')
                rect(x,37,2,5,'#4e4b46')
        house(10,23,27,15,'#59677c','#ab7f58')
        poly([(8,22),(22,15),(35,22),(31,25),(27,23),(24,25),(20,23),(14,24)],'#e0e9ed')
        rect(28,15,4,7,'#73646c')
        rect(28,15,4,2,'#b3b0ae')
        rect(14,32,4,2,'#e5af62')
        rect(32,34,3,3,'#7c5544')
    elif kind == 'forge-hall':
        house(10,24,27,17,'#693e3b','#99715e')
        rect(28,10,8,18,'#483f48')
        rect(29,12,6,14,'#78616a')
        for y in range(14,24,4):
            rect(29,y,6,1,'#584952')
        rect(22,34,7,5,'#48303a')
        rect(23,36,5,2,'#e3a15d')
    elif kind=='village':
        house(7,25,17,14,'#88524e','#957b68')
        house(23,18,17,16,'#675b73','#ac9175')
        rect(36,33,6,6,'#806c59')
    elif kind in ('keep','citadel'):
        tint = '#707b8b' if kind=='keep' else '#675574'
        rect(10,18,30,22,'#282634')
        rect(12,18,25,19,tint)
        for x,y in ((7,19),(29,13),(17,8)):
            rect(x,y,10,21,'#37323f')
            rect(x+1,y,7,18,tint)
            for dx in (0,4,8): rect(x+dx,y-3,2,4,tint)
            rect(x+3,y+5,2,5,'#dfa46c')
        rect(19,31,9,10,'#252432')
        rect(23,6,1,6,'#cba77d')
        poly([(24,6),(32,7),(28,10),(24,10)],'#a86b68')
    elif kind in ('crypt','portal','arena'):
        tint = {'crypt':'#6d736e','portal':'#756090','arena':'#906458'}[kind]
        poly([(6,40),(6,25),(11,19),(15,14),(33,14),(39,19),(43,25),(43,40)],'#2b2638')
        poly([(8,37),(8,25),(16,16),(32,16),(40,25),(40,37)],tint)
        poly([(16,38),(16,26),(21,21),(28,21),(33,26),(33,38)],'#282538')
        if kind=='portal':
            poly([(18,36),(17,28),(22,23),(26,23),(31,28),(30,36)],'#8376ae')
            a.line((19,30,25,26,29,31,26,34,21,34),fill='#d1acd9',width=2)
        for x in (8,36): rect(x,29,4,7,'#ad8d77')
        for y in (38,41): rect(9,y,30,2,'#766777')
    elif kind in ('observatory','beacon'):
        rect(13,20,23,20,'#373041')
        rect(14,20,19,17,'#7a777e')
        poly([(11,20),(14,13),(20,9),(30,9),(36,13),(38,20)],'#38374e')
        poly([(14,19),(19,12),(30,12),(35,19)],'#867da2')
        rect(20,25,4,7,'#e7b280')
        rect(19,12,8,3,'#b1a1bd')
        rect(25,4,2,8,'#8e8997')
        rect(24,5,5,2,'#dfba89')
        if kind=='beacon': rect(15,16,19,5,'#dca571')
    elif kind in ('warden','merchant','mage','smith','fisher','peddler','harbormaster','ice-merchant','stargazer','mender','archivist','reef-harbor','coral-temple','reef-arena','bell-tower','cloister','cathedral','oasis-bazaar','sand-vault','sun-temple','tree-market','terrace','root-sanctum','sky-dock','orrery','zenith','sloop','junk','caravan','herbalist','templar','pirate','astronomer','valley-cottage','winter-lodge','winter-harbor','forge-hall'):
        cloaks = {'warden':'#668263','merchant':'#99704f','mage':'#736397','smith':'#a26454','fisher':'#5f7c92',
                  'peddler':'#9a7354','harbormaster':'#788492','ice-merchant':'#899677',
                  'stargazer':'#6567a3','mender':'#876a70','archivist':'#7f618b','caravan':'#9f785c','herbalist':'#65845a','templar':'#85788c','pirate':'#94677a','astronomer':'#647ba2'}
        tint = cloaks[kind]
        rect(17,18,15,12,'#332a37')
        rect(19,19,11,9,'#dab18c')
        rect(21,24,2,2,'#45323c')
        rect(27,24,2,2,'#45323c')
        poly([(17,28),(30,28),(34,39),(14,39)],'#292733')
        poly([(18,29),(29,29),(32,37),(16,37)],tint)
        rect(19,37,4,4,'#4e3b3a'); rect(26,37,4,4,'#493739')
        rect(16,18,17,3,tint)
        if kind in ('mage','stargazer'): poly([(18,18),(22,10),(27,12),(29,18)],tint)
        else: rect(19,15,11,3,tint)
        rect(34,24,2,14,'#aa856d')
        if kind in ('mage','stargazer'): rect(33,22,4,4,'#cfb7eb')
        elif kind in ('peddler','ice-merchant'):
            rect(12,26,6,11,'#443440')
            rect(13,27,4,7,'#b38d6a')
        elif kind in ('harbormaster','fisher'):
            rect(18,16,13,2,'#d7c2a8')
            rect(21,30,7,2,'#a5bac4')
        elif kind=='archivist':
            rect(28,30,7,6,'#b89777')
            rect(29,31,5,1,'#e1c49d')
        elif kind=='mender':
            rect(31,22,8,3,'#99919c')
            rect(35,21,2,6,'#a9a0a9')
        elif kind=='pirate':
            poly([(13,18),(18,13),(29,13),(35,18)],'#574252')
            rect(21,22,9,2,'#49343b')
            rect(26,23,3,3,'#49343b')
        elif kind=='templar':
            rect(17,15,14,7,'#a3a0a9')
            rect(20,20,10,2,'#3f374a')
            rect(13,29,6,8,'#b89c7f')
        elif kind=='herbalist':
            rect(14,32,8,5,'#9c7d60')
            for dx in (0,3,5): rect(15+dx,29-dx%3,2,4,'#afba78')
        elif kind=='caravan':
            rect(17,15,15,5,'#c5a27e')
            rect(22,26,9,4,'#bd946e')
        elif kind=='astronomer':
            rect(31,20,8,3,'#ad9c84')
            rect(34,23,2,12,'#9d876f')
    elif kind=='quest':
        rect(21,15,4,24,'#553c36')
        rect(13,16,24,12,'#594038')
        rect(14,17,21,8,'#a98060')
        rect(19,19,9,2,'#e0b98b')
    elif kind=='bridge':
        rect(6,23,36,15,'#49352f')
        for x in range(7,42,5): rect(x,24,4,12,'#a58462')
        for y in (22,35): rect(5,y,38,2,'#c5a17b')
    elif kind=='wreck':
        poly([(5,27),(42,28),(35,39),(14,38)],'#644a41')
        a.line((6,28,40,29),fill='#a17c62',width=3)
        rect(23,13,3,17,'#936d55')
        poly([(26,13),(39,24),(27,24)],'#a5a49c')
    else:
        poly([(9,37),(16,32),(32,32),(40,37),(34,42),(14,42)],'#645c70')
        rect(20,18,9,18,'#8e8596')
        rect(22,16,5,2,'#baa5b8')
        rect(22,23,5,6,'#c7ab98')
    atlas.alpha_composite(art,(index*48,0))
atlas.paste(gate().resize((48,48),Image.Resampling.NEAREST),(sprites.index('portal')*48,0))
atlas.save(out/'landmarks.png',optimize=True)

# Close-range artwork occupies the same footprint and adds trim, foliage and hardware.
close_atlas = Image.new('RGBA',(96*len(sprites),96))
for i,name in enumerate(sprites):
    glyph = atlas.crop((48*i,0,48*(i+1),48)).resize((96,96),Image.Resampling.NEAREST)
    detail = ImageDraw.Draw(glyph)
    if name in ('valley-cottage','winter-lodge','winter-harbor','forge-hall','village','reef-harbor','tree-market','oasis-bazaar','sky-dock','keep','citadel','cathedral','terrace','sun-temple'):
        for x,y in ((15,62),(61,56),(70,53),(51,63)):
            if glyph.getpixel((x,y))[3] == 255:
                detail.rectangle((x,y,x+3,y+3),fill='#57414f')
                detail.rectangle((x+1,y,x+2,y+1),fill='#d5ad78')
        for x,y in ((12,67),(40,74),(57,69),(75,64),(35,60)):
            if glyph.getpixel((x,y))[3] == 255:
                detail.line((x,y,x+4,y),fill='#b29782')
    elif name in ('sloop','junk'):
        for x in range(22,75,9):
            detail.line((x,62,x+3,64),fill='#6b5149')
        detail.line((49,28,68,51),fill='#b9ad91')
    elif name=='camp':
        detail.line((17,67,30,46),fill='#d3a46b')
        detail.rectangle((74,72,78,75),fill='#ffe6a9')
    close_atlas.alpha_composite(gate() if name == 'portal' else glyph,(i*96,0))
close_atlas.save(out/'landmarks-close.png',optimize=True)
