#!/usr/bin/env python3
"""Day 122: src/data/land-mask.png, the land (white) / sea (black) picture that keeps the soft
"peoples" colours off the water. Made from the same Natural Earth outlines the borders use.
Rarely needed (only if nations-fine.topo.json changes):  python3 scripts/build-land-mask.py
Needs Pillow, and Node with this repo's packages installed."""
import json, math, os, subprocess
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
JS = """
const { feature } = require('topojson-client');
const t = require('./src/data/nations-fine.topo.json');
const P = feature(t, Object.values(t.objects)[0]).features.flatMap((f) => !f.geometry ? [] : f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates);
process.stdout.write(JSON.stringify(P));
"""
polys = json.loads(subprocess.run(['node', '-e', JS], cwd=ROOT, capture_output=True, check=True).stdout)
W, H = 16384, 8192
im = Image.new('L', (W, H))
d = ImageDraw.Draw(im)
at = lambda x, y: ((x + 180) / 360 * W, (90 - y) / 180 * H)
box = lambda ring: (min(q[0] for q in ring), min(q[1] for q in ring), max(q[0] for q in ring), max(q[1] for q in ring))
# Rough picture of the big lands, grown by about 3 degrees: islands outside it stand alone.
big = Image.new('L', (720, 360))
bd = ImageDraw.Draw(big)
for p in polys:
    x0, y0, x1, y1 = box(p[0])
    if (x1 - x0) * (y1 - y0) > 4:
        bd.polygon([((x + 180) * 2, (90 - y) * 2) for x, y in p[0]], fill=255, outline=255)
big = big.filter(ImageFilter.MaxFilter(13))
for p in polys:
    ring = p[0]
    d.polygon([at(x, y) for x, y in ring], fill=255, outline=255)
    x0, y0, x1, y1 = box(ring)
    lng, lat = (x0 + x1) / 2, (y0 + y1) / 2
    # Lone small islands (most of Polynesia) would be too tiny to see tinted: give each a halo.
    if max(x1 - x0, y1 - y0) < 0.8 and not big.getpixel((min(719, int((lng + 180) * 2)), min(359, int((90 - lat) * 2)))):
        cx, cy = at(lng, lat)
        r = 0.4 / 360 * W
        k = r / max(0.2, math.cos(math.radians(lat)))
        d.ellipse([cx - k, cy - r, cx + k, cy + r], fill=255)
im.resize((4096, 2048), Image.BOX).quantize(16).convert('L').save(os.path.join(ROOT, 'src/data/land-mask.png'), optimize=True)
