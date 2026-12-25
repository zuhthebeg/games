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
        # Sweep the available row widths before resampling. One clear
        # texel per edge between neighbours, two on the atlas perimeter.
        frames = sorted(frames, key=lambda a: -a[3])
        sizes = [(round(f[2]*scale),round(f[3]*scale)) for f in frames]
        def area(width):
            x = y = 2
            bottom = 0
            for w,h in sizes:
                if x+w+2 > width:
                    x = 2
                    y = bottom + 2
                bottom = max(bottom,y+h)
                x += w+2
            return width * (bottom+2)
        width = min(range(1104,1936,4), key=area)
        x = y = 2
        bottom = 0
        tiles = []
        for f in frames:
            u,v,w,h = f[:4]
            size = (round(w*scale), round(h*scale))
            tile = source.crop((u,v,u+w,v+h)).resize(size, Image.Resampling.LANCZOS)
            if x+size[0]+2 > width:
                x = 2
                y = bottom + 2
            f.extend([x,y,*size])
            tiles.append((tile,(x,y)))
            bottom = max(bottom,y+size[1])
            x += size[0]+2
        dest = Image.new('RGBA',(width,bottom+2))
        for tile, xy in tiles:
            dest.paste(tile.convert('RGBA'),xy)
        dest.save(out/name, quality=89, method=5)
        print(name,len(frames),dest.size)
    (out / (key+'.json')).write_text(json.dumps(data,separators=(',',':')))
