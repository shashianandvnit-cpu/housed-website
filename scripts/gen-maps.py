#!/usr/bin/env python3
"""Two static maps for the property pages: OpenStreetMap tiles at zoom 15, 1200x600, WebP under 15 KB.
Coordinates come from mktg/rank/config.json (the listing pin and the named destinations). The road route comes from the public OSRM
demo server (driving, OpenStreetMap data); if it is unreachable the line falls back to a straight segment and the script says so.
"(c) OpenStreetMap contributors" is burned into the bottom-right corner. Needs staticmap and Pillow:
  python3 scripts/gen-maps.py   (writes public/img/map/infinity.webp and goodluck.webp)
Tile use: three or four tile requests per map with an identifying User-Agent, run by hand, not on a schedule (OSM tile usage policy)."""
import io, json, os, sys
import requests
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont
from staticmap import StaticMap, Line
from staticmap.staticmap import _lon_to_x, _lat_to_y

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CFG = json.load(open(os.path.expanduser('~/HousedPG/mktg/rank/config.json')))
UA = {'User-Agent': 'HousedPG-static-map/1.0 (+https://www.housed.co.in; run by hand)'}
Z, W, H, CAP = 15, 1200, 600, 15000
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
    """15 KB for 1200x600 of OpenStreetMap detail is about 0.2 bit per pixel, so the tile layer is softened first (the least Gaussian
    blur at which a lossy WebP of quality 35 or better fits under CAP) and desaturated; the route, pins, labels and the attribution are
    drawn crisp on top afterwards. Returns (description, bytes, image)."""
    for sigma in (1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0, 5.0):
        soft = ImageEnhance.Color(base.filter(ImageFilter.GaussianBlur(sigma))).enhance(0.55)
        img = overlay(soft)
        for q in range(80, 34, -1):
            buf = io.BytesIO(); img.save(buf, 'WEBP', quality=q, method=6)
            if buf.tell() <= CAP: return f'tile blur {sigma}, lossy q{q}', buf.getvalue(), img
    sys.exit('cannot reach the size cap')

def build(area, home, dests, out):
    P = pts(area); a = P[home]; routes = []
    m = StaticMap(W, H, url_template='https://tile.openstreetmap.org/{z}/{x}/{y}.png', headers=UA)
    for d in dests:
        line, info = route(a, P[d]); routes.append((d, line, info)); print(f'  {home} -> {d}: {info}')
    allp = [a] + [P[d] for d in dests] + [p for _, l, _ in routes for p in l]
    lons, lats = [p[0] for p in allp], [p[1] for p in allp]
    centre = ((min(lons) + max(lons)) / 2, (min(lats) + max(lats)) / 2)
    base = m.render(zoom=Z, center=centre).convert('RGB')
    px = lambda p: (m._x_to_px(_lon_to_x(p[0], Z)), m._y_to_px(_lat_to_y(p[1], Z)))
    f1, f2 = font(22), font(18)

    def overlay(img):
        img = img.copy(); d = ImageDraw.Draw(img)
        for _, line, _ in routes:                        # route: white casing, navy line
            xy = [px(p) for p in line]; d.line(xy, fill=WHITE, width=11, joint='curve'); 
        for _, line, _ in routes:
            xy = [px(p) for p in line]; d.line(xy, fill=NAVY, width=6, joint='curve')
        for name in dests:                               # destinations: navy dot with white ring, name label
            x, y = px(P[name]); d.ellipse((x-11, y-11, x+11, y+11), fill=WHITE); d.ellipse((x-7, y-7, x+7, y+7), fill=NAVY)
            tw = d.textlength(name, font=f1); lx, ly = x + 16, y - 34
            d.rectangle((lx-6, ly-3, lx+tw+6, ly+27), fill=WHITE); d.text((lx, ly), name, fill=NAVY, font=f1)
        x, y = px(a)                                     # property: teal pin with white outline
        d.polygon([(x-18, y-30), (x+18, y-30), (x, y+2)], fill=WHITE); d.ellipse((x-21, y-54, x+21, y-12), fill=WHITE)
        d.polygon([(x-14, y-28), (x+14, y-28), (x, y-2)], fill=TEAL); d.ellipse((x-17, y-50, x+17, y-16), fill=TEAL); d.ellipse((x-7, y-41, x+7, y-27), fill=WHITE)
        note = '\u00a9 OpenStreetMap contributors'
        tw = d.textlength(note, font=f2); d.rectangle((W-tw-14, H-26, W, H), fill=WHITE); d.text((W-tw-7, H-24), note, fill=(40, 40, 40), font=f2)
        return img

    kind, data, img = encode(base, overlay)
    path = os.path.join(ROOT, 'public/img/map', out)
    open(path, 'wb').write(data); print(f'  wrote {out}: {len(data)} bytes ({kind}), {img.size}')
    img.save('/tmp/' + out.replace('.webp', '_check.png'))

os.makedirs(os.path.join(ROOT, 'public/img/map'), exist_ok=True)
print('Infinity'); build('Infinity', 'Listing pin (Housed Infinity PG, Tulaja Bhavani Nagar)', ['EON IT Park', 'WTC Kharadi'], 'infinity.webp')
print('Goodluck'); build('Goodluck', 'Listing pin (Goodluck Girls PG, near Ganga Nebula)', ['Symbiosis SCMS'], 'goodluck.webp')
