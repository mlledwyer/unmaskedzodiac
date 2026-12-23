"""Instagram carousel for the Info Dump "The zodiac as special interests".

Black slides, white text, the sign's constellation centered at the top.
Writes graphics/carousels/special-interests/NN-name.png at 1080x1350.

    python3 tools/carousel_special_interests.py            # all slides
    python3 tools/carousel_special_interests.py sagittarius cover   # just these
    python3 tools/carousel_special_interests.py --story     # 1080x1920 story versions
"""
import html, json, os, random, re, sys
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "graphics", "carousels", "special-interests")
STORY = "--story" in sys.argv   # 1080x1920 story versions for a highlight
NAMES = json.load(open(os.path.join(ROOT, "assets", "constellations", "names.json")))
e = html.escape

SIGNS = [
    ("aries", "\u2648", "Speedrunning anything", "Video games, cooking, a home renovation. If there's a record, Aries wants to beat it, preferably by tonight."),
    ("taurus", "\u2649", "The perfect texture", "Blankets, sourdough, sweaters, the exact weight of a good mug. Taurus will research a pillow for three weeks and then love it forever."),
    ("gemini", "\u264A", "Everything, briefly", "Gemini's special interest is having seventeen special interests and a browser with 84 tabs open about all of them."),
    ("cancer", "\u264B", "Family history", "Old photos, ancestry sites, recipes nobody wrote down. Cancer will find your great-great-grandmother and cry about it."),
    ("leo", "\u264C", "One musician, completely", "Every album, every interview, every outfit from every tour. Leo doesn't just like an artist; Leo knows their birthday and their dog's name."),
    ("virgo", "\u264D", "Organizing systems", "Label makers, color-coded calendars, the perfect notes app. Virgo has opinions about fonts and they're correct."),
    ("libra", "\u264E", "Aesthetics", "Interior design, color palettes, the history of a single chair. Libra can tell you exactly why a room feels wrong."),
    ("scorpio", "\u264F", "Deep mysteries", "Unsolved cases, conspiracy rabbit holes, the psychology of why people do things. Scorpio has a theory, and the theory has footnotes."),
    ("sagittarius", "\u2650", "Big questions", "Philosophy, world religions, maps of places they may never go. Sagittarius can travel anywhere from the couch, and often does."),
    ("capricorn", "\u2651", "How things work", "Business models, engineering, the history of a company that makes one very specific screw. Capricorn will explain it whether you asked or not."),
    ("aquarius", "\u2652", "The future", "Space, technology, sci-fi worlds with their own made-up languages. Aquarius is already living in 2080 and finds it more comfortable."),
    ("pisces", "\u2653", "Other worlds", "Fantasy series, dreams, mythology, fan fiction with forty chapters. Pisces doesn't escape reality so much as visit better ones."),
]

CSS = """
*{box-sizing:border-box;margin:0}
html,body{width:1080px;height:1350px;overflow:hidden;background:#000;color:#fff}
body{font:400 36px/1.4 "IBM Plex Sans",sans-serif}
@font-face{font-family:"UZ Signs";src:url(fonts/zodiac-signs.woff2) format("woff2");unicode-range:U+2648-2653,U+FE0E;font-display:block}
.st{position:relative;width:1080px;height:1350px;display:flex;flex-direction:column}
.sky{position:absolute;top:0;left:0;width:1080px;height:758px;overflow:hidden;color:#fff;-webkit-mask-image:linear-gradient(to bottom,#000 0,#000 58%,transparent 100%);mask-image:linear-gradient(to bottom,#000 0,#000 58%,transparent 100%)}
.sky svg{position:absolute;inset:0;width:100%;height:100%}
.cap{position:absolute;z-index:2;right:56px;top:478px;border:3px solid #fff;background:#000;padding:10px 14px;font:500 22px/1 "IBM Plex Mono",monospace;text-transform:uppercase;letter-spacing:.06em}
.in{position:relative;z-index:1;flex:1;padding:612px 56px 0;display:flex;flex-direction:column;min-height:0}
.k{font:500 24px/1 "IBM Plex Mono",monospace;text-transform:uppercase;letter-spacing:.06em}
h1{font:400 108px/.92 "Archivo Black",Impact,sans-serif;text-transform:uppercase;letter-spacing:-.01em;margin:22px 0 0;display:flex;align-items:baseline;gap:26px}
h1 .g{font-family:"UZ Signs","Noto Sans Symbols 2",sans-serif;font-size:.8em}
h2{font:400 58px/1.02 "Archivo Black",Impact,sans-serif;text-transform:uppercase;margin:34px 0 0;padding-top:30px;border-top:6px solid #fff}
p{margin:24px 0 0;font-size:42px;line-height:1.36}
.foot{position:relative;z-index:1;padding:0 56px 46px;display:flex;justify-content:space-between;align-items:end;font:500 22px/1 "IBM Plex Mono",monospace;text-transform:uppercase;letter-spacing:.06em}
.cover h1{font-size:124px;flex-direction:column;gap:0;margin-top:28px}
.cover p{font-size:40px}
.end h1{font-size:96px;flex-direction:column;gap:0}
"""


