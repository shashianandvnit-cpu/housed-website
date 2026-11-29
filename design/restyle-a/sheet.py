# Contact sheet from themes.json, contrast.json and shots.mjs output. Usage: python3 -I sheet.py <shotsOutDir> <downloadsDir>
import json, math, pathlib, re, shutil, sys, html, datetime
HERE = pathlib.Path(__file__).parent; src = pathlib.Path(sys.argv[1]); dl = pathlib.Path(sys.argv[2])
name = 'hallmark_shortlist_2026-11-30'; png = dl / f'{name}_png'; png.mkdir(exist_ok=True)
for f in (src / 'png').glob('*.png'): shutil.copy(f, png / f.name)
meta = json.loads((HERE / 'themes.json').read_text()); con = json.loads((HERE / 'contrast.json').read_text()); probe = json.loads((src / 'probe.json').read_text())
P = {(r['theme'], r['page'], r['width']): r for r in probe['probe']}
def hexof(s):
    L, C, H = (float(x) for x in re.match(r'oklch\(([\d.]+)% ([\d.]+) ([\d.]+)\)', s).groups()); L /= 100
    a, b = C*math.cos(math.radians(H)), C*math.sin(math.radians(H))
    l, m, q = (L+.3963377774*a+.2158037573*b)**3, (L-.1055613458*a-.0638541728*b)**3, (L-.0894841775*a-1.291485548*b)**3
    rgb = (4.0767416621*l-3.3077115913*m+.2309699292*q, -1.2684380046*l+2.6097574011*m-.3413193965*q, -.0041960863*l-.7034186147*m+1.707614701*q)
    return '#' + ''.join(f'{round(255*min(1,max(0, 12.92*x if x <= .0031308 else 1.055*x**(1/2.4)-.055))):02x}' for x in rgb)
CUR = dict(name='Today (live, for comparison)', display='Newsreader', body='Manrope', why='what is live now', colours={'paper': '#fbfcfb', 'surface': '#eef4f2', 'ink': '#0b1f1e', 'accent': '#0e7c7b', 'button': '#0e7c7b', 'dark band': '#0b1f1e'})
def facts(k):
    a, b = P[(k,'kharadi',390)], P[(k,'kharadi',1440)]; c, d = P[('current','kharadi',390)], P[('current','kharadi',1440)]
    diff = lambda x, y: 'same as today' if x == y else f"{abs(x-y)} px {'lower' if x > y else 'higher'} than today"
    out = [f"/pg-in-kharadi photo top at 390: {a['photoTop']} px" + ('' if k == 'current' else f" ({diff(a['photoTop'], c['photoTop'])})"),
           f"at 1440: {b['photoTop']} px" + ('' if k == 'current' else f" ({diff(b['photoTop'], d['photoTop'])})"),
           f"fonts loaded on phone: {a['fontFiles']} files, {a['fontBytes']/1000:.0f} KB"]
    if k != 'current': out.append(f"lowest text contrast {min(con[k].values()):.2f}:1")
    return '. '.join(out) + '.'
S = []
for i, k in enumerate(['current'] + list(meta)):
    t = CUR if k == 'current' else meta[k]
    sw = ''.join(f'<li><i style="background:{v}"></i>{n} <code>{v if v.startswith("#") else hexof(v)}</code></li>' for n, v in t['colours'].items())
    fig = lambda p, w, cls: f'<figure class="{cls}"><a href="{name}_png/{k}-{p}-{w}-long.png"><img loading="lazy" src="{name}_png/{k}-{p}-{w}.png" alt="{html.escape(t["name"])}, {p} at {w}"></a><figcaption>{"Home" if p=="home" else "/pg-in-kharadi"}, {w} wide</figcaption></figure>'
    label = t['name'] if k == 'current' else f'{i}. {t["name"]}'
    S.append(f'<section id="{k}"><h2>{html.escape(label)}</h2><p><b>{t["display"]}</b> headings, <b>{t["body"]}</b> text. {t["why"][0].upper()+t["why"][1:]}.</p><ul class="sw">{sw}</ul><p class="f">{facts(k)}</p>'
             f'<div class="ph">{fig("home",390,"m")}{fig("kharadi",390,"m")}</div><div class="dk">{fig("home",1440,"d")}{fig("kharadi",1440,"d")}</div></section>')
nav = ' '.join(f'<a href="#{k}">{"Today" if k=="current" else meta[k]["name"].split(" (")[0]}</a>' for k in ['current'] + list(meta))
page = f'''<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Hallmark shortlist, 30 Nov 2026</title>
<style>body{{margin:0;padding:24px 16px;font:15px/1.5 system-ui,sans-serif;background:#eee;color:#111}}main{{max-width:1500px;margin:auto}}section{{background:#fff;padding:20px;margin:20px 0;border-radius:8px}}h2{{margin:0 0 4px}}nav a{{margin-right:14px}}
.sw{{display:flex;flex-wrap:wrap;gap:6px 18px;list-style:none;padding:0}}.sw i{{display:inline-block;width:22px;height:22px;border:1px solid #999;vertical-align:middle;margin-right:6px}}.f{{color:#444}}
.ph{{display:flex;gap:16px;flex-wrap:wrap}}.dk{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,560px),1fr));gap:16px;margin-top:16px}}figure{{margin:0}}figure.m{{width:min(300px,46vw)}}img{{width:100%;height:auto;display:block;border:1px solid #bbb}}figcaption{{font-size:13px;color:#555}}</style>
<main><h1>Pick one theme for the restyle preview</h1>
<p>Same layout, words, prices, photos and buttons in all six; only type, colour, surfaces, buttons and spacing differ. Click any picture for the longer page. Reply with a name or number.</p>
<p><b>My pick: Garden</b> (calm, neither pink nor male-coded, photo position on phones as today), but it is the heaviest on fonts until I trim them. <b>Atelier</b> is the quieter second.</p>
<p>Dropped from your eight: <b>Almanac</b> (its signal colour is a magenta pink) and <b>Vellum</b> (blackletter headings, hard to read in long titles on a phone). Wayfind stays but its all-monospace text pushes the property photo lower. The Housed logo is unchanged in every theme; Kiln needs a light plate behind it.</p>
<p><nav>{nav}</nav></p>{"".join(S)}
<p class="f">Observer: Claude Code on the Mac mini. Method: <code>astro build</code> of branch design-restyle-a-30nov (from 2b73c3a), one override stylesheet per theme (tokens from Hallmark 04977e1 theme files, adapted by me to this site) added to a copy of the build, served on 127.0.0.1, captured in Chrome for Testing with every outside request blocked, so Google map frames are empty. Contrast computed from the colour values for 11 text pairs per theme, not sampled from pixels. Font sizes are the files the browser requested; they are not yet trimmed. Screens captured {probe["at"]} (UTC). Not run yet: test suite, Lighthouse, Hallmark sloplint, independent review (Phase 3).</p></main></html>'''
(dl / f'{name}.html').write_text(page)
print(dl / f'{name}.html')
