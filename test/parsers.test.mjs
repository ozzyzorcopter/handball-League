// Parser tests for the Clubee pages fetch-vhv.js scrapes.
//
// Part 1 runs on small hand-written pages that follow the formats documented in the parsers.
// Part 2 runs on REAL saved pages when they are present in test/fixtures/clubee/
// (standings.html, games.html - saved by the "Probe Clubee (manual)" workflow); it is skipped otherwise.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
const { computeMuffins, parseStatsHtml, parseLineupHtml, parseLineupFull, parseStandingsHtml, parseGamesHtml, extractFlightGames, extractGameTimes, fixturesFromFlight, makeTeamResolver } = createRequire(import.meta.url)("../.github/scripts/fetch-vhv.js");

const standingsHtml = `<table><tbody>
<tr><th>#</th><th>Club</th></tr>
<tr><td>2.</td><td><img src="/logos/b.png?w=40"> Club B (Senior M)</td><td>3</td><td>1</td><td>1</td><td>1</td><td>80</td><td>82</td><td>-2</td><td>3</td><td></td></tr>
<tr><td>1.</td><td><img data-src="/logos/a.png"> Club &amp; Co (Senior M)</td><td>3</td><td>3</td><td>0</td><td>0</td><td>90</td><td>70</td><td>20</td><td>6</td><td></td></tr>
<tr><td>x</td><td>short row</td></tr>
</tbody></table>`;

test("standings: rows are read, sorted by position and cleaned", () => {
  const rows = parseStandingsHtml(standingsHtml);
  assert.equal(rows.length, 2);
  assert.deepEqual(rows.map(r => r.pos), [1, 2]);
  assert.equal(rows[0].name, "Club & Co");
  assert.deepEqual([rows[0].played, rows[0].won, rows[0].drawn, rows[0].lost, rows[0].gf, rows[0].ga, rows[0].points], [3, 3, 0, 0, 90, 70, 6]);
  assert.ok(rows[0].logoKey && rows[1].logoKey, "logo key taken from src or data-src");
});

const ranking = [{ name: "Club & Co" }, { name: "Club B" }, { name: "HBC Gamma" }];
const card = (id, home, away, h3, date) => `<a href="/handballbelgium/games/${id}" class="x"><div class="teamInnerParapraph"><strong>${home} (Senior M)</strong></div><h3> ${h3} </h3><p>${date}</p><div class="teamInnerParapraphSecond"><strong>${away} (Senior M)</strong></div></a>`;

test("games: played and scheduled cards, bye rows and unknown teams are handled", () => {
  const html = [
    card(101, "Club &amp; Co", "Club B", "26 : 25", "22.08.2026"),
    card(102, "Club B", "Gamma", "-  :  -", "01.12.2099"),
    card(103, "Bye", "Club B", "- : -", "01.12.2099"),
    card(104, "Nobody FC", "Club B", "- : -", "01.12.2099"),
  ].join("\n");
  const { fixtures } = parseGamesHtml(html, ranking, new Map());
  assert.equal(fixtures.length, 2, "bye and unknown team are skipped");
  const [a, b] = fixtures;
  assert.deepEqual([a.gameId, a.homeIdx, a.awayIdx, a.played, a.homeScore, a.awayScore, a.date], ["101", 0, 1, true, 26, 25, "2026-08-22"]);
  assert.deepEqual([b.gameId, b.homeIdx, b.awayIdx, b.played, b.homeScore, b.date], ["102", 1, 2, false, null, "2099-12-01"]);
});

test("games: kick-off time is added from the embedded data, 00:00 is ignored", () => {
  const html = card(201, "Club B", "Gamma", "- : -", "01.12.2099") + card(202, "Gamma", "Club B", "- : -", "02.12.2099");
  const times = new Map([["201", { date: "2099-12-01", time: "20:15" }], ["202", { date: "2099-12-02", time: "00:00" }]]);
  const { fixtures } = parseGamesHtml(html, ranking, times);
  assert.equal(fixtures[0].time, "20:15");
  assert.equal("time" in fixtures[1], false);
});

