"""Pack the existing transparent character GIFs into 40×48 game cells."""
from pathlib import Path
import sys
from PIL import Image, ImageSequence

root = Path(__file__).resolve().parents[1]
output = root / 'assets' / 'people'
for filename, action in zip(sys.argv[1:3], ('walk','run'), strict=True):
    with Image.open(filename) as image:
        source = [frame.convert('RGBA') for frame in ImageSequence.Iterator(image)]
    bounds = [frame.getbbox() for frame in source]
    left = min(rect[0] for rect in bounds)
    top = min(rect[1] for rect in bounds)
    right = max(rect[2] for rect in bounds)
    bottom = max(rect[3] for rect in bounds)
    sheet = Image.new('RGBA',(160,48))
    for index in range(4):
        sprite = source[index * len(source)//4].crop((left,top,right,bottom))
        sprite.thumbnail((37,45), Image.Resampling.NEAREST)
        cell = Image.new('RGBA',(40,48))
        cell.alpha_composite(sprite,((40-sprite.width)//2,45-sprite.height))
        sheet.alpha_composite(cell,(index*40,0))
        if action=='walk' and index==0:
            cell.save(output/'helfer-idle.png')
    sheet.save(output/f'helfer-{action}.png')
