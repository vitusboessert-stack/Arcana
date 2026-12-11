"""Native pixel clusters for the landmark families shared by the world atlas."""
from PIL import Image, ImageDraw

INK = '#24232c'
METAL = ('#46505b', '#697783', '#a8b1ab')
PAPER = ('#8e653e', '#c29758', '#e7ca85', '#f4dfa0')


def workshop_sprite(family, variant):
    art = Image.new('RGBA', (48, 48))
    d = ImageDraw.Draw(art)
    r, p, l = d.rectangle, d.polygon, d.line
    r((8, 36, 39, 38), fill='#25263166')
    if family == 'scroll':
        if variant % 3 == 0:
            p([(9,17),(14,12),(21,12),(39,29),(39,34),(34,39),(28,38),(9,22)], fill=INK)
            p([(11,18),(15,14),(20,14),(37,30),(37,33),(33,37),(29,36),(11,21)], fill=PAPER[2])
            l((14,21,30,36), fill=PAPER[1], width=3)
            r((13,16,19,21), fill=PAPER[0])
            r((14,17,17,19), fill=PAPER[3])
            l((23,29,30,22), fill=('#9c4044','#575c91','#688551')[variant//3], width=4)
            l((25,29,27+variant//3,34), fill='#b4504b', width=2)
            if variant == 3:
                r((24,26,28,30), fill='#403557')
                r((25,27,27,28), fill='#c2abc6')
            elif variant == 6:
                l((22,28,29,21), fill='#bdab75', width=2)
                r((33,33,36,35), fill=PAPER[0])
        elif variant % 3 == 1:
            p([(9,16),(13,12),(32,13),(37,16),(33,30),(37,34),(34,38),(13,37),(8,32),(13,20)], fill=INK)
            p([(12,17),(32,15),(35,17),(30,31),(34,35),(13,35),(10,32),(15,20)], fill=PAPER[2])
            r((14,15,32,17), fill=PAPER[3])
            l((17,23,28,23), fill=PAPER[0], width=2)
            l((16,27,24,27), fill=PAPER[1], width=2)
            if variant == 1:
                r((26,28,31,34), fill='#9a4146')
                r((27,29,29,30), fill='#d77065')
            elif variant == 4:
                p([(29,17),(25,23),(28,25),(24,30),(26,25),(23,23)], fill='#63534b')
            else:
                r((24,26,28,35), fill='#416c7a')
                r((25,27,27,28), fill='#8eafad')
        else:
            p([(12,13),(28,11),(36,17),(36,34),(31,38),(12,36),(9,31)], fill=INK)
            p([(14,15),(28,13),(34,18),(34,32),(29,36),(13,34),(11,30)], fill=PAPER[1])
            p([(15,16),(27,14),(31,20),(30,31),(14,31)], fill=PAPER[2])
            r((12,31,29,33), fill=PAPER[3])
            mark = ('#4a696e','#765287','#934c47')[variant//3]
            l(((19,20),(24,17),(28,22),(23,26),(19,20)), fill=mark, width=2)
            r((22,21,24,23), fill=mark)
    elif family == 'chest':
        left, right, top, seam = [(8,38,19,27),(10,39,18,26),(8,40,17,26),
                                  (9,39,16,27),(7,39,20,27),(10,37,15,25)][variant]
        rim, light = [('#857465','#b69a76'),('#667582','#b2b9bc'),('#a8773b','#edc46f'),
                      ('#534b61','#8b8096'),('#737c58','#c2ad78'),('#9b6a43','#e2b87b')][variant]
        p([(left,top+4),(left+4,top),(right-5,top),(right,top+5),
           (right,35),(right-3,39),(left,39)], fill=INK)
        r((left+2,seam+2,right-3,36), fill='#654539' if variant != 3 else '#453947')
        p([(left+2,top+5),(left+5,top+2),(right-6,top+2),(right-3,top+6),
           (right-3,seam-1),(left+2,seam-1)], fill='#a6754e' if variant != 3 else '#635063')
        r((left+5,top+2,right-7,top+3), fill=light)
        for x in range(left+8,right-4,5):
            r((x,seam+3,x,35), fill='#42313a')
        for x in (left+3,right-7):
            r((x,top+4,x+2,36), fill=rim)
            r((x,top+5,x+1,seam-1), fill=light)
        if variant in (1,2,5):
            r((left+2,35,right-3,37), fill=rim)
        x = (left+right)//2
        r((x-3,seam-2,x+3,seam+5), fill=INK)
        r((x-2,seam-1,x+2,seam+3), fill=light)
        r((x,seam+1,x+1,seam+2), fill=INK)
        if variant in (2,4,5):
            r((left-2,seam+1,left,seam+5), fill=rim)
            r((right,seam+1,right+2,seam+5), fill=rim)
    elif family == 'rune':
        color = ['#a8b986','#83b6bd','#8f9ab9','#bfaa84'][variant % 4]
        if variant % 4 == 0:
            stone = [(11,35),(12,22),(19,12),(27,12),(33,17),(36,35)]
        elif variant % 4 == 1:
            stone = [(8,35),(11,27),(17,26),(19,17),(26,14),(30,20),(30,28),(38,29),(40,35)]
        elif variant % 4 == 2:
            stone = [(9,35),(10,27),(16,20),(31,20),(38,26),(39,35)]
        else:
            stone = [(13,35),(16,13),(21,9),(31,12),(33,35)]
        p(stone,fill=INK)
        p([(x+1 if x<24 else x-1,y+1 if y<30 else y-1) for x,y in stone], fill=METAL[1])
        l(stone[1:-1],fill=METAL[2],width=2)
        r((16,33,32,35),fill=METAL[0])
        glyphs=[[(20,28),(20,21),(24,18),(28,21),(28,28)],[(19,26),(25,21),(29,26),(25,29),(19,26)],
                [(19,27),(26,23),(31,27),(26,31),(19,27)],[(21,17),(28,17),(24,23),(28,26),(21,26)]]
        l(glyphs[variant%4],fill=color,width=2)
        r((22,25,24,27),fill=color)
        if variant >= 4:
            r((6,32,11,36),fill=METAL[0])
            r((34,30,39,35),fill=METAL[0])
            r((36,30,38,31),fill=color)
    elif family == 'market':
        p([(3,34),(12,26),(40,25),(46,35),(36,41),(10,40)],fill='#8b785d')
        if variant==0:
            # Market square, two awnings, a well and produce crates.
            for x,y,cloth in ((7,19,'#9b6158'),(30,21,'#718663')):
                r((x,y+3,x+10,y+13),fill='#5a4839')
                p([(x-2,y+5),(x+1,y),(x+9,y),(x+12,y+5)],fill=cloth)
                r((x+3,y,x+4,y+5),fill='#d1b58c')
                r((x+8,y,x+9,y+5),fill='#d1b58c')
                r((x+2,y+8,x+9,y+9),fill='#b68b5c')
            r((17,30,27,36),fill=METAL[0])
            r((18,30,26,32),fill=METAL[2])
            r((20,31,24,33),fill='#466878')
            r((32,32,36,35),fill='#be9460')
        else:
            # Painted boathouse above a jointed timber landing.
            p([(3,34),(16,31),(42,34),(45,38),(33,42),(7,40)],fill='#507780')
            r((17,30,32,40),fill=INK)
            r((19,30,30,40),fill='#9d7c58')
            for y in range(31,40,2):
                r((19,y,30,y),fill='#75583f')
            r((15,18,32,30),fill='#917258')
            p([(12,21),(20,13),(30,14),(36,21)],fill='#7c504b')
            l((14,20,20,15,28,15),fill='#b07661',width=2)
            r((21,22,25,29),fill=INK)
            r((16,24,18,26),fill='#cdb782')
            r((34,33,38,34),fill='#a8bbb3')
        r((12,36,15,38),fill='#74604a')
    elif family == 'remains':
        face=('#847e6b','#97acb9','#837589','#756960','#75887d')[variant]
        p([(4,35),(12,25),(30,20),(43,32),(39,39),(11,40)],fill='#35333a')
        for x,y,w,h in (
            ((7,33,7,9),(29,30,7,11),(18,35,12,4)),
            ((8,33,8,4),(24,30,5,16),(32,34,8,4)),
            ((7,34,6,9),(20,25,7,10),(33,32,7,12)),
            ((7,33,12,9),(25,32,13,10),(20,36,6,4)),
            ((8,34,5,8),(20,32,6,8),(31,31,5,8)),
        )[variant]:
            r((x,y-h,x+w,y),fill=INK)
            r((x+1,y-h+1,x+w-1,y-1),fill=face)
            l((x+1,y-h+1,x+w-1,y-h+1),fill=METAL[2])
            r((x+w-2,y-2,x+w,y),fill=METAL[0])
        if variant==3:
            r((10,29,14,32),fill=INK)
            r((29,27,33,31),fill=INK)
        elif variant==4:
            l((7,38,40,34),fill='#557779',width=2)
        else:
            l((11,37,35,35),fill=face)
    elif family == 'coastal-ruins':
        stone,trim = [('#756b79','#a293a1'),('#807264','#b19c84'),('#5c6872','#8a9592')][variant]
        p([(3,35),(11,25),(30,22),(45,32),(40,39),(13,42)],fill='#494652')
        if variant==0:
            walls = [(7,23,11,34),(12,19,21,24),(24,17,31,22),(33,22,38,30),(32,34,41,38),(10,35,20,39)]
        elif variant==1:
            walls = [(5,28,12,35),(10,25,33,28),(31,28,36,36),(13,35,28,39),(18,15,22,27),(27,17,31,26)]
            p([(13,29),(30,29),(30,34),(13,34)],fill='#5e7375')
        else:
            walls = [(6,29,16,34),(14,24,24,30),(22,18,28,25),(27,22,32,28),(30,30,40,34),(34,34,39,39)]
            p([(23,35),(36,31),(46,33),(43,38),(34,41)],fill='#4c6a78')
            l((33,37,42,35),fill='#86a19b')
        for x,y,ex,ey in walls:
            r((x,y,ex,ey),fill=INK)
            r((x+1,y+1,ex-1,ey-1),fill=stone)
            l((x+1,y+1,ex-1,y+1),fill=trim)
            r((ex-2,ey-2,ex,ey),fill=METAL[0])
        for x,y in ((17,29),(24,33),(40,29),(11,38)):
            r((x,y,x+2,y+1),fill=trim)
    elif family == 'bridge':
        p([(3,29),(11,24),(36,24),(44,28),(44,33),(34,39),(7,39),(3,35)],fill=INK)
        p([(5,29),(12,26),(35,26),(41,28),(34,32),(7,32)],fill='#aab0a0')
        p([(7,33),(35,33),(42,29),(42,32),(34,38),(7,38)],fill='#717a78')
        for x in (11,22,32):
            r((x,33,x+4,36),fill='#41444a')
        for x in (8,15,22,29,36):
            r((x,25,x+2,27),fill='#bbc0ac')
    elif family == 'reef':
        rock=('#61756f','#65777a','#758274','#526771')[variant]
        p([(2,32),(8,25),(17,26),(24,22),(35,24),(45,32),(42,37),(31,39),(10,38)],fill='#365f6e')
        p([(5,31),(11,27),(22,28),(33,25),(42,31),(40,34),(28,36),(12,36)],fill='#6b9b9d')
        for x,y,w,h in (
            ((8,33,12,10),(28,32,13,16),(23,35,9,7)),
            ((6,34,11,7),(16,30,13,9),(31,36,12,7)),
            ((6,33,12,9),(19,29,12,16),(32,34,12,11)),
            ((8,35,12,13),(22,33,14,10),(32,29,11,8)),
        )[variant]:
            p([(x,y),(x+1,y-h+5),(x+5,y-h),(x+w-4,y-h+2),(x+w,y-2),(x+w-2,y+2)],fill=INK)
            p([(x+2,y-2),(x+3,y-h+5),(x+5,y-h+2),(x+w-5,y-h+3),(x+w-3,y-2)],fill=rock)
            l((x+3,y-h+5,x+5,y-h+2,x+w-5,y-h+3),fill='#a4aa91')
        if variant in (0,2):
            r((27,17,30,28),fill='#9d9c84')
            r((25,16,31,17),fill='#b9b39a')
            r((26,26,32,28),fill='#788481')
        if variant==1:
            l((19,22,29,28,34,29),fill='#a89d81',width=2)
            for x in (22,25,28):
                l((x,22,x+1,28),fill='#c4b197')
        if variant==3:
            r((15,18,20,25),fill='#91bac0')
            r((17,17,18,24),fill='#c4d2b8')
        for x,y in ((5,34),(20,36),(35,35),(40,31)):
            r((x,y,x+3,y),fill='#a1bec0')
    else:
        fort = variant not in (0,2,4,9)
        wall = ['#777e83','#535662','#879ba6','#646e73','#756c67',
                '#544f61','#727c91','#4f676a','#707587','#777364'][variant]
        left, right = (5,34) if fort else (10,30)
        base = 37
        def tower(x, y, w):
            r((x,y+3,x+w,base),fill=INK)
            r((x+1,y+4,x+w-1,base-1),fill=wall)
            r((x+w-3,y+5,x+w-1,base-1),fill=METAL[0])
            r((x-1,y+2,x+w+1,y+5),fill=INK)
            r((x,y+3,x+w,y+5),fill=wall)
            for bx in range(x-1,x+w,4):
                r((bx,y,bx+2,y+3),fill=INK)
                r((bx+1,y+1,bx+2,y+3),fill=wall)
            r((x+w//2-1,y+9,x+w//2,y+13),fill=INK)
            r((x+1,y+6,x+2,y+7),fill=METAL[2])
        rear_x,rear_y,rear_w=[(18,10,12),(15,11,17),(18,11,12),(21,7,10),(18,11,12),
                             (16,13,16),(18,8,13),(12,14,19),(20,10,11),(18,10,12)][variant]
        tower(rear_x,rear_y,rear_w)
        r((left+3,24,right+5,37),fill=INK)
        r((left+4,26,right+4,35),fill=wall)
        for x in range(left+8,right+2,5):
            r((x,22,x+2,25),fill=wall)
        if fort:
            tower(left,15+variant%4,9)
            tower(right,13+(variant*2)%7,8)
        else:
            tower(left,20,9)
            r((32,28,38,36),fill=wall)
        p([(20,37),(20,31),(23,28),(27,28),(30,31),(30,37)],fill=INK)
        r((23,31,27,36),fill='#695549')
        r((25,31,25,36),fill=INK)
        if variant in (1,5,7):
            r((9,34,18,39),fill=METAL[0])
            r((30,34,38,39),fill=METAL[0])
            r((10,34,17,35),fill=wall)
            r((31,34,37,35),fill=wall)
        if variant in (0,3,7):
            r((25,5,25,12),fill=METAL[0])
            r((26,5,32,8),fill=('#a0784b' if variant == 0 else '#657d78'))
        elif variant in (2,4,9):
            r((31,31,38,33),fill=METAL[2])
            r((33,33,36,36),fill=INK)
        elif variant in (5,6,8):
            r((12,23,14,30),fill='#756178')
            r((34,23,36,30),fill='#756178')
        r((19,38,31,39),fill=METAL[0])
        r((21,38,29,38),fill=METAL[1])
    return art


def glacier_castle(source, material):
    """Reuse the Glacier Spire geometry and swap its cold stone and roof ramps."""
    if material == 0:
        return source
    palettes = [
        (),
        ('#26282d','#3c4246','#535a59','#707471','#8d9081','#ada998'),
        ('#252631','#393b47','#514e5a','#6d6770','#8c8184','#a89b9c'),
        ('#22242b','#333641','#444853','#565c65','#6e747a','#878b8a'),
        ('#24232e','#353242','#494456','#62596b','#797182','#9690a1'),
        ('#252834','#383d4d','#4d5567','#666e7f','#80899c','#a0a9ba'),
    ]
    ramp = tuple(tuple(bytes.fromhex(code[1:])) for code in palettes[material])
    result = source.copy()
    for y in range(source.height):
        for x in range(source.width):
            r,g,b,a = source.getpixel((x,y))
            if a and not (r > g+11 and r > b+22):
                value = (3*r+6*g+b)//10
                result.putpixel((x,y),(*ramp[min(5,value//43)],a))
    return result
