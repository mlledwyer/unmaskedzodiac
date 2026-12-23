"""Build every page of the site from shared parts.

Run after changing layout, copy, the FAQ, or sign profiles:
  python3 tools/build.py
Weekly forecast runs don't need this: the pages load weeks/*.json themselves.
Writes index.html, signs/, signs/<sign>/, big-three/, week/, faq/, compatibility/, planets/, houses/ and the shop
(shop/, shop/<product>/, shop/bag/, shop/thanks/, shop/policies/). Product copy lives in assets/shop.json.
"""
import json, os, re, subprocess
from html import escape, unescape

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://unmaskedzodiac.com"
INSTAGRAM = "https://www.instagram.com/unmaskedzodiac/"
BUTTONDOWN_USER = "unmaskedzodiac"  # Buttondown username for the weekly email sign-ups
YEAR = "2026"
# Cloudflare Web Analytics: cookie-free visit counts. The token only names the site, it isn't a secret.
CF_BEACON = '<script type="module" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon=\'{"token": "febd90f38e1e4056b2e97d95d53c656e"}\'></script>'
REVEAL = ("Unmasked looks", "good on you.")
# The shop is live at /shop/ but hidden: no menu, footer or FAQ links, and no search indexing.
# Set to True to open it to everyone.
SHOP_OPEN = False
# Cloudflare Turnstile site key for the contact form (public). Empty = the form says it's coming soon.
TURNSTILE_SITEKEY = "0x4AAAAAAG84VLzjGGwvpm9x"


def signs():
    js = r"""const s=require('fs').readFileSync(process.argv[1],'utf8');const a=s.indexOf('const S=['),b=s.indexOf('\n];',a)+3;process.stdout.write(JSON.stringify(eval(s.slice(a+8,b-1))))"""
    return json.loads(subprocess.check_output(["node", "-e", js, os.path.join(ROOT, "assets", "signs.js")]))


S = signs()
NAV = [("signs", "/signs/", "Sun Signs"), ("big3", "/big-three/", "Find Your Chart"), ("week", "/week/", "This week"), ("compat", "/compatibility/", "Compatibility"), ("dumps", "/info-dumps/", "Info Dumps")] + ([("shop", "/shop/", "Shop")] if SHOP_OPEN else [])
ICON_CALM = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 8c3-3 5 3 8 0s5 3 8 0M2 13c3-3 5 3 8 0s5 3 8 0" fill="none" stroke="currentColor" stroke-width="2"/></svg>'
ICON_MODE = '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10 2.5a7.5 7.5 0 0 1 0 15z" fill="currentColor"/></svg>'
ICON_BAG = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3.5 7h13l-1 11h-11z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="miter"/><path d="M7 9V5.5a3 3 0 0 1 6 0V9" fill="none" stroke="currentColor" stroke-width="2"/></svg>'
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
    ("Who makes this?", [("html", 'The Unmasked Zodiac is made by Shannon, a perpetual tinkerer exploring astrology through a late-diagnosed lens. In true hyperfocus fashion, an idea showed up and became the only idea until she\'d explored every corner of it, then she shared it for you to enjoy. Read the whole story on the <a href="/about/">About page</a>. See more of her work at <a href="https://softcoreanarchy.com">Softcore Anarchy</a> and on Instagram at <a href="https://www.instagram.com/momhugsss/">@momhugsss</a>.')]),
    ("How are the forecasts made?", ["The sign profiles and weekly forecasts are written with the help of AI. Each week's forecast is checked against that week's real sky events, like moon phases and the Sun changing signs, and against our own rules: kind, specific, never shaming, and never medical advice."]),
    ("Can I share the graphics?", ["Please do. Every profile card, week and daily story has a Save button. On a phone it opens your share sheet, so you can post straight to your Story. The image matches your spice level and light or dark mode."]),
    ("What is calm mode?", ["Calm mode turns off movement on the site, softens the contrast from pure black and white to gentler tones, removes the hard shadows, and makes the text a little larger and roomier. Turn it on with the wave button in the menu. The site remembers your choice."]),
    ("Does the site keep any information about me?", ["The site remembers your sign, spice level, Big Three picks and display settings in your own browser, so they're there when you come back. Birth details you enter in the calculator are kept only in your open tab during your visit, then cleared, and never sent anywhere. If you choose to remember your chart, only which sign and house each planet is in, and your Rising sign, is kept, on your device. Birth details you enter for someone else on the Compatibility page are never saved or sent anywhere. We count visits with Cloudflare Web Analytics, which doesn't use cookies or follow you across other sites. It never sees your birth details or your chart. There are no accounts. If you sign up for the weekly email, your address is held by our email service, Buttondown, and you can unsubscribe any time." + (" If you order from the shop, Stripe handles your payment and our print partner Printful gets your name, address and email to make and ship your order." if SHOP_OPEN else "")]),
] + ([
    ("How does the shop work?", [("html", 'Everything is made to order by our print partner, Printful, after you buy it. Payment goes through Stripe, and you get an email with tracking when your order ships. Shipping, returns and order questions are on <a href="/shop/policies/">Shipping and returns</a>.')]),
] if SHOP_OPEN else [])


def sign_menu(cls):
    """The twelve sign pages, for the Sun Signs dropdown (desktop) and the menu (phones)."""
    return "".join(f'<a class="{cls}" href="/signs/{x["n"].lower()}/"><span class="g" aria-hidden="true">{x["g"]}\uFE0E</span><b>{escape(x["n"])}</b><span class="dt">{escape(x["d"].replace(" to ", "\u2013"))}</span></a>' for x in S)


def nav(active):
    def one(k, h, t):
        a = f'<a class="link" href="{h}"{" aria-current=\"page\"" if k == active else ""}>{t}</a>'
        if k != "signs":
            return a
        return f'<div class="nav-dd">{a}<div class="dd-panel" id="dd-signs" aria-label="Sun signs">{sign_menu("dd-item")}</div></div>'
    links = "".join(one(*x) for x in NAV)
    def dlink(k, h, t):
        a = f'<a href="{h}"{" aria-current=\"page\"" if k == active else ""}>{t}</a>'
        if k != "signs":
            return a
        return (f'<div class="dr-row">{a}<button type="button" class="dr-tog" aria-expanded="false" aria-controls="dr-signs" aria-label="Show all twelve signs"><span aria-hidden="true">+</span></button></div>'
                f'<div class="dr-sub" id="dr-signs" hidden>{sign_menu("dr-item")}</div>')
    drawer = "".join(dlink(*x) for x in [("home", "/", "Home")] + NAV)
    return f'''<a class="skip" href="#main">Skip to content</a>
<header class="nav" style="--links:{len(NAV)}"><a class="brand" href="/" aria-label="The Unmasked Zodiac home"><img src="/logo.svg" alt="The Unmasked Zodiac" width="1082" height="387"></a>{links}<div class="tools"><button class="tbtn bag-btn" id="bagbtn" aria-expanded="false" aria-controls="minibag" data-open="{1 if SHOP_OPEN else 0}"{'' if SHOP_OPEN else ' hidden'}>{ICON_BAG}<span>Bag</span><b class="bagcount" hidden></b></button><button class="tbtn" id="calm" aria-pressed="false" title="Calm mode">{ICON_CALM}<span>Calm</span></button><button class="tbtn" id="mode" aria-pressed="false" title="Light or dark">{ICON_MODE}<span>Dark</span></button><button class="tbtn menu-btn" id="menu" aria-expanded="false" aria-controls="drawer" aria-pressed="false">{ICON_MENU}<span>Menu</span></button></div></header>
<nav class="drawer" id="drawer" aria-label="Menu">{drawer}</nav>
<div class="minibag" id="minibag" role="dialog" aria-label="Your bag" hidden></div>'''


def footer():
    SHOP_COL = '<div><h3>Shop</h3><ul><li><a href="/shop/">Shop</a></li><li><a href="/shop/bag/">Your bag</a></li><li><a href="mailto:orders@unmaskedzodiac.com">Order questions</a></li></ul></div>' if SHOP_OPEN else ''
    SHIP = '<li><a href="/shop/policies/">Shipping and returns</a></li>' if SHOP_OPEN else ''
    SUPPORT = f'<div><h3>Support</h3><ul><li><a href="/about/">About</a></li><li><a href="/faq/">FAQ</a></li>{SHIP}<li><a href="/privacy/">Privacy Policy</a></li><li><a href="/terms/">Terms of Use</a></li><li><a href="/contact/">Contact</a></li></ul></div>'
    NCOLS = 4 if SHOP_OPEN else 3
    a, b = (escape(x) for x in REVEAL)
    fine = ["Made for fun, not diagnosis", "Neurodivergence shows up differently in every person, and so do the stars"]
    one = "<span>" + "".join(f"{escape(x)}<i>&#9632;</i>" for x in fine * 2) + "</span>"
    return f'''<footer class="foot">
<div class="marquee fine" aria-hidden="true"><div class="track">{one}{one}</div></div><p class="sr">Fine print: {". ".join(fine)}.</p>
<div class="fcols" style="--fcols:{NCOLS}">
<div><h3>Explore</h3><ul><li><a href="/">Home</a></li><li><a href="/signs/">Sun Signs</a></li><li><a href="/big-three/">Find Your Chart</a></li><li><a href="/week/">This week</a></li><li><a href="/compatibility/">Compatibility</a></li><li><a href="/info-dumps/">Info Dumps</a></li></ul></div>
{SHOP_COL}
{SUPPORT}
<div><h3>Follow</h3><ul><li><a href="{INSTAGRAM}" target="_blank" rel="noopener">Instagram</a></li><li><a href="#newsletter">Weekly email</a></li></ul></div>
<div class="news"><h3>Your week, every Friday</h3><p>Get the new forecast for your sign in your inbox. One email a week, nothing else.</p><form id="newsletter" data-user="{escape(BUTTONDOWN_USER)}"><label class="sr" for="nl-email">Email address</label><input id="nl-email" type="email" name="email" placeholder="Your email" required autocomplete="email"><button type="submit">Sign up</button></form><small></small></div>
</div>
<div class="fbar"><a href="{INSTAGRAM}" target="_blank" rel="noopener">Instagram</a><span>&copy; {YEAR} The Unmasked Zodiac</span></div>
<div class="reveal" aria-hidden="true"><svg viewBox="0 0 1000 420" preserveAspectRatio="none"><text x="0" y="196" font-size="250" textLength="1000" lengthAdjust="spacingAndGlyphs">{a}</text><text x="0" y="410" font-size="250" textLength="1000" lengthAdjust="spacingAndGlyphs">{b}</text></svg></div>
<p class="sr">{a} {b}</p>
</footer>'''


