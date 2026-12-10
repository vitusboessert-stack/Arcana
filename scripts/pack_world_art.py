"""Pack original World Map 4.0 source sheets into 96px transparent cells."""
import argparse
from pathlib import Path
from PIL import Image


def pack(source, destination, columns, rows, ground):
    sheet = Image.open(source).convert('RGBA')
    atlas = Image.new('RGBA', (96 * columns, 96 * rows))
    for row in range(rows):
        for column in range(columns):
            bounds = (round(column * sheet.width / columns), round(row * sheet.height / rows),
                      round((column + 1) * sheet.width / columns), round((row + 1) * sheet.height / rows))
            cell = sheet.crop(bounds)
            # Remove the studio chroma key while retaining natural green vegetation.
            pixels = [(r, g, b, 0 if g > 155 and g > r * 1.65 + 40 and g > b * 1.65 + 40 else a)
                      for r, g, b, a in cell.getdata()]
            cell.putdata(pixels)
            ink = cell.getbbox()
            if not ink:
                raise ValueError(f'Empty atlas cell: {column},{row}')
            cell = cell.crop(ink)
            cell.thumbnail((94, ground - 2), Image.Resampling.NEAREST)
            atlas.alpha_composite(cell, (column*96 + (96-cell.width)//2, row*96 + ground-cell.height))
    atlas.save(destination, lossless=True, method=6)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('kind', choices=('characters','portraits','environment','props','terrain'))
    parser.add_argument('source', type=Path)
    args = parser.parse_args()
    settings = {'characters': (3,2,90), 'portraits': (3,2,96), 'environment': (4,3,79), 'props': (4,3,79)}
    output = Path(__file__).resolve().parents[1] / 'src/assets/world/art' / f'{args.kind}.webp'
    if args.kind == 'terrain':
        Image.open(args.source).convert('RGB').resize((256,256), Image.Resampling.LANCZOS).save(output,lossless=True)
    else:
        pack(args.source, output, *settings[args.kind])
