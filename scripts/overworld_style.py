"""Native Arcana overworld clusters, lit from the north-west."""
from PIL import Image, ImageDraw

# Meadow, dark rock/shadow, lit rock, sand/earth.
PALETTES = [
    ('#929a50','#454e37','#9e9a80','#c6b085'),
    ('#c4d2ec','#404b5b','#9da8b7','#c1bbad'),
    ('#807393','#493e60','#9c8a9e','#b59a87'),
    ('#a06e53','#53404a','#af826b','#c29a6d'),
    ('#657d73','#394c59','#899b99','#b0a397'),
    ('#799b72','#426457','#99a587','#c6b581'),
    ('#817e75','#494957','#a5a29b','#b4a58c'),
    ('#b7a06e','#715d50','#c5a77f','#d4bb87'),
    ('#71955b','#3c5a43','#91a477','#b1ab76'),
    ('#848eae','#444a68','#a8aeca','#beb5aa'),
]


def tree(kind):
    art = Image.new('RGBA',(18,21))
    d = ImageDraw.Draw(art)
    d.polygon([(3,18),(12,17),(17,18),(15,20),(5,20)],fill='#32394074')
    d.rectangle((7,13,9,18),fill='#5b463c')
    d.line((7,15,7,18),fill='#96704b')
    if kind == 'broadleaf':
        d.polygon([(2,13),(2,8),(5,7),(5,4),(8,2),(12,3),(15,6),(15,9),(17,11),(16,15),(13,17),(5,17)],fill='#4b5838')
        d.polygon([(3,11),(5,9),(5,6),(8,3),(11,4),(13,6),(13,8),(15,10),(14,14),(11,15),(5,14)],fill='#717d40')
        d.polygon([(5,10),(6,6),(9,4),(11,5),(11,7),(13,8),(11,10),(8,10),(7,12)],fill='#969755')
        d.line((5,14,9,14),fill='#536e42',width=2)
    else:
        snow = kind == 'snow-pine'
        outline, leaf, light = ('#465651','#647b62','#dbe7eb') if snow else ('#374e44','#557452','#819460')
        d.polygon([(8,1),(10,4),(11,7),(14,10),(12,10),(16,14),(15,16),(12,17),(4,17),(1,15),(5,11),(3,11),(6,7)],fill=outline)
        for pts in [[(8,3),(6,8),(10,7)],[(7,8),(4,12),(9,12),(11,10)],[(6,12),(3,15),(9,15),(13,14),(10,12)]]:
            d.polygon(pts,fill=leaf)
        d.polygon([(8,3),(6,7),(8,7),(9,5),(10,6)],fill=light)
        d.polygon([(7,8),(4,11),(7,11),(9,9),(11,10),(10,8)],fill=light)
        d.polygon([(6,12),(3,14),(6,14),(8,13),(9,14),(11,13),(9,12)],fill=light)
    return art
