"""Build every page of the site from shared parts.

Run after changing layout, copy, the FAQ, or sign profiles:
  python3 tools/build.py
Weekly forecast runs don't need this: the pages load weeks/*.json themselves.
Writes index.html, signs/, signs/<sign>/, big-three/, week/, faq/, compatibility/, shop/.
"""
import json, os, re, subprocess
from html import escape

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://unmaskedzodiac.com"
INSTAGRAM = "https://www.instagram.com/unmaskedzodiac/"
BUTTONDOWN_USER = "unmaskedzodiac"  # Buttondown username for the weekly email sign-ups
YEAR = "2026"
# Cloudflare Web Analytics: cookie-free visit counts. The token only names the site, it isn't a secret.
CF_BEACON = '<script type="module" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon=\'{"token": "febd90f38e1e4056b2e97d95d53c656e"}\'></script>'
REVEAL = ("Unmasked looks", "good on you.")


def signs():
    js = r"""const s=require('fs').readFileSync(process.argv[1],'utf8');const a=s.indexOf('const S=['),b=s.indexOf('\n];',a)+3;process.stdout.write(JSON.stringify(eval(s.slice(a+8,b-1))))"""
    return json.loads(subprocess.check_output(["node", "-e", js, os.path.join(ROOT, "assets", "signs.js")]))


S = signs()
NAV = [("signs", "/signs/", "Signs"), ("big3", "/big-three/", "Your Chart"), ("week", "/week/", "This week"), ("compat", "/compatibility/", "Compatibility"), ("shop", "/shop/", "Shop"), ("faq", "/faq/", "FAQ")]
ICON_CALM = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 8c3-3 5 3 8 0s5 3 8 0M2 13c3-3 5 3 8 0s5 3 8 0" fill="none" stroke="currentColor" stroke-width="2"/></svg>'
ICON_MODE = '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10 2.5a7.5 7.5 0 0 1 0 15z" fill="currentColor"/></svg>'
ICON_MENU = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 5h16M2 10h16M2 15h16" stroke="currentColor" stroke-width="2"/></svg>'
DL = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1v9M4 6l4 4 4-4M2 14h12" fill="none" stroke="currentColor" stroke-width="2.2"/></svg>'

