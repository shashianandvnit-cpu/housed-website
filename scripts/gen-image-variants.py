#!/usr/bin/env python3
"""Responsive WebP variants (400, 800, 1200 px wide, quality 70) for the gallery images.
Source: the enhanced photo set (mktg/photos_enhanced_2026-10/<property>/NN_subject_gbp_1200.jpg), the least-compressed output.
Portrait shots use their 4:3 landscape crop (NN_subject_mobile43_1200.webp) so the gallery slot is landscape; gallery.js w/h
must match (800x600). The -1600.webp files (lightbox) are the full-frame hero and are left as they are.
Run with a Python that has Pillow:  /tmp/geovenv/bin/python scripts/gen-image-variants.py"""
import json, os, re
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.expanduser('~/HousedPG/mktg/photos_enhanced_2026-10')
txt = open(os.path.join(ROOT, 'src/data/gallery.js')).read()
gallery = json.loads(txt[txt.index('{'):txt.rindex('}') + 1])
total = 0
for prop, items in gallery.items():
    for it in items:
        num, subject = it['id'].split('_', 1)
        crop = f'{SRC}/{prop}/{num}_{subject}_mobile43_1200.webp'
        im = Image.open(crop if os.path.exists(crop) else f'{SRC}/{prop}/{num}_{subject}_gbp_1200.jpg').convert('RGB')
        assert it['w'] == 800 and it['h'] == round(im.height * 800 / im.width), (it['id'], it['h'], im.size)
        for w in (400, 800, 1200):
            h = round(im.height * w / im.width)
            out = im if w == im.width else im.resize((w, h), Image.LANCZOS)
            path = f"{ROOT}/public/img/g/{prop}/{it['id']}-{w}.webp"
            out.save(path, 'WEBP', quality=70, method=6)
            total += os.path.getsize(path)
print('variants written, total bytes', total)
