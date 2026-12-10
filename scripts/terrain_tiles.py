"""Arcana's native 16px ground tiles and discrete bank materials."""
from PIL import Image, ImageDraw

# Each entry is one material: base, dark cluster, lit cluster, bank.
MATERIALS = (
    ('#899748','#78863e','#a6ab60','#b7a56c'),  # meadow
    ('#c7d7ef','#aabedc','#e4ecfc','#a2bbc9'),  # snow
    ('#82718f','#70607e','#a18ca4','#9d8b8b'),  # astral soil
    ('#85654f','#69544c','#a7896b','#a68d70'),  # ash
    ('#576d5e','#485e52','#718475','#87917b'),  # wet woodland
    ('#7f9a66','#6b8256','#a0aa77','#b8a678'),  # warm coastal turf
    ('#79736e','#675f62','#94887d','#a79880'),  # hollow scree
    ('#b9a070','#a88d60','#cbb788','#d5ba89'),  # desert sand
    ('#73945b','#62824c','#91a76a','#a7aa77'),  # forest floor
    ('#7b869e','#68748f','#9da6bd','#a9a0a9'),  # astral grass
)

# Muted ground motifs. All run lengths are drawn on the shared terrain pixel
# grid. Blank variants keep clearings readable between the illustrated areas.
MOTIFS = (
    (),
    ((3,5,'dd'),(2,6,'dld'),(5,11,'dd'),(4,12,'d'),(11,10,'l')),
    ((3,11,'lld'),(5,12,'d'),(11,4,'dd'),(12,5,'dl')),
    ((8,4,'ldd'),(9,5,'dd'),(3,10,'l'),(4,11,'dd'),(13,13,'l')),
    ((2,4,'ddddd'),(4,5,'dddd'),(5,6,'dl'),(12,12,'ld')),
)

def make_tiles():
    images = []
    for base,dark,light,_bank in MATERIALS:
        variants=[]
        for motif in MOTIFS:
            tile=Image.new('RGB',(16,16),base)
            d=ImageDraw.Draw(tile)
            for x,y,pixels in motif:
                for offset,code in enumerate(pixels):
                    d.point((x+offset,y),dark if code=='d' else light)
            variants.append(tile)
        images.append(variants)
    return images


def tile_sample(pixels, district, x, y):
    # Stable integer variation. Empty tiles are interspersed with accents.
    tx,ty=x//16,y//16
    variant=((tx*31337)^(ty*97)^((tx+ty)*23))%8
    return pixels[district][max(0,variant-3)][x%16,y%16]
