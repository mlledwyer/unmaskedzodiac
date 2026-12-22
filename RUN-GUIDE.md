# The Unmasked Zodiac: weekly run guide

Site: unmaskedzodiac.com (mercuryinhyperfocus.com redirects to it). "Mercury in Hyperfocus" is reserved for later use; don't use it on the site or graphics.

This is the guide every weekly run follows. Read all of it before writing anything.

## What a run does

1. Work out the week: weeks run **Friday to Thursday**. The run writes the week that starts on the next Friday.
2. Research the real sky for those seven days (see "Real sky" below).
3. Write the forecasts for all 12 signs into `weeks/YYYY-MM-DD.json`, where the date is the Friday.
4. Add that date to `weeks/index.json` (keep the list sorted, never remove old weeks).
5. Run `python3 tools/validate.py weeks/YYYY-MM-DD.json` and fix everything it reports.
6. Render graphics:
   - For the website download buttons: `python3 tools/render.py week YYYY-MM-DD --site` (writes `graphics/weeks/YYYY-MM-DD/`, light only; commit these).
   - For Shannon: `python3 tools/render.py week YYYY-MM-DD` and again with `--dark` (writes `out/`, not committed).
7. Clean up old graphics: `python3 tools/prune.py`. It deletes week graphics older than the week the site is currently showing, and keeps the current and upcoming weeks so the Save buttons keep working. It never deletes the `weeks/*.json` forecast files.
8. Publish the site update and deliver the graphics (see "Delivery").
9. Report to Shannon: what the week's sky events are, which days you tied to them, and where the graphics are. Keep it short.

The run never posts to social media and never announces dates or launches on Shannon's behalf.

## Voice

- Playful, warm, a little blunt. A friend who gets it, not a therapist and not a horoscope column cliché.
- Neurodivergence is described with affection and accuracy. Traits are never framed as flaws to fix or as jokes at someone's expense.
- **For fun, not diagnosis.** Never suggest someone has or doesn't have ADHD or autism. Never give medical, medication or therapy advice.
- **No em dashes anywhere.** Use commas, colons, periods or parentheses.
- Plain words. No "delve", "journey", "unlock", "embrace", "navigate", "energy is shifting" filler.
- Second person ("you"). Present or near-future tense.
- When naming a spice level as a label or heading, use ADHD, Autism and AuDHD ("Autism: The Precise Processor", "Spice level: Autism"). In regular sentences, "autistic" is natural and correct ("the autistic Virgo", "the autistic partner").
- **Affirm, never ask people to disclose.** Never ask anyone to comment, share or tag their spice level (ADHD, Autism, AuDHD) or neurotype. Light questions are fine; the goal is for people to feel seen and loved without having to be vulnerable to take part.

## Each day, for each sign

| Field | Rules |
|---|---|
| `title` | 2 to 5 words, title case, shared by all three spice levels. Sign-specific where possible ("The Overbooked Archer"). |
| `battery` | Social battery, whole number 1 to 5. Shapes the week: not all high, not all low. Usually two to four low days (2 or below). |
| `adhd` | 1 to 3 sentences, 10 to 45 words. ADHD lens: novelty, time blindness, impulsivity, hyperfocus, rejection sensitivity, interest-based motivation. |
| `autism` | Same length. Autism lens: routine, sensory load, directness, special interests, social energy, transitions, justice sensitivity. |
| `audhd` | Same length. Must be about the **tension between both sides**, not a list of both. |
| `win` | The tiny win: one small, concrete, doable action, under 15 words. Never a goal, never "try to", never shaming. |

Each forecast should give the reader something to do or notice, not only a description.

Stay true to each sign's archetypes in `assets/signs.js` (the `S` array): use the sign's element, ruler and traits. Across the 12 signs, avoid repeating the same title, joke or tiny win in the same week.

## Real sky

Use web search to confirm the week's events before using them: Moon phases (new, first quarter, full, last quarter), the Sun changing signs, and Mercury, Venus or Mars changing signs or stationing retrograde or direct. Use a reliable ephemeris or almanac source, and check the date in US Pacific time.

- Only mention an event you confirmed. If you can't confirm it, leave it out.
- Tie one or two days a week to real events, not every day.
- Put the confirmed events in the week file's `note` field, for example `"Full Moon in Cancer Dec 24; Sun enters Capricorn Dec 21."`

## Data format

`weeks/YYYY-MM-DD.json`:

```json
{
 "start": "2026-12-25",
 "note": "Confirmed sky events for the week, in plain words.",
 "signs": {
  "aries": [ { "title": "...", "battery": 3, "adhd": "...", "autism": "...", "audhd": "...", "win": "..." } ],
  "taurus": [ ... ]
 }
}
```

Sign keys are lowercase: aries, taurus, gemini, cancer, leo, virgo, libra, scorpio, sagittarius, capricorn, aquarius, pisces. Each has exactly 7 days, in date order from the Friday.

## Site structure

The pages (home, signs, one page per sign, Big Three, planets and houses with a page each, this week, FAQ, compatibility, shop, 404) are generated by `python3 tools/build.py` from shared parts. A weekly run must rebuild after adding the new week file: the This week page writes the newest week's text for the season's sign and its structured data right into the page (for search engines and AI tools), and the sitemap's dates follow it. Run `python3 tools/build.py` after validating, and commit the regenerated `index.html` files, `sitemap.xml` and `llms.txt` along with the week file. Rebuilding changes no design. Sign profiles live in `assets/signs.js`.

## Delivery

- **Site:** commit the new week file, the updated `weeks/index.json` and the new `graphics/weeks/YYYY-MM-DD/` folder, plus any graphics `prune.py` removed, then push to `main` of `mlledwyer/unmaskedzodiac` (`git -c push.negotiate=true push origin HEAD:main`). Pushing to `main` publishes the site.
- **Graphics for Shannon:** zip `out/YYYY-MM-DD/` (light and dark) as `unmasked-zodiac-YYYY-MM-DD.zip` and send it to her with the file-sending tool, with a one-line caption.
- **Newsletter:** don't send or draft anything in Buttondown. Shannon handles the newsletter herself.
- Profile graphics don't change week to week. Re-render them only when `assets/signs.js` changes: `python3 tools/render.py profiles --site` (website, committed) and `python3 tools/render.py profiles` (for Shannon).
