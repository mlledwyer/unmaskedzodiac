"""Render social graphics for The Unmasked Zodiac.

Usage:
  python3 tools/render.py week 2026-12-18 [--signs sagittarius,aries] [--dark]
      -> out/2026-12-18/<sign>-week.png and <sign>-story-<n>.png for each sign in that week's data
  python3 tools/render.py profiles [--signs ...] [--dark]
      -> out/profiles/<sign>-1-cover.png ... <sign>-5-prompt.png (evergreen carousels)

Add --site to write compressed light-mode files into graphics/ for the website's
download buttons (graphics/profiles/ and graphics/weeks/<date>/). The site makes
dark versions in the browser by inverting these, so never render --site with --dark.

Profiles come from the S array in index.html; forecasts from weeks/<date>.json.
Needs: pip install playwright && playwright install chromium
"""
import asyncio, json, os, subprocess, sys
from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = os.environ.get("NDZ_SITE", "unmaskedzodiac.com")


def load_signs():
    js = r"""
const s=require('fs').readFileSync(process.argv[1],'utf8');
const a=s.indexOf('const S=['),b=s.indexOf('\n];',a)+3;
const S=eval(s.slice(a+8,b-1));
process.stdout.write(JSON.stringify(S));
"""
    out = subprocess.check_output(["node", "-e", js, os.path.join(ROOT, "assets", "signs.js")])
    return json.loads(out)


def arg(name, default=None):
    if name in sys.argv:
        i = sys.argv.index(name)
        return sys.argv[i + 1]
    return default


SITE_MODE = "--site" in sys.argv


async def shoot(page, kind, data, path, dark):
    await page.evaluate("([k,d,dk])=>window.renderCard(k,d,dk)", [kind, data, dark])
    await page.wait_for_timeout(150)
    el = await page.query_selector(".st")
    await el.screenshot(path=path)
    if SITE_MODE:
        from PIL import Image
        Image.open(path).convert("L").quantize(16).save(path, optimize=True)
    print("wrote", os.path.relpath(path, ROOT))


async def main():
    mode = sys.argv[1]
    dark = "--dark" in sys.argv
    if SITE_MODE and dark:
        sys.exit("--site graphics are light only; the site inverts them for dark mode")
    base_out = os.path.join(ROOT, "graphics" if SITE_MODE else "out")
    signs = load_signs()
    want = arg("--signs")
    if want:
        keep = {w.strip().lower() for w in want.split(",")}
        signs = [s for s in signs if s["n"].lower() in keep]
    sfx = "-dark" if dark else ""
    async with async_playwright() as p:
        b = await p.chromium.launch()
        page = await b.new_page(viewport={"width": 1080, "height": 1920}, device_scale_factor=1)
        await page.goto("file://" + os.path.join(ROOT, "social", "template.html"))
        await page.evaluate("document.fonts.ready")
        if mode == "profiles":
            out = os.path.join(base_out, "profiles")
            os.makedirs(out, exist_ok=True)
            for s in signs:
                k = s["n"].lower()
                base = {"sign": s, "site": SITE}
                await shoot(page, "cover", base, f"{out}/{k}-1-cover{sfx}.png", dark)
                for lv in range(3):
                    await shoot(page, "level", {**base, "level": lv}, f"{out}/{k}-{lv + 2}-{['adhd','autism','audhd'][lv]}{sfx}.png", dark)
                await shoot(page, "prompt", base, f"{out}/{k}-5-prompt{sfx}.png", dark)
        elif mode == "week":
            date = sys.argv[2]
            week = json.load(open(os.path.join(ROOT, "weeks", f"{date}.json")))
            out = os.path.join(base_out, "weeks", date) if SITE_MODE else os.path.join(base_out, date)
            os.makedirs(out, exist_ok=True)
            for s in signs:
                k = s["n"].lower()
                days = week.get("signs", {}).get(k)
                if not days:
                    continue
                base = {"sign": s, "site": SITE, "start": week["start"]}
                await shoot(page, "week", {**base, "days": days}, f"{out}/{k}-week{sfx}.png", dark)
                for i, d in enumerate(days):
                    if SITE_MODE:
                        await shoot(page, "story", {**base, "i": i, "day": d}, f"{out}/{k}-story-{i + 1}.png", dark)
                    else:
                        for lv, ln in enumerate(["adhd", "autism", "audhd"]):
                            await shoot(page, "story", {**base, "i": i, "day": d, "level": lv}, f"{out}/{k}-story-{i + 1}-{ln}{sfx}.png", dark)
        await b.close()


asyncio.run(main())
