"""Delete week graphics the site no longer shows.

Keeps graphics/weeks/<date>/ for the week the site is currently showing (the latest
week that has started, by US Pacific date) and any upcoming weeks. Deletes older
week graphics folders. Never touches weeks/*.json: the forecast archive stays.

Usage: python3 tools/prune.py [--dry-run]
"""
import json, os, shutil, sys
from datetime import date, datetime
from zoneinfo import ZoneInfo

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GDIR = os.path.join(ROOT, "graphics", "weeks")
dry = "--dry-run" in sys.argv

today = datetime.now(ZoneInfo("America/Los_Angeles")).date()
weeks = sorted(json.load(open(os.path.join(ROOT, "weeks", "index.json"))))
started = [w for w in weeks if date.fromisoformat(w) <= today]
current = started[-1] if started else weeks[0]

if not os.path.isdir(GDIR):
    sys.exit(0)
for name in sorted(os.listdir(GDIR)):
    path = os.path.join(GDIR, name)
    if not os.path.isdir(path):
        continue
    try:
        d = date.fromisoformat(name)
    except ValueError:
        continue
    if d < date.fromisoformat(current):
        print(("would delete " if dry else "deleted ") + os.path.relpath(path, ROOT))
        if not dry:
            shutil.rmtree(path)
print("current week kept:", current)
