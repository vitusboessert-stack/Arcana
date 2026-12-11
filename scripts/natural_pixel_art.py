"""Arcana's hand-placed native-pixel silhouettes and landscape features."""
from PIL import Image, ImageDraw
from overworld_style import tree
from bit_landmarks import write_bit_cells


def ridge(kind, variant=0, length=72):
    art = Image.new('RGBA',(length,36))
    d = ImageDraw.Draw(art)
    palettes = {
        'frost':('#455466','#65758a','#a4b7ca','#dbe4e9'),
        'slate':('#38383f','#54515b','#6c6570','#8b828a'),
        'basalt':('#292b30','#3d4044','#555657','#73716b'),
        'sand':('#635440','#856f54','#a38b67','#b9a17c'),
        'hollow':('#33383d','#4b5358','#636b6d','#818886'),
    }
    ink,shadow,face,light = palettes[kind]
    d.polygon([(1,30),(10,22),(22,18),(33,23),(44,13),(length-8,20),(length-1,31),
               (length-10,34),(15,35)],fill='#32333466')
    crests = ((11,12),(25,5),(39,10),(53,4),(64,13)) if kind != 'sand' else (
        (10,15),(24,10),(39,11),(51,7),(64,12))
    if variant == 1:
        crests = ((10,17),(22,12),(37,3),(50,8),(63,16))
    elif variant == 2:
        crests = ((11,11),(22,6),(34,15),(49,10),(64,19))
    for i,(x,y) in enumerate(crests):
        left,right=x-11,x+10
        foot=28+(i*3+variant)%6
        d.polygon([(left-3,foot),(left,foot-7),(x-7,y+9),(x-4,y+7),(x-2,y+2),
                   (x+2,y),(x+6,y+5),(right,foot-9),(right+4,foot-2),
                   (right,foot+2),(x-5,foot+3)],fill=ink)
        d.polygon([(left,foot-1),(x-7,y+11),(x-4,y+8),(x-1,y+4),
                   (x+2,y+2),(x+1,y+10),(x-2,y+13),(x+2,foot-1)],fill=face)
        d.polygon([(x+3,y+3),(x+7,y+9),(right+1,foot-3),(x+8,foot),
                   (x+2,foot-4),(x-1,y+13),(x+3,y+10)],fill=shadow)
        d.line((x-8,foot-5,x-4,y+11,x-1,y+8),fill=light,width=1)
        d.line((x-5,foot-2,x-1,foot-5,x+1,foot-5),fill=shadow,width=1)
    return art


