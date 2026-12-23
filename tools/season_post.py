"""White Instagram carousel: "Capricorn season, unmasked" (cover + ADHD, Autism, AuDHD), 1080x1350.
Matches the sign post style (black top bar, boxed card, flames). Writes graphics/posts/capricorn-season/."""
import html, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from carousel_special_interests import sky
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "graphics", "posts", "capricorn-season")
src = open(os.path.join(ROOT, "tools", "build.py")).read()
FLAME = re.search(r'^FLAME = (.+)$', src, re.M).group(1)
FLAME = eval(FLAME)
e = html.escape
DATES = "Dec 22 to Jan 19"

SLIDES = [
    ("adhd", "ADHD", 1, "The big plans season",
     "Capricorn season loves a five-year plan, and January turns up the pressure to overhaul everything. Your brain loves a five-minute plan. Both can be true.",
     ["Pick one goal, not twelve", "Make it visible: a sticky note beats an app", "Count the starts, not the streaks"]),
    ("autism", "Autism", 2, "The steady season",
     "After the noise and broken routines of the holidays, Capricorn season can feel like a deep breath. Structure is back in style, and you were already good at it.",
     ["Rebuild one routine at a time", "Plan your first week back in writing", "Tune out the \u201cnew year, new you\u201d noise"]),
    ("audhd", "AuDHD", 3, "The push and pull",
     "One part of you wants a color-coded plan for the whole year. The other part wants to set it on fire by February. Lower the bar on purpose and let both of you win.",
     ["Build a plan with room to break it", "Keep one routine, change one thing", "Rest counts as part of the plan"]),
]

CSS = """
*{box-sizing:border-box;margin:0}
html,body{width:1080px;height:1350px;overflow:hidden;background:#fff;color:#000}
body{font:400 36px/1.4 "IBM Plex Sans",sans-serif}
@font-face{font-family:"UZ Signs";src:url(fonts/zodiac-signs.woff2) format("woff2");unicode-range:U+2648-2653,U+FE0E;font-display:block}
.st{width:1080px;height:1350px;display:flex;flex-direction:column}
.bar{background:#000;color:#fff;padding:26px 56px;display:flex;justify-content:space-between;font:500 26px "IBM Plex Mono",monospace;text-transform:uppercase;letter-spacing:.04em}
.in{flex:1;padding:56px;display:flex;flex-direction:column;gap:34px;min-height:0}
.mono{font:500 30px "IBM Plex Mono",monospace;text-transform:uppercase;letter-spacing:.04em}
.row{display:flex;justify-content:space-between;align-items:center}
.fl{display:inline-flex;gap:6px}.fl svg{width:26px;height:34px}
.box{border:6px solid #000;box-shadow:22px 22px 0 #000;padding:48px;margin-right:22px}
.h{font:400 86px/.95 "Archivo Black",Impact,sans-serif;text-transform:uppercase;letter-spacing:-.01em}
.lead{font-size:36px;line-height:1.38;margin-top:30px}
.traits{list-style:none;padding:0;margin-top:34px;border-top:6px solid #000}
.traits li{font-size:32px;line-height:1.3;padding:18px 0 18px 50px;border-bottom:3px solid #000;position:relative}
.traits li::before{content:"";position:absolute;left:4px;top:30px;width:22px;height:22px;background:#000}
.foot{padding:0 56px 46px;display:flex;justify-content:space-between;font:500 26px "IBM Plex Mono",monospace;text-transform:uppercase;letter-spacing:.04em}
.g{font-family:"UZ Signs","Noto Sans Symbols 2",sans-serif;font-size:190px;line-height:1}
.cover .h{font-size:132px;margin-top:26px}
.cover .lead{font-size:40px;max-width:900px}
.cover .rule{border-top:6px solid #000;margin-top:40px}
.cover .lv{display:flex;gap:40px;margin-top:30px}
.cover .lv span{display:inline-flex;align-items:center;gap:12px}
"""


