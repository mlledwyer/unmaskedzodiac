"""Draw the 1200x630 share images (og:image) for every page.

Reads assets/og/pages.json, which tools/build.py writes, and saves assets/og/<page>.png.
Run after build.py, then run build.py again so pages link the new images:

    python3 tools/build.py && python3 tools/og.py && python3 tools/build.py

Uses the site's own fonts, logo and constellation art. Black and white only.
"""
import html, json, os, re, sys
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OG = os.path.join(ROOT, "assets", "og")
SPECS = json.load(open(os.path.join(OG, "pages.json")))
NAMES = json.load(open(os.path.join(ROOT, "assets", "constellations", "names.json")))
LOGO = open(os.path.join(ROOT, "logo.svg")).read()
SKY_ORDER = ["aries", "taurus", "gemini", "cancer", "leo", "virgo", "libra", "scorpio", "sagittarius", "capricorn", "aquarius", "pisces"]
e = html.escape

CSS = """
*{box-sizing:border-box;margin:0}
html,body{width:1200px;height:630px;overflow:hidden;background:#fff;color:#000}
body{font:400 20px/1.3 "IBM Plex Sans",sans-serif}
.band{position:relative;height:276px;background:#000;color:#fff;border-bottom:6px solid #000;overflow:hidden}
.band svg.sky{position:absolute;inset:0;width:100%;height:100%}
.band .logo{position:absolute;left:56px;top:50%;transform:translateY(-50%);width:300px;line-height:0}
.band .logo svg{width:100%;height:auto}
.band .cap{position:absolute;right:56px;bottom:22px;border:2px solid #fff;background:#000;padding:8px 12px;font:500 16px/1 "IBM Plex Mono",monospace;text-transform:uppercase;letter-spacing:.06em}
.body{position:relative;height:354px;padding:34px 56px 0}
.kicker{font:500 19px/1 "IBM Plex Mono",monospace;text-transform:uppercase;letter-spacing:.06em}
h1{font:400 70px/.98 "Archivo Black",sans-serif;text-transform:uppercase;letter-spacing:-.01em;margin:14px 0 0;max-width:1090px;display:flex;align-items:baseline;gap:22px}
h1 .g{font-family:"UZ Signs","Noto Sans Symbols 2",sans-serif;font-size:.9em}
.chips{display:flex;gap:14px;margin-top:26px}
.chips span{border:3px solid #000;box-shadow:6px 6px 0 #000;padding:10px 16px 9px;font:500 19px/1 "IBM Plex Mono",monospace;text-transform:uppercase;letter-spacing:.05em}
.arche{margin-top:16px;border-top:3px solid #000;max-width:1088px}
.arche div{display:flex;align-items:baseline;gap:18px;padding:7px 0;border-bottom:1.5px solid #000}
.arche b{flex:0 0 96px;font:500 16px/1 "IBM Plex Mono",monospace;text-transform:uppercase;letter-spacing:.06em}
.arche i{font:600 23px/1.15 "IBM Plex Sans",sans-serif;font-style:normal;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.url{position:absolute;right:56px;bottom:22px;font:500 16px/1 "IBM Plex Mono",monospace;text-transform:uppercase;letter-spacing:.08em}
"""


def sky_svg(slug, lines=True):
    s = open(os.path.join(ROOT, "assets", "constellations", slug + ".svg")).read()
    if not lines:
        s = re.sub(r'<g class="cl".*?</g>', "", s, count=1, flags=re.S)
    s = s.replace('preserveAspectRatio="xMidYMid slice"', 'preserveAspectRatio="xMidYMid meet"')
    return s.replace("<svg ", '<svg class="sky" ', 1)


def card(name, sp):
    sky = sp.get("sky")
    # Pages with no sign of their own get a plain starfield (no constellation lines), picked by page name.
    field = sky_svg(sky) if sky else sky_svg(SKY_ORDER[sum(map(ord, name)) % 12], lines=False)
    cap = f'<div class="cap">{e(NAMES[sky]["la"])}, {e(NAMES[sky]["en"])}</div>' if sky else ""
    glyph = f'<span class="g">{sp["glyph"]}\ufe0e</span>' if sp.get("glyph") else ""
    body = f'<div class="kicker">{e(sp["kicker"])}</div><h1>{glyph}<span class="t">{e(sp["title"])}</span></h1>'
    if sp.get("arche"):
        body += '<div class="arche">' + "".join(f"<div><b>{e(a)}</b><i>{e(b)}</i></div>" for a, b in sp["arche"]) + "</div>"
    for row in sp.get("lines", []):
        body += '<div class="chips">' + "".join(f"<span>{e(t)}</span>" for t in row) + "</div>"
    return f"""<!DOCTYPE html><html><head><meta charset="utf-8"><link rel="stylesheet" href="fonts/fonts.css">
<style>@font-face{{font-family:"UZ Signs";src:url(fonts/zodiac-signs.woff2) format("woff2");unicode-range:U+2648-2653,U+FE0E}}{CSS}</style></head>
<body><div class="band">{field}<div class="logo">{LOGO}</div>{cap}</div><div class="body">{body}<div class="url">unmaskedzodiac.com</div></div></body></html>"""


FIT = """() => { const h = document.querySelector('h1'), b = document.querySelector('.body');
  let s = 70; const room = () => b.scrollHeight <= b.clientHeight && h.scrollWidth <= h.clientWidth + 1;
  while (s > 40 && !room()) { s -= 2; h.style.fontSize = s + 'px'; } }"""


def main(only=None):
    tmp = os.path.join(ROOT, "assets", "_og.html")   # beside fonts/ so relative font paths work
    try:
        with sync_playwright() as p:
            b = p.chromium.launch()
            pg = b.new_page(viewport={"width": 1200, "height": 630})
            for name, sp in SPECS.items():
                if only and name not in only:
                    continue
                open(tmp, "w").write(card(name, sp))
                pg.goto("file://" + tmp)
                pg.evaluate("document.fonts.ready")
                pg.evaluate(FIT)
                pg.screenshot(path=os.path.join(OG, name + ".png"))
            b.close()
    finally:
        if os.path.exists(tmp):
            os.remove(tmp)
    print(f"drew {len(only) if only else len(SPECS)} share images")


if __name__ == "__main__":
    main(sys.argv[1:] or None)