FAQ = [
    ("Is this real astrology?", ["The signs, their dates, elements and ruling planets are traditional astrology, and each weekly forecast is checked against that week's real sky events, like moon phases and the Sun changing signs.", "The neurodivergent versions of each sign are our own creative take. They're meant to be fun, recognizable and a little too accurate, not a scientific claim."]),
    ("Can this tell me if I have ADHD or autism?", ["No. The Unmasked Zodiac is for fun, not diagnosis. Your sign can't tell you anything about how your brain works, and nothing here is medical or psychological advice.", "If you're wondering whether you're neurodivergent, a qualified clinician is the right person to talk to."]),
    ("What do the spice levels mean?", ["Every sign comes in three versions: ADHD, Autism, and AuDHD, which is both at once. Pick the one that feels most like you. You can switch any time and read all three."]),
    ("Do I need a diagnosis to use this?", ["Not at all. Diagnosed, self-identified, still figuring it out, or here because someone you love sent you the link: you're welcome here."]),
    ("What are the Big Three?", ["Your Sun, Moon and Rising signs. Your Sun sign is your core self. Your Moon sign is what's underneath: what you need, what overwhelm feels like and how you recharge. Your Rising sign is the mask: how people read you before they know you. On the Big Three page you can pick the signs you know, or calculate all three from your birth date, time and place. With a birth time, you can also see the night sky as it was when you were born."]),
    ("What are planets and houses?", ["Planets are the parts of you: Mercury is how you think, Venus is what you love, Mars is your drive and so on. Houses are the rooms of your life, like home, work, friendship and rest. In a birth chart, every planet sits in a sign (its style) and a house (where it shows up). The Planets and Houses pages show how each one looks at every spice level."]),
    ("How does the Big Three calculator work?", ["It does the astronomy right in your browser, using the open-source Astronomy Engine, so your birth details never leave your device. They're kept in your open tab during your visit, so you can move around the site, and cleared when you close it. Signs use the tropical zodiac, the one Western astrology uses. Your Rising needs a birth time, since it changes about every two hours. Without a time, you'll still get your Sun and, most days, your Moon.", "It also works out your full chart: every planet, plus Chiron, with Placidus houses when you know your birth time. If you choose, the site can remember which sign and house each planet is in, on your device only, so the Planets and Houses pages can show yours.", "The birth sky uses stars from the Hipparcos catalog (via d3-celestial) and places from GeoNames. Chiron's positions come from the Swiss Ephemeris, built on NASA JPL data."]),
    ("Why does my birth sky show a different constellation than my sign?", ["Astrology's signs are tied to the seasons, while the constellations behind them have slowly drifted about 24° over the last 2,000 years. So the Sun usually sits in front of a different constellation than its sign. Both are true: your sign comes from the season, and the constellation comes from the stars behind the Sun."]),
    ("What is the social battery?", ["A playful 1 to 5 reading of how much social energy the day might ask of you. 5 means you're good to go. 1 means protect your quiet. It's a nudge for planning, not a prediction."]),
    ("What is a tiny win?", ["One small, doable thing for the day. Not a goal and not a test. If you skip it, nothing bad happens."]),
    ("When do new forecasts come out?", ["Every Friday. Each forecast week runs Friday to Thursday, by US Pacific time."]),
    ("Who makes this?", [("html", 'Made by a neurodivergent artist on a lifelong journey of understanding herself, accepting herself and coming into her own. She also loves astrology and technology, so in true hyperfocus fashion, an idea showed up and became the only idea until she had explored every corner of it. Then she released it into the wild for you to enjoy. See more of her work at <a href="https://softcoreanarchy.com">Softcore Anarchy</a> and on Instagram at <a href="https://www.instagram.com/momhugsss/">@momhugsss</a>.')]),
    ("How are the forecasts made?", ["The sign profiles and weekly forecasts are written with the help of AI. Each week's forecast is checked against that week's real sky events, like moon phases and the Sun changing signs, and against our own rules: kind, specific, never shaming, and never medical advice."]),
    ("Can I share the graphics?", ["Please do. Every profile card, week and daily story has a Save button. On a phone it opens your share sheet, so you can post straight to your Story. The image matches your spice level and light or dark mode."]),
    ("What is calm mode?", ["Calm mode turns off movement on the site, softens the contrast from pure black and white to gentler tones, removes the hard shadows, and makes the text a little larger and roomier. Turn it on with the wave button in the menu. The site remembers your choice."]),
    ("Does the site keep any information about me?", ["The site remembers your sign, spice level, Big Three picks and display settings in your own browser, so they're there when you come back. Birth details you enter in the calculator are kept only in your open tab during your visit, then cleared, and never sent anywhere. If you choose to remember your chart, only which sign and house each planet is in is kept, on your device. We count visits with Cloudflare Web Analytics, which doesn't use cookies or follow you across other sites. It never sees your birth details or your chart. There are no accounts. If you sign up for the weekly email, your address is held by our email service, Buttondown, and you can unsubscribe any time."]),
]


def nav(active):
    links = "".join(f'<a class="link" href="{h}"{" aria-current=\"page\"" if k == active else ""}>{t}</a>' for k, h, t in NAV)
    drawer = "".join(f'<a href="{h}"{" aria-current=\"page\"" if k == active else ""}>{t}</a>' for k, h, t in [("home", "/", "Home")] + NAV)
    return f'''<a class="skip" href="#main">Skip to content</a>
<header class="nav"><a class="brand" href="/" aria-label="The Unmasked Zodiac home"><img src="/logo.svg" alt="The Unmasked Zodiac" width="1082" height="387"></a>{links}<div class="tools"><button class="tbtn" id="calm" aria-pressed="false" title="Calm mode">{ICON_CALM}<span>Calm</span></button><button class="tbtn" id="mode" aria-pressed="false" title="Light or dark">{ICON_MODE}<span>Dark</span></button><button class="tbtn menu-btn" id="menu" aria-expanded="false" aria-controls="drawer" aria-pressed="false">{ICON_MENU}<span>Menu</span></button></div></header>
<nav class="drawer" id="drawer" aria-label="Menu">{drawer}</nav>'''


