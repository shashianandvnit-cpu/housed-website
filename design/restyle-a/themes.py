# Phase 1 shortlist: one override stylesheet per Hallmark theme (tokens from references/themes/<slug>.md, Hallmark 04977e1, MIT).
# Colour, type, surfaces, buttons, spacing only; no layout, copy or markup change. Writes themes/<slug>.css and themes.json.
import json, pathlib
HERE = pathlib.Path(__file__).parent
o = lambda L, C, H: f'oklch({L}% {C} {H})'
# Site rule (check A4 of the website pass): the muted text colour is at least 7:1 on the ground and on the grey surface.
import math, re
def _lum(s):
    L, C, H = (float(x) for x in re.match(r'oklch\(([\d.]+)% ([\d.]+) ([\d.]+)\)', s).groups()); L /= 100
    a, b = C * math.cos(math.radians(H)), C * math.sin(math.radians(H))
    l, m, q = (L + .3963377774*a + .2158037573*b)**3, (L - .1055613458*a - .0638541728*b)**3, (L - .0894841775*a - 1.291485548*b)**3
    r, g, bb = (min(1, max(0, x)) for x in (4.0767416621*l - 3.3077115913*m + .2309699292*q, -1.2684380046*l + 2.6097574011*m - .3413193965*q, -.0041960863*l - .7034186147*m + 1.707614701*q))
    return .2126*r + .7152*g + .0722*bb
def _ratio(a, b):
    x, y = sorted((_lum(a), _lum(b)), reverse=True); return (x + .05) / (y + .05)
def muted7(muted, paper, surface):
    L, C, H = re.match(r'oklch\(([\d.]+)% ([\d.]+) ([\d.]+)\)', muted).groups(); L = float(L)
    step = .5 if _lum(paper) < .2 else -.5
    while min(_ratio(o(L, C, H), paper), _ratio(o(L, C, H), surface)) < 7.05: L += step
    return o(L, C, H)
faces = (HERE / 'fonts' / 'faces.css').read_text().splitlines()
T = {}
def theme(slug, name, display, body, why, files, **v):
    v['muted'] = muted7(v['muted'], v['paper'], v['surface'])
    T[slug] = dict(name=name, display=display, body=body, why=why, preload=files, v=v)

theme('atelier', 'Atelier', 'Sentient', 'Hanken Grotesk', 'limewash paper, umber ink, slate-blue accent, hairlines',
  ['sentient-400', 'hanken-grotesk-latin-400'],
  paper=o(94.5,.01,76), surface=o(91.8,.013,74), card=o(97.6,.007,82), ink=o(19,.024,52), ink2=o(31,.018,54), muted=o(45,.014,60), rule=o(81,.011,70),
  accent=o(41,.075,248), hover=o(33,.07,248), accentink=o(96,.008,76), btn=o(19,.024,52), btnhover=o(31,.018,54), btnink=o(96,.008,76),
  band=o(91.8,.013,74), onband=o(19,.024,52), onband2=o(31,.018,54), dark=o(88,.015,72), dark2=o(97.6,.007,82), ondark=o(19,.024,52), ondark2=o(31,.018,54), figure=o(19,.024,52),
  bar=o(97.6,.007,82), onbar=o(19,.024,52), hi=o(97.6,.007,82), onhi=o(19,.024,52), star=o(50,.095,70), rcard='0px', rpanel='0px', rbtn='3px', shadow='0 14px 36px -24px oklch(30% .03 55 / .35)', border='1px', bordercol=o(81,.011,70), hweight='400', htrack='-.01em')
theme('kiln', 'Kiln (the one dark option)', 'Boska', 'Geist', 'near-black ground, cream ink, one ember accent, large radius',
  ['boska-500', 'geist-latin-400'],
  paper=o(13,.012,40), surface=o(17.5,.016,40), card=o(21,.018,40), ink=o(94,.02,80), ink2=o(84,.025,70), muted=o(72,.03,60), rule=o(31,.015,50),
  accent=o(70,.2,45), hover=o(76,.19,56), accentink=o(14,.02,40), btn=o(70,.2,45), btnhover=o(76,.19,56), btnink=o(14,.02,40),
  band=o(13,.012,40), onband=o(94,.02,80), onband2=o(80,.025,70), dark=o(17.5,.016,40), dark2=o(22,.018,40), ondark=o(94,.02,80), ondark2=o(78,.025,70), figure=o(89,.14,78),
  bar=o(22,.018,40), onbar=o(94,.02,80), hi=o(22,.07,22), onhi=o(94,.02,80), star=o(76,.19,56), rcard='16px', rpanel='28px', rbtn='999px', shadow='0 30px 60px -30px oklch(8% .01 40 / .6)', border='1px', bordercol=o(31,.015,50), hweight='500', htrack='-.015em')
