# The Unmasked Zodiac

A neurodivergent take on the stars: every sign in three spice levels (ADHD, Autism, AuDHD), plus a weekly forecast.

Live at unmaskedzodiac.com. For fun, not diagnosis.

## What's here

- `tools/build.py`: generates every page (home, signs, sign pages, this week, FAQ, coming-soon pages, 404).
- `assets/`: shared styles, scripts and sign profiles. Compatibility content lives in `assets/compat-data.js` (all 78 sign pairings plus the ten spice pairings, including Neurotypical). Rising and Moon profiles for the Big Three page live in `assets/big3-data.js`. Planet and house profiles live in `assets/chart-data.js` (with an `inSign` slot per planet for future planet-in-sign write-ups); build.py turns them into /planets/ and /houses/. The Big Three calculator (`assets/big3-calc.js`) and birth sky (`assets/sky.js`) run in the browser with Astronomy Engine (`assets/vendor/`, MIT), star data in `assets/sky-data.js` (Hipparcos via d3-celestial, BSD-3) and places in `assets/cities.txt` (GeoNames, CC BY 4.0). They load only when someone opens the calculator. The full chart adds every planet (Astronomy Engine), Chiron (`assets/chiron.js`, a table precomputed with the Swiss Ephemeris from NASA JPL DE441 data) and Placidus houses (Porphyry beyond the polar circles). A chart reading is assembled on the device from `assets/reading-data.js` (element, mode, where planets gather, and a closing line, at each spice level) plus the existing profile titles. Visitors can opt in to keep their placements (never birth details) in localStorage `ndz-chart`, which `assets/chart.js` shows on the Planets and Houses pages.
- `weeks/`: one JSON file per forecast week, named by its Friday start date, and `index.json` listing them. The site shows the latest week that has started.
- `social/template.html`: social graphic templates in the site's style.
- `graphics/`: compressed light-mode graphics behind the site's Save buttons (dark versions are made in the browser).
- `tools/render.py`: renders graphics to `out/` (not committed), or to `graphics/` with `--site`.
- `tools/validate.py`: checks a week file before it goes live.
- `RUN-GUIDE.md`: the rules every weekly update follows.
- `CNAME`: tells GitHub Pages the site lives at unmaskedzodiac.com.

## Zodiac symbols
The 12 sign symbols come from `assets/fonts/zodiac-signs.woff2`, a 2 KB subset of Noto Sans Symbols (weight 500, U+2648 to U+2653) under the SIL Open Font License (`assets/fonts/OFL.txt`). It's self-hosted so every device and every rendered graphic shows the same symbols; without it, devices fall back to their own fonts (Sagittarius showed with a double arrowhead on some).

## Constellation bands
`assets/constellations/<sign>.svg` are night-sky bands drawn from real star positions and constellation lines (d3-celestial, Hipparcos) by `tools/constellations.py`. Sign pages show their own constellation; the home page and the Sun Signs page show the current season (built in, and re-checked in the browser so it changes on the right day). On the Sun Signs pages the band follows the sign the visitor picks. The caption is hidden on phones.

## Search engines and AI tools

`tools/build.py` also writes `sitemap.xml`, `robots.txt` and `llms.txt` on every build.

- Each sign page includes its card and all three spice levels, written right into the page, so search engines and AI tools can read them without running scripts. The This week page includes the current season sign's full week as plain text (replaced by the interactive view on load), built from the newest file in `weeks/`, so the weekly build keeps it current.
- `robots.txt` lets search engines and AI search or answer tools (OAI-SearchBot, ChatGPT-User, Claude-SearchBot, Claude-User, PerplexityBot, Perplexity-User) read and cite the site. It blocks AI training crawlers (GPTBot, ClaudeBot, Google-Extended, Applebot-Extended, CCBot and others, listed in `TRAINING_BOTS`).
- Structured data (JSON-LD): Organization and WebSite on the home page (logo `assets/logo-1200.png`), BreadcrumbList on sign, planet and house pages, FAQPage on the FAQ, and an Article for the weekly forecast.
- The builder prints a note for any search description over 160 characters. Aim for 155 or less.
- The sitemap leaves out noindexed pages (the hidden shop) and the 404 page.

## Fonts, icons and share images

- **Fonts** are served from the site, not from Google: `assets/fonts/fonts.css` plus the `.woff2` files beside it (Archivo Black, IBM Plex Sans 400 and 600, IBM Plex Mono 500, Noto Sans Symbols 2, all under the OFL in `assets/fonts/OFL.txt`, from Fontsource). The site and `social/template.html` both use them, so the graphics match the pages.
- **Icons:** `favicon.ico`, `favicon.svg`, `apple-touch-icon.png`, `assets/icon-192.png`, `assets/icon-512.png` and `assets/icon-maskable-512.png`, listed in `site.webmanifest`. All are made from the round mark in the logo.
- **Share images** (what shows when someone posts a link): one 1200x630 card per page in `assets/og/`, drawn by `tools/og.py` from `assets/og/pages.json`, which `build.py` writes. Sign, planet and house cards list their three archetypes, and sign cards show their constellation. After changing page titles, sign profiles, planets or houses, run:

      python3 tools/build.py && python3 tools/og.py && python3 tools/build.py

  Weekly runs don't need this: the This week card is the same every week.

## Info Dumps (articles)

Each article is one Markdown file in `content/info-dumps/` with a small header (title, slug, description, summary, focus, published, updated). `tools/build.py` turns it into a page, an index card, a share image description, structured data, and sitemap and llms.txt entries.

**Scheduling:** an article whose `published` time is still in the future is left out of everything (no page, no index card, no sitemap or llms.txt entry). Use a full time with the Pacific offset, like `2027-01-06T09:00:00-08:00`. The next build after that time publishes it: a one-off scheduled task rebuilds and pushes on each publish date, and the Thursday forecast run would also pick it up. Share images for scheduled articles are drawn ahead of time by `tools/og.py`.

**Instagram carousels for articles:** `tools/carousel_special_interests.py` draws the special interests carousel (1080x1350) into `graphics/carousels/special-interests/`, and with `--story` the 1080x1920 story set into `graphics/carousels/special-interests-story/`.