def footer():
    a, b = (escape(x) for x in REVEAL)
    fine = ["Made for fun, not diagnosis", "Neurodivergence shows up differently in every person, and so do the stars"]
    one = "<span>" + "".join(f"{escape(x)}<i>&#9632;</i>" for x in fine * 2) + "</span>"
    return f'''<footer class="foot">
<div class="marquee fine" aria-hidden="true"><div class="track">{one}{one}</div></div><p class="sr">Fine print: {". ".join(fine)}.</p>
<div class="fcols">
<div><h3>Explore</h3><ul><li><a href="/">Home</a></li><li><a href="/signs/">Signs</a></li><li><a href="/big-three/">Big Three</a></li><li><a href="/planets/">Planets</a></li><li><a href="/houses/">Houses</a></li><li><a href="/week/">This week</a></li><li><a href="/compatibility/">Compatibility</a></li><li><a href="/faq/">FAQ</a></li></ul></div>
<div><h3>Coming soon</h3><ul><li><a href="/shop/">Shop</a></li></ul></div>
<div><h3>Follow</h3><ul><li><a href="{INSTAGRAM}">Instagram</a></li><li><a href="#newsletter">Weekly email</a></li></ul></div>
<div class="news"><h3>Your week, every Friday</h3><p>Get the new forecast for your sign in your inbox. One email a week, nothing else.</p><form id="newsletter" data-user="{escape(BUTTONDOWN_USER)}"><label class="sr" for="nl-email">Email address</label><input id="nl-email" type="email" name="email" placeholder="Your email" required autocomplete="email"><button type="submit">Sign up</button></form><small></small></div>
</div>
<div class="fbar"><a href="{INSTAGRAM}">Instagram</a><span>&copy; {YEAR} The Unmasked Zodiac</span></div>
<div class="reveal" aria-hidden="true"><svg viewBox="0 0 1000 420" preserveAspectRatio="none"><text x="0" y="196" font-size="250" textLength="1000" lengthAdjust="spacingAndGlyphs">{a}</text><text x="0" y="410" font-size="250" textLength="1000" lengthAdjust="spacingAndGlyphs">{b}</text></svg></div>
<p class="sr">{a} {b}</p>
</footer>'''


import hashlib
def ver(rel):
    return hashlib.md5(open(os.path.join(ROOT, rel.lstrip("/")), "rb").read()).hexdigest()[:8]
def v(rel):
    return f"{rel}?v={ver(rel)}"


def page(path, title, desc, active, body, *, data_page="", data_sign=None, og_image="", zodiac=False, extra_head="", js=()):
    attrs = f' data-page="{data_page}"' if data_page else ""
    if data_sign is not None:
        attrs += f' data-sign="{data_sign}"'
    url = SITE + path
    og = f'<meta property="og:image" content="{SITE}{og_image}">' if og_image else ""
    scripts = f'<script src="{v("/assets/site.js")}"></script>' + (f'<script src="{v("/assets/signs.js")}"></script><script src="{v("/assets/zodiac.js")}"></script>' if zodiac else "") + "".join(f'<script src="{v(j)}"></script>' for j in js)
    html = f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{escape(title)}</title>
