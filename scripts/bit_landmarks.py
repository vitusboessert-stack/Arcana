"""Arcana map art. Draw each sprite at 48 px, with flat material ramps."""
import json
from pathlib import Path
from PIL import Image, ImageColor, ImageDraw
from workshop_sprites import glacier_castle, workshop_sprite

INK = '#24232d'
SLATE = '#4d535f'
FACE = '#787a80'
EDGE = '#a4a39a'
GOLD = '#d4af6a'
WOOD = '#634838'


def scene(name):
    art=Image.new('RGBA',(48,48))
    d=ImageDraw.Draw(art)
    r,p,l=d.rectangle,d.polygon,d.line
    def footprint():
        p([(3,36),(35,34),(44,38),(32,41),(8,40)],fill='#292b356c')
    def masonry(x,y,w,h,top=FACE):
        r((x,y,x+w,y+h),fill=INK)
        r((x+1,y+1,x+w-1,y+h-1),fill=SLATE)
        r((x+1,y+1,x+w-1,y+2),fill=top)
        if h >= 4:
            r((x+1,y+3,x+2,y+h-1),fill=FACE)
    def house(x,y,w,h,roof,wall):
        r((x,y,x+w,y+h),fill=INK)
        r((x+1,y+3,x+w-2,y+h-1),fill=wall)
        r((x+w-3,y+3,x+w-1,y+h-1),fill=WOOD)
        p([(x-2,y+2),(x+5,y-7),(x+w-5,y-7),(x+w+2,y+2),
           (x+w-2,y+4),(x,y+4)],fill=INK)
        p([(x,y+1),(x+5,y-6),(x+w-5,y-6),(x+w-1,y+1),(x+w-4,y+2)],fill=roof)
        l((x+3,y,x+w-4,y),fill=wall)
        r((x+4,y+h-5,x+7,y+h-1),fill=INK)
        r((x+w-6,y+6,x+w-4,y+7),fill=GOLD)
    if name in ('scroll','coal','ledger','astrolabe'):
        p([(10,33),(37,32),(41,36),(33,39),(12,38)],fill='#292b356c')
    else:
        footprint()
    if name=='scroll':
        p([(11,19),(31,15),(36,17),(39,22),(35,27),(17,32),(11,29),(9,24)],fill=INK)
        p([(12,21),(32,17),(36,20),(34,24),(15,29),(12,27)],fill='#dec18e')
        p([(14,23),(33,19),(34,21),(17,26)],fill='#f0d7a0')
        r((10,23,14,28),fill='#aa8058')
        r((32,17,36,21),fill='#a98761')
        p([(21,21),(24,20),(27,26),(24,27)],fill='#665b74')
    elif name=='coal':
        p([(10,21),(16,16),(33,16),(38,21),(38,34),(33,37),(12,36),(9,33)],fill=INK)
        p([(12,21),(17,18),(32,18),(36,21),(32,25),(12,25)],fill='#9d7253')
        r((11,26,34,33),fill=WOOD)
        r((14,21,16,34),fill=SLATE)
        r((31,20,33,35),fill=SLATE)
        r((21,24,26,30),fill=INK)
        r((22,25,25,29),fill=GOLD)
        r((23,26,24,28),fill='#b0694b')
    elif name=='ledger':
        p([(9,23),(16,17),(27,16),(37,20),(39,31),(32,36),(12,35)],fill=INK)
        p([(12,23),(17,19),(27,18),(36,21),(35,29),(13,29)],fill='#756653')
        p([(13,29),(35,29),(34,33),(14,33)],fill='#d5bd8d')
        l((17,30,31,30),fill='#a78868')
        r((17,22,25,23),fill='#c4a46e')
        r((17,25,22,26),fill='#baa079')
        r((28,20,30,32),fill='#65737b')
    elif name=='astrolabe':
        p([(21,12),(30,12),(37,18),(37,28),(31,34),(21,34),(14,29),(14,19)],fill=INK)
        p([(22,14),(29,14),(35,19),(35,27),(30,32),(22,32),(16,28),(16,20)],fill='#9e8251')
        p([(22,17),(29,17),(32,21),(32,26),(29,29),(22,29),(19,26),(19,21)],fill='#34394b')
        l((19,27,31,19),fill='#e2bf72',width=2)
        r((24,20,26,27),fill=GOLD)
        r((24,33,27,37),fill=WOOD)
        r((20,37,32,38),fill='#756658')
    elif name=='beacon':
        # Storm lantern on a stepped sea stack, with a low keeper's house.
        p([(3,34),(8,27),(17,26),(24,30),(38,27),(44,35),(39,40),(12,41)],fill='#323d4d')
        p([(4,35),(11,32),(20,34),(27,31),(42,34),(38,37),(12,39)],fill='#547385')
        p([(12,34),(16,28),(29,25),(35,30),(34,37),(21,40)],fill=INK)
        p([(14,34),(18,29),(30,28),(33,33),(28,36),(17,37)],fill='#65737a')
        masonry(22,12,11,22,'#98a3a1')
        r((24,16,27,32),fill='#a59d89')
        r((25,22,29,25),fill='#544950')
        p([(19,13),(20,8),(25,4),(30,4),(36,9),(36,13)],fill=INK)
        p([(22,9),(26,5),(30,6),(34,9)],fill='#625160')
        r((23,10,32,14),fill='#d3a773')
        r((26,10,29,14),fill='#f4ddac')
        r((21,15,34,16),fill='#676975')
        r((8,28,18,34),fill='#867462')
        p([(6,28),(12,23),(17,24),(20,28)],fill='#4e4b59')
        r((11,30,13,32),fill='#cbb27f')
        l((5,36,9,36),fill='#9db9bc')
        l((36,36,41,36),fill='#9db9bc')
    elif name=='clearing':
        # Leave open space at the centre, with three broad crowns and exposed roots.
        p([(3,34),(11,27),(34,27),(44,34),(40,39),(28,42),(11,40)],fill='#525f3e')
        p([(7,34),(13,30),(28,30),(38,34),(34,39),(15,39)],fill='#878e54')
        for x,y,w in ((24,29,25),(11,35,17),(37,36,17)):
            p([(x-7,y),(x-3,y-4),(x-2,y-13),(x+3,y-12),(x+3,y-5),
               (x+8,y),(x+3,y),(x,y-2),(x-4,y+1)],fill='#493e32')
            l((x-2,y-1,x,y-6,x,y-12),fill='#856447',width=2)
            half=w//2
            top=y-21
            p([(x-half,top+9),(x-half+1,top+5),(x-6,top+5),(x-6,top+2),
               (x-2,top+2),(x-2,top),(x+5,top),(x+5,top+2),(x+half-2,top+2),
               (x+half-2,top+6),(x+half,top+6),(x+half,top+12),(x+5,top+12),
               (x+5,top+15),(x-4,top+15),(x-4,top+13),(x-half,top+13)],fill='#3a5137')
            p([(x-half+2,top+8),(x-5,top+4),(x,top+2),(x+5,top+2),
               (x+half-3,top+6),(x+half-3,top+9),(x+4,top+11),(x-6,top+11)],fill='#667d44')
            r((x-5,top+4,x+2,top+5),fill='#9a9e5d')
            r((x-7,top+6,x-3,top+7),fill='#86964f')
            r((x+3,top+7,x+7,top+8),fill='#84904d')
        p([(17,35),(21,33),(28,33),(31,36),(27,38),(19,38)],fill='#52594f')
        p([(20,34),(27,34),(29,36),(26,37),(20,36)],fill='#adb193')
        r((23,35,26,35),fill='#6f775d')
        r((20,40,22,40),fill='#a5a66b')
        r((30,38,32,38),fill='#98a063')
    elif name=='ferryman':
        p([(6,34),(11,26),(36,26),(42,33),(38,39),(10,40)],fill='#354651')
        p([(7,31),(11,28),(36,28),(39,31),(35,34),(9,35)],fill='#584c46')
        for x in (11,16,21,26,31,36):
            l((x,29,x-2,34),fill='#826e58')
            r((x,34,x+1,36),fill=INK)
        masonry(14,18,4,12)
        masonry(30,18,4,12)
        masonry(15,17,18,3)
        r((20,19,28,27),fill='#253139')
        r((14,23,16,26),fill='#aac1a0')
        r((32,23,34,26),fill='#aac1a0')
        p([(24,36),(32,35),(36,36),(32,38),(24,39),(21,37)],fill=INK)
        l((24,36,31,36,33,37),fill='#a28c68')
        l((8,38,16,38),fill='#758e8a')
    elif name=='cinder':
        house(8,24,15,13,'#84564b','#a87856')
        house(24,22,15,14,'#635761','#ad815f')
        house(15,31,12,8,'#875d50','#9f6b52')
        r((29,16,32,22),fill=SLATE)
        r((29,16,32,17),fill=FACE)
    elif name=='apex':
        masonry(10,30,28,9)
        masonry(18,13,13,23)
        p([(15,14),(22,7),(27,7),(34,13),(29,17),(18,17)],fill=INK)
        p([(18,13),(23,8),(26,8),(31,13),(26,15),(20,15)],fill='#837988')
        r((23,19,26,23),fill=INK)
        r((24,20,25,22),fill='#b1a6bf')
        r((23,29,26,35),fill=INK)
        l((13,37,32,37),fill=EDGE)
    elif name=='archive':
        # The surviving side of a roofless scriptorium exposes its records racks.
        p([(4,36),(9,20),(22,12),(39,19),(45,34),(35,40),(11,40)],fill='#352f40')
        p([(7,34),(12,23),(24,16),(39,23),(41,33),(33,38),(12,38)],fill='#756871')
        p([(9,25),(9,18),(14,18),(14,13),(20,13),(20,10),(30,10),(30,14),
           (39,17),(39,26),(35,28),(35,21),(29,17),(20,17),(13,22),(13,28)],fill='#aea08e')
        p([(15,24),(21,19),(30,20),(36,25),(31,32),(20,33),(14,29)],fill='#524752')
        for x,y in ((17,23),(27,21),(30,28)):
            r((x,y,x+7,y+4),fill='#3e3542')
            r((x+1,y+1,x+6,y+2),fill='#b58c60')
            r((x+2,y,x+3,y+1),fill='#dcc095')
            r((x+5,y+1,x+6,y+2),fill='#8f7060')
        p([(9,34),(14,28),(18,31),(16,35),(12,36)],fill='#ac9b86')
        p([(33,35),(38,30),(41,34),(39,37),(34,38)],fill='#918087')
        r((16,35,30,36),fill='#a7988a')
        r((13,38,33,39),fill='#9a8f81')
    elif name=='arch':
        p([(8,36),(14,32),(33,32),(39,36),(34,39),(10,39)],fill='#655f67')
        p([(12,35),(12,25),(16,17),(22,13),(24,18),(20,21),(17,27),(17,35)],fill=INK)
        p([(14,34),(14,25),(18,18),(22,15),(22,17),(18,21),(16,26),(16,34)],fill=FACE)
        p([(28,15),(34,20),(37,28),(37,35),(31,35),(31,27),(27,21)],fill=INK)
        l((29,17,33,21,35,28,35,34),fill=FACE,width=2)
        r((20,32,22,34),fill='#8b7b98')
    elif name in ('obsidian','eclipse'):
        # The citadel has a raised central keep. Eclipse is a lower crescent-front ruin.
        tall=name=='obsidian'
        masonry(7,25,34,13)
        masonry(18,13 if tall else 21,14,22 if tall else 14)
        for x in (7,34):
            masonry(x,20 if tall else 17,8,16 if tall else 19)
            for dx in ((0,3,6) if tall else (0,5)):
                r((x+dx,18 if tall else 15,x+dx+2,20 if tall else 17),fill=FACE)
        p([(19,37),(19,30),(22,27),(27,27),(30,30),(30,37)],fill=INK)
        r((23,30,25,35),fill='#594c51')
        if not tall:
            l((10,27,15,30,32,30,37,27),fill='#999083',width=2)
            r((17,24,20,25),fill='#a48460')
        else:
            r((23,17,25,21),fill=INK)
            l((12,38,35,38),fill='#656772')
    return art


