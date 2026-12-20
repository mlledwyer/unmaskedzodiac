"""Render the Instagram launch set for The Unmasked Zodiac (one-off, not part of the weekly run).

  python3 tools/render_launch.py   -> out/instagram/ (light and -dark versions)

Uses the styles in social/template.html so everything matches the other graphics.
Contents: profile photo, three launch carousels, story highlight covers.
"""
import asyncio, html, os
from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "out", "instagram")
SITE = "unmaskedzodiac.com"
e = html.escape

FLAME = '<svg width="{w}" height="{h}" viewBox="0 0 16 22"><path fill="currentColor" d="M8 1c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2-7 1 1 2 2 2 4 1-3 2-5 2-9z"/></svg>'
def flames(n, w=30, h=40):
    return '<span class="flames">' + "".join(FLAME.format(w=w, h=h) for _ in range(n)) + "</span>"
LEVELS = [("ADHD", 1), ("Autism", 2), ("AuDHD", 3)]
def flame_row(size=30):
    return '<div style="display:flex;gap:30px;align-items:center">' + '<span style="width:6px"></span>'.join(
        f'<span class="mono" style="font-size:{size}px">{n}</span>{flames(k)}' for n, k in LEVELS) + "</div>"

def post(top_right, inner, foot_right, center=True):
    return (f'<div class="st post"><div class="bar"><span>The Unmasked Zodiac</span><span>{e(top_right)}</span></div>'
            f'<div class="in"{" style=\"justify-content:center\"" if center else ""}>{inner}</div>'
            f'<div class="foot"><span class="mono">{SITE}</span><span class="mono">{e(foot_right)}</span></div></div>')
def h(t, size): return f'<div class="h" style="font-size:{size}px">{t}</div>'
def lead(t, size=44, extra=""): return f'<div class="lead" style="font-size:{size}px;{extra}">{t}</div>'
RULE = '<div class="rule"></div>'
def box(title, body, traits, title_size=96):
    return (f'<div class="box"><div class="h" style="font-size:{title_size}px;margin-bottom:30px">{title}</div>'
            f'<p class="lead" style="font-size:42px;margin-bottom:38px">{body}</p><ul class="traits">'
            + "".join(f'<li style="font-size:36px;padding:20px 0 20px 52px">{e(t)}</li>' for t in traits) + "</ul></div>")
def label_row(left, right_html=""):
    return f'<div style="display:flex;justify-content:space-between;align-items:center"><span class="mono" style="font-size:32px">{left}</span>{right_html}</div>'

POSTS = {
 "1-intro": [
  post("Hello", h("Astrology,<br>but neuro&shy;divergent.", 128) + RULE +
       lead("Every zodiac sign in three spice levels: ADHD, Autism and AuDHD.") + flame_row() +
       lead("For fun, not diagnosis.", 30, "opacity:.75"), "Swipe"),
  post("What's inside", label_row("Your sign, unmasked") +
       box("What you'll find", "A neurodivergent take on the whole zodiac, checked against the real sky.",
           ["12 signs, 3 spice levels each", "A new forecast every Friday, with a social battery and a tiny win",
            "Your Big Three: Sun, Moon and Rising", "Compatibility for every pairing", "The night sky the moment you were born"], 88),
       "Link in bio"),
 ],
 "2-spice-levels": [
  post("Spice levels", h("Choose your spice level.", 132) + RULE +
       lead("Same stars, different wiring. Every sign comes in three versions. Pick the one that feels most like you.") + flame_row(),
       "Swipe"),
  post("Spice level 1", label_row("Spice level 1", flames(1)) +
       box("ADHD", "Novelty, hyperfocus, time blindness and big feelings that arrive all at once.",
           ["Interest is the fuel", "'Five minutes' means forty", "Starts ten things, loves all ten"], 120), "Swipe"),
  post("Spice level 2", label_row("Spice level 2", flames(2)) +
       box("Autism", "Routine, honesty, deep special interests and a nervous system that notices everything.",
           ["Same order, every time", "Says the true thing", "Needs quiet after people"], 120), "Swipe"),
  post("Spice level 3", label_row("Spice level 3", flames(3)) +
       box("AuDHD", "Both at once: craving the new and needing the same, often in the same hour.",
           ["Spontaneous, with an exit plan", "Bored and overwhelmed at the same time", "Wired twice, in opposite directions"], 120), "Swipe"),
  post("You belong here", h("Whichever one you are, you belong here.", 112) + RULE +
       lead("Every sign, written with your brain in mind.<br>Find yours at the link in bio.", 46) +
       lead("For fun, not diagnosis.", 30, "opacity:.75"), "Link in bio"),
 ],
 "3-big-three": [
  post("Big Three", h("Your Big Three, unmasked.", 132) + RULE +
       lead("Your Sun is the core. Your Moon is what's underneath. Your Rising is the mask."), "Swipe"),
  post("Sun", label_row("Sun sign &middot; The core") +
       box("The core", "Who you are at your center: what drives you, what lights you up and what you come back to.",
           ["The sign most people know", "Set by your birthday", "Your home base"], 110), "Swipe"),
  post("Moon", label_row("Moon sign &middot; What's underneath") +
       box("What's underneath", "What you need, what overwhelm feels like and how you recharge. Often the most useful part.",
           ["Your comfort and your shutdown style", "What helps when the battery hits 1", "Changes every two to three days"], 92), "Swipe"),
  post("Rising", label_row("Rising sign &middot; The mask") +
       box("The mask", "How people read you before they know you: the first impression, the polished face, the version you show.",
           ["What people assume about you", "The mask you learned to wear", "Needs your birth time"], 110), "Swipe"),
  post("Find yours", h("Find yours.", 150) + RULE +
       lead("Pick the signs you know, or calculate all three from your birth date, time and place. Then see the night sky the moment you were born.") +
       lead("Your birth details stay on your device.", 30, "opacity:.75"), "Link in bio"),
 ],
}

