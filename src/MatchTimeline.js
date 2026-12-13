// The timeline of a played match: score chart, a few numbers and every event in order.
import { DATA_BASE } from "./vhvData.js";
import { useLang } from "./i18n.js";
import { decodeEvents, isGoalCode, mmss, periodScores, timelineBounds, timelineStats } from "./timeline.js";
const { useState, useEffect, useMemo } = React;

const GOLD = "#fdda24", BLUE = "#38bdf8";
const cache = new Map();   // league id -> Promise of { gameId: { e: rows, ok } } (or null)
function loadTimelines(leagueId) {
  const id = String(leagueId);
  if (!cache.has(id)) {
    cache.set(id, fetch(DATA_BASE + "timelines/" + encodeURIComponent(id) + ".json")
      .then(r => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .catch(() => { cache.delete(id); return null; }));
  }
  return cache.get(id);
}
const ICON = { G: "⚽", S: "🎯", M: "❌", X: "⏱️", T: "⏸️", Y: "🟨", R: "🟥", B: "🟦", "?": "•" };
const LABEL = { G: "Goal", S: "7m goal", M: "7m missed", X: "2 min", T: "Timeout", Y: "Yellow card", R: "Red card", B: "Blue card" };

function Chart({ events, bounds }) {
  const W = 340, H = 150, P = 22, mid = H / 2, { half, total } = bounds;
  const maxGap = Math.max(4, ...events.map(e => Math.abs(e.h - e.a)));
  const x = s => P + (s / total) * (W - 2 * P);
  const y = d => mid - (d / maxGap) * (mid - 16);
  let path = "M" + x(0) + "," + y(0), d = 0;
  events.filter(e => isGoalCode(e.code)).forEach(e => { path += " L" + x(e.s) + "," + y(d) + " L" + x(e.s) + "," + y(e.h - e.a); d = e.h - e.a; });
  path += " L" + x(total) + "," + y(d);
  const step = total > 3000 ? 15 : 10;
  const ticks = []; for (let m = 0; m * 60 <= total; m += step) ticks.push(m);
  return (
    <svg className="tl-svg" viewBox={"0 0 " + W + " " + H} role="img" aria-hidden="true">
      <rect x={P} y={8} width={W - 2 * P} height={mid - 8} fill={GOLD} opacity=".06" />
      <rect x={P} y={mid} width={W - 2 * P} height={mid - 8} fill={BLUE} opacity=".06" />
      <line x1={P} x2={W - P} y1={mid} y2={mid} stroke="#3a3f50" />
      <line x1={x(half)} x2={x(half)} y1={8} y2={H - 8} stroke="#3a3f50" strokeDasharray="3 3" />
      <path d={path} fill="none" stroke="#e5e7eb" strokeWidth="2" strokeLinejoin="round" />
      {events.filter(e => e.code === "X").map((e, i) => {
        const top = e.side === 0, py = top ? 6 : H - 6, ty = top ? 12 : H - 12;
        return <polygon key={"x" + i} points={(x(e.s) - 3) + "," + py + " " + (x(e.s) + 3) + "," + py + " " + x(e.s) + "," + ty} fill={top ? GOLD : BLUE} />;
      })}
      {events.filter(e => e.code === "T").map((e, i) => <circle key={"t" + i} cx={x(e.s)} cy={mid} r="3" fill="#0b0e14" stroke={e.side === 0 ? GOLD : BLUE} strokeWidth="1.5" />)}
      <text x={x(half)} y={mid - 3} fontSize="8" fill="#8b93a5" textAnchor="middle">HT</text>
      {ticks.map(m => <text key={m} x={x(m * 60)} y={mid + 11} fontSize="8" fill="#6b7280" textAnchor="middle">{m}'</text>)}
    </svg>
  );
}

export function MatchTimeline({ fixture, leagueId, hn, an }) {
  const { t } = useLang();
  const [raw, setRaw] = useState(undefined);   // undefined = loading, null = unavailable
  const [flt, setFlt] = useState("all");
  useEffect(() => {
    let dead = false;
    if (!leagueId || !fixture.gameId) { setRaw(null); return; }
    loadTimelines(leagueId).then(d => { if (!dead) setRaw(d && d[fixture.gameId] && d[fixture.gameId].e.length ? d[fixture.gameId] : null); });
    return () => { dead = true; };
  }, [leagueId, fixture.gameId]);
  const events = useMemo(() => (raw ? decodeEvents(raw.e) : []), [raw]);
  const bounds = useMemo(() => timelineBounds(events), [events]);
  const st = useMemo(() => timelineStats(events), [events]);
  const pers = useMemo(() => periodScores(events), [events]);
  if (raw === undefined) return <div className="muted" style={{ padding: "1rem 0" }}>{t("Loading…")}</div>;
  if (raw === null) return <div className="muted" style={{ padding: "1rem 0" }}>{t("No timeline available for this game yet.")}</div>;
  const shown = events.filter(e => flt === "all" || (flt === "goals" ? isGoalCode(e.code) : !isGoalCode(e.code) || e.code === "M"));
  const periodName = p => (p === 1 ? t("1st half") : p === 2 ? t("2nd half") : t("Extra time"));
  const periods = [...new Set(shown.map(e => e.period))].sort((a, b) => b - a);
  const side = (e, own) => own && (
    <span>{ICON[e.code]} {e.n != null && <b>#{e.n}</b>} {e.name} <em>{t(LABEL[e.code] || e.raw)}</em></span>
  );
  return (
    <div>
      {pers.length > 1 && <div className="muted tl-ht">{t("HT")} {pers[0][0]}–{pers[0][1]} · {t("2nd half")} {pers[1][0]}–{pers[1][1]}</div>}
      <Chart events={events} bounds={bounds} />
      <div className="tl-legend"><span>▲ {t("2 min")}</span><span>○ {t("Timeout")}</span></div>
      <div className="tl-stats">
        <div><b>+{st.maxHome}</b><i>{hn} · {t("biggest lead")}</i></div>
        <div><b>+{st.maxAway}</b><i>{an} · {t("biggest lead")}</i></div>
        <div><b>{st.run.n}–0</b><i>{t("longest run")} · {st.run.side === 0 ? hn : an}, {Math.floor(st.run.from / 60)}'–{Math.floor(st.run.to / 60)}'</i></div>
        <div><b>{st.changes}</b><i>{t("lead changes")}</i></div>
      </div>
      <div className="tl-chips">
        {[["all", "All"], ["goals", "Goals"], ["other", "Penalties & cards"]].map(([k, l]) => (
          <button key={k} className={"btn" + (flt === k ? "" : " btn-ghost")} style={{ fontSize: ".74rem", padding: ".25rem .7rem" }} onClick={() => setFlt(k)}>{t(l)}</button>
        ))}
      </div>
      {periods.map(p => (
        <div key={p}>
          <div className="tl-per">{periodName(p)}</div>
          {shown.filter(e => e.period === p).reverse().map((e, i) => (
            <div key={i} className={"tl-row " + (e.side === 0 ? "tl-h" : "tl-a")}>
              <div className="tl-side">{side(e, e.side === 0)}</div>
              <div className={"tl-mid" + (isGoalCode(e.code) ? " tl-g" : "")}><span className="tl-t">{mmss(e.s)}</span>{isGoalCode(e.code) && <span className="tl-sc">{e.h}–{e.a}</span>}</div>
              <div className="tl-side tl-r">{side(e, e.side === 1)}</div>
            </div>
          ))}
        </div>
      ))}
      <div className="muted lu-legend">{t("Names shown as initials are hidden by Clubee.")}</div>
    </div>
  );
}
