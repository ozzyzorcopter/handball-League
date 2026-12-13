// One-off diagnostic: saves what Clubee serves on a match's sub pages (gamesheet, roster, lineup, details),
// as readable text files in probe/gamesheet/<id>/, so the match timeline can be designed from real data.
const fs = require("fs");
const path = require("path");
const id = (process.env.PROBE_GAME || "2852684").replace(/\D/g, "");
const out = path.join("probe", "gamesheet", id);
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36";
const pages = ["gamesheet", "roster", "lineup", ""];

function decode(s) {
  return s.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">");
}
// The Next.js flight payload: strings pushed with self.__next_f.push([1,"..."]).
function flight(html) {
  const parts = [];
  const re = /self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)/g;
  let m;
  while ((m = re.exec(html))) { try { parts.push(JSON.parse(m[1])); } catch { /* skip */ } }
  return parts.join("");
}
function text(html) {
  return decode(html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<\/(tr|p|div|li|h\d|table|section)>/gi, "\n").replace(/<\/t[dh]>/gi, " | ").replace(/<[^>]+>/g, " "))
    .replace(/[ \t]+/g, " ").replace(/\n\s*\n+/g, "\n").trim();
}

(async () => {
  const summary = [];
  for (const p of pages) {
    const url = `https://www.clubee.com/handballbelgium/games/${id}${p ? "/" + p : ""}`;
    const name = p || "details";
    try {
      const res = await fetch(url, { headers: { "User-Agent": UA, "Accept-Language": "nl-BE,nl;q=0.9" }, signal: AbortSignal.timeout(30000) });
      const html = await res.text();
      summary.push(`${name}: HTTP ${res.status}, ${html.length} chars`);
      fs.writeFileSync(path.join(out, name + ".txt"), text(html));
      const fl = flight(html);
      if (fl) fs.writeFileSync(path.join(out, name + ".flight.txt"), fl.slice(0, 400000));
      // Which words hint at a timeline?
      const hits = {};
      for (const w of ["minute", "timeline", "event", "goal", "penalty", "suspension", "timeout", "yellow", "red", "blue", "score1", "score2", "period", "half"]) {
        const n = (html.match(new RegExp(w, "gi")) || []).length;
        if (n) hits[w] = n;
      }
      summary.push("  words in page: " + JSON.stringify(hits));
    } catch (e) { summary.push(`${name}: failed ${e.message}`); }
  }
  fs.writeFileSync(path.join(out, "summary.txt"), summary.join("\n") + "\n");
  console.log(summary.join("\n"));
})();
