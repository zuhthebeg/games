"""Repack the original bakes for memory-limited devices. Pillow >= 9.1.
Keep unscaled geometry and weapon sockets; downsample each cel separately
in premultiplied alpha, with a transparent gutter for bilinear sampling.
"""
import json
from pathlib import Path
from PIL import Image

assets = Path(__file__).resolve().parents[1] / 'assets'
out = assets / 'pocket'
out.mkdir(exist_ok=True)
for key in ('warden', 'maul', 'choir'):
    data = json.loads((assets / (key+'.json')).read_text())
    files = {}
    if key == 'choir':
        files['choir.webp'] = data
    else:
        for action in data.values():
            files.setdefault(action['file'], []).extend(action['frames'])
    for name, frames in files.items():
        source = Image.open(assets / name).convert('RGBa')
        scale = .6 if key == 'choir' else .72
        width = 1536
        x = y = 2
        bottom = 0
        tiles = []
        for f in sorted(frames, key=lambda a: -a[3]):
            u,v,w,h = f[:4]
            size = (round(w*scale), round(h*scale))
            tile = source.crop((u,v,u+w,v+h)).resize(size, Image.Resampling.LANCZOS)
            if x+size[0]+2 > width:
                x = 2
                y = bottom + 4
            f.extend([x,y,*size])
            tiles.append((tile,(x,y)))
            bottom = max(bottom,y+size[1])
            x += size[0]+4
        dest = Image.new('RGBA',(width,bottom+2))
        for tile, xy in tiles:
            dest.paste(tile.convert('RGBA'),xy)
        dest.save(out/name, quality=89, method=5)
        print(name,len(frames),dest.size)
    (out / (key+'.json')).write_text(json.dumps(data,separators=(',',':')))