<meta name="description" content="{escape(desc)}">
<link rel="canonical" href="{url}">
<meta property="og:title" content="{escape(title)}"><meta property="og:description" content="{escape(desc)}"><meta property="og:url" content="{url}"><meta property="og:type" content="website">{og}
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<script>try{{var t=localStorage.getItem("ndz-theme");if(t)document.documentElement.dataset.theme=t;if(localStorage.getItem("ndz-calm")==="1")document.documentElement.setAttribute("data-calm","")}}catch(e){{}}</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Archivo+Black&family=IBM+Plex+Sans:wght@400;600&family=IBM+Plex+Mono:wght@500&family=Noto+Sans+Symbols+2&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{v("/assets/site.css")}">{extra_head}
</head>
<body{attrs}>
{nav(active)}
<main id="main">
{body}
</main>
{footer()}
{scripts}
{CF_BEACON}
</body>
</html>
'''
    out = os.path.join(ROOT, "404.html") if path == "/404.html" else (os.path.join(ROOT, path.strip("/"), "index.html") if path != "/" else os.path.join(ROOT, "index.html"))
    os.makedirs(os.path.dirname(out), exist_ok=True)
    open(out, "w").write(html)
    print("wrote", os.path.relpath(out, ROOT))


def sh(h, p, tag="h2", hid=""):
    i = f' id="{hid}"' if hid else ""
    return f'<div class="sh"><{tag}{i}>{h}</{tag}><p>{p}</p></div>'


GRID = sh("All twelve signs", "The same spice level across the whole zodiac. Tap a sign to open it.", hid="allTitle") + '<div class="grid-wrap"><div class="grid" id="grid"></div></div>'
SPICE = '<div class="spice" id="spice"><p class="lab mono">Spice level</p></div>'
WHEEL = '<div class="wheel"><svg id="wheel" viewBox="-20 -20 440 440" role="group" aria-label="Zodiac wheel: choose a sign"></svg></div>'
MARQ_ITEMS = ["For fun, not diagnosis", "Choose your spice level", "ADHD", "Autism", "AuDHD", "New forecasts every Friday", "Twelve signs, three spice levels"]
marq_one = "<span>" + "".join(f"{escape(x)}<i>&#9632;</i>" for x in MARQ_ITEMS) + "</span>"
MARQUEE = f'<div class="marquee" aria-hidden="true"><div class="track">{marq_one}{marq_one}</div></div><p class="sr">{" . ".join(MARQ_ITEMS)}</p>'


def faq_html(items):
    return '<div class="faq">' + "".join(f'<details><summary>{escape(q)}</summary><div class="ans">' + "".join(f"<p>{p[1]}</p>" if isinstance(p, tuple) else f"<p>{escape(p)}</p>" for p in a) + '</div></details>' for q, a in items) + '</div>'


# Home
home = f'''<section class="hero pad band"><h1>A neurodivergent take on the stars.</h1><p class="lede">Every sign in three spice levels: ADHD, Autism, and the full AuDHD heat. Find yours, then check your week.</p><div class="pnav" style="justify-content:flex-start"><a class="btn solid" href="#start">Find your sign</a><a class="btn" href="/week/">This week</a></div></section>
{MARQUEE}
<section id="start"><div class="sh"><h2>Your sign today</h2><p id="todaySub">Pick your spice level, then your sign. The site remembers both on this device.</p></div>
<div class="pad band"><div id="picker">{SPICE}<div class="pickwrap"><div class="grid pick" id="pickgrid"></div></div></div><div id="today" class="today" hidden></div></div></section>
<section class="inv panel pad band"><p class="mono">New</p><h2>Compatibility, unmasked.</h2><p>Your stars set the scene. Your spice levels change the plot. Pick two signs and two spice levels and see where you click, where you clash, and one tiny tip for each of you.</p><a class="btn" href="/compatibility/">Try it</a></section>
<section class="panel pad band"><p class="mono">New</p><h2>Your Big Three, unmasked.</h2><p>Your Rising sign is the mask people see first. Your Moon sign is what's underneath. Add them to your Sun and see the whole picture at your spice level.</p><a class="btn" href="/big-three/">Find yours</a></section>
<section>{GRID}</section>
<section>{sh("Questions", "The short version: it's for fun, not diagnosis.")}{faq_html(FAQ[:3])}<div class="pad band" style="padding-top:24px"><a class="btn" href="/faq/">All questions</a></div></section>
<script>if(location.hash==="#this-week")location.replace("/week/")</script>'''
page("/", "The Unmasked Zodiac: a neurodivergent take on the stars", "Every zodiac sign in three spice levels: ADHD, Autism and AuDHD. Weekly forecasts with a social battery and a tiny win, plus shareable graphics. For fun, not diagnosis.", "home", home, data_page="home", zodiac=True)

# Signs (index and one page per sign)
def signs_body(i=None):
    title = "The signs" if i is None else f'{S[i]["n"]}'
    return f'''{sh(title, "Every sign comes in three spice levels. Pick a sign on the wheel, then choose yours.", tag="h1")}