def grove(kind):
    art=Image.new('RGBA',(48,31))
    for x,y,size in ((8,19,17),(25,20,20),(37,24,17),(17,26,19),(30,29,18)):
        if kind == 'charred':
            d=ImageDraw.Draw(art)
            d.line((x-3,y,x+4,y),fill='#38342f')
            d.line((x,y,x+1,y-size//2),fill='#4e463d',width=2)
            d.line((x+1,y-4,x-2,y-7),fill='#575047')
            d.line((x+1,y-6,x+4,y-8),fill='#575047')
            continue
        sprite=tree('pine' if kind == 'pine' and x%2 else 'broadleaf')
        sprite=sprite.resize((size*6//7,size),Image.Resampling.NEAREST)
        art.alpha_composite(sprite,(x-sprite.width//2,y-size))
    return art


def rubble(kind):
    art=Image.new('RGBA',(29,17))
    d=ImageDraw.Draw(art)
    shade,face,lit=('#37373b','#5b565d','#817980') if kind=='stone' else ('#3a3b36','#5d6250','#83886b')
    for x,y,w in ((6,11,5),(13,9,7),(20,13,6),(26,12,4)):
        d.polygon([(x-w,y+1),(x-w+2,y-3),(x-1,y-5),(x+2,y-4),(x+w,y),(x+w-2,y+2)],fill=shade)
        d.polygon([(x-w+1,y),(x-w+3,y-3),(x-1,y-4),(x+1,y-2),(x-1,y)],fill=face)
        d.line((x-w+3,y-3,x-1,y-4),fill=lit)
    return art


def landmark(kind):
    art=Image.new('RGBA',(48,48))
    d=ImageDraw.Draw(art)
    def rect(box,color): d.rectangle(box,fill=color)
    def poly(points,color): d.polygon(points,fill=color)
    ink='#25252c'
    if kind=='catacomb':
        d.ellipse((9,34,40,41),fill='#34382d80')
        poly([(10,37),(13,29),(19,23),(30,22),(36,27),(39,37),(34,40),(14,39)],'#424b38')
        poly([(15,36),(16,28),(22,23),(30,23),(36,29),(36,37)],'#646658')
        poly([(19,37),(19,29),(22,26),(28,26),(32,30),(32,37)],ink)
        d.line((18,30,22,25,29,25,33,30),fill='#949181',width=2)
        d.line((18,37,33,37),fill='#807d6a')
        for x,y in ((13,31),(16,27),(21,24),(30,23),(34,27),(35,34),(15,36),(32,39)):
            rect((x,y,x+2,y+1),'#647946')
        return art
    d.ellipse((5,34,44,43),fill='#30343a86')
    if kind=='eclipse':
        wall,lit,shade=('#57525b','#827981','#3b3944')
        poly([(5,36),(6,23),(13,18),(37,19),(43,25),(41,38),(11,40)],ink)
        poly([(8,34),(9,25),(15,22),(37,23),(40,27),(38,36),(13,38)],wall)
        poly([(13,23),(37,23),(39,26),(13,28)],lit)
        poly([(35,28),(40,26),(38,36),(34,38)],shade)
        for x,y in ((9,20),(33,20)):
            rect((x,y,x+8,y+12),ink)
            rect((x+1,y+2,x+7,y+11),wall)
            rect((x+1,y+1,x+6,y+2),lit)
            rect((x+5,y+4,x+7,y+11),shade)
            rect((x+3,y+6,x+4,y+8),ink)
            for dx in (0,4,7):
                rect((x+dx,y-2,x+dx+1,y),lit)
        poly([(20,37),(20,31),(23,28),(28,28),(31,31),(31,37)],ink)
        d.line((16,38,34,38),fill=lit)
    else:
        wall,lit,shade=('#66646a','#93908b','#434751')
        poly([(8,37),(14,29),(23,28),(35,31),(41,37),(37,41),(17,41)],'#54585b')
        poly([(14,35),(17,28),(29,27),(35,33),(32,40),(21,40)],lit)
        poly([(17,34),(17,13),(25,9),(33,14),(33,31),(27,36)],ink)
        poly([(19,32),(19,15),(25,12),(30,16),(30,31),(26,34)],wall)
        poly([(26,17),(30,15),(30,31),(26,34)],shade)
        poly([(16,14),(24,7),(33,13),(28,15),(21,16)],lit)
        rect((22,20,23,24),'#333842')
        rect((22,21,22,22),'#c4b68d')
        rect((23,29,25,34),ink)
        for y in (35,37,39):
            d.line((21+(y-35)//2,y,27+(y-35)//2,y),fill='#a19a8b')
    return art


def write_landmarks(path):
    # Preserve the untouched cells byte-for-byte, append the two new towers.
    original=Image.open(path).convert('RGBA')
    atlas=Image.new('RGBA',(384,384))
    atlas.paste(original.crop((0,0,384,288)),(0,0))
    for index,name in ((2,'catacomb'),(12,'eclipse'),(13,'apex')):
        sprite=landmark(name).resize((96,96),Image.Resampling.NEAREST)
        pos=index%4*96,index//4*96
        atlas.paste(sprite,pos)
    write_bit_cells(atlas).save(path,lossless=True)


def landscape_art(variant=0):
    return [
        ridge('slate',variant),ridge('basalt',variant),ridge('sand',variant),ridge('hollow',variant),
        grove('broadleaf'),grove('charred'),grove('broadleaf'),grove('pine'),
        rubble('stone'),rubble('stone'),rubble('bank'),grove('broadleaf'),
    ]
