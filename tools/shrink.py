#!/usr/bin/env python3
"""Squeeze the captured PNGs into the JPEGs the room actually loads.

The sign shows a 1.6 window, so each shot is cropped to that from the top —
where an app keeps its own header — then sized to 960x600. Thirteen of them
come to about 780 KB, which a headset can pull down while the room is
already standing.
"""
import glob, os
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SHOTS = os.path.join(HERE, '..', 'shots')

total = 0
for src in sorted(glob.glob(os.path.join(SHOTS, '*.png'))):
    im = Image.open(src).convert('RGB')
    w, h = im.size
    want = w / 1.6
    if h > want:
        im = im.crop((0, 0, w, int(want)))
    im = im.resize((1600, 1000), Image.LANCZOS)
    dst = src[:-4] + '.jpg'
    im.save(dst, 'JPEG', quality=86, optimize=True, progressive=True)
    os.remove(src)
    size = os.path.getsize(dst)
    total += size
    print('%-26s %4d KB' % (os.path.basename(dst), size // 1024))
print('total %d KB' % (total // 1024))