SKY_CSS = """
.st{position:relative}
.skyb{position:absolute;left:0;width:1080px;height:758px;overflow:hidden;color:#000;-webkit-mask-image:linear-gradient(to bottom,#000 0,#000 52%,transparent 100%);mask-image:linear-gradient(to bottom,#000 0,#000 52%,transparent 100%)}
.skyb svg{width:100%;height:100%}
.st>.bar,.st>.in,.st>.foot{position:relative;z-index:1}
.sky .box{background:#fff;padding:42px}
.skyb{transform:translateY(-96px)}
.sky .in{padding-top:350px;gap:28px}
.sky.nobar .skyb{transform:translateY(-40px)}
.sky.nobar .in{padding-top:410px}
.sky .cover .g{display:none}
.sky .in.cover{padding-top:360px}
.sky.nobar .in.cover{padding-top:430px}
.sky .lead{font-size:34px;margin-top:24px}
.sky .traits{margin-top:28px}
.sky .traits li{font-size:30px;padding:15px 0 15px 48px}
.sky .traits li::before{top:26px}
.sky .h{font-size:80px}
.sky .cover .h{font-size:124px}
"""
VARIANT = {"sky": False, "bar": True}


def page(body):
    v = VARIANT
    if not v["bar"]:
        body = re.sub(r'<div class="bar">.*?</div>', "", body, count=1, flags=re.S)
    top = 0 if not v["bar"] else 82
    sk = f'<div class="skyb" style="top:{top}px">{sky("capricorn")}</div>' if v["sky"] else ""
    cls = "st" + (" sky" if v["sky"] else "") + ("" if v["bar"] else " nobar")
    return f'<!DOCTYPE html><html><head><meta charset="utf-8"><link rel="stylesheet" href="fonts/fonts.css"><style>{CSS}{SKY_CSS if v["sky"] else ""}</style></head><body><div class="{cls}">{sk}{body}</div></body></html>'


def fl(n):
    return '<span class="fl">' + FLAME * n + "</span>"


def cover():
    lv = "".join(f'<span class="mono">{n} {fl(k)}</span>' for _, n, k, *_ in SLIDES)
    return page(f'''<div class="bar"><span>Unmasked Zodiac</span><span>Capricorn season</span></div>
<div class="in cover"><div class="g">\u2651\ufe0e</div><div class="h">Capricorn season, unmasked</div>
<p class="lead">The season of structure, goals and big plans. Everyone feels it, not just Capricorns. Here's how it lands at every spice level.</p>
<div class="rule"></div><div class="lv">{lv}</div></div>
<div class="foot"><span>unmaskedzodiac.com</span><span>{DATES}</span></div>''')


def slide(key, name, n, head, text, tips):
    li = "".join(f"<li>{e(t)}</li>" for t in tips)
    return page(f'''<div class="bar"><span>Unmasked Zodiac</span><span>Capricorn season</span></div>
<div class="in"><div class="row"><span class="mono">{name} in Capricorn season</span>{fl(n)}</div>
<div class="box"><div class="h">{e(head)}</div><p class="lead">{e(text)}</p><ul class="traits">{li}</ul></div></div>
<div class="foot"><span>unmaskedzodiac.com</span><span>{DATES}</span></div>''')


def main():
    if "--sky" in sys.argv:
        VARIANT["sky"] = True
    if "--nobar" in sys.argv:
        VARIANT["bar"] = False
    out = OUT + ("-sky" if VARIANT["sky"] else "") + ("-nobar" if not VARIANT["bar"] else "")
    os.makedirs(out, exist_ok=True)
    jobs = [("1-cover", cover())] + [(f"{i + 2}-{s[0]}", slide(*s)) for i, s in enumerate(SLIDES)]
    tmp = os.path.join(ROOT, "assets", "_season.html")
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(); pg = b.new_page(viewport={"width": 1080, "height": 1350})
            for name, doc in jobs:
                open(tmp, "w").write(doc); pg.goto("file://" + tmp); pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(150)
                if pg.evaluate("(()=>{const i=document.querySelector('.in');return i.scrollHeight>i.clientHeight})()"):
                    print("  text too long on", name)
                pg.screenshot(path=os.path.join(out, f"capricorn-season-{name}.png"))
            b.close()
    finally:
        if os.path.exists(tmp):
            os.remove(tmp)
    print("drew", len(jobs), "slides in", out)


if __name__ == "__main__":
    main()
