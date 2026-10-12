#!/usr/bin/env python3
"""Infinity gallery from the operator's 11 PNGs (12 Oct 2026, D8). Same method as scripts/gen-goodluck-gallery.py.

  - WebP quality 70, method 6, widths 400 / 800 / 1200 for the strip and 1600 for the lightbox; no size is made larger than the source (native-size
    picture is written under that name). Full frame, resize only: no crop, no colour change, no sharpening, no generative step.
  - each file stays within the size budget of the largest current Infinity file of that width (bytes below); quality steps down by 5 until it fits (floor 30, the q used is printed).
  - the first gallery photo is the AVIF one (400 / 800 / 1200); it must be smaller than its WebP twin (lcp.test.mjs). The kept exterior (02_exterior) has no
    PNG: its AVIF is made from its existing 400 / 800 / 1200 WebP files.

  python3 scripts/gen-infinity-gallery.py <folder with the 11 PNG>    write public/img/g/infinity/* and src/data/gallery.js (infinity list)
"""
import json, os, sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUTDIR = f'{ROOT}/public/img/g/infinity'
BUDGET_B = {400: 17936, 800: 58936, 1200: 123546, 1600: 199144}  # largest Infinity file of each width before this job

# file -> (gallery id, alt). Gallery order is the kept exterior (item 0), then these files in name order, the collage last.
# Left out on purpose (operator, 12 Oct): 01_exterior.png and 07_collage_five.png (sign lettering misspelled: HOUUSED) and 10_reception_mural.png (shoe on the counter).
EXCLUDED = ['01_exterior.png', '07_collage_five.png', '10_reception_mural.png']
PHOTOS = {
    '02_single_ac_room.png': ('02_room', 'Room with one large bed in white linen with a padded headboard, a bedside table, a wall-mounted AC and beige curtains at the window'),
    '03_reception_dining.png': ('03_common-area', 'Reception counter in front of a black and white swirl wall graphic with the Housed logo, a wooden slat wall and dining tables with benches on the right'),
    '04_lounge_sofa.png': ('04_common-area', 'Lounge with a purple corner sofa, wooden coffee tables, a hexagon shelf on a wooden slat wall and two water dispensers beside a white wall with hanging planters'),
    '05_common_dining.png': ('05_common-area', 'Common area with wooden slat walls, a wall-mounted TV, black-framed dining tables with wooden benches and a ceiling fan'),
    '06_bathroom.png': ('06_bathroom', 'Bathroom with a western toilet, a washbasin, a towel rack, an exhaust fan and marble-look wall tiles'),
    '08_collage_room_bath.png': ('08_collage', 'Collage of three photos: a room with a large bed, TV and wall-mounted AC, a room with a double bed, and a bathroom seen through the doorway'),
    '09_hallway.png': ('09_corridor', 'Corridor with wooden room doors on both sides and dark floor tiles'),
    '11_water_corridor.png': ('11_corridor', 'Passage with a blue refrigerator and a red and cream water cooler on a stool at its end, and grey floor tiles'),
}
ORDER = ['02_single_ac_room.png', '03_reception_dining.png', '04_lounge_sofa.png', '05_common_dining.png', '06_bathroom.png', '09_hallway.png',
         '11_water_corridor.png', '08_collage_room_bath.png']
KEPT = '02_exterior'  # existing exterior, item 0


def save_webp(im, path, budget):
    q = 70
    while True:
        im.save(path, 'WEBP', quality=q, method=6)
        if os.path.getsize(path) <= budget or q <= 30:
            return q, os.path.getsize(path)
        q -= 5


def save_avif(im, path, webp_size):
    q = 50
    while True:
        im.save(path, 'AVIF', quality=q, speed=6)
        if os.path.getsize(path) < webp_size or q <= 20:
            return q, os.path.getsize(path)
        q -= 5


def main(src):
    names = sorted(f for f in os.listdir(src) if f.lower().endswith('.png'))
    assert names == sorted(list(PHOTOS) + EXCLUDED), f'the folder does not hold exactly the 11 expected PNGs: {names}'
    rows, items = [], []
    # item 0: the kept exterior, AVIF made from its existing WebP files
    krow = dict(file=KEPT + ' (kept)', id=KEPT, native='n/a', sizes={})
    for W in (400, 800, 1200):
        wp = Image.open(f'{OUTDIR}/{KEPT}-{W}.webp').convert('RGB')
        q, size = save_avif(wp, f'{OUTDIR}/{KEPT}-{W}.avif', os.path.getsize(f'{OUTDIR}/{KEPT}-{W}.webp'))
        krow['sizes'][f'{W}.avif'] = (wp.size, size, q)
    rows.append(krow)
    for fname in ORDER:
        pid, alt = PHOTOS[fname]
        im = Image.open(f'{src}/{fname}').convert('RGB')
        w0, h0 = im.size
        row = dict(file=fname, id=pid, native=f'{w0}x{h0}', sizes={})
        for W in (400, 800, 1200, 1600):
            tw = min(W, w0)
            out = im if tw == w0 else im.resize((tw, round(h0 * tw / w0)), Image.LANCZOS)
            q, size = save_webp(out, f'{OUTDIR}/{pid}-{W}.webp', BUDGET_B[W])
            row['sizes'][f'{W}.webp'] = (out.size, size, q)
        hw = min(1600, w0)
        items.append(dict(id=pid, alt=alt, w=800, h=round(h0 * 800 / w0), hw=hw, hh=round(h0 * hw / w0)))
        rows.append(row)
    p = f'{ROOT}/src/data/gallery.js'
    txt = open(p).read()
    head = txt[:txt.index('{')]
    end = txt.index('\n};')  # the gallery object closes at the first line that is just '};'
    body = txt[txt.index('{'):end + 2]
    data = json.loads(body)
    kept = next(x for x in data['infinity'] if x['id'] == KEPT)
    kept_alt = 'Building facade seen from below with a red vertical slat panel running up the wall, windows with grilles, wall-mounted air conditioners and a street light pole'
    data['infinity'] = [dict(id=KEPT, avif=True, alt=kept_alt, **{k: v for k, v in kept.items() if k not in ('id', 'avif', 'alt')})] + items
    tail = txt[end + 3:]
    open(p, 'w').write(head + json.dumps(data, indent=1, ensure_ascii=False) + ';' + tail)
    json.dump(rows, open('/tmp/infinity-gallery-rows.json', 'w'), indent=1)
    over = [(r['id'], k, v[1]) for r in rows for k, v in r['sizes'].items() if k.endswith('webp') and v[1] > BUDGET_B[int(k.split('.')[0])]]
    print('files written:', sum(len(r['sizes']) for r in rows), '| over budget:', over or 'none')


if __name__ == '__main__':
    main(os.path.expanduser(sys.argv[1]))
