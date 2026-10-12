#!/usr/bin/env python3
"""Goodluck gallery from the operator's 11 PNGs (12 Oct 2026, D7).

Same output as the existing pipeline (scripts/gen-image-variants.py): WebP quality 70, method 6, widths 400 / 800 / 1200 for the gallery strip and
1600 for the lightbox, plus AVIF 400 / 800 / 1200 for the first photo only. Differences, both required by the job:
  - a size is never made larger than the source (no upscale): for a width above the native width the native-size picture is written under that name;
  - each file must stay within the size budget of the file it replaces: the largest current Goodluck file of that width (WebP 400: 35 KB, 800: 116 KB,
    1200: 209 KB, 1600: 195 KB). Quality steps down by 5 (not below 50) until it fits; the AVIF must also be smaller than its WebP twin (lcp.test.mjs).
Full frame, resize only: no crop, no colour change, no sharpening, no generative step. No EXIF is written (Pillow writes none).

  python3 scripts/gen-goodluck-gallery.py <folder with the 11 PNG>          write public/img/g/goodluck/* and src/data/gallery.js (goodluck list)
"""
import json, os, sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUTDIR = f'{ROOT}/public/img/g/goodluck'
BUDGET_KB = {400: 35, 800: 116, 1200: 209, 1600: 195}

# file order = gallery order. id keeps the NN_kind pattern and reuses 03_room and 06_room (the single and two-bed cards and the home card depend on them).
# alt: what the frame shows. No price, no room-type claim the frame does not support, no four-sharing room.
PHOTOS = [
    ('01_exterior.png', '01_exterior', True, 'Building facade seen from the lane, with the Housed GoodLuck sign, a large tree and a paved path'),
    ('02_lounge.png', '02_common-area', False, 'Lounge with a brown corner sofa, black desks and cushioned chairs, curtains and wooden shelves'),
    ('03_single_room.png', '03_room', False, 'Room with one bed in grey bedding, a three-door wooden wardrobe and a door'),
    ('04_common_tv.png', '04_common-area', False, 'Common area wall of wooden slats with a wall-mounted TV, two wall fans and pallet-wood ceiling lights'),
    ('05_bathroom.png', '05_bathroom', False, 'Bathroom with a western toilet, washbasin, shower head, exhaust fan and towel rack against marble-look tiles'),
    ('06_two_bed.png', '06_room', False, 'Room with two single beds with padded headboards and grey bedding, curtains behind, and the Housed logo in the corner'),
    ('07_reception.png', '07_common-area', False, 'Common area wall painted with a black and white mural and the Housed Managed Living Services logo, desks and chairs in front'),
    ('08_exterior2.png', '08_exterior', False, 'Building facade seen from below, with the Housed GoodLuck sign, the block number B4 and tree branches'),
    ('09_mural.png', '09_common-area', False, 'Lounge with a corner sofa in front of a chessboard-pattern wall of black and white illustrated posters, a wall TV on the left and a desk with chairs'),
    ('10_lounge_sofa.png', '10_entrance', False, 'Reception desk with two cushioned stools in front of a wooden slat wall with the Housed GoodLuck sign'),
    ('11_two_bed_headboards.png', '11_room', False, 'Room with two beds with padded headboards and grey bedding, curtains behind'),
]


def save_webp(im, path, kb):
    q = 70
    while True:
        im.save(path, 'WEBP', quality=q, method=6)
        if os.path.getsize(path) <= kb * 1024 or q <= 50:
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
    assert names == [p[0] for p in PHOTOS], f'the folder does not hold exactly the 11 expected PNGs: {names}'
    items, rows = [], []
    for fname, pid, avif, alt in PHOTOS:
        im = Image.open(f'{src}/{fname}').convert('RGB')
        w0, h0 = im.size
        row = dict(file=fname, id=pid, native=f'{w0}x{h0}', sizes={})
        webp_sizes = {}
        for W in (400, 800, 1200, 1600):
            tw = min(W, w0)
            out = im if tw == w0 else im.resize((tw, round(h0 * tw / w0)), Image.LANCZOS)
            q, size = save_webp(out, f'{OUTDIR}/{pid}-{W}.webp', BUDGET_KB[W])
            webp_sizes[W] = size
            row['sizes'][f'{W}.webp'] = (out.size, size, q)
        if avif:
            for W in (400, 800, 1200):
                tw = min(W, w0)
                out = im if tw == w0 else im.resize((tw, round(h0 * tw / w0)), Image.LANCZOS)
                q, size = save_avif(out, f'{OUTDIR}/{pid}-{W}.avif', webp_sizes[W])
                row['sizes'][f'{W}.avif'] = (out.size, size, q)
        hw = min(1600, w0)
        item = dict(id=pid, **({'avif': True} if avif else {}), alt=alt, w=800, h=round(h0 * 800 / w0), hw=hw, hh=round(h0 * hw / w0))
        items.append(item)
        rows.append(row)
    # gallery.js: replace the goodluck list, keep the rest of the file as it is
    p = f'{ROOT}/src/data/gallery.js'
    txt = open(p).read()
    head, body = txt[:txt.index('{')], txt[txt.index('{'):txt.rindex('}') + 1]
    data = json.loads(body)
    data['goodluck'] = items
    open(p, 'w').write(head + json.dumps(data, indent=1, ensure_ascii=False) + txt[txt.rindex('}') + 1:])
    json.dump(rows, open('/tmp/goodluck-gallery-rows.json', 'w'), indent=1)
    over = [(r['id'], k, v[1]) for r in rows for k, v in r['sizes'].items() if v[1] > BUDGET_KB.get(int(k.split('.')[0]), 999) * 1024]
    print('files written:', sum(len(r['sizes']) for r in rows), '| over budget:', over or 'none')


if __name__ == '__main__':
    main(os.path.expanduser(sys.argv[1]))