theme('terrazzo', 'Terrazzo', 'Syne', 'Onest', 'off-white paper, white cards in ink rules, hard offset shadow, rust accent',
  ['syne-latin-700', 'onest-latin-400'],
  paper=o(96,.009,82), surface=o(92,.012,82), card=o(99.5,.003,82), ink=o(16,.006,60), ink2=o(27,.006,60), muted=o(44,.01,60), rule=o(81,.012,80),
  accent=o(50,.15,38), hover=o(41,.13,38), accentink=o(99.5,.003,82), btn=o(16,.006,60), btnhover=o(27,.006,60), btnink=o(99.5,.003,82),
  band=o(92,.012,82), onband=o(16,.006,60), onband2=o(27,.006,60), dark=o(16,.006,60), dark2=o(24,.006,60), ondark=o(96,.01,80), ondark2=o(80,.012,80), figure=o(84,.09,60),
  bar=o(99.5,.003,82), onbar=o(16,.006,60), hi=o(99.5,.003,82), onhi=o(16,.006,60), star=o(50,.15,38), rcard='0px', rpanel='0px', rbtn='0px', shadow=f'8px 8px 0 {o(87.5,.014,80)}', border='2px', bordercol=o(16,.006,60), hweight='700', htrack='-.02em')
theme('wayfind', 'Wayfind', 'Chivo Mono', 'Chivo Mono', 'cool grey paper, blue-black ink, square 2px borders, cobalt accent, amber figures on ink',
  ['chivo-mono-latin-800', 'chivo-mono-latin-400'],
  paper=o(95.5,.006,250), surface=o(91,.009,250), card=o(99.5,.005,250), ink=o(16,.014,262), ink2=o(29,.014,262), muted=o(45,.016,260), rule=o(80,.011,250),
  accent=o(49,.22,264), hover=o(40,.2,264), accentink=o(99.5,.003,250), btn=o(49,.22,264), btnhover=o(40,.2,264), btnink=o(99.5,.003,250),
  band=o(91,.009,250), onband=o(16,.014,262), onband2=o(29,.014,262), dark=o(16,.014,262), dark2=o(23,.014,262), ondark=o(96,.005,250), ondark2=o(80,.011,250), figure=o(81,.16,82),
  bar=o(99.5,.005,250), onbar=o(16,.014,262), hi=o(16,.014,262), onhi=o(96,.005,250), star=o(55,.13,70), rcard='0px', rpanel='0px', rbtn='0px', shadow='none', border='2px', bordercol=o(16,.014,262), hweight='800', htrack='-.03em')
theme('solstice', 'Solstice', 'Yeseva One', 'Archivo', 'cream paper, warm brown ink, gold hairlines, hard paper shadow, vermilion accent, pill buttons',
  ['yeseva-one-latin-400', 'archivo-latin-400'],
  paper=o(94,.03,80), surface=o(89,.05,80), card=o(97,.02,85), ink=o(27,.05,50), ink2=o(34,.05,50), muted=o(43,.06,55), rule=o(80,.07,78),
  accent=o(50,.19,24), hover=o(42,.17,24), accentink=o(97,.02,85), btn=o(50,.19,24), btnhover=o(42,.17,24), btnink=o(97,.02,85),
  band=o(94,.03,80), onband=o(27,.05,50), onband2=o(36,.05,50), dark=o(27,.05,40), dark2=o(33,.05,40), ondark=o(94,.03,80), ondark2=o(82,.05,78), figure=o(84,.11,80),
  bar=o(97,.02,85), onbar=o(27,.05,50), hi=o(97,.02,85), onhi=o(27,.05,50), star=o(56,.13,65), rcard='0px', rpanel='0px', rbtn='999px', shadow=f'8px 8px 0 {o(89,.05,80)}', border='1px', bordercol=o(74,.14,75), hweight='400', htrack='0em')