import hashlib
def ver(rel):
    return hashlib.md5(open(os.path.join(ROOT, rel.lstrip("/")), "rb").read()).hexdigest()[:8]
def v(rel):
    return f"{rel}?v={ver(rel)}"


def fit(*options, limit=155):
    """The first description that fits in search results (about 155 characters)."""
    for o in options:
        if len(o) <= limit:
            return o
    return options[-1]


PAGES = []   # (path, indexable) for sitemap.xml and llms.txt


# ---------- Share images (assets/og/*.png, drawn by tools/og.py from assets/og/pages.json) ----------
OG_SPECS = {}


def og_name(path):
    return "home" if path == "/" else path.strip("/").replace("/", "-").replace(".html", "") or "home"


def og_spec(path, title):
    """What the share card for a page says. Sign, planet and house pages list their three archetypes."""
    short = re.split(r" \u00b7 |: ", title)[0]
    spec = {"kicker": "The Unmasked Zodiac", "title": short, "lines": [["ADHD", "Autism", "AuDHD"]], "sky": None}
    m = re.match(r"^/(signs|planets|houses)/([^/]+)/$", path)
    if path == "/":
        spec.update(kicker="Every sign, three spice levels", title="A neurodivergent take on the stars", lines=[["ADHD", "Autism", "AuDHD"]])
    elif path == "/signs/":
        spec.update(kicker="All twelve signs", title="The Sun Signs", lines=[["ADHD", "Autism", "AuDHD"]])
    elif path == "/week/":
        spec.update(kicker="New every Friday", title="This week's forecast", lines=[["Every sign", "Social battery", "Tiny win"]])
    elif path == "/big-three/":
        spec.update(kicker="Find your chart", title="Your Big Three", lines=[["Sun", "Moon", "Rising"]])
    elif path == "/compatibility/":
        spec.update(kicker="Two signs, two spice levels", title="Compatibility", lines=[["Where you click", "Where you clash"]])
    elif path in ("/planets/", "/houses/"):
        spec.update(kicker="Find your chart", lines=[["ADHD", "Autism", "AuDHD"]])
    elif path == "/info-dumps/":
        spec.update(kicker="Deep dives", title="Info Dumps")
    elif path.startswith("/info-dumps/"):
        spec.update(kicker="Info Dumps", title=short)
    elif path == "/about/":
        spec.update(kicker="Meet Shannon", title="About the Unmasked Zodiac", lines=[["Perpetual tinkerer", "Late diagnosed", "Sagittarius"]])
    elif path == "/faq/":
        spec.update(kicker="For fun, not diagnosis", title="Questions", lines=[["ADHD", "Autism", "AuDHD"]])
    elif m and m.group(1) == "signs":
        x = next(s for s in S if s["n"].lower() == m.group(2))
        spec.update(kicker=f'{x["d"]} \u00b7 {x["e"]}', title=x["n"], glyph=x["g"], sky=m.group(2), lines=[],
                    arche=[[n, x[k][0]] for k, n in LVS])
    elif m and m.group(1) in ("planets", "houses"):
        items = PL if m.group(1) == "planets" else HO
        x = next(it for it in items if str(it["k"]) == m.group(2))
        spec.update(kicker=("Planet" if m.group(1) == "planets" else "House") + " \u00b7 " + x["sub"], title=x["n"], lines=[],
                    arche=[[n, x[k][0]] for k, n in LVS])
    OG_SPECS[og_name(path)] = spec
    return f"/assets/og/{og_name(path)}.png"


def page(path, title, desc, active, body, *, data_page="", data_sign=None, og_image="", zodiac=False, extra_head="", js=(), ld=None):
    if len(desc) > 160:
        print(f"  note: description over 160 characters on {path} ({len(desc)})")
    PAGES.append((path, "noindex" not in extra_head and path != "/404.html"))
    attrs = f' data-page="{data_page}"' if data_page else ""
    if data_sign is not None:
        attrs += f' data-sign="{data_sign}"'
    url = SITE + path
    lds = ld if isinstance(ld, list) else ([ld] if ld else [])
    m = re.match(r"^/(signs|planets|houses|info-dumps)/([^/]+)/$", path)
    if m:
        sec = {"signs": "Sun Signs", "planets": "Planets", "houses": "Houses", "info-dumps": "Info Dumps"}[m.group(1)]
        lds.append({"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Home", "item": SITE + "/"},
            {"@type": "ListItem", "position": 2, "name": sec, "item": f"{SITE}/{m.group(1)}/"},
            {"@type": "ListItem", "position": 3, "name": re.split(r":| \u00b7 ", title)[0], "item": url}]})
    extra_head += "".join('<script type="application/ld+json">' + json.dumps(x, ensure_ascii=False).replace("</", "<\\/") + '</script>' for x in lds)
    if not og_image and "noindex" not in extra_head and path != "/404.html":
        og_image = og_spec(path, title)
    if og_image and og_image.startswith("/assets/og/") and not os.path.exists(os.path.join(ROOT, og_image.lstrip("/"))):
        og_image = ""   # not drawn yet: run tools/og.py, then build again
    og_image = og_image or "/assets/og/home.png" if os.path.exists(os.path.join(ROOT, "assets/og/home.png")) else og_image
    og = (f'<meta property="og:image" content="{SITE}{og_image}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">'
          f'<meta property="og:image:alt" content="{escape(title)}"><meta name="twitter:image" content="{SITE}{og_image}">') if og_image else ""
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
<meta property="og:site_name" content="The Unmasked Zodiac"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="manifest" href="/site.webmanifest">
<script>try{{var t=localStorage.getItem("ndz-theme");if(t)document.documentElement.dataset.theme=t;if(localStorage.getItem("ndz-calm")==="1")document.documentElement.setAttribute("data-calm","")}}catch(e){{}}</script>
<link rel="preload" href="/assets/fonts/archivo-black-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/assets/fonts/ibm-plex-sans-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{v("/assets/fonts/fonts.css")}">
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


# ---------- Structured data (JSON-LD) ----------
ORG = {"@type": "Organization", "@id": SITE + "/#org", "name": "Unmasked Zodiac", "alternateName": "The Unmasked Zodiac", "url": SITE + "/",
       "logo": {"@type": "ImageObject", "url": SITE + "/assets/logo-1200.png", "width": 1200, "height": 1200},
       "sameAs": ["https://www.instagram.com/unmaskedzodiac"]}
LD_HOME = [{"@context": "https://schema.org", **ORG},
           {"@context": "https://schema.org", "@type": "WebSite", "@id": SITE + "/#site", "name": "The Unmasked Zodiac", "url": SITE + "/",
            "description": "Every zodiac sign in three spice levels: ADHD, Autism and AuDHD.", "inLanguage": "en", "publisher": {"@id": SITE + "/#org"}}]


def plain(t):
    return re.sub(r"\s+", " ", unescape(re.sub(r"<[^>]+>", "", t))).strip()