<div class="stage">{WHEEL}<section aria-live="polite">{SPICE}<article class="card" id="card"></article><div class="pnav"><button id="prev">Previous sign</button><button class="dl" id="savecard">{DL}<span>Save this card</span></button><button id="next">Next sign</button></div></section></div>
<section>{GRID}</section>'''

page("/signs/", "The signs: every zodiac sign in ADHD, Autism and AuDHD", "Pick your zodiac sign and spice level to read its neurodivergent archetype: ADHD, Autism or AuDHD. For fun, not diagnosis.", "signs", signs_body(), data_page="signs", zodiac=True)
for i, s in enumerate(S):
    k = s["n"].lower()
    names = ", ".join(f'{lv} {s["n"]}: {s[key][0]}' for lv, key in [("ADHD", "adhd"), ("Autism", "aut"), ("AuDHD", "aud")])
    page(f"/signs/{k}/", f'{s["n"]}: ADHD, Autism and AuDHD \u00b7 The Unmasked Zodiac', f'{names}. The neurodivergent {s["n"]} in three spice levels. For fun, not diagnosis.', "signs", signs_body(i), data_page="signs", data_sign=i, og_image=f"/graphics/profiles/{k}-1-cover.png", zodiac=True)

# This week
week = f'''{sh("This week", "A new forecast every Friday. Pick your sign and spice level, and save any day as a story.", tag="h1")}
<div class="stage">{WHEEL}<section aria-live="polite">{SPICE}<div id="wv"></div></section></div>
<section>{GRID}</section>'''
page("/week/", "This week's forecast \u00b7 The Unmasked Zodiac", "This week's neurodivergent horoscope for every sign at every spice level, with a daily social battery and a tiny win.", "week", week, data_page="week", zodiac=True)

# FAQ
page("/faq/", "FAQ \u00b7 The Unmasked Zodiac", "Questions about The Unmasked Zodiac. The short version: it's for fun, not diagnosis.", "faq", sh("Questions", "The short version: it's for fun, not diagnosis.", tag="h1") + faq_html(FAQ), data_page="faq")

# Coming soon pages
def soon(h, p):
    return f'''<section class="inv panel pad band soon"><p class="mono">Coming soon</p><h1>{h}</h1><p>{p}</p><div class="pnav" style="justify-content:flex-start"><a class="btn" href="#newsletter">Get the weekly email</a><a class="btn" href="/signs/">Explore the signs</a></div></section>'''

def sel(i, label):
    return f'<label class="sr" for="{i}">{label}</label><select id="{i}"></select>'
compat = f'''{sh("Compatibility", "Your stars set the scene. Your spice levels change the plot.", tag="h1")}
<section class="pad band"><article class="card c-card"><div class="c-bar" role="group" aria-label="Choose the pairing"><div class="c-lab c-lab1">I'm <span id="c-art1">an</span></div><div class="c-cell c-l1">{sel("c-al", "Your spice level")}</div><div class="c-cell c-s1">{sel("c-as", "Your sign")}</div><div class="c-lab c-lab2">and they're <span id="c-art2">an</span></div><div class="c-cell c-l2">{sel("c-bl", "Their spice level")}</div><div class="c-cell c-s2">{sel("c-bs", "Their sign")}</div><button class="c-swap" id="c-clear" aria-label="Clear all choices and start over"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16" fill="none" stroke="currentColor" stroke-width="2.4"/></svg><span>Clear</span></button></div><div class="c-out" id="c-out" aria-live="polite"></div></article></section>'''
page("/compatibility/", "Compatibility \u00b7 The Unmasked Zodiac", "Neurodivergent zodiac compatibility: pick two signs and two spice levels, ADHD, Autism or AuDHD, and see where you click, where you clash, and a tiny tip for each of you. For fun, not diagnosis.", "compat", compat, data_page="compat", js=("/assets/signs.js", "/assets/compat-data.js", "/assets/compat.js"))
def chart_tabs(active):
    t = [("big3", "/big-three/", "Big Three"), ("planets", "/planets/", "Planets"), ("houses", "/houses/", "Houses")]
    return '<nav class="ctabs pad" aria-label="Your chart">' + "".join(f'<a href="{h}"' + (' aria-current="page"' if k == active else "") + f'>{n}</a>' for k, h, n in t) + "</nav>"


