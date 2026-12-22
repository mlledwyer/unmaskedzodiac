#!/usr/bin/env python3
"""Draw the 12 zodiac constellations as wide night-sky bands (SVG) from real star data.

Data: d3-celestial (BSD-3-Clause, Olaf Frohn): Hipparcos stars and constellation lines.
Get it with:  cd /tmp && npm pack d3-celestial && tar xzf d3-celestial-*.tgz
Then run:     python3 tools/constellations.py [/tmp/package/data]

Writes assets/constellations/<sign>.svg. Each band is 1600 x 400 with the constellation centered and
kept inside the middle 42% of the width, so it survives the narrow crop on phones
(the page shows it with preserveAspectRatio "xMidYMid slice"). Stars and lines use currentColor,
so the page's CSS sets the colors for light, dark and calm modes.
"""
import json, math, os, random, sys

DATA = sys.argv[1] if len(sys.argv) > 1 else "/tmp/d3c/package/data"
OUT = os.path.join(os.path.dirname(__file__), "..", "assets", "constellations")
W, H = 1600, 400
MAXSTARS = 340
TWINKLE = 26     # bright stars per scene that slowly twinkle (CSS animation, off in Calm mode and with reduced motion)   # brightest stars kept per scene, so every band has a similar density and stays small
# sign slug, constellation id, Latin name, English name
ZOD = [("aries", "Ari", "Aries", "the Ram"), ("taurus", "Tau", "Taurus", "the Bull"), ("gemini", "Gem", "Gemini", "the Twins"),
       ("cancer", "Cnc", "Cancer", "the Crab"), ("leo", "Leo", "Leo", "the Lion"), ("virgo", "Vir", "Virgo", "the Maiden"),
       ("libra", "Lib", "Libra", "the Scales"), ("scorpio", "Sco", "Scorpius", "the Scorpion"), ("sagittarius", "Sgr", "Sagittarius", "the Archer"),
       ("capricorn", "Cap", "Capricornus", "the Sea Goat"), ("aquarius", "Aqr", "Aquarius", "the Water Bearer"), ("pisces", "Psc", "Pisces", "the Fishes")]


def vec(ra, dec):
    a, d = math.radians(ra), math.radians(dec)
    return (math.cos(d) * math.cos(a), math.cos(d) * math.sin(a), math.sin(d))


def stereo(ra, dec, ra0, dec0):
    """Stereographic projection centered on (ra0, dec0); x grows to the east (left on the sky), y north."""
    a, d, a0, d0 = map(math.radians, (ra, dec, ra0, dec0))
    cosc = math.sin(d0) * math.sin(d) + math.cos(d0) * math.cos(d) * math.cos(a - a0)
    if cosc < -0.2:
        return None
    k = 2 / (1 + cosc)
    x = k * math.cos(d) * math.sin(a - a0)
    y = k * (math.cos(d0) * math.sin(d) - math.sin(d0) * math.cos(d) * math.cos(a - a0))
    return x, y


def main():
    lines = {f["id"]: f["geometry"]["coordinates"] for f in json.load(open(os.path.join(DATA, "constellations.lines.json")))["features"]}
    stars = [(f["geometry"]["coordinates"][0], f["geometry"]["coordinates"][1], f["properties"]["mag"])
             for f in json.load(open(os.path.join(DATA, "stars.8.json")))["features"] if f["properties"]["mag"] <= 8.0]
    os.makedirs(OUT, exist_ok=True)
    meta = {}
    for slug, cid, la, en in ZOD:
        segs = lines[cid]
        pts = [p for seg in segs for p in seg]
        # center: mean direction of the line points
        vx = sum(vec(*p)[0] for p in pts); vy = sum(vec(*p)[1] for p in pts); vz = sum(vec(*p)[2] for p in pts)
        ra0 = math.degrees(math.atan2(vy, vx)); dec0 = math.degrees(math.atan2(vz, math.hypot(vx, vy)))
        pp = [stereo(p[0], p[1], ra0, dec0) for p in pts]
        xs = [p[0] for p in pp]; ys = [p[1] for p in pp]
        bw, bh = max(xs) - min(xs), max(ys) - min(ys)
        s = min(0.42 * W / bw, 0.70 * H / bh, 1000)   # cap the zoom so tiny constellations (Aries) still sit in a starfield
        mx, my = (max(xs) + min(xs)) / 2, (max(ys) + min(ys)) / 2
        to = lambda p: (W / 2 - (p[0] - mx) * s, H / 2 - (p[1] - my) * s)   # east to the left, north up
        lineset = {(round(p[0], 2), round(p[1], 2)) for p in pts}
        inframe = []
        for ra, dec, mag in sorted(stars, key=lambda t: t[2]):
            q = stereo(ra, dec, ra0, dec0)
            if not q:
                continue
            x, y = to(q)
            if not (-8 <= x <= W + 8 and -8 <= y <= H + 8):
                continue
            inframe.append((x, y, mag))
            if len(inframe) >= MAXSTARS:
                break
        rng = random.Random(slug)   # same twinkle pattern every build
        bright = [k for k, (x, y, mag) in enumerate(inframe) if mag <= 4.6 and 20 < x < W - 20 and 10 < y < H - 10]
        tw = set(rng.sample(bright, min(TWINKLE, len(bright))))
        circ = []
        for k in range(len(inframe) - 1, -1, -1):
            x, y, mag = inframe[k]
            r = max(0.65, min(4.6, (6.9 - mag) * 0.62))
            op = max(0.32, min(1.0, 0.34 + (6.5 - mag) * 0.16))
            extra = ""
            if k in tw:
                extra = f' class="tw" style="--t:{rng.uniform(4.5, 8.5):.1f}s;--d:-{rng.uniform(0, 8):.1f}s;--o:{op:.2f}"'
            circ.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.2f}"' + ("" if op >= 0.99 else f' opacity="{op:.2f}"') + extra + "/>")
        paths = []
        for seg in segs:
            q = [to(stereo(p[0], p[1], ra0, dec0)) for p in seg]
            paths.append("M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in q))
        svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="The constellation {la}, {en}, among the stars">'
               f'<g class="cl" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" opacity=".55"><path d="{" ".join(paths)}"/></g>'
               f'<g class="st" fill="currentColor">{"".join(circ)}</g></svg>')
        open(os.path.join(OUT, slug + ".svg"), "w").write(svg)
        meta[slug] = {"la": la, "en": en, "stars": len(circ), "bytes": len(svg)}
        print(f"{slug:12} {la:12} stars={len(circ):4} {len(svg)/1024:.1f} KB  scale={s:.0f}")
    json.dump({k: {"la": v["la"], "en": v["en"]} for k, v in meta.items()}, open(os.path.join(OUT, "names.json"), "w"), indent=1)


if __name__ == "__main__":
    main()
