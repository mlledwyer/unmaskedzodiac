# The Unmasked Zodiac

A neurodivergent take on the stars: every sign in three spice levels (ADHD, Autism, AuDHD), plus a weekly forecast, Mercury in Hyperfocus.

Live at unmaskedzodiac.com. For fun, not diagnosis.

## What's here

- `index.html`: the whole site (profiles are built in; the look lives here too).
- `weeks/`: one JSON file per forecast week, named by its Friday start date, and `index.json` listing them. The site shows the latest week that has started.
- `social/template.html`: social graphic templates in the site's style.
- `tools/render.py`: renders graphics to `out/` (not committed).
- `tools/validate.py`: checks a week file before it goes live.
- `RUN-GUIDE.md`: the rules every weekly update follows.
- `CNAME`: tells GitHub Pages the site lives at unmaskedzodiac.com.