b3 = f'''{sh("Your Big Three", "The core, what's underneath and the mask.", tag="h1")}
{chart_tabs("big3")}
<section class="pad band"><article class="card c-card"><details class="b-calc" id="b-calc" data-src="{v("/assets/vendor/astronomy.min.js")} {v("/assets/chiron.js")} {v("/assets/big3-calc.js")}" data-sky="{v("/assets/sky-data.js")} {v("/assets/sky.js")}" data-cities="{v("/assets/cities.txt")}"><summary><span>Don't know your Moon or Rising? Calculate them from your birth details.</span><b aria-hidden="true"></b></summary><form id="b-form" class="b-form" novalidate><div class="b-f"><label for="b-date">Birth date</label><input id="b-date" type="date" min="1900-01-01" max="2030-12-31" required></div><div class="b-f"><label for="b-time">Birth time</label><input id="b-time" type="time"><label class="b-chk"><input type="checkbox" id="b-notime"> I don't know my birth time</label></div><div class="b-f b-place"><label for="b-city">Birthplace</label><input id="b-city" type="text" autocomplete="off" placeholder="Start typing a city" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="b-list"><ul id="b-list" role="listbox" hidden></ul></div><div class="b-f b-go"><button class="btn" type="submit">Calculate</button></div><p class="b-msg" id="b-msg" aria-live="polite">Your birth details stay in this tab for this visit only and are never sent anywhere. Not on the list? Pick the nearest city.</p></form></details><div class="b-bar" role="group" aria-label="Choose your Big Three"><label class="c-cell b-cell"><span class="b-k">Spice level</span><select id="b-l"></select></label><label class="c-cell b-cell"><span class="b-k">Sun</span><select id="b-s"></select></label><label class="c-cell b-cell"><span class="b-k">Moon</span><select id="b-m"></select></label><label class="c-cell b-cell"><span class="b-k">Rising</span><select id="b-r"></select></label><button class="c-swap" id="b-clear" aria-label="Clear all choices and start over"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16" fill="none" stroke="currentColor" stroke-width="2.4"/></svg><span>Clear</span></button></div><div class="c-out" id="b-out" aria-live="polite"></div></article></section>'''
page("/big-three/", "Your Big Three \u00b7 The Unmasked Zodiac", "Your Sun, Moon and Rising signs, unmasked: the core you are, what's underneath and the mask you show, at your spice level, ADHD, Autism or AuDHD. For fun, not diagnosis.", "big3", b3, data_page="big3", js=("/assets/signs.js", "/assets/big3-data.js", "/assets/chart-data.js", "/assets/reading-data.js", "/assets/big3.js"))

# ---------- Planets and houses ----------
CHART = json.loads(open(os.path.join(ROOT, "assets", "chart-data.js")).read().split("const CHART = ", 1)[1].rstrip().rstrip(";"))
LVLS = [("adhd", "ADHD"), ("aut", "Autism"), ("aud", "AuDHD")]

def three(item):
    cols = []
    for k, name in LVLS:
        t, txt, tr = item[k]
        cols.append(f'<div class="b-part" data-lv="{k}"><p class="mono">{name}<span class="mine-tag"> \u00b7 Your spice level</span></p><h3>{escape(t)}</h3><p>{escape(txt)}</p><ul>' + "".join(f"<li>{escape(x)}</li>" for x in tr) + "</ul></div>")
    return '<div class="b-three">' + "".join(cols) + "</div>"

