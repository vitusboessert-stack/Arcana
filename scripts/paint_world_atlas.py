"""Rebuild Arcana's world textures. Run with Python 3 and Pillow from the repo root."""
import json
from pathlib import Path
from math import hypot, sin
from random import Random
from PIL import Image, ImageChops, ImageColor, ImageDraw, ImageFilter

import sys
root = Path(__file__).resolve().parents[1]
world = json.loads((root / 'src/world/geography.json').read_text())
out = root / 'src/assets/world'
out.mkdir(parents=True, exist_ok=True)
W, H, CHUNK = (world[name] for name in ('width', 'height', 'chunk'))
rng = Random(749302)
if '--sprites-only' not in sys.argv:
    biomes = world['biomes']
    colors = [[ImageColor.getrgb(c) for c in zone['palette']] for zone in biomes]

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

    rivers = Image.new('L', (W,H))
    rd = ImageDraw.Draw(rivers)
    for river in world['waterways']:
        rd.line([tuple(p) for p in river], fill=255, width=23, joint='curve')
    land = ImageChops.subtract(land, rivers)
    coast = land.filter(ImageFilter.MaxFilter(19))
    inner = land.filter(ImageFilter.MinFilter(13))
    lp, cp, ip = land.load(), coast.load(), inner.load()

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
            local = sin(X/55+sin(Y/41))*1.8 + sin(Y/72-X/145)*2.1 + sin((X+Y)/16)*.8
            detail = rng.choice((-2,0,0,0,1,2))
            if lp[X,Y]:
                transition = max(0, .45-(weights[1][0]-weights[0][0])/82000)
                base = mix(colors[n][0], colors[weights[1][1]][0], transition)
                if not ip[X,Y]:
                    base = mix(base, colors[n][3], .68)
                gp[x,y] = shade(base, round(local)*3+detail)
            else:
                ocean = (23,39,54) if not cp[X,Y] else (40,64,74)
                gp[x,y] = shade(ocean, round(local)*1.5+detail)

    ground = ground.resize((W,H), Image.Resampling.NEAREST)
    d = ImageDraw.Draw(ground)
    for _ in range(6500):
        x,y = rng.randrange(W-12),rng.randrange(H)
        biome = dp[x//2,y//2]
        base = ground.getpixel((x,y))
        if not lp[x,y]:
            if rng.random() < .46:
                size = rng.randint(2, 13)
                d.line((x,y,x+size,y),fill=shade(base,rng.choice([5,8,11])))
                if size > 7: d.line((x+3,y+1,x+size-2,y+1),fill=shade(base,3))
        elif ip[x,y]:
            size = rng.randrange(2,7)
            fleck = shade(base, rng.choice((-7,-4,4,5,7)))
            d.line((x,y,x+size,y),fill=fleck)
            if biome in (0,4) and rng.random() < .45:
                d.line((x+1,y-2,x+1,y),fill=shade(colors[biome][2],4))
                d.point((x+4,y-1),fill=shade(colors[biome][2],-5))

    # Paint a lava cut and the worn road network, then lay timber over every ford.
    lava = [tuple(p) for p in world['lava']]
    for width,color in ((35,'#382b33'),(22,'#74463e'),(12,'#9b533e'),(5,'#c27850')):
        d.line(lava, width=width, fill=color, joint='curve')
    road_mask = Image.new('L',(W,H))
    md = ImageDraw.Draw(road_mask)
    for road in world['roads']:
        points = [tuple(p) for p in road]
        d.line(points, width=12, fill='#423d37', joint='curve')
        d.line(points, width=7, fill='#84795e', joint='curve')
        d.line([(x,y-1) for x,y in points], width=2, fill='#a19775', joint='curve')
        md.line(points,width=25,fill=255,joint='curve')
    bridge_mask = ImageChops.multiply(rivers,road_mask)
    for x,y in world['bridges']:
        if lp[x,y]:
            d.rectangle((x-10,y-7,x+10,y+7),fill='#4c3933')
            d.rectangle((x-9,y-5,x+9,y+4),fill='#98785b')
    for y in range(0,H,2):
        for x in range(0,W,2):
            if bridge_mask.getpixel((x,y)) and any(road_mask.getpixel((x+dx,y)) == 0 for dx in (-12,12) if 0<=x+dx<W):
                continue
            if bridge_mask.getpixel((x,y)):
                d.rectangle((x,y,x+1,y+1),fill=('#7b604d' if x%6==0 else '#ae8c66'))

    def pine(draw,x,y,h,palette):
        dark,leaf,light = palette
        draw.ellipse((x-10,y-3,x+12,y+4),fill=dark)
        draw.rectangle((x-1,y-6,x+1,y+1),fill='#5c4941')
        for j in (0,1,2):
            top = y-h+j*h//5
            w = (j+2)*h//7
            low = top+h//2
            draw.polygon([(x,top),(x-2,top+4),(x-w,low),(x-3,low+1),(x+1,low-1),(x+w,low),(x+3,top+4)],fill=dark)
            draw.polygon([(x,top+2),(x-w+2,low-1),(x-1,low-2),(x+1,low-4)],fill=leaf)
            draw.line((x-1,top+4,x-w//2,low-4),fill=light,width=2)

    def crag(draw,x,y,h,palette):
        dark,mid,light = palette
        w = h * 2 // 3
        draw.polygon([(x-w,y),(x-w+7,y-10),(x-10,y-h+11),(x,y-h),(x+7,y-h+5),(x+w-7,y-10),(x+w,y),(x+10,y+4)],fill=dark)
        draw.polygon([(x,y-h),(x-8,y-h+11),(x-13,y-h+15),(x-17,y-13),(x-w+6,y-3),(x+8,y-7),(x-1,y-19),(x+6,y-27)],fill=mid)
        draw.polygon([(x,y-h+2),(x-7,y-h+13),(x-10,y-h+16),(x-3,y-h+13),(x+3,y-h+20),(x+8,y-h+15)],fill=light)
        draw.line((x-19,y-9,x-26,y-3),fill=light,width=2)
        draw.line((x+8,y-18,x+15,y-11),fill=mid,width=2)

    anchors = list(world['anchors'].values())
    feature_points = []
    for _ in range(11500):
        x,y = rng.randrange(55,W-55),rng.randrange(65,H-30)
        if not ip[x,y] or road_mask.getpixel((x,y)) or any((x-a)**2+(y-b)**2 < 43**2 for a,b in anchors):
            continue
        n = dp[x//2,y//2]
        density = sin(x/68+sin(y/91)) + sin(y/72-x/124) + sin((x+y)/57)*.5
        if density > rng.uniform(-.45,2.25):
            feature_points.append((y,x,n,density))
    for y,x,n,density in sorted(feature_points):
        if n==0:
            pine(d,x,y,rng.randint(12,28),('#22362e','#3d5c46','#61826a'))
        elif n==1 and density>.7:
            crag(d,x,y,rng.randint(18,47),('#3c4658','#728292','#c3cbca'))
        elif n==2 and density>.8:
            crag(d,x,y,rng.randint(11,26),('#322a44','#655473','#b197bc'))
        elif n==3 and density>.9:
            crag(d,x,y,rng.randint(15,35),('#493137','#795349','#a97860'))
        elif n==4:
            pine(d,x,y,rng.randint(9,20),('#222d42','#465772','#697591'))

    for y in range(0,H,CHUNK):
        for x in range(0,W,CHUNK):
            ground.crop((x,y,x+CHUNK,y+CHUNK)).save(out/f'land-{x//CHUNK}-{y//CHUNK}.webp', quality=89, method=5)

    ground.resize((1024,640), Image.Resampling.NEAREST).save(out/'overview.webp', quality=89, method=5)

    # Each cover is an opaque pixel cloud bank over its district, with ragged fringe.
    # At runtime the renderer cross-fades the cover using persisted discovery.
    coastal_fog = coast.resize((W//4,H//4), Image.Resampling.NEAREST).filter(ImageFilter.MaxFilter(13))
    shore_fog = coastal_fog.filter(ImageFilter.MaxFilter(19))
    for n in range(1,len(biomes)):
        clouds = Image.new('RGBA',(W//4,H//4))
        cover = district.resize(clouds.size,Image.Resampling.NEAREST).point(lambda v: 255 if v==n else 0)
        edge = cover.filter(ImageFilter.MaxFilter(9))
        pixels = clouds.load()
        ep = edge.load()
        for y in range(clouds.height):
            for x in range(clouds.width):
                if not ep[x,y] or not shore_fog.getpixel((x,y)): continue
                wave = sin(x/6+sin(y/11)*1.9) + sin(y/4.5-x/25) + sin((x+y)/11)
                thickness = (cover.getpixel((x,y)) > 0) or wave > .64
                if thickness and (coastal_fog.getpixel((x,y)) or wave > .65):
                    value = round(wave*1.1)*7
                    pixels[x,y] = (*shade((104,108,131),value),255 if coastal_fog.getpixel((x,y)) and cover.getpixel((x,y)) else 190)
        clouds.save(out/f'fog-{n+1}.png', optimize=True)

# Sprite strip. All landmarks use a 48 px cell and one consistent oblique shadow.
sprites = ('camp','village','crypt','keep','observatory','citadel','warden','merchant','mage','smith','fisher','quest','bridge','shrine','wreck','portal','arena','beacon','peddler','harbormaster','ice-merchant','stargazer','mender','archivist')
atlas = Image.new('RGBA',(48*len(sprites),48))
for index,kind in enumerate(sprites):
    art = Image.new('RGBA',(48,48))
    a = ImageDraw.Draw(art)
    def rect(x,y,w,h,c): a.rectangle((x,y,x+w-1,y+h-1),fill=c)
    def poly(points,c): a.polygon(points,fill=c)
    def house(x,y,w,h,roof,wall):
        rect(x,y,w,h,'#252432')
        rect(x+1,y+2,w-3,h-3,wall)
        poly([(x-3,y+1),(x+w//2,y-9),(x+w+3,y+1),(x+w-1,y+4),(x-1,y+4)],'#302331')
        poly([(x-1,y),(x+w//2,y-8),(x+w,y),(x+w-2,y+2),(x+1,y+2)],roof)
        for t in range(3): a.line((x+3+t*2,y-t,x+w-4-t*2,y-t),fill='#ab7561')
        rect(x+w//2-2,y+h-6,4,6,'#332832')
        rect(x+3,y+6,3,3,'#e1b172')
    a.ellipse((4,36,44,45),fill='#141923a2')
    if kind=='camp':
        poly([(4,37),(16,15),(35,37)],'#352936')
        poly([(6,36),(17,17),(25,36)],'#ac8358')
        poly([(17,17),(34,36),(26,36)],'#70534b')
        poly([(13,36),(17,25),(22,36)],'#382838')
        rect(33,38,10,3,'#77504b')
        poly([(35,38),(33,34),(37,30),(38,24),(41,32),(43,35),(40,38)],'#e08c54')
        rect(37,34,3,4,'#ffe0a2')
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
    elif kind in ('warden','merchant','mage','smith','fisher','peddler','harbormaster','ice-merchant','stargazer','mender','archivist'):
        cloaks = {'warden':'#668263','merchant':'#99704f','mage':'#736397','smith':'#a26454','fisher':'#5f7c92',
                  'peddler':'#9a7354','harbormaster':'#788492','ice-merchant':'#899677',
                  'stargazer':'#6567a3','mender':'#876a70','archivist':'#7f618b'}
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
atlas.save(out/'landmarks.png',optimize=True)
