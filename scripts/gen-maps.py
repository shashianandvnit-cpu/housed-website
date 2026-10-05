#!/usr/bin/env python3
"""Two static maps for the property pages: OpenStreetMap tiles at zoom 15, sharp (no blur, no fade, no resampling), lossy WebP at
quality 70, each under 60 KB (if 70 does not fit, the highest quality below it that does, and the script says so). Infinity is 800x480 (the pin and both destinations need more than 400 px at zoom 15), Goodluck 800x400.
Coordinates come from mktg/rank/config.json (the listing pin and the named destinations). Road routes come from the public OSRM demo
server (driving, OpenStreetMap data); if it is unreachable the line falls back to a straight segment and the script says so.
Pins, route, 28 px destination labels and "(c) OpenStreetMap contributors" are drawn on top of the tiles. Needs staticmap and Pillow:
  python3 scripts/gen-maps.py   (writes public/img/map/infinity.webp and goodluck.webp)
Tile use: a dozen tile requests per map with an identifying User-Agent, run by hand, not on a schedule (OSM tile usage policy)."""
import io, json, os, sys
import requests
from PIL import Image, ImageDraw, ImageFont
from staticmap import StaticMap
from staticmap.staticmap import _lon_to_x, _lat_to_y

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CFG = json.load(open(os.path.expanduser('~/HousedPG/mktg/rank/config.json')))
UA = {'User-Agent': 'HousedPG-static-map/1.0 (+https://www.housed.co.in; run by hand)'}
Z, QUALITY, CAP, MARGIN, TILE = 15, 70, 60000, 28, 256
NAVY, TEAL, WHITE = (31, 45, 92), (14, 124, 123), (255, 255, 255)
NOTE = '© OpenStreetMap contributors'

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

def overlap(r, o, pad=0):
    return r[0] < o[2] + pad and r[2] > o[0] - pad and r[1] < o[3] + pad and r[3] > o[1] - pad

