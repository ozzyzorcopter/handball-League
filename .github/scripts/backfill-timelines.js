// Fetches the match timeline of every played game that does not have one yet.
// Reads the fixtures from data/leagues/*.json, writes data/timelines/<serieId>.json.
// Env: MINUTES = time budget (default 300).
const fs = require("fs");
const path = require("path");
const { fillTimelines } = require("./fetch-vhv.js");

(async () => {
  const dir = path.join(process.cwd(), "data", "leagues");
  const leagues = fs.readdirSync(dir).filter(f => f.endsWith(".json")).map(f => {
    const j = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
    return { serieId: j.serieId, fixtures: j.fixtures || [] };
  }).filter(l => l.serieId);
  const minutes = Math.max(1, Number(process.env.MINUTES) || 300);
  console.log(`Backfill: ${leagues.length} leagues, budget ${minutes} min`);
  await fillTimelines(leagues, minutes);
})().catch(e => { console.error(e); process.exit(1); });