def sky(slug, lines=True, story=False):
    s = open(os.path.join(ROOT, "assets", "constellations", slug + ".svg")).read()
    if not lines:
        s = re.sub(r'<g class="cl".*?</g>', "", s, count=1, flags=re.S)
    # Frame the center of the 1600x400 field so the constellation is large and centered, and extend
    # the frame downward with extra stars so the sky can fade out behind the text.
    if story:
        # Story: zoom in and center on the constellation itself, in the sky above the text
        cl = re.search(r'<g class="cl".*?</g>', open(os.path.join(ROOT, "assets", "constellations", slug + ".svg")).read(), re.S).group(0)
        pts = [tuple(map(float, m)) for m in re.findall(r"([\d.]+) ([\d.]+)", cl)]
        cx = (min(p[0] for p in pts) + max(p[0] for p in pts)) / 2
        cy = (min(p[1] for p in pts) + max(p[1] for p in pts)) / 2
        W = 700; H = W * 1126 / 1080          # viewBox matching the 1080x1126 sky box
        x0, y0 = cx - W / 2, cy - 430 * W / 1080   # constellation center lands 430px from the top
        vb = f"{x0:.1f} {y0:.1f} {W} {H:.1f}"
        xr = (x0, x0 + W)
        ylo = [(y0, 0), (395, y0 + H)]
    else:
        vb, xr, ylo = "330 -40 940 660", (330, 1270), [(395, 620)]
    s = re.sub(r'viewBox="[^"]+"', f'viewBox="{vb}"', s, count=1)
    rnd = random.Random(slug)
    extra = []
    for lo, hi in ylo:
      if hi <= lo:
        continue
      for _ in range(int((hi - lo) * (xr[1] - xr[0]) / 940 * 0.54)):
        x, y = rnd.uniform(*xr), rnd.uniform(lo, hi)
        r = rnd.choices([0.92, 1.3, 1.8, 2.5], weights=[62, 24, 10, 4])[0]
        extra.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" opacity="{rnd.uniform(0.35, 0.95):.2f}"/>')
    s = s.replace("</svg>", '<g fill="currentColor">' + "".join(extra) + "</g></svg>")
    return s


STORY_CSS = """
html,body,.st{height:1920px}
.sky{height:1126px;-webkit-mask-image:linear-gradient(to bottom,#000 0,#000 66%,transparent 100%);mask-image:linear-gradient(to bottom,#000 0,#000 66%,transparent 100%)}
.cap{top:792px}
.in{padding-top:930px}
h1{font-size:106px}
h2{font-size:62px}
p{font-size:46px}
.cover h1{font-size:132px}.end h1{font-size:104px}
.foot{padding-bottom:46px}
"""


def page(body):
    return f'<!DOCTYPE html><html><head><meta charset="utf-8"><link rel="stylesheet" href="fonts/fonts.css"><style>{CSS}{STORY_CSS if STORY else ""}</style></head><body>{body}</body></html>'


def sign_slide(i, slug, glyph, head, text):
    n = NAMES[slug]
    return page(f'''<div class="st"><div class="sky">{sky(slug, story=STORY)}</div><div class="cap">{e(n["la"])}, {e(n["en"])}</div>
<div class="in"><div class="k">The zodiac as special interests</div>
<h1><span class="g">{glyph}\ufe0e</span><span>{e(slug.title())}</span></h1>
<h2>{e(head)}</h2><p>{e(text)}</p></div>
<div class="foot"><span>@unmaskedzodiac</span><span>Unmasked looks good on you</span></div></div>''')


def cover():
    return page(f'''<div class="st cover"><div class="sky">{sky("sagittarius", lines=False, story=STORY)}</div>
<div class="in"><div class="k">Info Dumps</div>
<h1><span>The zodiac</span><span>as special</span><span>interests</span></h1>
<p>If every sign had a special interest, what would it be? Swipe to find yours.</p></div>
<div class="foot"><span>@unmaskedzodiac</span><span>Unmasked looks good on you</span></div></div>''')


def end():
    return page(f'''<div class="st end"><div class="sky">{sky("pisces", lines=False, story=STORY)}</div>
<div class="in"><div class="k">Info Dumps</div>
<h1><span>Your Moon</span><span>might know</span><span>better</span></h1>
<p>Your Moon sign can describe your special interests even better than your Sun. Read the full Info Dump and find your Moon at unmaskedzodiac.com</p></div>
<div class="foot"><span>@unmaskedzodiac</span><span>Unmasked looks good on you</span></div></div>''')


def main(only):
    out = OUT + "-story" if STORY else OUT
    os.makedirs(out, exist_ok=True)
    jobs = [("00-cover", cover())] + [(f"{i + 1:02d}-{s[0]}", sign_slide(i, *s)) for i, s in enumerate(SIGNS)] + [("13-end", end())]
    tmp = os.path.join(ROOT, "assets", "_carousel.html")
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(); pg = b.new_page(viewport={"width": 1080, "height": 1920 if STORY else 1350})
            n = 0
            for name, doc in jobs:
                if only and not any(o in name for o in only):
                    continue
                open(tmp, "w").write(doc); pg.goto("file://" + tmp); pg.evaluate("document.fonts.ready")
                pg.wait_for_timeout(150)
                over = pg.evaluate("(()=>{const i=document.querySelector('.in');return i.scrollHeight>i.clientHeight})()")
                if over:
                    print("  text too long on", name)
                pg.screenshot(path=os.path.join(out, name + ".png")); n += 1
            b.close()
    finally:
        if os.path.exists(tmp):
            os.remove(tmp)
    print(f"drew {n} slides in {out}")


if __name__ == "__main__":
    main([a for a in sys.argv[1:] if a != "--story"])