def build(area, home, dests, out, W, H):
    P = pts(area); a = P[home]; routes = []
    for d in dests:
        line, info = route(a, P[d]); routes.append(line); print(f'  {home} -> {d}: {info}')
    f1, f2 = font(28), font(16)
    probe = ImageDraw.Draw(Image.new('RGB', (4, 4)))
    ntw = probe.textlength(NOTE, font=f2); att = (W - ntw - 12, H - 26, W, H)
    allp = [a] + [P[d] for d in dests] + [p for l in routes for p in l]
    cx = (min(p[0] for p in allp) + max(p[0] for p in allp)) / 2; cy = (min(p[1] for p in allp) + max(p[1] for p in allp)) / 2

    def layout(cx, cy):
        """Pixel positions for a frame centred on (cx, cy): pin, dots, label boxes. Pure arithmetic, no tiles."""
        X0, Y0 = _lon_to_x(cx, Z), _lat_to_y(cy, Z)
        px = lambda p: ((_lon_to_x(p[0], Z) - X0) * TILE + W / 2, (_lat_to_y(p[1], Z) - Y0) * TILE + H / 2)
        x, y = px(a); pin = (x - 14, y - 36, x + 14, y + 2)
        placed, items = [pin], [pin]
        dots = {n: px(P[n]) for n in dests}
        for n, (dx, dy) in dots.items(): placed.append((dx - 11, dy - 11, dx + 11, dy + 11)); items.append(placed[-1])
        labels = {}
        for n in sorted(dests, key=lambda n: -dots[n][0]):
            dx, dy = dots[n]; tw = probe.textlength(n, font=f1); bw, bh = tw + 16, 40
            cands = [(dx + 16, dy - bh / 2), (dx - 16 - bw, dy - bh / 2), (dx + 16, dy - bh - 4), (dx - 16 - bw, dy - bh - 4), (dx + 16, dy + 6), (dx - 16 - bw, dy + 6)]
            for lx, ly in cands:
                box = (lx, ly, lx + bw, ly + bh)
                if box[0] >= 6 and box[2] <= W - 6 and box[1] >= 6 and box[3] <= H - 6 and not any(overlap(box, o, 2) for o in placed + [att]): break
            else: sys.exit(f'{out}: no free place for the label "{n}"')
            placed.append(box); items.append(box); labels[n] = box
        for l in routes:
            for p in l: q = px(p); items.append((q[0] - 3, q[1] - 3, q[0] + 3, q[1] + 3))
        return px, pin, dots, labels, items

    for _ in range(4):                                  # centre the pin, dots, labels and route in the frame
        px, pin, dots, labels, items = layout(cx, cy)
        l, t, r, b = min(i[0] for i in items), min(i[1] for i in items), max(i[2] for i in items), max(i[3] for i in items)
        sx, sy = (l + r) / 2 - W / 2, (t + b) / 2 - H / 2
        if abs(sx) < 0.5 and abs(sy) < 0.5: break
        X0 = _lon_to_x(cx, Z) + sx / TILE; Y0 = _lat_to_y(cy, Z) + sy / TILE
        from staticmap.staticmap import _x_to_lon, _y_to_lat
        cx, cy = _x_to_lon(X0, Z), _y_to_lat(Y0, Z)
    px, pin, dots, labels, items = layout(cx, cy)
    l, t, r, b = min(i[0] for i in items), min(i[1] for i in items), max(i[2] for i in items), max(i[3] for i in items)
    room = (l, t, W - r, H - b)
    if min(room) < MARGIN: sys.exit(f'{out}: only {min(room):.0f} px of room around the pins and labels (need {MARGIN}): {room}')

    m = StaticMap(W, H, url_template='https://tile.openstreetmap.org/{z}/{x}/{y}.png', headers=UA)
    img = m.render(zoom=Z, center=(cx, cy)).convert('RGB')
    d = ImageDraw.Draw(img)
    for line in routes:                                  # route: white casing, navy line
        d.line([px(p) for p in line], fill=WHITE, width=10, joint='curve')
    for line in routes:
        d.line([px(p) for p in line], fill=NAVY, width=5, joint='curve')
    for n, (dx, dy) in dots.items():                     # destinations: navy dot with white ring, 28 px name label
        d.ellipse((dx-10, dy-10, dx+10, dy+10), fill=WHITE); d.ellipse((dx-6, dy-6, dx+6, dy+6), fill=NAVY)
        bx = labels[n]; d.rectangle(bx, fill=WHITE); d.text((bx[0] + 8, bx[1] + 2), n, fill=NAVY, font=f1)
    x, y = px(a)                                         # property: teal pin, tip on the point, white outline
    d.polygon([(x-12, y-18), (x+12, y-18), (x, y+2)], fill=WHITE); d.ellipse((x-14, y-36, x+14, y-8), fill=WHITE)
    d.polygon([(x-9, y-17), (x+9, y-17), (x, y-1)], fill=TEAL); d.ellipse((x-11, y-34, x+11, y-10), fill=TEAL); d.ellipse((x-4, y-27, x+4, y-19), fill=WHITE)
    d.rectangle(att, fill=WHITE); d.text((W - ntw - 6, H - 23), NOTE, fill=(40, 40, 40), font=f2)

    if os.environ.get('GEN_MAPS_DUMP'): img.save(os.path.join(os.environ['GEN_MAPS_DUMP'], out.replace('.webp', '.png')))
    for q in range(QUALITY, 29, -1):                     # quality 70; only if that is over the cap, the highest quality below it that fits
        buf = io.BytesIO(); img.save(buf, 'WEBP', quality=q, method=6)
        if buf.tell() <= CAP: break
    else: sys.exit(f'{out}: over the {CAP} cap down to quality 30')
    if q != QUALITY: print(f'  NOTE {out}: quality {QUALITY} gives more than {CAP} bytes; using quality {q}')
    open(os.path.join(ROOT, 'public/img/map', out), 'wb').write(buf.getvalue())
    print(f'  wrote {out}: {buf.tell()} bytes, quality {q}, {W}x{H}, zoom {Z}, room around pins and labels {min(room):.0f}+ px (l,t,r,b {tuple(round(v) for v in room)})')

os.makedirs(os.path.join(ROOT, 'public/img/map'), exist_ok=True)
print('Infinity'); build('Infinity', 'Listing pin (Housed Infinity PG, Tulaja Bhavani Nagar)', ['EON IT Park', 'WTC Kharadi'], 'infinity.webp', 800, 480)
print('Goodluck'); build('Goodluck', 'Listing pin (Goodluck Girls PG, near Ganga Nebula)', ['Symbiosis SCMS'], 'goodluck.webp', 800, 400)