test("games: the date still comes through when Clubee changes the date markup", () => {
  const html = card(401, "Club B", "Gamma", "- : -", "05.12.2099").replace("<p>05.12.2099</p>", "<span>05.12.2099</span>");
  assert.equal(parseGamesHtml(html, ranking, new Map()).fixtures[0].date, "2099-12-05");
  // no date in the card at all: use the embedded start_date
  const bare = card(402, "Club B", "Gamma", "- : -", "").replace("<p></p>", "");
  const times = new Map([["402", { date: "2099-12-06", time: "20:00" }]]);
  const f = parseGamesHtml(bare, ranking, times).fixtures[0];
  assert.deepEqual([f.date, f.time], ["2099-12-06", "20:00"]);
});

test("embedded game data: times and games are read from the escaped page payload", () => {
  const flightGames = JSON.stringify({ games: [{ id: 301, start_date: "2026-09-05T19:30:00+00:00", completed: true, score1: 30, score2: 28, cancelled: false, team1: { id: 11 }, team2: { id: 22 } }] });
  const chunk = JSON.stringify("1:" + flightGames);
  const html = `<script>self.__next_f.push([1,${chunk}])</script>`;
  const games = extractFlightGames(html);
  assert.equal(games.size, 1);
  const g = games.get("301");
  assert.deepEqual([g.homeId, g.awayId, g.date, g.time, g.score1, g.score2, g.completed], [11, 22, "2026-09-05", "19:30", 30, 28, true]);
  const raw = 'x\\"id\\":301,\\"start_date\\":\\"2026-09-05T19:30:00+00:00\\"';
  assert.equal(extractGameTimes(raw).get("301").time, "19:30");
});

const real = f => new URL("./fixtures/clubee/" + f, import.meta.url);

test("REAL standings page parses into a sane table", { skip: !fs.existsSync(real("standings.html")) && "no test/fixtures/clubee/standings.html" }, () => {
  const rows = parseStandingsHtml(fs.readFileSync(real("standings.html"), "utf8"));
  assert.ok(rows.length >= 4, "found " + rows.length + " teams");
  rows.forEach((r, i) => { assert.equal(r.pos, i + 1); assert.ok(r.name.length > 1); assert.ok(r.won + r.drawn + r.lost === r.played, r.name + ": W+D+L = played"); });
});

test("REAL games page parses into fixtures that match the standings", { skip: !(fs.existsSync(real("standings.html")) && fs.existsSync(real("games.html"))) && "needs standings.html and games.html in test/fixtures/clubee/" }, () => {
  const rank = parseStandingsHtml(fs.readFileSync(real("standings.html"), "utf8"));
  const html = fs.readFileSync(real("games.html"), "utf8");
  const { fixtures } = parseGamesHtml(html, rank, extractGameTimes(html));
  assert.ok(fixtures.length > 0, "fixtures found");
  const playedGames = fixtures.filter(f => f.played && f.homeScore != null);
  const sum = rank.reduce((a, r) => a + r.played, 0) / 2;
  assert.equal(playedGames.length, sum, "played games match the standings");
  assert.equal(new Set(fixtures.map(f => f.gameId)).size, fixtures.length, "every game id appears once");
  assert.ok(fixtures.every(f => f.homeIdx !== f.awayIdx && f.date), "every fixture has two different teams and a date");
  const flight = extractFlightGames(html);
  assert.equal(flight.size, fixtures.length, "the embedded game data covers the same games");
  assert.ok(fixtures.every(f => flight.has(f.gameId)), "and the same ids");
  assert.ok(fixtures.filter(f => f.time).length > 0, "kick-off times are found");
});

const have = (...f) => f.every(x => fs.existsSync(real(x)));
const rd = f => fs.readFileSync(real(f), "utf8");

test("REAL stats pages: scorers per page, clubs matched through the standings logos", { skip: !have("stats.html", "stats-p2.html", "standings.html") && "needs stats.html, stats-p2.html, standings.html" }, () => {
  const logoMap = new Map(parseStandingsHtml(rd("standings.html")).map(r => [r.logoKey, r.name]));
  const p1 = parseStatsHtml(rd("stats.html"), logoMap), p2 = parseStatsHtml(rd("stats-p2.html"), logoMap);
  assert.equal(p1.realRows, 10);
  assert.equal(p2.realRows, 10);
  assert.notEqual(p1.signature, p2.signature, "page 2 differs from page 1");
  const all = [...p1.scorers, ...p2.scorers];
  assert.ok(all.every(s => s.player && s.goals > 0 && s.matchesPlayed > 0));
  assert.ok(all.every((s, i) => i === 0 || all[i - 1].goals >= s.goals), "sorted by goals descending");
  assert.ok(all.every(s => s.club), "every scorer's club found: " + all.filter(s => !s.club).map(s => s.player));
});