def camp(style, cloth, kit, index):
    art=Image.new('RGBA',(48,48))
    d=ImageDraw.Draw(art)
    r,p,l=d.rectangle,d.polygon,d.line
    rgb=ImageColor.getrgb(cloth)
    dark=tuple(int(c*.65) for c in rgb)
    light=tuple(min(255,c+29) for c in rgb)
    p([(3,34),(32,33),(45,38),(32,42),(8,40)],fill='#30363066')
    if style==0:  # steep ridge
        outline=[(5,35),(16,14),(25,14),(36,34),(28,38)]
        roof=[(17,15),(24,15),(34,33),(26,35)]
        side=[(8,33),(17,17),(25,34)]
    elif style==1:  # lean-to
        outline=[(4,34),(11,18),(27,14),(37,31),(32,36),(10,37)]
        roof=[(11,19),(26,15),(35,30),(28,32),(9,34)]
        side=[(10,34),(27,31),(31,34),(12,36)]
    elif style==2:  # low winter wedge
        outline=[(4,34),(14,20),(22,17),(33,22),(38,35),(27,38)]
        roof=[(14,21),(22,18),(32,23),(36,34),(26,35)]
        side=[(7,33),(15,22),(25,34)]
    else:  # canvas canopy
        outline=[(6,34),(7,22),(14,16),(29,16),(37,23),(36,35)]
        roof=[(9,22),(15,17),(28,17),(35,23),(26,25)]
        side=[(8,25),(26,26),(26,34),(8,34)]
    lean = (index-28)%5-2
    lift = (index-28)//5%3
    def pitch(points):
        return [(x+lean if y<29 else x, y-lift if y<26 else y) for x,y in points]
    outline, roof, side = map(pitch, (outline, roof, side))
    p(outline,fill=INK);p(roof,fill=cloth);p(side,fill=dark)
    l(roof[:3],fill=light,width=2)
    if style!=3:
        p([(15,34),(18,26),(22,34)],fill=INK)
    else:
        r((12,26,22,33),fill=INK)
        r((8,28,9,35),fill=WOOD)
        r((26,27,27,35),fill=WOOD)
    # Seams, open flaps and offset guy lines make the canvas read as pitched cloth.
    for seam in range((index-28)%3+1):
        x = 25+seam*3+lean
        l((x,25,x+3,31),fill=dark,width=2)
    if style!=3:
        l((14,35,18+lean,25,23,35),fill=light,width=2)
        r((17,35,22,36),fill=WOOD)
    l((roof[0][0],roof[0][1]+4,4,36),fill='#aa9479')
    r((3,36,5,37),fill=WOOD)
    if kit==0:
        l((5,37,13,37),fill='#a48762',width=2)
        r((6,38,9,39),fill=WOOD)
    elif kit==1:
        r((6,32,11,37),fill=INK)
        r((7,33,10,36),fill='#a88858')
    elif kit==2:
        l((9,35,6,39),fill='#b3a78a')
        r((4,38,5,39),fill=FACE)
    else:
        r((29,31,32,35),fill=WOOD)
        r((30,32,31,34),fill=GOLD)
    r((36,36,42,38),fill=INK)
    r((37,35,41,36),fill='#a4714e')
    r((38,33,40,35),fill='#db9a59')
    r((39,34,40,35),fill='#f1cb85')
    return art