def faq_ld(items):
    return {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": " ".join(plain(p[1]) if isinstance(p, tuple) else p for p in a)}} for q, a in items]}


def week_ld(w):
    if not w:
        return None
    d0 = _dt.date.fromisoformat(w["start"])
    return {"@context": "https://schema.org", "@type": "Article", "headline": f"Neurodivergent horoscope for the week of {d0.strftime('%B')} {d0.day}, {d0.year}",
            "description": "This week's horoscope for every zodiac sign at every spice level: ADHD, Autism and AuDHD, with a daily social battery and a tiny win.",
            "datePublished": w["start"], "dateModified": w["start"], "inLanguage": "en", "mainEntityOfPage": SITE + "/week/",
            "image": f"{SITE}/graphics/weeks/{w['start']}/aries-story-1.png",
            "author": {"@id": SITE + "/#org", "@type": "Organization", "name": "Unmasked Zodiac", "url": SITE + "/"},
            "publisher": {"@type": "Organization", "name": "Unmasked Zodiac", "logo": {"@type": "ImageObject", "url": SITE + "/assets/logo-1200.png"}}}


# ---------- Prerendered content (so search engines and AI tools see it without running scripts) ----------
LVS = [("adhd", "ADHD"), ("aut", "Autism"), ("aud", "AuDHD")]
ABR = ["Ari", "Tau", "Gem", "Can", "Leo", "Vir", "Lib", "Sco", "Sag", "Cap", "Aqu", "Pis"]
DEF_LV = 2   # zodiac.js starts at AuDHD until a visitor picks


def card_html(i, lv=DEF_LV):
    x, (k, n) = S[i], LVS[lv]
    v = x[k]
    return (f'<div class="mono">{n} {escape(x["n"])} \u00b7 {escape(x["e"])}</div><h2>{escape(v[0])}</h2><p>{escape(v[1])}</p>'
            '<ul>' + "".join(f"<li>{escape(t)}</li>" for t in v[2]) + '</ul>')


def pq_html(i, lv=DEF_LV):
    x, (k, n) = S[i], LVS[lv]
    v = x[k]
    q = re.sub(r"'([^']*)'", "\u2018\\1\u2019", v[2][0]).replace("'", "\u2019")
    return f'<p>\u201c{escape(q)}{"" if q[-1:] in ".!?" else "."}\u201d</p><footer class="mono">{n} {escape(x["n"])} \u00b7 {escape(v[0])}</footer>'


def grid_links(lv=DEF_LV, on=None):
    k = LVS[lv][0]
    return "".join(f'<a class="mini{" on" if i == on else ""}" href="/signs/{x["n"].lower()}/" data-i="{i}" aria-label="{escape(x["n"])}: {escape(x[k][0])}"><b><span class="g">{x["g"]}\uFE0E</span><span class="nm">{escape(x["n"])}</span><span class="ab">{ABR[i]}</span></b><span class="ar">{escape(x[k][0])}</span></a>' for i, x in enumerate(S))


def all_levels(i):
    x = S[i]
    parts = "".join(f'<section class="lvl"><h3><span class="mono">{n}</span> {escape(x[k][0])}</h3><p>{escape(x[k][1])}</p><ul>' + "".join(f"<li>{escape(t)}</li>" for t in x[k][2]) + '</ul></section>' for k, n in LVS)
    return f'<section class="pad band alllv"><div class="faq"><details><summary>Read all three spice levels for {escape(x["n"])}</summary><div class="ans alllv-in">{parts}</div></details></div></section>'


GRID = sh("All twelve signs", "The same spice level across the whole zodiac. Tap a sign to open it.", hid="allTitle") + '<div class="grid-wrap"><div class="grid" id="grid">' + grid_links() + '</div></div>'
SPICE = '<div class="spice" id="spice"><p class="lab mono">Spice level</p></div>'
WHEEL = '<div class="wheel"><svg id="wheel" viewBox="-20 -20 440 440" role="group" aria-label="Zodiac wheel: choose a sign"></svg></div>'
MARQ_ITEMS = ["For fun, not diagnosis", "Choose your spice level", "ADHD", "Autism", "AuDHD", "New forecasts every Friday", "Twelve signs, three spice levels"]
marq_one = "<span>" + "".join(f"{escape(x)}<i>&#9632;</i>" for x in MARQ_ITEMS) + "</span>"
MARQUEE = f'<div class="marquee" aria-hidden="true"><div class="track">{marq_one}{marq_one}</div></div><p class="sr">{" . ".join(MARQ_ITEMS)}</p>'


def faq_html(items):
    return '<div class="faq">' + "".join(f'<details><summary>{escape(q)}</summary><div class="ans">' + "".join(f"<p>{p[1]}</p>" if isinstance(p, tuple) else f"<p>{escape(p)}</p>" for p in a) + '</div></details>' for q, a in items) + '</div>'


# Home

# ---------- Constellation sky bands (assets/constellations/*.svg, drawn by tools/constellations.py) ----------
import datetime as _dt
CONST_NAMES = json.load(open(os.path.join(ROOT, "assets", "constellations", "names.json")))
_MON = {m: i for i, m in enumerate(["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], 1)}


def season_index(day=None):
    """Which sign's season a date falls in, from the dates in signs.js (e.g. "Nov 22 to Dec 21")."""
    day = day or _dt.date.today()
    md = (day.month, day.day)
    for i, x in enumerate(S):
        a, b = x["d"].split(" to ")
        sa = (_MON[a.split()[0]], int(a.split()[1])); sb = (_MON[b.split()[0]], int(b.split()[1]))
        if (sa <= md <= sb) if sa <= sb else (md >= sa or md <= sb):
            return i
    return 0


def sky_band(i, kind="sign", follow=False):
    slug = S[i]["n"].lower()
    nm = CONST_NAMES[slug]
    svg = open(os.path.join(ROOT, "assets", "constellations", slug + ".svg")).read()
    lead = f"{S[i]['n']} season" if kind == "season" else "Constellation"
    return (f'<figure class="skyband" data-sky="{kind}" data-sign="{slug}"{" data-follow" if follow else ""}>{svg}'
            f'<figcaption class="mono"><span class="sb-k">{escape(lead)}</span><span class="sb-n">{escape(nm["la"])}, {escape(nm["en"])}</span></figcaption></figure>')

home = f'''<section class="hero pad band"><h1>A neurodivergent take on the stars.</h1><p class="lede">Every sign in three spice levels: ADHD, Autism, and the full AuDHD heat. Find yours, then check your week.</p><div class="pnav" style="justify-content:flex-start"><a class="btn solid" href="#start">Find your sign</a><a class="btn" href="/week/">This week</a></div></section>
{sky_band(season_index(), "season")}
{MARQUEE}
<section id="start"><div class="sh"><h2>Your sign today</h2><p id="todaySub">Pick your spice level, then your sign. The site remembers both on this device.</p></div>
<div class="pad band"><div id="picker">{SPICE}<div class="pickwrap"><div class="grid pick" id="pickgrid"></div></div></div><div id="today" class="today" hidden></div></div></section>
<section class="inv panel pad band"><p class="mono">New</p><h2>Compatibility, unmasked.</h2><p>Your stars set the scene. Your spice levels change the plot. Pick two signs and two spice levels and see where you click, where you clash, and one tiny tip for each of you.</p><a class="btn" href="/compatibility/">Try it</a></section>
<section class="panel pad band"><p class="mono">New</p><h2>Your Big Three, unmasked.</h2><p>Your Rising sign is the mask people see first. Your Moon sign is what's underneath. Add them to your Sun and see the whole picture at your spice level.</p><a class="btn" href="/big-three/">Find yours</a></section>
<section>{GRID}</section>
<section>{sh("Questions", "The short version: it's for fun, not diagnosis.")}{faq_html(FAQ[:3])}<div class="pad band" style="padding-top:24px"><a class="btn" href="/faq/">All questions</a></div></section>
<script>if(location.hash==="#this-week")location.replace("/week/")</script>'''
page("/", "The Unmasked Zodiac: a neurodivergent take on the stars", "Every zodiac sign in three spice levels: ADHD, Autism and AuDHD. Weekly forecasts, your Big Three and compatibility. For fun, not diagnosis.", "home", home, data_page="home", zodiac=True, ld=LD_HOME)

# Signs (index and one page per sign)
def signs_body(i=None):
    title = "The Sun Signs" if i is None else f'<span class="sh-g g" aria-hidden="true">{S[i]["g"]}\uFE0E</span>{S[i]["n"]}'
    band = sky_band(i, follow=True) if i is not None else sky_band(season_index(), "season", follow=True)
    return f'''{band}{sh(title, "Every sign comes in three spice levels. Pick a sign on the wheel, then choose yours.", tag="h1")}
<div class="stage">{WHEEL}<section aria-live="polite">{SPICE}<article class="card" id="card">{card_html(8 if i is None else i)}</article><div class="pnav"><button id="prev">Previous sign</button><button class="dl" id="savecard">{DL}<span>Save this card</span></button><button id="next">Next sign</button></div></section></div>
<blockquote class="pq" id="pq">{pq_html(8 if i is None else i)}</blockquote>{all_levels(i) if i is not None else ""}
<section>{GRID}</section>'''

page("/signs/", "The Sun Signs: every zodiac sign in ADHD, Autism and AuDHD", "Pick your zodiac sign and spice level to read its neurodivergent archetype: ADHD, Autism or AuDHD. For fun, not diagnosis.", "signs", signs_body(), data_page="signs", zodiac=True)
for i, s in enumerate(S):
    k = s["n"].lower()
    names = ", ".join(f'{lv} {s["n"]}: {s[key][0]}' for lv, key in [("ADHD", "adhd"), ("Autism", "aut"), ("AuDHD", "aud")])
    page(f"/signs/{k}/", f'{s["n"]}: ADHD, Autism and AuDHD \u00b7 The Unmasked Zodiac', fit(f'The neurodivergent {s["n"]}: {s["adhd"][0]} (ADHD), {s["aut"][0]} (Autism) and {s["aud"][0]} (AuDHD). For fun, not diagnosis.', f'The neurodivergent {s["n"]}: {s["adhd"][0]} (ADHD), {s["aut"][0]} (Autism) and {s["aud"][0]} (AuDHD).', f'The neurodivergent {s["n"]} in three spice levels: ADHD, Autism and AuDHD. For fun, not diagnosis.'), "signs", signs_body(i), data_page="signs", data_sign=i, zodiac=True)

# This week
_WEEKS = json.load(open(os.path.join(ROOT, "weeks", "index.json")))
LATEST_WEEK = json.load(open(os.path.join(ROOT, "weeks", sorted(_WEEKS)[-1] + ".json"))) if _WEEKS else None


def week_one(w, i):
    """One sign's week as plain text inside the interactive view, for search engines and AI tools.
    zodiac.js replaces it as soon as the page loads, so visitors see the normal view."""
    if not w:
        return ""
    d0 = _dt.date.fromisoformat(w["start"]); x = S[i]
    out = f'<h2>{escape(x["n"])} this week</h2>'
    for j, dy in enumerate(w["signs"].get(x["n"].lower(), [])):
        d = d0 + _dt.timedelta(days=j)
        out += (f'<h3>{d.strftime("%a %b")} {d.day}: {escape(dy["title"])}</h3><p>Social battery {dy["battery"]} of 5.</p>'
                f'<p>ADHD: {escape(dy["adhd"])}</p><p>Autism: {escape(dy["autism"])}</p><p>AuDHD: {escape(dy["audhd"])}</p><p>Tiny win: {escape(dy["win"])}</p>')
    return out


def week_static(w):
    """Every sign's week as plain HTML, closed by default, for search engines and AI tools (the interactive view is drawn by zodiac.js)."""
    if not w:
        return ""
    d0 = _dt.date.fromisoformat(w["start"])
    rng = f"{d0.strftime('%b')} {d0.day} to {(d0 + _dt.timedelta(days=6)).strftime('%b')} {(d0 + _dt.timedelta(days=6)).day}"
    out = []
    for i, x in enumerate(S):
        days = w["signs"].get(x["n"].lower(), [])
        body = ""
        for j, dy in enumerate(days):
            d = d0 + _dt.timedelta(days=j)
            body += (f'<section class="wkday"><h3><span class="mono">{d.strftime("%a %b")} {d.day}</span> {escape(dy["title"])}</h3>'
                     f'<p class="mono">Social battery {dy["battery"]} of 5</p>'
                     f'<p><b>ADHD:</b> {escape(dy["adhd"])}</p><p><b>Autism:</b> {escape(dy["autism"])}</p><p><b>AuDHD:</b> {escape(dy["audhd"])}</p>'
                     f'<p><b>Tiny win:</b> {escape(dy["win"])}</p></section>')
        out.append(f'<details><summary><span class="g">{x["g"]}\uFE0E</span> {escape(x["n"])} this week</summary><div class="ans">{body}</div></details>')
    return (f'<section id="allwk">{sh("Every sign this week", f"The full forecast for {rng}, every sign at every spice level. {escape(w.get("note", ""))}")}'
            f'<div class="pad band"><div class="faq allwk">{"".join(out)}</div></div></section>')


week = f'''{sh("This week", "A new forecast every Friday. Pick your sign and spice level, and save any day as a story.", tag="h1")}
<div class="wkbar" id="wkbar" hidden><label class="c-lab" for="wksel">Past weeks</label><div class="c-cell"><select id="wksel" aria-describedby="wknote"></select></div></div>
<p class="wknote mono" id="wknote" role="status" hidden></p>
<div class="stage">{WHEEL}<section aria-live="polite">{SPICE}<div id="wv">{week_one(LATEST_WEEK, season_index())}</div></section></div>
<section>{GRID}</section>'''
page("/week/", "This week's forecast \u00b7 The Unmasked Zodiac", "This week's neurodivergent horoscope for every sign at every spice level, with a daily social battery and a tiny win.", "week", week, data_page="week", zodiac=True, ld=week_ld(LATEST_WEEK))

# FAQ
page("/faq/", "FAQ \u00b7 The Unmasked Zodiac", "Questions about The Unmasked Zodiac. The short version: it's for fun, not diagnosis.", "faq", sh("Questions", "The short version: it's for fun, not diagnosis.", tag="h1") + faq_html(FAQ), data_page="faq", ld=faq_ld(FAQ))

# Coming soon pages
def soon(h, p):
    return f'''<section class="inv panel pad band soon"><p class="mono">Coming soon</p><h1>{h}</h1><p>{p}</p><div class="pnav" style="justify-content:flex-start"><a class="btn" href="#newsletter">Get the weekly email</a><a class="btn" href="/signs/">Explore the signs</a></div></section>'''

def sel(i, label):
    return f'<label class="sr" for="{i}">{label}</label><select id="{i}"></select>'
compat = f'''{sh("Compatibility", "Your stars set the scene. Your spice levels change the plot.", tag="h1")}
<section class="pad band"><article class="card c-card dp" id="dp" data-src="{v("/assets/vendor/astronomy.min.js")} {v("/assets/chiron.js")} {v("/assets/big3-calc.js")}" data-cities="{v("/assets/cities.txt")}">
<div class="c-tabs" role="tablist" aria-label="How to compare"><button type="button" role="tab" id="c-tab-sun" aria-selected="true">Sun signs</button><button type="button" role="tab" id="c-tab-full" aria-selected="false">Full charts <span>with birth info</span></button></div>
<div class="c-bar" role="group" aria-label="Choose the pairing"><div class="c-lab c-lab1">I'm <span id="c-art1">an</span></div><div class="c-cell c-l1">{sel("c-al", "Your spice level")}</div><div class="c-cell c-s1">{sel("c-as", "Your sign")}</div><div class="c-lab c-lab2">and they're <span id="c-art2">an</span></div><div class="c-cell c-l2">{sel("c-bl", "Their spice level")}</div><div class="c-cell c-s2">{sel("c-bs", "Their sign")}</div><button class="c-swap" id="c-clear" aria-label="Clear all choices and start over"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16" fill="none" stroke="currentColor" stroke-width="2.4"/></svg><span>Clear</span></button></div>
<div class="c-full" id="c-full" hidden><fieldset class="dp-kind"><legend class="mono">We're</legend><label><input type="radio" name="dp-kind" value="partner" checked><span>Partners</span></label><label><input type="radio" name="dp-kind" value="friend"><span>Friends</span></label><label><input type="radio" name="dp-kind" value="family"><span>Family</span></label><label><input type="radio" name="dp-kind" value="coworker"><span>Coworkers</span></label></fieldset>
<div class="dp-name"><label for="dpb-name" class="mono">Their name <span>(optional)</span></label><input id="dpb-name" type="text" maxlength="40" autocomplete="off" placeholder="So the reading can use it"></div>
<div class="dp-two"><div class="dp-p"><h3>You</h3><p class="dp-using" id="dp-using" hidden></p><div class="b-form dp-form" id="dpa-form"><div class="b-f"><label for="dpa-date">Birth date</label><input id="dpa-date" type="date" min="1900-01-01" max="2030-12-31"></div><div class="b-f"><label for="dpa-time">Birth time</label><input id="dpa-time" type="time"><label class="b-chk"><input type="checkbox" id="dpa-notime"> Don&#39;t know</label></div><div class="b-f b-place"><label for="dpa-city">Birthplace</label><input id="dpa-city" type="text" autocomplete="off" placeholder="Start typing a city" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="dpa-list"><ul id="dpa-list" role="listbox" hidden></ul></div></div></div>
<div class="dp-p"><h3>Them</h3><div class="b-form dp-form"><div class="b-f"><label for="dpb-date">Birth date</label><input id="dpb-date" type="date" min="1900-01-01" max="2030-12-31"></div><div class="b-f"><label for="dpb-time">Birth time</label><input id="dpb-time" type="time"><label class="b-chk"><input type="checkbox" id="dpb-notime"> Don&#39;t know</label></div><div class="b-f b-place"><label for="dpb-city">Birthplace</label><input id="dpb-city" type="text" autocomplete="off" placeholder="Start typing a city" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="dpb-list"><ul id="dpb-list" role="listbox" hidden></ul></div></div></div></div>
<div class="dp-go"><button class="btn" type="button" id="dp-go">Compare our charts</button><p class="b-msg on" id="dp-msg" aria-live="polite">Their birth details are worked out on this device. They're never saved or sent anywhere.</p></div></div>
<div class="c-out" id="c-out" aria-live="polite"></div></article></section>'''
page("/compatibility/", "Compatibility \u00b7 The Unmasked Zodiac", "Neurodivergent zodiac compatibility: pick two signs and spice levels and see where you click, where you clash, and a tip for each of you.", "compat", compat, data_page="compat", js=("/assets/signs.js", "/assets/compat-data.js", "/assets/compat.js", "/assets/deep-data.js", "/assets/deep.js"))
def chart_tabs(active):
    t = [("big3", "/big-three/", "Big Three"), ("planets", "/planets/", "Planets"), ("houses", "/houses/", "Houses")]
    return '<nav class="ctabs pad" aria-label="Your chart">' + "".join(f'<a href="{h}"' + (' aria-current="page"' if k == active else "") + f'>{n}</a>' for k, h, n in t) + "</nav>"


b3 = f'''{sh("Your Big Three", "The core, what's underneath and the mask.", tag="h1")}
{chart_tabs("big3")}
<section class="pad band"><article class="card c-card"><details class="b-calc" id="b-calc" data-src="{v("/assets/vendor/astronomy.min.js")} {v("/assets/chiron.js")} {v("/assets/big3-calc.js")}" data-sky="{v("/assets/sky-data.js")} {v("/assets/sky.js")}" data-cities="{v("/assets/cities.txt")}"><summary><span>Don't know your Moon or Rising? Calculate them from your birth details.</span><b aria-hidden="true"></b></summary><form id="b-form" class="b-form" novalidate><div class="b-f"><label for="b-date">Birth date</label><input id="b-date" type="date" min="1900-01-01" max="2030-12-31" required></div><div class="b-f"><label for="b-time">Birth time</label><input id="b-time" type="time"><label class="b-chk"><input type="checkbox" id="b-notime"> I don't know my birth time</label></div><div class="b-f b-place"><label for="b-city">Birthplace</label><input id="b-city" type="text" autocomplete="off" placeholder="Start typing a city" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="b-list"><ul id="b-list" role="listbox" hidden></ul></div><div class="b-f b-go"><button class="btn" type="submit">Calculate</button></div><p class="b-msg" id="b-msg" aria-live="polite">Your birth details stay in this tab for this visit only and are never sent anywhere. Not on the list? Pick the nearest city.</p></form></details><div class="b-bar" role="group" aria-label="Choose your Big Three"><label class="c-cell b-cell"><span class="b-k">Spice level</span><select id="b-l"></select></label><label class="c-cell b-cell"><span class="b-k">Sun</span><select id="b-s"></select></label><label class="c-cell b-cell"><span class="b-k">Moon</span><select id="b-m"></select></label><label class="c-cell b-cell"><span class="b-k">Rising</span><select id="b-r"></select></label><button class="c-swap" id="b-clear" aria-label="Clear all choices and start over"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16" fill="none" stroke="currentColor" stroke-width="2.4"/></svg><span>Clear</span></button></div><div class="c-out" id="b-out" aria-live="polite"></div></article></section>'''
page("/big-three/", "Your Big Three \u00b7 The Unmasked Zodiac", "Your Sun, Moon and Rising signs, unmasked: who you are, what's underneath and the mask you show, at your spice level. For fun, not diagnosis.", "big3", b3, data_page="big3", js=("/assets/signs.js", "/assets/big3-data.js", "/assets/chart-data.js", "/assets/reading-data.js", "/assets/big3.js"))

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
    page(f"/planets/{x['k']}/", f"{x['n']}: {x['sub']} \u00b7 The Unmasked Zodiac", fit(f"{x['n']} in astrology: {x['sub'].lower()}. " + ". ".join(f"{n}: {x[k][0]}" for k, n in LVLS) + ".", f"{x['n']} in astrology, unmasked: {x['sub'].lower()}, at every spice level. For fun, not diagnosis.", f"{x['n']} in astrology: {x['sub'].lower()}, at every spice level."), "big3",
         chart_detail("planets", PL, i, "/planets/", "planets"), data_page="chart", js=("/assets/chart.js",))
page("/houses/", "Houses \u00b7 The Unmasked Zodiac", "The twelve astrology houses as the rooms of your life, at every spice level: ADHD, Autism and AuDHD. For fun, not diagnosis.", "big3",
     chart_index("houses", "Houses", "The rooms of your life, at every spice level.", "The twelve houses are the rooms of your life: home, work, friendship, rest and more. Each planet sits in one of them in your chart, which shows where its energy shows up. Your Rising sign opens the 1st house.", HO, "/houses/"), data_page="chart", js=("/assets/chart.js",))
for i, x in enumerate(HO):
    page(f"/houses/{x['k']}/", f"{x['n']}: {x['sub']} \u00b7 The Unmasked Zodiac", fit(f"{x['n']} in astrology: {x['sub'].lower()}. " + ". ".join(f"{n}: {x[k][0]}" for k, n in LVLS) + ".", f"{x['n']} in astrology, unmasked: {x['sub'].lower()}, at every spice level. For fun, not diagnosis.", f"{x['n']} in astrology: {x['sub'].lower()}, at every spice level."), "big3",
         chart_detail("houses", HO, i, "/houses/", "houses"), data_page="chart", js=("/assets/chart.js",))

# ---------- Shop ----------
SHOP = json.load(open(os.path.join(ROOT, "assets", "shop.json")))
FLAME = '<svg viewBox="0 0 16 22" aria-hidden="true"><path fill="currentColor" d="M8 1c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2-7 1 1 2 2 2 4 1-3 2-5 2-9z"/></svg>'
SHOP_JS = ("/assets/shop.js",)
ORDERS = '<a href="mailto:orders@unmaskedzodiac.com">orders@unmaskedzodiac.com</a>'


def flames(n):
    return '<span class="fl">' + FLAME * n + '</span>'


def shop_cfg(extra=None):
    hide = '' if SHOP_OPEN else '<meta name="robots" content="noindex">'
    cfg = {"worker": SHOP["worker"], "checkout": SHOP["checkout"], "products": [{k: p[k] for k in ("slug", "printful_id", "match", "title", "image")} for p in SHOP["products"]]}
    if extra:
        cfg.update(extra)
    return hide + '<script type="application/json" id="shop-cfg">' + json.dumps(cfg).replace("</", "<\\/") + '</script>'


def tag(p):
    return f'<p class="mono sp-tag">{escape(p["tagline"])} {flames(p["level"])}</p>'


def shop_card(p):
    return (f'<a class="card sp-card" href="/shop/{p["slug"]}/" data-slug="{p["slug"]}"><span class="sp-img"><img src="{p["image"]}" alt="{escape(p["alt"])}" width="1200" height="1200" loading="lazy"></span>'
            f'<span class="sp-txt">{tag(p)}<span class="sp-name">{escape(p["title"])}</span><span class="sp-price" data-price>&nbsp;</span></span></a>')


shop_home = (sh("Shop", "Wear your spice level. Everything is made to order, just for you.", tag="h1")
             + ('<section class="pad band"><div class="sp-grid" id="sp-grid" data-wait>' + "".join(shop_card(p) for p in SHOP["products"]) + '</div>' if SHOP["products"] else '<section class="pad band">')
             + f'<div class="card sp-empty" id="sp-empty"{" hidden" if SHOP["products"] else ""}><p class="mono sp-tag">Coming soon {flames(3)}</p><h2>{escape(SHOP["empty"]["title"])}</h2><p>{escape(SHOP["empty"]["text"])}</p><a class="btn" href="#newsletter">Get the weekly email</a></div></section>'
             + f'<section class="inv panel pad band"><p class="mono">Made to order</p><h2>Made for you, not for a warehouse.</h2><p>Each piece is made after you order it, then shipped straight to you. {escape(SHOP["ship_note"])} Questions about an order? Write to {ORDERS} and a real person will help.</p><a class="btn" href="/shop/policies/">Shipping and returns</a></section>')
page("/shop/", "Shop \u00b7 The Unmasked Zodiac", "Wear your spice level: neurodivergent zodiac pieces for ADHD, Autism and AuDHD, made to order.", "shop", shop_home, data_page="shop", js=SHOP_JS, extra_head=shop_cfg())

for p in SHOP["products"]:
    url = f'/shop/{p["slug"]}/'
    ld = {"@context": "https://schema.org", "@type": "Product", "name": p["title"], "description": p["seo"]["meta"], "image": SITE + p["image"], "brand": {"@type": "Brand", "name": "The Unmasked Zodiac"}, "category": p["category"], "url": SITE + url}
    long = "".join(f"<p>{escape(x)}</p>" for x in p["long"])
    dets = "".join(f"<li>{escape(x)}</li>" for x in p["details"])
    body = f'''<section class="pad band pdp-wrap"><nav class="crumb mono" aria-label="Breadcrumb"><a href="/shop/">Shop</a><span aria-hidden="true">/</span><span>{escape(p["title"])}</span></nav>
<div class="pdp" data-slug="{p["slug"]}">
<div class="pdp-gal"><div class="card pdp-main"><img id="pd-img" src="{p["image"]}" alt="{escape(p["alt"])}" width="1200" height="1200"></div><div class="pdp-thumbs" id="pd-thumbs"></div></div>
<div class="card pdp-info">{tag(p)}<h1>{escape(p["title"])}</h1><p class="pdp-price" id="pd-price" aria-live="polite">&nbsp;</p><p class="pdp-short">{escape(p["short"])}</p>
<div class="pdp-opts" id="pd-opts"></div>
<div class="pdp-buy"><div class="qty" role="group" aria-label="Quantity"><button type="button" data-q="-1" aria-label="One fewer">&minus;</button><input id="pd-q" type="number" inputmode="numeric" min="1" max="10" value="1" aria-label="Quantity"><button type="button" data-q="1" aria-label="One more">+</button></div><button class="btn solid" id="pd-add" type="button" disabled>Loading</button></div>
<p class="pdp-msg" id="pd-msg" aria-live="polite"></p>
<ul class="pdp-facts"><li>Made to order, just for you</li><li>{escape(SHOP["ship_note"])}</li><li>Questions? {ORDERS}</li></ul>
</div></div></section>
{sh("The story", "What the flames mean.")}
<section class="pad band pdp-more"><div class="pdp-long">{long}</div><div class="card pdp-det"><h2>Details</h2><ul>{dets}</ul><details class="pdp-maker" id="pd-maker" hidden><summary>Fit and fabric</summary><div id="pd-maker-txt"></div></details><p class="pdp-pol"><a href="/shop/policies/">Shipping and returns</a></p></div></section>'''
    page(url, f'{p["title"]} \u00b7 The Unmasked Zodiac Shop', p["seo"]["meta"], "shop", body, data_page="product", js=SHOP_JS,
         og_image=p["image"], extra_head=shop_cfg({"slug": p["slug"]}) + '<script type="application/ld+json">' + json.dumps(ld) + '</script>')

bag = (sh("Your bag", "Everything is made to order after you check out.", tag="h1")
       + f'''<section class="pad band"><div class="bag" id="bag"><div class="card bag-list" id="bag-list"><p class="bag-empty">Loading your bag.</p></div>
<aside class="card bag-sum" aria-label="Order summary"><h2>Summary</h2><dl><div><dt>Subtotal</dt><dd id="bag-sub">$0.00</dd></div><div><dt>Shipping</dt><dd>At checkout</dd></div></dl><p class="bag-note">{escape(SHOP["ship_note"])} Tax, if any, is added at checkout.</p><button class="btn solid" id="bag-go" type="button" disabled>Check out</button><p class="pdp-msg" id="bag-msg" aria-live="polite"></p><p class="bag-note">Secure checkout by Stripe. We never see your card number.</p></aside></div></section>''')
page("/shop/bag/", "Your bag \u00b7 The Unmasked Zodiac Shop", "Your bag at The Unmasked Zodiac shop.", "shop", bag, data_page="bag", js=SHOP_JS, extra_head=shop_cfg() + '<meta name="robots" content="noindex">')

checkout = (sh("Checkout", "Secure payment by Stripe, right here. Shipping is priced for your address.", tag="h1")
            + '''<section class="pad band"><div class="bag co"><div class="card co-form"><p class="mono co-test" id="co-test" hidden>Test mode: no real payment is taken</p><p class="co-load" id="co-load">Opening secure checkout.</p><div id="checkout-form"></div><p class="pdp-msg" id="co-msg" aria-live="polite"></p></div>
<aside class="card bag-sum" aria-label="Order summary"><h2>Your order</h2><ul class="co-items" id="co-items"></ul><dl><div><dt>Subtotal</dt><dd id="co-sub">&nbsp;</dd></div><div><dt>Shipping</dt><dd id="co-ship">Add your address</dd></div><div class="co-total"><dt>Total</dt><dd id="co-total">&nbsp;</dd></div></dl><p class="bag-note">Each piece is made to order after you pay, then shipped straight to you.</p><p class="bag-note"><a href="/shop/bag/">Edit your bag</a> &middot; <a href="/shop/policies/">Shipping and returns</a></p></aside></div></section>''')
page("/shop/checkout/", "Checkout \u00b7 The Unmasked Zodiac Shop", "Checkout at The Unmasked Zodiac shop.", "shop", checkout, data_page="checkout", js=SHOP_JS, extra_head=shop_cfg() + '<meta name="robots" content="noindex">')

thanks = f'''<section class="inv panel pad band soon"><p class="mono">Order placed</p><h1>Thank you. It's being made just for you.</h1><p>Your receipt is on its way to your email. Your order is made after you buy it, and you'll get another email with tracking as soon as it ships.</p><p>Questions about your order? Write to {ORDERS} and a real person will help.</p><div class="pnav" style="justify-content:flex-start"><a class="btn" href="/week/">This week's forecast</a><a class="btn" href="/shop/">Back to the shop</a></div></section>'''
page("/shop/thanks/", "Thank you \u00b7 The Unmasked Zodiac Shop", "Thank you for your order.", "shop", thanks, data_page="thanks", js=SHOP_JS, extra_head=shop_cfg() + '<meta name="robots" content="noindex">')

POL = [
    ("Shipping", ["Everything in the shop is made to order. Once you order, it usually takes 2 to 7 business days to make, then it ships. You'll get an email with tracking as soon as it's on its way.", "Shipping is priced at checkout for your address and what's in your bag, at our print partner's rates. For now, we ship within the United States."]),
    ("Returns and exchanges", ["Because each piece is made just for you, we can't take returns or exchanges for a change of mind or the wrong size, so please check the details before you order.", ("html", f"If your order arrives damaged, misprinted or isn't what you ordered, email {ORDERS} within 30 days of delivery with your order number and a photo. We'll send a replacement or a refund. If your package goes missing, write to us and we'll sort it out.")]),
    ("Payment and your details", ["Payments are handled by Stripe, and the payment form on our checkout page comes from Stripe. We never see or store your card number. Stripe uses cookies on the checkout page to help prevent fraud. To make and ship your order, our print partner Printful receives your name, shipping address and email. We don't use your details for anything else, and we never sell them."]),
    ("Colors and embroidery", ["Colors can look a little different on screens than on the finished piece, and embroidery can vary slightly from piece to piece. That's part of it being made for you."]),
    ("Questions", [("html", f"Write to {ORDERS} and a real person will help.")]),
]
pol = (sh("Shipping and returns", "Made to order, with a real person behind every order.", tag="h1") + '<section class="pad band"><div class="card pol">'
       + "".join(f'<h2 id="{re.sub("[^a-z]+", "-", h.lower()).strip("-")}">{escape(h)}</h2>' + "".join(f"<p>{x[1]}</p>" if isinstance(x, tuple) else f"<p>{escape(x)}</p>" for x in ps) for h, ps in POL)
       + '</div></section>')
page("/shop/policies/", "Shipping and returns \u00b7 The Unmasked Zodiac Shop", "Shipping, returns, payment and order questions for The Unmasked Zodiac shop.", "shop", pol, data_page="policies", extra_head="" if SHOP_OPEN else '<meta name="robots" content="noindex">')

# ---------- Privacy Policy and Terms of Use ----------
LEGAL_DATE = "December 22, 2026"
HELLO = 'us through our <a href="/contact/">contact form</a>'
SHIPLINK = '<a href="/shop/policies/">Shipping and returns</a>'


def legal_page(path, title, lede, intro, sections, desc):
    body = (sh(title, lede, tag="h1") + '<section class="pad band"><div class="card pol">'
            + f'<p class="mono">Last updated {LEGAL_DATE}</p>' + "".join(f"<p>{x}</p>" for x in intro)
            + "".join(f'<h2 id="{re.sub("[^a-z]+", "-", h.lower()).strip("-")}">{escape(h)}</h2>' + "".join(f"<p>{x}</p>" for x in ps) for h, ps in sections)
            + '</div></section>')
    page(path, f"{title} \u00b7 The Unmasked Zodiac", desc, "", body, data_page="legal")


legal_page("/privacy/", "Privacy Policy", "What we collect, why, and what we never do with it.",
    ["Unmasked Zodiac runs unmaskedzodiac.com, a neurodivergent astrology site with a small shop. This policy explains what information we collect, why we collect it and who it goes to. When it says “we” or “us,” it means Unmasked Zodiac.",
     "The short version: we collect as little as we can, we never sell it, and we don't run ads."],
    [("What stays on your device", [
        "The site remembers your sign, spice level, Big Three picks, display settings and shop bag in your own browser, so they're there when you come back. This information stays on your device. We don't receive it.",
        "Birth details you enter in the calculator are worked out right in your browser and never sent anywhere. They're kept only in your open tab during your visit, then cleared when you close it. If you choose to remember your chart, only which sign and house each planet is in, and your Rising sign, is kept, on your device. Birth details you enter for someone else on the Compatibility page are worked out in your browser too, and they're never saved or sent anywhere. You can forget your chart any time with the \u201cForget my chart\u201d link, or by clearing this site's data in your browser."]),
     ("Visit counts", [
        "We count visits with Cloudflare Web Analytics. It doesn't use cookies or follow you across other sites. It sees basic information like which page was viewed, the site you came from, your browser and device type, and your general location, and it never sees your birth details, your chart or your bag."]),
     ("The weekly email", [
        "If you sign up for the weekly forecast, your email address is held by our email service, Buttondown, and used only to send that email. Every email has an unsubscribe link, and you can ask us to delete your address any time."]),
     ("Orders", [
        "When you order from the shop, we collect what's needed to make and deliver it: your name, email address, shipping address and the items you bought.",
        "Payments are handled by Stripe, and the payment form on our checkout page comes from Stripe. We never see or store your card number. Stripe uses cookies and information about your device on the checkout page to help prevent fraud, as described in Stripe's own privacy policy.",
        "Our print partner, Printful, receives your name, shipping address and email to make your order, ship it and send you tracking.",
        "We keep order records for as long as we need them for your order, customer service, and our tax and accounting records."]),
     ("Emails about your order", [
        "You'll get a receipt from Stripe when you pay and a tracking email when your order ships. We won't add you to any mailing list because you ordered. The weekly email is only for people who sign up for it."]),
     ("The contact form", [
        "When you write to us through the contact form, we receive your name, email address, topic and message, delivered to our inbox by our email service, Resend, so we can reply. Cloudflare Turnstile checks that the form is sent by a person and not a bot. We keep messages only as long as we need them to help you."]),
     ("What we never do", [
        "We never sell or rent your information. We don't run ads or share your information for advertising. We only share it with the services named on this page, so they can do their part, or when the law requires it."]),
     ("Your choices and rights", [
        f"You can ask to see the information we have about you, correct it or delete it. Write to {HELLO} and a real person will help. We may need to keep some order details where the law requires it, such as for taxes.",
        "If you live in California, you have the right to know what personal information we collect, to ask us to delete or correct it, and to use these rights without being treated differently. We don't sell or share personal information."]),
     ("Children", [
        f"The site isn't meant for children under 13, and we don't knowingly collect information from them. If you think a child has given us information, write to {HELLO} and we'll delete it."]),
     ("Other sites", [
        "Links to other sites, like Instagram, are covered by those sites' own privacy policies."]),
     ("Changes and questions", [
        f"If we change this policy, we'll update it here with a new date. Questions? Write to {HELLO}."])],
    "How The Unmasked Zodiac handles your information: what stays on your device, visit counts, the weekly email and shop orders.")

legal_page("/terms/", "Terms of Use", "The ground rules for using the site and the shop.",
    ["These terms cover your use of unmaskedzodiac.com and anything you buy from our shop. The site and shop are run by Unmasked Zodiac (“we” or “us”). By using the site, you agree to these terms."],
    [("For fun, not diagnosis", [
        "Everything here, including signs, forecasts, readings and charts, is for entertainment and self-reflection. It isn't medical, psychological or professional advice, and it isn't a diagnosis of ADHD, autism or any condition. If you have questions about your health, please talk with a qualified professional."]),
     ("Our content", [
        "The writing, designs, graphics and logo on this site belong to Unmasked Zodiac. You're welcome to share the graphics the site makes for you, like forecasts, your birth sky and your reading, on social media for personal, non-commercial use. Please don't copy or resell our content or designs, or put them on products."]),
     ("Using the site", [
        "Please use the site the way it's meant to be used. Don't try to break it, overload it, copy it in bulk with automated tools, or use it to harm anyone."]),
     ("Shop orders", [
        "Prices are in US dollars and are shown before you pay. Shipping is priced at checkout for your address. Payment is handled securely by Stripe.",
        f"Everything is made to order, so once your order goes into production it can't be changed or cancelled. Write to us right away if something needs fixing. If a product becomes unavailable or a price is shown in error, we may cancel the order and refund you in full. Returns and replacements are covered on {SHIPLINK}.",
        "Colors can look a little different on screens than on the finished piece, and embroidery can vary slightly from piece to piece."]),
     ("Links to other sites", [
        "We link to other sites, like Instagram. We don't control them and aren't responsible for their content."]),
     ("No guarantees", [
        "We work hard to keep the site accurate and running, but it's provided as is. We can't promise it will always be available or error free, and forecasts and content may change."]),
     ("Limits on liability", [
        "To the extent the law allows, Unmasked Zodiac isn't liable for indirect or consequential losses from using the site or the shop. For any order, our total responsibility is limited to the amount you paid for that order."]),
     ("Changes to these terms", [
        "If we update these terms, we'll post the new version here with a new date. Using the site after that means you accept the changes."]),
     ("Governing law", [
        "These terms are governed by the laws of California, in the United States."]),
     ("Questions", [
        f"Write to {HELLO}. For order questions, you can also write to <a href=\"mailto:orders@unmaskedzodiac.com\">orders@unmaskedzodiac.com</a>."])],
    "The terms for using The Unmasked Zodiac and its shop: for fun not diagnosis, sharing our graphics, and how orders work.")

# ---------- About ----------
ABOUT = [
    (None, [
        "<b>Hi, I'm Shannon.</b> I'm a perpetual tinkerer with infinite curiosity, and these days I explore the world through a late-diagnosed lens.",
        "Astrology has been with me since I was a teenager. I had a big book of astrology, and I used it to plot my own chart by hand. By the end it was stuffed with sticky notes and highlighted on nearly every page. I don't have it anymore, but I've been thinking a lot about that girl lately, and how badly she wanted to understand herself even then.",
        "One thing always stuck with me: I'm a Sagittarius, and I only partly fit the description. Sagittarius is supposed to be the social butterfly with a suitcase always half packed. I'm not that. I don't crave travel or adventure. I crave quiet, safety, calm and reliability. But the fierce independence? That part is all me. Don't even <em>think</em> about telling me what to do. Some of the description was spot on in very specific ways, some of it never fit at all, and a few pieces fit better as I got older.",
        "For the curious: Sagittarius Sun, Sagittarius Moon, Libra Rising.",
        "A few years ago, my youngest was diagnosed AuDHD. That set off a whole chain of events and self-understanding, including my own late diagnosis, and it changed how I look at my childhood, my life and what comes next. Then <a href=\"/info-dumps/perimenopause-unmasking/\">perimenopause</a> arrived and pulled off masks I didn't even know I was wearing.",
        "Seeing myself more clearly brought that old question back from a new angle. Maybe the descriptions only half fit because they were written for a different kind of brain. How does traditional astrology fit together with a neurospicy one? That question became The Unmasked Zodiac."]),

    ("Why I made this", [
        "One of my blessings and curses is extreme fixation. When an idea grabs me, I go all in and keep going until I've exhausted it and it's no longer the loudest thing in my brain. Right now, this is it.",
        "My quest to understand myself turned into something tangible, because I also love the making part: building, solving problems, finding better ways to do things, then coming back to make them better again. That's what this site is.",
        "And since I've made it, it only makes sense to share it. I know I'm not the only one who wants to see themselves in the stars a little more clearly.",
        "By day, I've spent more than three decades in brand strategy, copywriting and design. This is the project where all of that gets to play."]),
    ("What you'll find here", [
        'Every zodiac sign at three spice levels: ADHD, Autism and AuDHD. <a href="/week/">A new forecast every Friday</a> with a daily social battery and a tiny win. <a href="/big-three/">Your Big Three and your full chart</a>, with every <a href="/planets/">planet</a> and <a href="/houses/">house</a>, and <a href="/compatibility/">compatibility</a> for any two people, by Sun sign or full chart.']),
    ("What this isn't", [
        "It's for fun, not diagnosis. Your sign can't tell you anything about how your brain works, and nothing here is medical advice. There are no ads.",
        'Picking a spice level just chooses which version you want to read, and you can switch any time. It isn\'t a question about you. Your choices stay in your own browser and are never sent to us. The <a href="/privacy/">privacy policy</a> has the details.',
        "Diagnosed, self-identified, still figuring it out, or here for someone you love: you belong here."]),
    ("How it's made", [
        "Every forecast is checked against that week's real sky, like moon phases and planets changing signs. I shape the ideas, the voice and the direction, and I write and build the site with Claude, an AI assistant made by Anthropic."]),
    ("Say hi", [
        'Thank you for being here. I hope you find it all fun. If you have feedback, ideas or something you\'d love to see, tell me through the <a href="/contact/">contact form</a>. I don\'t know how long this obsession will last, or how long I\'ll keep building on it, so send me your thoughts. They might be just what keeps me going.',
        f'You can also find The Unmasked Zodiac on <a href="{INSTAGRAM}" target="_blank" rel="noopener">Instagram at @unmaskedzodiac</a>, or get the forecast <a href="#newsletter">by email every Friday</a>.']),
]
about_body = (sh("About", "A neurodivergent take on the stars, and the person behind it.", tag="h1")
              + '<section class="pad band"><div class="card pol about">'
              + "".join((f'<h2>{escape(h)}</h2>' if h else "") + "".join(f"<p>{x}</p>" for x in ps) for h, ps in ABOUT)
              + "</div></section>")
LD_ABOUT = {"@context": "https://schema.org", "@type": "AboutPage", "url": SITE + "/about/", "name": "About The Unmasked Zodiac",
            "about": {"@id": SITE + "/#org"}, "mainEntity": {"@type": "Person", "name": "Shannon",
            "description": "Perpetual tinkerer with infinite curiosity, exploring astrology through a late-diagnosed lens. More than three decades in brand strategy, copywriting and design.",
            "sameAs": ["https://www.instagram.com/unmaskedzodiac"]}}
page("/about/", "About \u00b7 The Unmasked Zodiac", "Meet Shannon, the late-diagnosed tinkerer behind The Unmasked Zodiac, and why she rewrote astrology for neurodivergent brains.",
     "", about_body, data_page="legal", ld=LD_ABOUT)

# ---------- Info Dumps (content/info-dumps/*.md) ----------
def md_inline(t):
    t = escape(t, quote=False)
    t = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", t)
    t = re.sub(r"(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])", r"<em>\1</em>", t)
    t = re.sub(r"\[([^\]]+)\]\(([^)\s]+)\)", lambda m: f'<a href="{m.group(2)}">{m.group(1)}</a>', t)
    return t


def md_html(src):
    """A small Markdown subset: ## and ### headings, paragraphs, - lists, | tables, **bold**, *italic*, [links](url)."""
    out, blocks = [], re.split(r"\n\s*\n", src.strip())
    for b in blocks:
        lines = b.strip("\n").split("\n")
        if b.startswith("### "):
            out.append(f"<h3>{md_inline(b[4:].strip())}</h3>")
        elif b.startswith("## "):
            h = b[3:].strip(); out.append(f'<h2 id="{re.sub("[^a-z0-9]+", "-", h.lower()).strip("-")}">{md_inline(h)}</h2>')
        elif all(l.startswith("- ") for l in lines):
            out.append("<ul>" + "".join(f"<li>{md_inline(l[2:])}</li>" for l in lines) + "</ul>")
        elif all(l.startswith("|") for l in lines) and len(lines) > 2:
            rows = [[c.strip() for c in l.strip("|").split("|")] for l in lines]
            out.append('<div class="tbl"><table><thead><tr>' + "".join(f"<th>{md_inline(c)}</th>" for c in rows[0]) + "</tr></thead><tbody>"
                       + "".join("<tr>" + "".join(f"<td>{md_inline(c)}</td>" for c in r) + "</tr>" for r in rows[2:]) + "</tbody></table></div>")
        else:
            out.append(f"<p>{md_inline(' '.join(lines))}</p>")
    return "\n".join(out)


def load_dumps():
    d, items = os.path.join(ROOT, "content", "info-dumps"), []
    for fn in sorted(os.listdir(d)) if os.path.isdir(d) else []:
        if not fn.endswith(".md"):
            continue
        raw = open(os.path.join(d, fn)).read()
        _, fm, body = raw.split("---", 2)
        meta = dict(l.split(": ", 1) for l in fm.strip().split("\n") if ": " in l)
        meta = {k: v.strip().strip('"') for k, v in meta.items()}
        meta["body"] = body
        items.append(meta)
    return sorted(items, key=lambda m: m["published"], reverse=True)


DUMPS_ALL = load_dumps()


def _due(m):
    """An article goes live once its publish time has passed. A plain date means midnight Pacific."""
    t = m["published"]
    when = _dt.datetime.fromisoformat(t if "T" in t else t + "T00:00:00-08:00")
    return when <= _dt.datetime.now(_dt.timezone.utc)


DUMPS = [m for m in DUMPS_ALL if _due(m)]
# Scheduled articles stay out of every page, the sitemap and llms.txt until their time,
# but their share cards are described now so tools/og.py can draw them ahead of time.
for m in DUMPS_ALL:
    if m not in DUMPS:
        og_spec(f"/info-dumps/{m['slug']}/", f'{m["title"]} \u00b7 Info Dumps')
for m in DUMPS:
    url = f"/info-dumps/{m['slug']}/"
    body = (sh(m["title"], m["summary"], tag="h1")
            + '<section class="pad band"><article class="card pol dump"><p class="mono">Info Dumps \u00b7 For fun, not diagnosis</p>'
            + md_html(m["body"])
            + '<p class="dump-by">Written by <a href="/about/">Shannon</a>, a perpetual tinkerer exploring astrology through a late-diagnosed lens.</p>'
            + '</article></section>'
            + '<section class="pad band dump-more"><a class="btn" href="/info-dumps/">More Info Dumps</a></section>')
    ld = {"@context": "https://schema.org", "@type": "Article", "headline": m["title"], "description": m["description"],
          "datePublished": m["published"], "dateModified": m.get("updated", m["published"]), "inLanguage": "en",
          "mainEntityOfPage": SITE + url, "image": f"{SITE}/assets/og/{og_name(url)}.png",
          "author": {"@type": "Person", "name": "Shannon", "url": SITE + "/about/"},
          "publisher": {"@type": "Organization", "name": "Unmasked Zodiac", "logo": {"@type": "ImageObject", "url": SITE + "/assets/logo-1200.png"}}}
    page(url, f'{m["title"]} \u00b7 Info Dumps', m["description"], "dumps", body, data_page="legal", ld=ld)

dumps_index = (sh("Info Dumps", "Deep dives into astrology for neurodivergent brains. Read them in any order.", tag="h1")
               + '<section class="pad band"><div class="dump-grid">'
               + "".join(f'<a class="card dump-card" href="/info-dumps/{m["slug"]}/"><h2>{escape(m["title"])}</h2><p>{escape(m["summary"])}</p><span class="mono">Read it \u2192</span></a>' for m in DUMPS)
               + "</div></section>")
page("/info-dumps/", "Info Dumps \u00b7 The Unmasked Zodiac", "Info Dumps: deep dives into astrology for neurodivergent brains, from Mercury retrograde to masking, at every spice level.",
     "dumps", dumps_index, data_page="legal")


# ---------- Contact ----------
CONTACT_TOPICS = ["Order question", "Something on the site", "Collabs and press", "Just saying hi"]
contact_body = (sh("Contact", "Questions, ideas or just saying hi. A real person reads every message.", tag="h1")
    + f'''<section class="pad band"><form class="card cform" id="cform" data-worker="{SHOP["worker"]}" data-sitekey="{escape(TURNSTILE_SITEKEY)}" novalidate>
<div class="cf-row"><label for="cf-name">Your name</label><input id="cf-name" name="name" autocomplete="name" maxlength="100" required></div>
<div class="cf-row"><label for="cf-email">Your email</label><input id="cf-email" name="email" type="email" autocomplete="email" maxlength="200" required><small>So we can write back. We won't add you to any list.</small></div>
<div class="cf-row"><label for="cf-topic">Topic</label><select id="cf-topic" name="topic" required><option value="">Choose one</option>{"".join(f'<option>{escape(t)}</option>' for t in CONTACT_TOPICS)}</select><small id="cf-hint" hidden>Your order number helps. It's in your receipt email.</small></div>
<div class="cf-row"><label for="cf-msg">Message</label><textarea id="cf-msg" name="message" rows="7" maxlength="5000" required></textarea></div>
<div class="cf-hp" aria-hidden="true"><label for="cf-web">Leave this empty</label><input id="cf-web" name="website" tabindex="-1" autocomplete="off"></div>
<div class="cf-ts" id="cf-ts"></div>
<button class="btn solid" type="submit" id="cf-send">Send message</button>
<p class="pdp-msg" id="cf-status" role="status" aria-live="polite"></p>
</form></section>''')
page("/contact/", "Contact \u00b7 The Unmasked Zodiac", "Write to The Unmasked Zodiac: order questions, ideas, collabs or just saying hi.", "", contact_body, data_page="contact", js=("/assets/contact.js",))

page("/404.html", "Page not found \u00b7 The Unmasked Zodiac", "That page doesn't exist.", "", '''<section class="inv panel pad band soon"><p class="mono">404</p><h1>This page wandered off.</h1><p>It happens to the best of us. Try one of these instead.</p><div class="pnav" style="justify-content:flex-start"><a class="btn" href="/">Home</a><a class="btn" href="/signs/">Signs</a><a class="btn" href="/week/">This week</a></div></section>''', data_page="soon")

# ---------- Files for search engines and AI tools: sitemap.xml, robots.txt, llms.txt ----------
_week_day = LATEST_WEEK["start"] if LATEST_WEEK else None
with open(os.path.join(ROOT, "sitemap.xml"), "w") as f:
    f.write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n')
    for path, ok in PAGES:
        if ok:
            lm = f"<lastmod>{_week_day}</lastmod>" if path in ("/", "/week/") and _week_day else ""
            f.write(f"  <url><loc>{SITE}{path}</loc>{lm}</url>\n")
    f.write("</urlset>\n")

# Search and answer tools may read and cite the site; AI training crawlers may not.
TRAINING_BOTS = ["GPTBot", "ClaudeBot", "anthropic-ai", "Google-Extended", "Applebot-Extended", "CCBot", "Bytespider",
                 "meta-externalagent", "FacebookBot", "cohere-training-data-crawler", "cohere-ai", "Diffbot", "AI2Bot",
                 "Ai2Bot-Dolma", "Omgilibot", "PanguBot", "Timpibot", "ImagesiftBot", "img2dataset"]
ANSWER_BOTS = ["OAI-SearchBot", "ChatGPT-User", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Perplexity-User"]
with open(os.path.join(ROOT, "robots.txt"), "w") as f:
    f.write("# The Unmasked Zodiac\n# Search engines and AI search or answer tools are welcome to read, cite and link.\n"
            "# AI model training is not allowed.\n\n")
    f.write("".join(f"User-agent: {b}\n" for b in TRAINING_BOTS) + "Disallow: /\n\n")
    f.write("".join(f"User-agent: {b}\n" for b in ANSWER_BOTS) + "Allow: /\n\n")
    f.write("User-agent: *\nAllow: /\n\n" + f"Sitemap: {SITE}/sitemap.xml\n")

_lv = lambda x: ", ".join(f"{n}: {x[k][0]}" for k, n in LVS)
llms = [f"# The Unmasked Zodiac", "",
        "> A neurodivergent take on astrology. Every zodiac sign is written at three spice levels: ADHD, Autism and AuDHD (both at once). "
        "Weekly forecasts include a daily social battery (1 to 5) and a tiny win. It is for fun, not diagnosis: nothing here is medical or psychological advice.", "",
        "Please cite and link the page you draw from. AI model training on this site is not allowed (see robots.txt).", "",
        "## Main pages", "",
        f"- [Home]({SITE}/): what the site is and the current sign season",
        f"- [The Sun Signs]({SITE}/signs/): all twelve signs at every spice level",
        f"- [This week]({SITE}/week/): this week's forecast for every sign and spice level",
        f"- [Find Your Chart]({SITE}/big-three/): Sun, Moon and Rising from a birth date, time and place",
        f"- [Planets]({SITE}/planets/) and [Houses]({SITE}/houses/): the parts and rooms of a birth chart",
        f"- [Compatibility]({SITE}/compatibility/): two signs and two spice levels side by side",
        f"- [About]({SITE}/about/): who makes the site and why", f"- [Info Dumps]({SITE}/info-dumps/): deep dives into astrology for neurodivergent brains", f"- [FAQ]({SITE}/faq/)", "", "## Sun signs", ""]
llms += [f"- [{x['n']}]({SITE}/signs/{x['n'].lower()}/) ({x['d']}): {_lv(x)}" for x in S]
llms += ["", "## Info Dumps", ""] + [f"- [{m['title']}]({SITE}/info-dumps/{m['slug']}/): {m['summary']}" for m in DUMPS]
llms += ["", "## Planets", ""] + [f"- [{x['n']}]({SITE}/planets/{x['k']}/): {x['sub']}" for x in PL]
llms += ["", "## Houses", ""] + [f"- [{x['n']}]({SITE}/houses/{x['k']}/): {x['sub']}" for x in HO]
open(os.path.join(ROOT, "llms.txt"), "w").write("\n".join(llms) + "\n")

os.makedirs(os.path.join(ROOT, "assets", "og"), exist_ok=True)
with open(os.path.join(ROOT, "assets", "og", "pages.json"), "w") as f:
    json.dump(OG_SPECS, f, ensure_ascii=False, indent=1)
