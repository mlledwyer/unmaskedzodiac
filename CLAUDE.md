# Instructions for Claude

This repository is the live site for The Unmasked Zodiac (unmaskedzodiac.com), served by GitHub Pages from the `main` branch. Anything pushed to `main` goes live.

- For a weekly forecast run, read and follow `RUN-GUIDE.md` in full.
- Validate every week file with `python3 tools/validate.py weeks/<date>.json` before committing. Do not commit a file that fails.
- Never use em dashes in any text.
- Never delete or rewrite past week files (`weeks/*.json`); the archive stays.
- Old week graphics are not kept: run `python3 tools/prune.py` each week to delete graphics older than the current week.
- Don't change the site's design (`index.html` styles, `social/template.html`) during a weekly run. Design changes happen only when Shannon asks.
- Never post to social media or announce dates on Shannon's behalf.