BURST = open(os.path.join(ROOT, "favicon.svg")).read()
def pfp():
    svg = BURST.replace("<svg ", '<svg style="width:900px;height:900px;display:block" ', 1)
    return f'<div class="st" style="height:1080px;align-items:center;justify-content:center">{svg}</div>'

ICONS = {
 "signs": '<circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" stroke-width="6"/>' + "".join(
     f'<line x1="50" y1="50" x2="{50 + 40 * __import__("math").cos(a * 0.5236):.1f}" y2="{50 + 40 * __import__("math").sin(a * 0.5236):.1f}" stroke="currentColor" stroke-width="4"/>' for a in range(12))
     + '<circle cx="50" cy="50" r="14" fill="currentColor"/>',
 "this-week": "".join(f'<rect x="{8 + i * 17}" y="30" width="13" height="40" fill="{"currentColor" if i < 3 else "none"}" stroke="currentColor" stroke-width="5"/>' for i in range(5)),
 "big-three": '<circle cx="50" cy="50" r="38" fill="none" stroke="currentColor" stroke-width="6"/><circle cx="50" cy="50" r="22" fill="none" stroke="currentColor" stroke-width="6"/><circle cx="50" cy="50" r="7" fill="currentColor"/>',
 "compatibility": '<circle cx="37" cy="50" r="26" fill="none" stroke="currentColor" stroke-width="6"/><circle cx="63" cy="50" r="26" fill="none" stroke="currentColor" stroke-width="6"/>',
 "faq": '<text x="50" y="74" text-anchor="middle" font-family="Archivo Black, Impact, sans-serif" font-size="74" fill="currentColor">?</text>',
}
def highlight(k):
    return (f'<div class="st story" style="align-items:center;justify-content:center">'
            f'<svg viewBox="0 0 100 100" style="width:520px;height:520px">{ICONS[k]}</svg></div>')

async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch()
        page = await b.new_page(viewport={"width": 1080, "height": 1920}, device_scale_factor=1)
        await page.goto("file://" + os.path.join(ROOT, "social", "template.html"))
        await page.evaluate("document.fonts.ready")
        async def shot(markup, path, dark):
            await page.evaluate("([m,dk])=>{const s=document.getElementById('stage');s.innerHTML=m;if(dk)s.firstElementChild.classList.add('dark')}", [markup, dark])
            await page.evaluate("document.fonts.ready"); await page.wait_for_timeout(120)
            await (await page.query_selector(".st")).screenshot(path=path)
            print("wrote", os.path.relpath(path, ROOT))
        for dark in (False, True):
            sfx = "-dark" if dark else ""
            await shot(pfp(), f"{OUT}/profile-photo{sfx}.png", dark)
            for name, slides in POSTS.items():
                d = os.path.join(OUT, name); os.makedirs(d, exist_ok=True)
                for i, m in enumerate(slides):
                    await shot(m, f"{d}/{name}-{i + 1}{sfx}.png", dark)
            d = os.path.join(OUT, "highlight-covers"); os.makedirs(d, exist_ok=True)
            for k in ICONS:
                await shot(highlight(k), f"{d}/{k}{sfx}.png", dark)
        await b.close()

asyncio.run(main())
