# LeagueSim (handball-League)

Belgian handball data app and simulator: standings, fixtures, line-ups, scorers, goal predictions, Monte Carlo season simulation, cups, match timelines. Owner: Ewoud (Belgium), mostly on his phone. UI is NL / FR / EN; the English text is the i18n key (translations live in `src/i18n.js` and the `*I18n.js` files).

## Working rules (from the owner, always follow)
- The owner is the only one who pushes to the repo. Never run `git push` to main and never ask him to push. Work on a branch or leave changes uncommitted; he merges himself.
- Delete files only with his confirmation, and say which ones.
- He often says "continue": pick the next logical improvement.
- Run `npm test` before every hand-over. Keep replies short: what changed, which files.
- For a new feature he sometimes asks for a preview before any editing; give one (screenshot or mock) first.
- Dark theme is the default. Keep layouts working at 390 px width.

## Stack and commands
- React 18 UMD globals, ES modules in `src/`, bundled with esbuild: `node build.mjs` -> `dist/index.html`.
- Tests: `npm test` (node --test, files in `test/`, fixtures in `test/fixtures/`).
- Install: `npm ci`.

## Data pipeline
- `.github/workflows/fetch-vhv.yml` runs `.github/scripts/fetch-vhv.js` (started by cron-job.org via workflow_dispatch; optional `force_full`). It scrapes Clubee (clubee.com/handballbelgium) and commits `data/`, `boxscore-cache.json`, `venue-cache.json`.
- The app reads `data/index.json`, `data/leagues/<serieId>.json`, `data/lineups/<serieId>.json`, `data/timelines/<serieId>.json` from GitHub raw (`DATA_BASE`). Bumping `DATA_VERSION` in fetch-vhv.js forces a full refetch.
- Clubee is not reachable from the Claude sandbox; real pages can only be seen through the probe workflows (`probe-clubee.yml`, `probe-gamesheet.yml`), whose output is committed under `probe/`. Parsers are tested on saved text in `test/fixtures/clubee/`.
- Games are matched to the standings team list; teams missing there are skipped ("no team match") except in cup leagues, where `addCupTeams` adds them.
- `backfill-timelines.yml` fetches all missing match timelines in one long run (normally the regular fetch does it).

## Key modules
- `src/standings.js`: table order = points, wins, head-to-head (only when all games between the pair are played), overall goal difference.
- `src/probabilities.js`: goal model (attack/defence ratings per venue, shrinkage, normal goal-difference spread) -> win/draw/loss. Backtest: `node tools/backtest.mjs data 40`.
- `src/cupRounds.js`: cup round names. Names are `1/32 finals`, `1/16 finals`, `1/8 finals`, `1/4 finals`, `1/2 finals`, `Final`; late rounds are filled with 8, 4, 2, 1 games.
- `src/MatchTimeline.js`, `src/timeline.js`: match timeline (from the gamesheet "Game Summary").
- Muffins: one per match a player played without a card (`computeMuffins` in fetch-vhv.js).

## Gotchas
- Always start from the real current repo files, never from an old copy. Compare before handing over.
- Clubee names teams with suffixes ("Cup W (senior F)", "beker van belgië"); `cleanTeamName` in `src/names.js` handles display.
- The cron-job.org jobs use a GitHub token that expires; HTTP 401 on a test run means replace the token in all jobs.