test("REAL lineup page: both teams, named from the headings", { skip: !have("lineup.html") && "needs lineup.html" }, () => {
  const players = parseLineupHtml(rd("lineup.html"));
  const clubs = new Set(players.map(p => p.club));
  assert.equal(clubs.size, 2, [...clubs].join(" | "));
  assert.ok(players.length >= 10 && players.every(p => p.player && !/\(/.test(p.club)));
  assert.ok(players.reduce((a, p) => a + p.goals, 0) > 0, "goals are counted");
});

test("stats parsers return nothing for a page without tables", () => {
  assert.deepEqual(parseStatsHtml("<html><body>No information added yet</body></html>").scorers, []);
  assert.deepEqual(parseLineupHtml("<html></html>"), []);
});

test("venue address comes from the directions link", async () => {
  const { parseVenueAddress } = createRequire(import.meta.url)("../.github/scripts/fetch-vhv.js");
  assert.equal(parseVenueAddress('<a href="https://maps.google.com/?daddr=Sporthal+De+Gryse%2C+Schapenstraat+45a%2C+Oostende">x</a>'), "Sporthal De Gryse, Schapenstraat 45a, Oostende");
  assert.equal(parseVenueAddress("<html>no link</html>"), null);
});

test("team names with an apostrophe (hex-encoded) still match between standings and games", () => {
  const rank = parseStandingsHtml(`<table><tbody>
    <tr><td>1.</td><td>HVH &#x27;t Noorden (Senior M)</td><td>1</td><td>1</td><td>0</td><td>0</td><td>30</td><td>20</td><td>10</td><td>2</td></tr>
    <tr><td>2.</td><td>HC Other</td><td>1</td><td>0</td><td>0</td><td>1</td><td>20</td><td>30</td><td>-10</td><td>0</td></tr></tbody></table>`);
  assert.equal(rank[0].name, "HVH 't Noorden");
  const card = (id, h, a) => `<a href="/handballbelgium/games/${id}"><div class="teamInnerParapraph"><strong>${h}</strong></div><h3>30 : 20</h3><p>05.09.2026</p><div class="teamInnerParapraphSecond"><strong>${a}</strong></div></a>`;
  const { fixtures } = parseGamesHtml(card(1, "HVH &#x27;t Noorden", "HC Other") + card(2, "HC Other", "HVH &#39;t Noorden"), rank, new Map());
  assert.equal(fixtures.length, 2);
  assert.ok(fixtures.every(f => f.homeIdx !== f.awayIdx));
});

test("line-up page: players with shirt numbers, staff and captain per team", () => {
  const html = fs.readFileSync(new URL("./fixtures/clubee/lineup.html", import.meta.url), "utf8");
  const teams = parseLineupFull(html);
  assert.equal(teams.length, 2);
  assert.equal(teams[0].club, "Biobest Sasja D1 M VHV");
  assert.equal(teams[0].players.reduce((s, p) => s + p.g, 0), 23); // the saved page itself lists 23 goals for a 26-25 game
  assert.equal(teams[1].players.reduce((s, p) => s + p.g, 0), 24);
  const lam = teams[0].players.find(p => p.name === "Maxime Lambreghts");
  assert.deepEqual([lam.n, lam.g], [6, 7]);
  assert.deepEqual(teams[0].staff, [{ name: "Patrick Van Herle", role: "Assistant Coach" }, { name: "Herman Van Leugenhaege", role: "Head Coach" }]);
  assert.equal(teams[0].captain, "Sten Dielen");
  assert.equal(teams[1].captain, "Jari Van Verdegem");
  assert.equal(teams[1].staff[0].name, "Jo Bytebier");
});

// When Clubee changes the markup of the game cards (all games vanished from the app, 72 embedded games
// but 0 read), the games are rebuilt from the data embedded in the page.
const realGames = "test/fixtures/clubee/games.html", realStandings = "test/fixtures/clubee/standings.html";
test("games are rebuilt from the embedded data when the card markup changes", { skip: !fs.existsSync(realGames) || !fs.existsSync(realStandings) }, () => {
  const html = fs.readFileSync(realGames, "utf8");
  const ranking = parseStandingsHtml(fs.readFileSync(realStandings, "utf8"));
  const before = parseGamesHtml(html, ranking, extractGameTimes(html)).fixtures;
  assert.ok(before.length > 50, "cards are read normally");
  const broken = html.replace(/teamInnerParapraph/g, "x1").replace(/href="([^"]*\/games\/\d+)"/g, 'href="$1/gamesheet"');
  assert.equal(parseGamesHtml(broken, ranking, new Map()).fixtures.length, 0, "no team names without the old class names");
  const flight = extractFlightGames(broken);
  const rebuilt = fixturesFromFlight(flight, ranking, [...flight.keys()]);
  assert.equal(rebuilt.length, before.length);
  const sample = before.find(f => f.played && f.homeScore != null);
  const same = rebuilt.find(f => f.gameId === sample.gameId);
  assert.deepEqual([same.homeIdx, same.awayIdx, same.homeScore, same.awayScore, same.date], [sample.homeIdx, sample.awayIdx, sample.homeScore, sample.awayScore, sample.date]);
  assert.equal(rebuilt.filter(f => f.played).length, before.filter(f => f.played).length);
});