def chart_index(kind, h, p, intro, items, path):
    cards = "".join(f'<a class="p-card" data-kind="{kind}" data-k="{x["k"]}" href="{path}{x["k"]}/"><span class="mono">{escape(x["sub"])}</span><b>{escape(x["n"])}</b></a>' for x in items)
    return f'''{sh(h, p, tag="h1")}
{chart_tabs(kind)}
<section class="pad band"><p class="p-intro">{intro}</p><div class="yours" data-kind="{kind}" data-k="" hidden></div><div class="p-grid">{cards}</div></section>'''

def chart_detail(kind, items, i, path, label):
    x = items[i]; prv = items[i - 1]; nxt = items[(i + 1) % len(items)]
    return f'''{sh(escape(x["n"]), escape(x["sub"]), tag="h1")}
{chart_tabs(kind)}
<section class="pad band"><p class="p-intro">{escape(x["about"])}</p><div class="yours" data-kind="{kind}" data-k="{x["k"]}" hidden></div>{three(x)}
<div class="pnav"><a class="btn" href="{path}{prv["k"]}/">&larr; {escape(prv["n"])}</a><a class="btn" href="{path}">All {label}</a><a class="btn" href="{path}{nxt["k"]}/">{escape(nxt["n"])} &rarr;</a></div></section>'''

PL, HO = CHART["planets"], CHART["houses"]
page("/planets/", "Planets \u00b7 The Unmasked Zodiac", "The planets in astrology at every spice level: how Mercury, Venus, Mars and the rest show up for ADHD, Autism and AuDHD. For fun, not diagnosis.", "big3",
     chart_index("planets", "Planets", "The parts of you, at every spice level.", "Each planet is a part of you: how you think, love, act and grow. Your sign shows its style, and your house shows where in life it shows up. Your Sun and Moon live in your <a href=\"/big-three/\">Big Three</a>.", PL, "/planets/"), data_page="chart", js=("/assets/chart.js",))
for i, x in enumerate(PL):
    page(f"/planets/{x['k']}/", f"{x['n']}: {x['sub']} \u00b7 The Unmasked Zodiac", f"{x['n']} in astrology, unmasked: {x['sub'].lower()}, at every spice level. " + ", ".join(f"{n}: {x[k][0]}" for k, n in LVLS) + ". For fun, not diagnosis.", "big3",
         chart_detail("planets", PL, i, "/planets/", "planets"), data_page="chart", js=("/assets/chart.js",))
page("/houses/", "Houses \u00b7 The Unmasked Zodiac", "The twelve astrology houses as the rooms of your life, at every spice level: ADHD, Autism and AuDHD. For fun, not diagnosis.", "big3",
     chart_index("houses", "Houses", "The rooms of your life, at every spice level.", "The twelve houses are the rooms of your life: home, work, friendship, rest and more. Each planet sits in one of them in your chart, which shows where its energy shows up. Your Rising sign opens the 1st house.", HO, "/houses/"), data_page="chart", js=("/assets/chart.js",))
for i, x in enumerate(HO):
    page(f"/houses/{x['k']}/", f"{x['n']}: {x['sub']} \u00b7 The Unmasked Zodiac", f"{x['n']} in astrology, unmasked: {x['sub'].lower()}, at every spice level. " + ", ".join(f"{n}: {x[k][0]}" for k, n in LVLS) + ". For fun, not diagnosis.", "big3",
         chart_detail("houses", HO, i, "/houses/", "houses"), data_page="chart", js=("/assets/chart.js",))

page("/shop/", "Shop (coming soon) \u00b7 The Unmasked Zodiac", "The Unmasked Zodiac shop is coming soon.", "shop", soon("The shop is coming.", "Things for your sign and your spice level. Sign up for the weekly email to hear first."), data_page="soon")

page("/404.html", "Page not found \u00b7 The Unmasked Zodiac", "That page doesn't exist.", "", '''<section class="inv panel pad band soon"><p class="mono">404</p><h1>This page wandered off.</h1><p>It happens to the best of us. Try one of these instead.</p><div class="pnav" style="justify-content:flex-start"><a class="btn" href="/">Home</a><a class="btn" href="/signs/">Signs</a><a class="btn" href="/week/">This week</a></div></section>''', data_page="soon")