theme('garden', 'Garden', 'Vollkorn', 'Hanken Grotesk', 'warm oat paper, deep green ink, soft tints, flat surfaces, leaf-green accent, pill buttons',
  ['vollkorn-latin-600', 'hanken-grotesk-latin-400'],
  paper=o(95.8,.024,90), surface=o(92.6,.03,90), card=o(97.6,.018,92), ink=o(23,.05,152), ink2=o(33,.048,150), muted=o(43,.034,142), rule=o(83,.024,112),
  accent=o(44,.13,142), hover=o(36,.11,142), accentink=o(97,.015,95), btn=o(44,.13,142), btnhover=o(36,.11,142), btnink=o(97,.015,95),
  band=o(92.6,.03,90), onband=o(23,.05,152), onband2=o(33,.048,150), dark=o(23,.05,152), dark2=o(29,.05,152), ondark=o(95.8,.024,90), ondark2=o(84,.03,112), figure=o(86,.075,128),
  bar=o(97.6,.018,92), onbar=o(23,.05,152), hi=o(86,.075,128), onhi=o(23,.05,152), star=o(55,.12,70), rcard='4px', rpanel='4px', rbtn='999px', shadow='none', border='1px', bordercol=o(83,.024,112), hweight='600', htrack='-.01em')

RULES = '''
:root{--ground:@paper;--surface:@surface;--text:@ink;--body-2:@ink2;--muted:@muted;--rule:@rule;--field:@muted;--dark:@dark;--dark-2:@dark2;--on-dark:@ondark2;--accent:@accent;--accent-hover:@hover;--saffron:@star;
--r-input:@rbtn_input;--r-btn:@rbtn;--r-card:@rcard;--r-panel:@rpanel;--r-chip:@rbtn;--font:"@body",system-ui,sans-serif;--serif:"@display",Georgia,serif}
h1,h2,h3,.pc .v,.room .p,.srow .v,.pcard .pr b{font-family:var(--serif);font-weight:@hweight;letter-spacing:@htrack}
html{font-weight:400}
.glance h2{font-family:var(--font);letter-spacing:0;text-transform:none;font-size:.875rem}
.btn,.btn:hover{background:@btn;color:@btnink;box-shadow:none}.btn:hover,.btn:active{background:@btnhover}
.btn--ghost,.btn--ghost:hover{background:transparent;color:var(--text);border:@border solid var(--text)}.btn--ghost:active{background:var(--surface)}
.hd{border-bottom-color:@bordercol}
@media (min-width:1024px){.hd-wa,.hd-wa:hover{background:@btn;color:@btnink}}
.top,.page-h{background:@band;color:@onband;border-radius:0;border-bottom:@border solid @bordercol}
.title h1,.page-h h1,.top .rating,.page-h .rating{color:@onband}
.title .sub,.title .addr,.title .glance,.title .lede,.page-h p,.page-h .lede,.title .addr .rating span:not(.st),.top .rating span:not(.st),.page-h .rating span:not(.st){color:@onband2}
.page-h p a,.title a:not(.btn),.page-h .rating a{color:@onband}
.title .btn--ghost,.page-h .btn--ghost,.title .btn--ghost:hover,.page-h .btn--ghost:hover{color:@onband;border:@border solid @onband}
.gallery{background:none}.g-item{border-radius:@rcard}.g-strip{border-radius:@rcard}
.g-all,.g-all:hover{background:var(--surface);color:var(--accent);border-radius:@rcard}
.pc{background:@card;border:@border solid @bordercol;box-shadow:@shadow;border-radius:@rcard}
.pc:first-child{background:@hi;border-color:@bordercol;color:@onhi}.pc:first-child .l,.pc:first-child .n,.pc:first-child .v{color:@onhi}
.pc-row{gap:16px}
.tile{background:var(--surface);border-radius:@rcard}
.tile:nth-child(1){background:@dark;color:@ondark}.tile:nth-child(1) .icon svg{color:@figure}
.tile:nth-child(4){background:@hi;color:@onhi;border:@border solid @bordercol}.tile:nth-child(4) .icon svg{color:@onhi}
.dark,.col>.dark{background:@dark;color:@ondark;border-radius:@rpanel}
.dark a:not(.btn){color:@ondark}.dark :focus-visible{outline-color:@ondark}
.dark .srow .k,.dark .terms,.room .d,.room .p small{color:@ondark2}
.room{background:@dark2;border-radius:@rcard;box-shadow:none}.room::after{display:none}.room .p{color:@figure}
.dark .btn--ghost,.dark .btn--ghost:hover{color:@ondark;border:@border solid @ondark}
.commute .n{background:var(--text);color:var(--ground);border-radius:@rbtn}
.review,.quick .qa{background:@card;border:@border solid @bordercol;border-radius:@rcard;box-shadow:none}
.av{background:@btn;color:@btnink}
.faq-list summary::after{background:var(--surface);border-radius:@rbtn}.faq-list details[open]>summary::after{background:@btn;color:@btnink}
.side{background:var(--surface)}.side input,.side select{background:@card;color:var(--text);border:@border solid var(--field);border-radius:@rbtn_input}
@media (min-width:1024px){.side{background:@card;border:@border solid @bordercol;border-top:@border solid @bordercol;box-shadow:@shadow;border-radius:@rpanel}}
.chips a{background:@card;border:@border solid @bordercol;border-radius:@rbtn}
.pcard{background:@card;border:@border solid @bordercol;box-shadow:@shadow;border-radius:@rcard}.pcard .pr div:first-child b{color:var(--accent)}
.cta-bar{background:@bar;border:@border solid @bordercol;border-radius:@rpanel_bar;box-shadow:0 10px 28px rgba(0,0,0,.18)}
.cta-bar .btn--ghost,.cta-bar .btn--ghost:hover{color:@onbar;border:@border solid @onbar}
.foot{background:@dark;color:@ondark2}.foot .n,.foot a{color:@ondark}
/* h1 size per face, so the property photo does not start lower than today */
.title h1,.page-h h1{font-size:@h1m}
@media (min-width:1024px){.title h1,.page-h h1{font-size:@h1d}}
'''
H1 = {'atelier': ('2.25rem', '3.5rem'), 'kiln': ('2.25rem', '4.5rem'), 'terrazzo': ('1.875rem', '3rem'), 'wayfind': ('1.75rem', '3rem'), 'solstice': ('2rem', '3.5rem'), 'garden': ('2.25rem', '3.5rem')}
OUT = HERE / 'themes'
meta = {}
for slug, t in T.items():
    v = dict(t['v'], display=t['display'], body=t['body'], h1m=H1[slug][0], h1d=H1[slug][1])
    v['rbtn_input'] = '12px' if v['rbtn'] == '999px' else v['rbtn']
    v['rpanel_bar'] = {'0px': '0px', '4px': '12px'}.get(v['rpanel'], '22px')
    css = RULES
    for k in sorted(v, key=len, reverse=True):
        css = css.replace('@' + k, v[k]) if k != 'media' else css
    css = css.replace('@@', '@')
    assert '@' not in css.replace('@media', ''), (slug, css[css.index('@'):][:60])
    fams = {t['display'], t['body']}
    ff = '\n'.join(l for l in faces if any(f"'{f}'" in l for f in fams))
    extra = '.brand{background:oklch(96% .008 80);padding:0 10px;border-radius:6px}\n' if slug == 'kiln' else ('body{letter-spacing:-.03em}\n' if slug == 'wayfind' else '')
    (OUT / f'{slug}.css').write_text(f'/* Hallmark {slug} */\n{ff}\n{css}{extra}')
    meta[slug] = dict(name=t['name'], display=t['display'], body=t['body'], why=t['why'], preload=t['preload'], theme_color=v['paper'],
        colours={'paper': v['paper'], 'surface': v['surface'], 'ink': v['ink'], 'accent': v['accent'], 'button': v['btn'], 'dark band': v['dark']},
        pairs=[('body text on paper', v['ink'], v['paper']), ('muted text on surface', v['muted'], v['surface']), ('muted text on paper', v['muted'], v['paper']), ('link on paper', v['accent'], v['paper']), ('link on surface', v['accent'], v['surface']),
               ('button label', v['btnink'], v['btn']), ('title band small text', v['onband2'], v['band']), ('dark band small text', v['ondark2'], v['dark']), ('room card small text', v['ondark2'], v['dark2']), ('room price', v['figure'], v['dark2']), ('first price card', v['onhi'], v['hi'])])
(HERE / 'themes.json').write_text(json.dumps(meta, indent=1))