test("a link to a game sub page still starts a card", () => {
  const card = (id, h, a) => `<a href="/handballbelgium/games/${id}/gamesheet"><div class="teamInnerParapraph"><strong>${h}</strong></div><div class="teamInnerParapraphSecond"><strong>${a}</strong></div><h3>10 : 8</h3><p>05.09.2026</p></a>`;
  const rank = [{ name: "Club A" }, { name: "Club B" }];
  const { fixtures } = parseGamesHtml(card(7, "Club A", "Club B"), rank, new Map());
  assert.equal(fixtures.length, 1);
  assert.deepEqual([fixtures[0].gameId, fixtures[0].homeScore, fixtures[0].awayScore], ["7", 10, 8]);
});

test("muffins: matches played without a card or suspension", () => {
  const P = (player, mp, yc, two) => ({ player, club: "C", matchesPlayed: mp, yellowCards: yc, twoMinSuspensions: two, blueCards: 0, redCards: 0 });
  const box = {
    g1: { players: [P("A", 1, 0, 1), P("B", 1, 1, 0), P("D", 1, 0, 0)] },
    g2: { players: [P("A", 1, 1, 1), P("B", 1, 0, 0), P("D", 1, 0, 0)] },
    g3: { players: [P("A", 1, 0, 0), P("B", 1, 0, 0), P("D", 1, 0, 0)] },
  };
  const scorers = [
    P("A", 3, 1, 2),   // cards in g1 and g2 only (3 cards seen in the box): 1 muffin, exact
    P("B", 5, 1, 0),   // 3 line-ups known, 5 games played, the one card is in g1: 4 muffins
    P("C", 4, 0, 0),   // no cards at all: 4 muffins
    P("D", 4, 2, 0),   // 2 cards, none in the line-ups we have: 1 or 2 games with cards -> at least 2 muffins, approximate
    P("E", 0, 0, 0),   // did not play
  ];
  computeMuffins(scorers, ["g1", "g2", "g3"], box);
  const by = n => scorers.find(s => s.player === n);
  assert.equal(by("A").muffins, 1); assert.equal(by("A").muffinsApprox, undefined);
  assert.equal(by("B").muffins, 4); assert.equal(by("B").muffinsApprox, undefined);
  assert.equal(by("C").muffins, 4);
  assert.equal(by("D").muffins, 2); assert.equal(by("D").muffinsApprox, true);
  assert.equal(by("E").muffins, undefined);
});

