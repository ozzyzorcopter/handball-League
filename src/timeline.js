// Match timeline: decodes the rows stored by the fetch and works out the numbers shown with them.
// Row = [period, seconds, code, side, shirt, name(, raw type)]; side 0 = home, 1 = away; oldest first.
// Codes: G goal, S 7m goal, M 7m missed, X 2-minute exclusion, T timeout, Y yellow, R red, B blue, ? other.
export const isGoalCode = c => c === "G" || c === "S";

export function decodeEvents(rows) {
  let h = 0, a = 0;
  return (rows || []).map(r => {
    const e = { period: r[0], s: r[1], code: r[2], side: r[3], n: r[4], name: r[5] || "", raw: r[6] || "" };
    if (isGoalCode(e.code)) { if (e.side === 0) h++; else a++; }
    return { ...e, h, a };
  });
}

// Where the halves end and how long the game ran, from the events themselves (youth games are shorter).
export function timelineBounds(events) {
  const up5 = s => Math.ceil(s / 300) * 300;
  const first = events.filter(e => e.period === 1).reduce((m, e) => Math.max(m, e.s), 0);
  const last = events.reduce((m, e) => Math.max(m, e.s), 0);
  const half = first ? up5(first) : up5(last / 2);
  return { half, total: Math.max(up5(last), half * 2) || 3600 };
}

export function timelineStats(events) {
  const goals = events.filter(e => isGoalCode(e.code));
  let maxHome = 0, maxAway = 0, changes = 0, lastLeader = 0;
  let run = { n: 0, side: null, from: 0 }, best = { n: 0, side: 0, from: 0, to: 0 };
  for (const e of goals) {
    const d = e.h - e.a;
    maxHome = Math.max(maxHome, d); maxAway = Math.max(maxAway, -d);
    const leader = Math.sign(d);
    if (leader && lastLeader && leader !== lastLeader) changes++;
    if (leader) lastLeader = leader;
    if (run.side === e.side) run.n++; else run = { n: 1, side: e.side, from: e.s };
    if (run.n > best.n) best = { n: run.n, side: e.side, from: run.from, to: e.s };
  }
  return { maxHome, maxAway, changes, run: best };
}

// Goals per period for the header: [[home, away], ...]
export function periodScores(events) {
  const out = [];
  for (const e of events) {
    if (!isGoalCode(e.code)) continue;
    const i = e.period - 1;
    while (out.length <= i) out.push([0, 0]);
    out[i][e.side]++;
  }
  return out;
}

export const mmss = s => String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
