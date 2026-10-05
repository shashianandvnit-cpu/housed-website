#!/usr/bin/env python3
"""Two static maps for the property pages: OpenStreetMap tiles at zoom 15, 800x400, sharp (no blur), lossy WebP quality 70 or better, under 35 KB.
Coordinates come from mktg/rank/config.json (the listing pin and the named destinations). The road route comes from the public OSRM
demo server (driving, OpenStreetMap data); if it is unreachable the line falls back to a straight segment and the script says so.
"(c) OpenStreetMap contributors" is burned into the bottom-right corner. Needs staticmap and Pillow:
  python3 scripts/gen-maps.py   (writes public/img/map/infinity.webp and goodluck.webp)
Tile use: three or four tile requests per map with an identifying User-Agent, run by hand, not on a schedule (OSM tile usage policy)."""
import io, json, os, sys
import requests
from PIL import Image, ImageDraw, ImageFont
from staticmap import StaticMap, Line
from staticmap.staticmap import _lon_to_x, _lat_to_y

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CFG = json.load(open(os.path.expanduser('~/HousedPG/mktg/rank/config.json')))
UA = {'User-Agent': 'HousedPG-static-map/1.0 (+https://www.housed.co.in; run by hand)'}
Z, W, H, CAP, QMIN = 15, 800, 400, 35000, 70
NAVY, TEAL, WHITE = (31, 45, 92), (14, 124, 123), (255, 255, 255)

def pts(area):
    return {p['label']: (p['lng'], p['lat']) for p in CFG['areas'][area]['points']}

def route(a, b):
    url = f'https://router.project-osrm.org/route/v1/driving/{a[0]},{a[1]};{b[0]},{b[1]}?overview=full&geometries=geojson'
    try:
        r = requests.get(url, headers=UA, timeout=20); r.raise_for_status()
        c = r.json()['routes'][0]
        return [tuple(x) for x in c['geometry']['coordinates']], f"{c['distance']/1000:.1f} km, {c['duration']/60:.0f} min (OSRM)"
    except Exception as e:  # network or routing failure: straight line, said out loud
        print('  route fallback to a straight line:', type(e).__name__, str(e)[:80]); return [a, b], 'straight line'

def font(size):
    for f in ('/System/Library/Fonts/Helvetica.ttc', '/System/Library/Fonts/Supplemental/Arial.ttf'):
        try: return ImageFont.truetype(f, size)
        except OSError: pass
    return ImageFont.load_default()

def encode(base, overlay):
    """Sharp: no blur and no resampling of the tile layer. Sharp OpenStreetMap detail at 800x400 and quality 70 is about 50 to 60 KB, so to
    stay under CAP at quality QMIN or better the tile layer is faded toward white (reduced contrast, edges and text kept), the least
    fade that fits; the route, pins, labels and attribution are drawn at full strength on top. Returns (description, bytes, image)."""
    white = Image.new('RGB', base.size, (255, 255, 255)); smallest = None
    for fade in (0.0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8):
        img = overlay(Image.blend(base, white, fade) if fade else base)
        for q in range(90, QMIN - 1, -1):
            buf = io.BytesIO(); img.save(buf, 'WEBP', quality=q, method=6); smallest = buf.tell()
            if smallest <= CAP: return f'tile fade {int(fade*100)}%, lossy q{q}', buf.getvalue(), img
    sys.exit(f'no fade up to 80% fits quality {QMIN} under {CAP} bytes (last {smallest})')