test("gamesheet timeline: real page text of 2852684 gives every event, oldest first, adding up to 30-28", () => {
  const { parseSheetText, timelineGoals } = createRequire(import.meta.url)("../.github/scripts/fetch-vhv.js");
  const text = fs.readFileSync(new URL("./fixtures/clubee/gamesheet-2852684.txt", import.meta.url), "utf8").replace(/ /g, " ");
  const r = parseSheetText(text);
  assert.equal(r.home, "Roeselare D3 M VHV 1 (Senior M)");
  assert.equal(r.events.length, 70);
  assert.deepEqual(timelineGoals(r.events), [30, 28]);
  assert.deepEqual(r.events[0], [1, 67, "G", 1, 15, "Q... V..."]);
  assert.deepEqual(r.events[2], [1, 108, "Y", 1, 15, "Q... V..."]);
  assert.deepEqual(r.events.at(-1), [2, 3540, "G", 1, 8, "A... P..."]);
  assert.equal(r.events.filter(e => e[2] === "T").length, 4);
  assert.equal(parseSheetText("a page without the summary"), null);
});

test("gamesheet timeline: the same page as HTML (one <div> per line) gives the same events as the converted text", () => {
  const { sheetText, parseSheetText } = createRequire(import.meta.url)("../.github/scripts/fetch-vhv.js");
  const text = fs.readFileSync(new URL("./fixtures/clubee/gamesheet-2852684.txt", import.meta.url), "utf8").replace(/ /g, " ");
  const esc = l => l.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/'/g, "&#x27;");
  const html = "<html><head><style>.a{}</style><script>var x=1;</script></head><body>" +
    text.split("\n").map(l => `<div><span>${esc(l)}</span></div>`).join("") + "</body></html>";
  const a = parseSheetText(text), b = parseSheetText(sheetText(html));
  assert.ok(b, "page with a Game Summary must parse");
  assert.equal(b.events.length, 70);
  assert.deepEqual(b.events, a.events);
  assert.equal(b.home, a.home);
});

test("cup: teams that are in the games but not in the standings are added, known teams are not duplicated", () => {
  const { addCupTeams, isCupName } = createRequire(import.meta.url)("../.github/scripts/fetch-vhv.js");
  const row = (pos, name) => ({ pos, name, played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0, points: 0, logoKey: "", group: 0 });
  const ranking = [row(1, "Besox Izegem Cup W"), row(2, "Thor Cup W")];
  const games = new Map([
    ["1", { homeName: "Besox Izegem Cup W", awayName: "Sasja HC Hoboken Cup W" }],
    ["2", { homeName: "Sasja HC Hoboken Cup W", awayName: "Thor Cup W" }],
    ["3", { homeName: "Bye", awayName: "Thor Cup W" }],
  ]);
  assert.deepEqual(addCupTeams(ranking, games), ["Sasja HC Hoboken Cup W"]);
  assert.equal(ranking.length, 3);
  assert.deepEqual(addCupTeams(ranking, games), []);
  assert.ok(isCupName("Lotto Cup Women") && !isCupName("Supercup Men") && !isCupName("First Division Women"));
});

test("team resolver: a club's second team is not matched to its first team", () => {
  const resolve = makeTeamResolver(["Villers-Amay Promo Lg", "Eynatten-Raeren Promo Lg 1", "Eynatten-Raeren Promo Lg 2", "Sprimont Promo Lg"]);
  assert.equal(resolve("Villers-Amay Promo Lg 2 (Senior M)"), -1);
  assert.equal(resolve("Villers-Amay Promo Lg (Senior M)"), 0);
  assert.equal(resolve("Eynatten-Raeren Promo Lg 2"), 2);
  assert.equal(resolve("Sprimont"), 3);
});

test("flight games: played only with a score (postponed and 'completed' without score stay pending)", () => {
  const ranking = [{ name: "A", group: 0 }, { name: "B", group: 0 }];
  const g = (id, x) => [id, { homeName: "A", awayName: "B", date: "2020-01-01", ...x }];
  const flight = new Map([g("1", { score1: 25, score2: 20, completed: true }), g("2", { score1: null, score2: null }), g("3", { completed: true, score1: null, score2: null })]);
  const out = fixturesFromFlight(flight, ranking, ["1", "2", "3"]);
  assert.deepEqual(out.map(f => [f.played, f.homeScore]), [[true, 25], [false, null], [false, null]]);
});
