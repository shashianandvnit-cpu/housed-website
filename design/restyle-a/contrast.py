# WCAG 2 contrast of every text/background pair each theme sets (computed from the oklch tokens, not from screenshots).
import json, math, pathlib, re
HERE = pathlib.Path(__file__).parent
def lum(s):
    L, C, H = (float(x) for x in re.match(r'oklch\(([\d.]+)% ([\d.]+) ([\d.]+)\)', s).groups()); L /= 100
    a, b = C * math.cos(math.radians(H)), C * math.sin(math.radians(H))
    l, m, s_ = (L + .3963377774*a + .2158037573*b)**3, (L - .1055613458*a - .0638541728*b)**3, (L - .0894841775*a - 1.291485548*b)**3
    rgb = (4.0767416621*l - 3.3077115913*m + .2309699292*s_, -1.2684380046*l + 2.6097574011*m - .3413193965*s_, -.0041960863*l - .7034186147*m + 1.707614701*s_)
    r, g, bb = (min(1, max(0, x)) for x in rgb)
    return .2126*r + .7152*g + .0722*bb
def ratio(a, b):
    x, y = sorted((lum(a), lum(b)), reverse=True); return (x + .05) / (y + .05)
res = {k: {n: round(ratio(f, bg), 2) for n, f, bg in t['pairs']} for k, t in json.loads((HERE / 'themes.json').read_text()).items()}
(HERE / 'contrast.json').write_text(json.dumps(res, indent=1))
for k, v in res.items():
    print(k, 'min', min(v.values()), 'below 4.5:', {n: r for n, r in v.items() if r < 4.5} or 'none')
