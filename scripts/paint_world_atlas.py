"""Rebuild Arcana's world textures. Run with Python 3 and Pillow from the repo root."""
import json
from pathlib import Path
from math import hypot, sin, tau
from random import Random
from PIL import Image, ImageChops, ImageColor, ImageDraw, ImageFilter

from shattered_gate_art import NPC_IDS, character, gate

import sys
root = Path(__file__).resolve().parents[1]
world = json.loads((root / 'src/world/geography.json').read_text())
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
            current = round(2.4*sin(3*ax+sin(2*ay))+1.9*sin(6*ay-ax)+2.1*sin(3*ay+4*ax))
            crest = 4 if sin(17*ay+sin(5*ax)*.6)>.87 and sin(19*ax+5*ay)>.29 else 0
            op[x,y]=(22+current+crest,38+current+crest,54+current+crest)
    ocean.resize((OCEAN_SIZE,OCEAN_SIZE),Image.Resampling.NEAREST).save(out/'ocean.webp', lossless=True,method=4)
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

    texture_path = out/'art/terrain.webp'
    terrain = Image.open(texture_path).convert('RGB').load() if texture_path.exists() else None
    texture_cells = {0:(128,0), 1:(0,128), 2:(0,0), 3:(128,128)}

    def ground_sample(x, y, biome, color, strength):
        if terrain is None or biome not in texture_cells:
            return color
        col,row = texture_cells[biome]
        tx,ty = x%256,y%256
        # Mirrored addressing keeps both sides of each texture repeat continuous.
        texel = terrain[col+min(tx,255-tx),row+min(ty,255-ty)]
        return mix(color,texel,strength)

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
                blend = .48 if ip[X,Y] else .15
                surface = mix(ground_sample(X,Y,n,base,blend),
                              ground_sample(X,Y,weights[1][1],base,blend),transition)
                gp[x,y] = shade(surface, round(local)*3+detail)
            else:
                water = op[x % ocean.width,y % ocean.height]
                gp[x,y] = mix(water,(43,75,82),.58) if cp[X,Y] else water

    ground = ground.resize((W,H), Image.Resampling.NEAREST)
    d = ImageDraw.Draw(ground)
    for _ in range(25000):
        x,y = rng.randrange(W-12),rng.randrange(H)
        biome = dp[x//2,y//2]
        base = ground.getpixel((x,y))
        if not lp[x,y]:
            if cp[x,y] and rng.random() < .46:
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
    for _ in range(42000):
        x,y = rng.randrange(55,W-55),rng.randrange(65,H-30)
        if not ip[x,y] or road_mask.getpixel((x,y)) or any((x-a)**2+(y-b)**2 < 43**2 for a,b in anchors):
            continue
        n = dp[x//2,y//2]
        density = sin(x/68+sin(y/91)) + sin(y/72-x/124) + sin((x+y)/57)*.5
        if density > rng.uniform(-.45,2.25):
            feature_points.append((y,x,n,density))
    # Leave room for the authored atlas scenes on the old geometry. Keep
    # consuming the same random values so scenery outside these clearings stays put.
    for y,x,n,density in sorted(feature_points):
        escape = ((1080,379,137),(475,690,96),(643,402,102))
        staged = any((x-a)**2+(y-b)**2 < r*r for a,b,r in escape)
        if n==0 and rng.random() < .68:
            height = rng.randint(12,28)
            if not staged:
                pine(d,x,y,height,('#22362e','#3d5c46','#61826a'))
        elif n==1 and density>.7:
            height = rng.randint(18,47)
            if not staged:
                crag(d,x,y,height,('#3c4658','#728292','#c3cbca'))
        elif n==2 and density>.8:
            height = rng.randint(11,26)
            if not staged and all((x-a)**2+(y-b)**2 >= 27**2 for a,b in ((1060,328),(1159,392),(1010,428))):
                crag(d,x,y,height,('#322a44','#655473','#b197bc'))
        elif n==3 and density>.9:
            crag(d,x,y,rng.randint(15,35),('#493137','#795349','#a97860'))
        elif n==4:
            pine(d,x,y,rng.randint(9,20),('#222d42','#465772','#697591'))

        elif n in (5,8):
            # Layered canopies and palms break up the pine silhouettes of Eldoria.
            trunk = rng.randint(8,21)
            d.line((x,y,x+2,y-trunk),fill='#62554b',width=3)
            if n==5:
                for dx,dy in ((-9,-3),(-7,1),(6,-3),(8,1),(1,-7)):
                    d.line((x+1,y-trunk,x+dx,y-trunk+dy),fill='#354d41',width=3)
                    d.line((x+1,y-trunk-1,x+dx,y-trunk+dy-1),fill='#91a273',width=1)
            else:
                d.ellipse((x-10,y-trunk-8,x+13,y-trunk+5),fill='#2a453a')
                d.ellipse((x-9,y-trunk-9,x+9,y-trunk+2),fill='#648559')
                d.ellipse((x-8,y-trunk-10,x+1,y-trunk-2),fill='#879d65')
        elif n in (6,7,9) and density > .8:
            palettes = {6:('#3a3042','#726173','#988595'),7:('#795541','#a97c4d','#d5aa72'),9:('#313948','#65748f','#abb8d2')}
            crag(d,x,y,rng.randint(12,38),palettes[n])
        elif rng.random() < .3:
            d.ellipse((x-2,y-2,x+4,y+1),fill=colors[n][1])
            d.point((x,y-2),fill=colors[n][3])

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

    for x,y in world.get('falls',[]):
        d.polygon([(x-26,y+4),(x-16,y-13),(x+18,y-16),(x+28,y-7),(x+21,y+12),(x+6,y+19),(x-16,y+16)],fill='#323d4b')
        d.polygon([(x-22,y+3),(x-17,y-11),(x+18,y-14),(x+25,y-7),(x+8,y-2),(x-3,y-3)],fill='#62716f')
        d.polygon([(x-14,y-10),(x+12,y-11),(x+14,y-6),(x+6,y-2),(x+5,y+7),(x+12,y+13),(x-12,y+15),(x-16,y+9),(x-8,y+5),(x-7,y-3)],fill='#668b98')
        for dx in (-7,-3,1,5,8):
            d.line((x+dx,y-7,x+dx-2,y+7),fill='#a2c2bf',width=2)
        d.line((x-11,y+9,x-8,y+10,x+6,y+10,x+13,y+12),fill='#d1dfcc',width=2)
        d.line((x-14,y+13,x-5,y+14,x+11,y+13),fill='#8caaa9')

    for y in range(0,H,CHUNK):
        for x in range(0,W,CHUNK):
            ground.crop((x,y,x+CHUNK,y+CHUNK)).save(out/f'land-{x//CHUNK}-{y//CHUNK}.webp', quality=89, method=3)

    ground.resize((W//2,H//2), Image.Resampling.NEAREST).save(out/'overview.webp', quality=89, method=3)

    # Each cover is an opaque pixel cloud bank over its district, with ragged fringe.
    # At runtime the renderer cross-fades the cover using persisted discovery.
    coastal_fog = coast.resize((W//4,H//4), Image.Resampling.NEAREST).filter(ImageFilter.MaxFilter(13))
    shore_fog = coastal_fog.filter(ImageFilter.MaxFilter(19))
    fog_bounds = {}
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
        bounds = clouds.getbbox()
        fog_bounds[biomes[n]['id']] = [v*4 for v in bounds]
        clouds.crop(bounds).save(out/f'fog-{n+1}.png', optimize=True)
    (root/'src/world/fogBounds.json').write_text(json.dumps(fog_bounds,indent=2)+'\n')

# Sprite strip. All landmarks use a 48 px cell and one consistent oblique shadow.
sprites = ('camp','village','crypt','keep','observatory','citadel','warden','merchant','mage','smith','fisher','quest','bridge','shrine','wreck','portal','arena','beacon','peddler','harbormaster','ice-merchant','stargazer','mender','archivist','reef-harbor','coral-temple','reef-arena','bell-tower','cloister','cathedral','oasis-bazaar','sand-vault','sun-temple','tree-market','terrace','root-sanctum','sky-dock','orrery','zenith','sloop','junk','caravan','herbalist','templar','pirate','astronomer')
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
    elif kind in ('warden','merchant','mage','smith','fisher','peddler','harbormaster','ice-merchant','stargazer','mender','archivist','reef-harbor','coral-temple','reef-arena','bell-tower','cloister','cathedral','oasis-bazaar','sand-vault','sun-temple','tree-market','terrace','root-sanctum','sky-dock','orrery','zenith','sloop','junk','caravan','herbalist','templar','pirate','astronomer'):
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
    if name in ('village','reef-harbor','tree-market','oasis-bazaar','sky-dock','keep','citadel','cathedral','terrace','sun-temple'):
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

# Individually fitted accessories and garment silhouettes, assembled from the sprite poses.
profiles = json.loads((root/'src/world/npcProfiles.json').read_text())
portraits = Image.new('RGBA',(64*len(profiles),64))
world_people = Image.new('RGBA',(64*len(profiles),64))
for i,(name,profile) in enumerate(profiles.items()):
    n = sprites.index(profile['base'])
    person = atlas.crop((48*n,0,48*(n+1),48)).resize((64,64),Image.Resampling.NEAREST)
    brush = ImageDraw.Draw(person)
    c = profile['color']
    cut = profile['cut']
    if cut == 'mantle':
        brush.polygon([(19,40),(22,38),(32,42),(40,37),(46,42),(46,48),(39,45),(34,48),(28,44),(18,45)],fill=c)
    elif cut == 'cap':
        brush.polygon([(21,24),(21,20),(26,16),(40,19),(45,24),(43,27),(20,26)],fill=c)
        brush.line((24,23,41,23),fill='#e8ca9d',width=2)
    elif cut == 'hood':
        brush.polygon([(16,36),(17,26),(24,17),(39,18),(43,28),(42,39),(38,36),(37,26),(24,26),(22,38)],fill=c)
    elif cut == 'pack':
        brush.polygon([(10,49),(11,37),(14,32),(23,34),(25,49),(22,54),(13,54)],fill='#4c3844')
        brush.rectangle((14,38,21,49),fill=c)
        brush.line((15,38,20,38),fill='#d5bc8e',width=2)
    elif cut == 'braid':
        brush.polygon([(36,28),(42,27),(43,39),(40,45),(38,45),(38,37),(36,34)],fill=c)
        for y in (30,34,38): brush.line((39,y,41,y),fill='#b5a190')
    elif cut == 'satchel':
        brush.line((23,38,39,48),fill='#dfba89',width=2)
        brush.rectangle((36,43,45,51),fill='#513c3e')
        brush.rectangle((38,44,43,47),fill=c)
    elif cut == 'collar':
        brush.polygon([(19,40),(20,36),(27,38),(31,42),(37,38),(44,35),(45,41),(35,46),(26,45)],fill=c)
        brush.rectangle((30,41,33,44),fill='#e2bc84')
    else:
        brush.polygon([(18,39),(21,33),(28,35),(36,40),(44,38),(44,43),(35,45),(27,41),(20,44)],fill=c)
    # A different clasp or tool within each silhouette family.
    token = profile['token']
    if token == 0: brush.rectangle((23,43,25,46),fill='#e2bd82')
    elif token == 1: brush.line((43,37,48,33),fill='#b8adab',width=2)
    elif token == 2: brush.rectangle((40,27,42,30),fill='#c0b9a1')
    elif token == 3: brush.rectangle((14,46,16,48),fill='#dac4a6')
    else: brush.line((24,47,30,47),fill='#c4967f',width=2)
    world_people.alpha_composite(character(name) if name in NPC_IDS else person,(i*64,0))
    portrait = character(name, portrait=True) if name in NPC_IDS else person.crop((12,12,52,52)).resize((64,64),Image.Resampling.NEAREST)
    portraits.alpha_composite(portrait,(i*64,0))
portraits.save(out/'npc-portraits.png',optimize=True)
world_people.save(out/'npc-world.png',optimize=True)
