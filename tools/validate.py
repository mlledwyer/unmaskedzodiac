"""Check a week file before it goes live.

Usage: python3 tools/validate.py weeks/2026-12-25.json [--partial]
--partial allows signs to be missing (for sample weeks). Exits 1 on any problem.
"""
import json, re, sys
from datetime import date

SIGNS = ["aries", "taurus", "gemini", "cancer", "leo", "virgo", "libra", "scorpio",
         "sagittarius", "capricorn", "aquarius", "pisces"]
TEXT = ["adhd", "autism", "audhd"]
BANNED = ["delve", "journey", "unlock", "embrace", "navigate", "diagnos"]

path = sys.argv[1]
partial = "--partial" in sys.argv
w = json.load(open(path))
errs = []

try:
    d = date.fromisoformat(w["start"])
    if d.weekday() != 4:
        errs.append(f"start {w['start']} is not a Friday")
    if not path.endswith(w["start"] + ".json"):
        errs.append("file name does not match start date")
except Exception as e:
    errs.append(f"bad start: {e}")

signs = w.get("signs", {})
for k in signs:
    if k not in SIGNS:
        errs.append(f"unknown sign key {k}")
for k in SIGNS:
    days = signs.get(k)
    if days is None:
        if not partial:
            errs.append(f"{k}: missing")
        continue
    if len(days) != 7:
        errs.append(f"{k}: {len(days)} days, need 7")
    lows = 0
    for i, day in enumerate(days, 1):
        where = f"{k} day {i}"
        for f in ["title", "battery", "win", *TEXT]:
            if f not in day:
                errs.append(f"{where}: missing {f}")
        b = day.get("battery")
        if not isinstance(b, int) or not 1 <= b <= 5:
            errs.append(f"{where}: battery must be a whole number 1 to 5")
        elif b <= 2:
            lows += 1
        t = day.get("title", "")
        if not 2 <= len(t.split()) <= 5:
            errs.append(f"{where}: title should be 2 to 5 words")
        if len(day.get("win", "").split()) > 15:
            errs.append(f"{where}: tiny win over 15 words")
        for f in TEXT:
            n = len(day.get(f, "").split())
            if not 10 <= n <= 45:
                errs.append(f"{where}: {f} is {n} words (10 to 45)")
        for f, v in day.items():
            if isinstance(v, str):
                if "\u2014" in v or "\u2013" in v:
                    errs.append(f"{where}: {f} has an em or en dash")
                if "<" in v or ">" in v:
                    errs.append(f"{where}: {f} has angle brackets")
                for bw in BANNED:
                    if re.search(rf"\b{bw}", v, re.I):
                        errs.append(f"{where}: {f} uses '{bw}'")
    if days and lows == 0:
        errs.append(f"{k}: no low-battery day this week")
    if days and lows > 4:
        errs.append(f"{k}: {lows} low-battery days, too many")

titles = [d.get("title") for k in signs for d in signs[k]]
dups = {t for t in titles if titles.count(t) > 1}
if dups:
    errs.append(f"repeated titles across signs: {', '.join(sorted(dups))}")

if errs:
    print("\n".join(errs))
    print(f"{len(errs)} problem(s)")
    sys.exit(1)
print("ok")