def write_bit_cells(atlas):
    manifest=Path(__file__).resolve().parents[1]/'src/world/bitLandmarks.json'
    data=json.loads(manifest.read_text())
    board=Image.new('RGBA',(384,96*(max(row[0] for group in ('camps','workshop') for row in data[group].values())//4+1)))
    board.paste(atlas,(0,0))
    names=('scroll','coal','ledger','astrolabe','beacon','ferryman','cinder','apex','archive','arch','obsidian','eclipse')
    art=[(index,scene(name)) for index,name in zip(range(16,28),names)]
    art.extend((index,camp(style,color,kit,index)) for index,style,color,kit in data['camps'].values())
    art.extend((index,workshop_sprite(family,variant)) for index,family,variant,_ in data['workshop'].values() if family != 'castle')
    source=Image.open(manifest.parents[1]/'assets/world/rebuild/overworld.webp').convert('RGBA')
    glacier=source.crop((96,96,192,192))
    for index,family,variant,_ in data['workshop'].values():
        if family == 'castle':
            art.append((index,glacier_castle(glacier,variant)))
    art.extend([(3,scene('clearing')), (8,workshop_sprite('scroll',0)), (11,workshop_sprite('chest',0))])
    for index,sprite in art:
        board.paste(sprite.resize((96,96),Image.Resampling.NEAREST),(index%4*96,index//4*96))
    return board


def scenery(name, biome):
    """Small objects share the landmark pixel grid and use regional accents."""
    from overworld_style import tree

    bases=('#748651','#8a9b91','#777188','#8b705c','#647c6a',
           '#8b9865','#777470','#a58b5e','#6e8d53','#7b8294')
    base=bases[biome]
    art=Image.new('RGBA',(30,24))
    d=ImageDraw.Draw(art)
    r,p,l=d.rectangle,d.polygon,d.line
    if name in ('wood','winter'):
        for x,y,size in ((0,6,14),(8,1,16),(15,8,14)):
            source=tree('snow-pine' if name=='winter' else 'broadleaf')
            art.alpha_composite(source.resize((size*5//6,size),Image.Resampling.NEAREST),(x,y))
        return art
    p([(3,19),(23,18),(27,21),(21,23),(6,23)],fill='#32363060')
    if name=='bush':
        for x,y,w in ((4,18,8),(10,15,12),(19,18,8)):
            p([(x,y),(x+2,y-3),(x+w-2,y-3),(x+w,y),(x+w-2,y+2),(x+1,y+2)],fill=base)
            l((x+2,y-2,x+w-3,y-2),fill='#a3a981')
    elif name in ('ruin','shrine','totem'):
        r((6,16,24,20),fill=SLATE)
        r((7,16,23,17),fill=EDGE)
        if name=='ruin':
            r((7,9,10,16),fill=INK);r((8,9,10,13),fill=FACE)
            r((18,10,22,17),fill=INK);r((19,10,21,15),fill=FACE)
            r((12,14,16,17),fill=base)
        elif name=='shrine':
            face,edge,rune=(
                ('#777f68','#a3ac88','#c5cb91'), ('#677c88','#c1d0d5','#b4d7e0'),
                ('#555365','#858398','#a4a0be'), ('#42454a','#74716b','#c69469'),
                ('#516656','#829477','#b0c39b'), ('#587270','#91a79b','#a5c1b6'),
                ('#454850','#7a7b80','#a4a0b7'), ('#897151','#b49a70','#ded099'),
                ('#5b6d50','#86987b','#bed293'), ('#5d677c','#9ba4b5','#b6bdd5')
            )[biome]
            p([(10,17),(10,11),(13,6),(17,5),(21,8),(22,17)],fill=INK)
            p([(11,16),(12,10),(14,7),(17,6),(20,9),(20,16)],fill=face)
            l((12,10,14,7,17,6),fill=edge)
            l((14,14,16,10,18,12,16,14),fill=rune)
            r((9,17,23,18),fill=face)
        else:
            p([(13,17),(12,7),(15,4),(18,8),(18,17)],fill=INK)
            l((14,8,14,16),fill=FACE)
            r((15,9,16,11),fill=base)
    elif name in ('stones','crystal'):
        for x,y,w in ((7,19,5),(14,17,7),(22,20,4)):
            p([(x-w,y),(x-2,y-5),(x+2,y-4),(x+w,y),(x+1,y+1)],fill=SLATE)
            l((x-w+2,y-1,x-1,y-4),fill=EDGE)
        if name=='crystal':
            p([(11,17),(13,9),(16,7),(19,10),(19,17)],fill='#5b5269')
            l((14,15,16,9,17,12),fill='#a295a4')
    elif name=='stump':
        p([(7,20),(11,18),(12,11),(18,10),(19,18),(23,21),(16,22)],fill=WOOD)
        r((12,10,17,12),fill='#a68b66')
        r((14,10,16,11),fill='#705747')
        r((18,18,22,19),fill=base)
    elif name=='reed':
        for x,y in ((8,20),(14,18),(17,21),(23,19)):
            l((x,y,x-1,y-5),fill='#68774d')
            l((x,y,x+2,y-6),fill=base)
            r((x+1,y-7,x+2,y-6),fill='#a3905e')
    elif name=='crack':
        trace=((2,16),(7,16),(9,14),(14,14),(16,17),(21,17),(22,15),(26,15))
        l(trace,fill='#453f4b')
        l([(x,y+1) for x,y in trace[1:]],fill=base)
        l((14,14,15,12,19,11,20,9),fill='#453f4b')
        if biome in (3,6):
            l((10,14,14,14,16,16),fill='#ab705a' if biome==3 else '#746078')
    elif name=='roots':
        l((4,19,12,17,14,13,16,18,24,20),fill='#655145',width=2)
        r((12,10,17,15),fill='#6f5b48')
        r((12,10,17,11),fill='#a88e6c')
        r((7,16,9,17),fill=base)
        r((22,17,24,18),fill=base)
    elif name=='drift':
        p([(3,20),(9,16),(15,15),(20,17),(27,18),(22,21),(10,22)],fill='#93a9be')
        l((7,19,12,17,16,17,20,19),fill='#dce6e9',width=2)
        d.point((24,17),fill='#cbdce8')
    elif name=='garden':
        p([(4,17),(11,13),(24,15),(26,20),(19,23),(5,22)],fill='#8b7854')
        for x,y in ((8,17),(13,16),(19,17),(10,20),(16,21),(21,20)):
            r((x,y,x+2,y+1),fill=base)
            d.point((x+1,y-1),fill='#acaa6b')
    return art