def build(area, home, dests, out, Z=Z):
    P = pts(area); a = P[home]; routes = []
    m = StaticMap(W, H, url_template='https://tile.openstreetmap.org/{z}/{x}/{y}.png', headers=UA)
    for d in dests:
        line, info = route(a, P[d]); routes.append((d, line, info)); print(f'  {home} -> {d}: {info}')
    allp = [a, (a[0], a[1] + 36 * 4.53 * 2 ** (15 - Z) / 111320), (a[0], a[1])] + [P[d] for d in dests] + [p for _, l, _ in routes for p in l]   # a point 36 px north of the pin tip: room for the pin sprite
    lons, lats = [p[0] for p in allp], [p[1] for p in allp]
    centre = ((min(lons) + max(lons)) / 2, (min(lats) + max(lats)) / 2)
    base = m.render(zoom=Z, center=centre).convert('RGB')
    px = lambda p: (m._x_to_px(_lon_to_x(p[0], Z)), m._y_to_px(_lat_to_y(p[1], Z)))
    f1, f2 = font(20), font(16)

    def overlay(img):
        img = img.copy(); d = ImageDraw.Draw(img)
        for _, line, _ in routes:                        # route: white casing, navy line
            xy = [px(p) for p in line]; d.line(xy, fill=WHITE, width=9, joint='curve')
        for _, line, _ in routes:
            xy = [px(p) for p in line]; d.line(xy, fill=NAVY, width=5, joint='curve')
        note = '\u00a9 OpenStreetMap contributors'
        ntw = d.textlength(note, font=f2); att = (W - ntw - 12, H - 24, W, H)
        placed = []                                      # label boxes already drawn: a later label that would overlap goes to the other side of its dot
        for name in sorted(dests, key=lambda n: -px(P[n])[0]):
            x, y = px(P[name]); d.ellipse((x-9, y-9, x+9, y+9), fill=WHITE); d.ellipse((x-6, y-6, x+6, y+6), fill=NAVY)
            tw = d.textlength(name, font=f1)
            hit = lambda r: any(r[0] < o[2] and r[2] > o[0] and r[1] < o[3] and r[3] > o[1] for o in placed + [att])
            for side in ('right', 'left'):
                lx = x + 14 if side == 'right' else x - 14 - tw
                box = (lx - 6, y - 15, lx + tw + 6, y + 13)
                if box[2] <= W and box[0] >= 0 and not hit(box): break
            else:
                box = (box[0], min(box[1], att[1] - 31), box[2], min(box[3], att[1] - 3))      # last resort: lift clear of the attribution
            placed.append(box); d.rectangle(box, fill=WHITE); d.text((box[0] + 6, box[1] + 2), name, fill=NAVY, font=f1)
        x, y = px(a)                                     # property: compact teal pin (30 px tall, tip on the point), white outline
        d.polygon([(x-11, y-17), (x+11, y-17), (x, y+1)], fill=WHITE); d.ellipse((x-13, y-33, x+13, y-7), fill=WHITE)
        d.polygon([(x-8, y-16), (x+8, y-16), (x, y-1)], fill=TEAL); d.ellipse((x-10, y-30, x+10, y-10), fill=TEAL); d.ellipse((x-4, y-24, x+4, y-16), fill=WHITE)
        d.rectangle(att, fill=WHITE); d.text((W - ntw - 6, H - 22), note, fill=(40, 40, 40), font=f2)
        return img

    kind, data, img = encode(base, overlay)
    path = os.path.join(ROOT, 'public/img/map', out)
    open(path, 'wb').write(data); print(f'  wrote {out}: {len(data)} bytes ({kind}), {img.size}')
    img.save('/tmp/' + out.replace('.webp', '_check.png'))

os.makedirs(os.path.join(ROOT, 'public/img/map'), exist_ok=True)
print('Infinity'); build('Infinity', 'Listing pin (Housed Infinity PG, Tulaja Bhavani Nagar)', ['EON IT Park', 'WTC Kharadi'], 'infinity.webp', Z=14)   # zoom 14: at zoom 15 the pin and both destinations need more than 400 px of height
print('Goodluck'); build('Goodluck', 'Listing pin (Goodluck Girls PG, near Ganga Nebula)', ['Symbiosis SCMS'], 'goodluck.webp')
