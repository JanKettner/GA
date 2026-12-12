"""Pack the paired NPC artwork into the game's 40×48 transparent cells."""
import sys
from pathlib import Path
from PIL import Image

source = Image.open(sys.argv[1]).convert('RGBA')
destination = Path(__file__).resolve().parents[1] / 'assets' / 'people'
midpoint = source.width // 2

for name, left, right in (
    ('ausbilder', 0, midpoint),
    ('stationshelfer', midpoint, source.width),
):
    sprite = source.crop((left, 0, right, source.height))
    bounds = sprite.getchannel('A').point(lambda alpha: 255 if alpha >= 128 else 0).getbbox()
    if not bounds:
        raise ValueError(f'No visible character for {name}')
    sprite = sprite.crop(bounds)
    sprite.putalpha(sprite.getchannel('A').point(lambda alpha: 255 if alpha >= 128 else 0))
    sprite.thumbnail((36,45), Image.Resampling.NEAREST)
    x, y = (40 - sprite.width) // 2, 45 - sprite.height
    idle = Image.new('RGBA', (40, 48))
    idle.alpha_composite(sprite, (x, y))
    idle.save(destination / f'{name}-idle.png')

    if name == 'stationshelfer':
        # A short recoil signals acknowledgment during the existing signal action.
        strip = Image.new('RGBA', (160,48))
        for index, (dx, dy) in enumerate(((0,0), (-1,-1), (-2,-2), (-1,-1))):
            strip.alpha_composite(sprite, (40 * index + x + dx, max(0,y + dy)))
        strip.save(destination / f'{name}-signal.png')
