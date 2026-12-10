"""Extract and key a 4×3 Arcana sprite sheet at its native game density."""
from pathlib import Path
import sys
import numpy as np
from PIL import Image

source = Image.open(sys.argv[1]).convert('RGBA')
destination = Path(__file__).resolve().parents[1] / 'src/assets/world/rebuild'
atlas = Image.new('RGBA',(384,288))
filename = sys.argv[2] if len(sys.argv)>2 else 'overworld.webp'
row_edges = (0,.375,.74,1) if filename == 'refined.webp' else (0,1/3,2/3,1)

for row in range(3):
    for col in range(4):
        cell = source.crop((round(col*source.width/4),round(row_edges[row]*source.height),
                            round((col+1)*source.width/4),round(row_edges[row+1]*source.height)))
        pixels = np.array(cell)
        r,g,b = (pixels[:,:,i].astype('int16') for i in range(3))
        pixels[:,:,3] = np.where((g>133)&(g>r*1.55+35)&(g>b*1.55+35),0,pixels[:,:,3])
        sprite = Image.fromarray(pixels)
        box = sprite.getbbox()
        if not box:
            raise ValueError(f'Empty atlas cell {row},{col}')
        sprite = sprite.crop(box)
        sprite.thumbnail((94,78),Image.Resampling.NEAREST)
        atlas.alpha_composite(sprite,(col*96+(96-sprite.width)//2,row*96+79-sprite.height))
atlas.save(destination/filename,lossless=True)
