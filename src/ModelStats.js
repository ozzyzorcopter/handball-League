// The numbers the goal model uses for each team of a league (stats tab).
import { useLang } from "./i18n.js";
import { cleanTeamName } from "./names.js";
import { modelStats } from "./probabilities.js";
const { useState, useMemo } = React;

const n1 = v => (v == null ? "–" : (Math.round(v * 10) / 10).toFixed(1));
const n2 = v => (v == null ? "–" : (Math.round(v * 100) / 100).toFixed(2));

export function ModelStats({ teams, fixtures, order }) {
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const m = useMemo(() => modelStats(teams, fixtures), [teams, fixtures]);
  if (!m) return null;
  const pos = new Map((order || []).map((id, i) => [id, i]));
  const rows = m.rows.slice().sort((a, b) => (pos.get(a.id) ?? 99) - (pos.get(b.id) ?? 99));
  return (
    <div className="mini-rankings" style={{ marginTop: ".75rem" }}>
      <div>
        <div className="mini-box" style={{ cursor: "pointer" }} onClick={() => setOpen(!open)}>
          <div className="mini-ttl" style={{ color: "#a78bfa", userSelect: "none", display: "flex", justifyContent: "space-between" }}>
            <span>{t("📊 Prediction numbers")}</span><span>{open ? "▲" : "▼"}</span>
          </div>
          <div className="mini-row">
            <span className="mini-name">{t("Home teams score")} / {t("away teams score")}</span>
            <span className="mini-val" style={{ color: "#a78bfa" }}>{n1(m.lgH)} / {n1(m.lgA)}</span>
          </div>
          <div className="mini-row">
            <span className="mini-name">{t("Typical spread of results")}</span>
            <span className="mini-val" style={{ color: "#a78bfa" }}>{n1(m.sd)} {t("goals")}</span>
          </div>
        </div>
        {open && (
          <div className="ranking-expand">
            <div className="pr-note muted" style={{ marginBottom: ".5rem" }}>
              {m.nPlayed} {t("played games")} · {t("Spread")}: {n1(m.sdRaw)} × 0.8 = {n1(m.sd)} · {t("Average")}: {n2(m.lg)}
            </div>
            <div className="tbl-wrap">
              <table className="ms-tbl">
                <thead>
                  <tr>
                    <th className="ms-name" rowSpan={2}></th>
                    <th colSpan={2} className="ms-g">{t("Home games")}</th>
                    <th colSpan={2} className="ms-g">{t("Away games")}</th>
                    <th colSpan={2} className="ms-g">{t("Rating")}</th>
                  </tr>
                  <tr>
                    <th title={t("Scored per game")}>{t("Scored")}</th><th title={t("Conceded per game")}>{t("Conceded")}</th>
                    <th title={t("Scored per game")}>{t("Scored")}</th><th title={t("Conceded per game")}>{t("Conceded")}</th>
                    <th>{t("Attack")}</th><th>{t("Defence")}</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map(r => (
                    <tr key={r.id}>
                      <td className="ms-name">{cleanTeamName(r.name)}</td>
                      <td title={r.hn + " " + t("Games")}>{n1(r.hgfPg)}</td><td>{n1(r.hgaPg)}</td>
                      <td title={r.an + " " + t("Games")}>{n1(r.agfPg)}</td><td>{n1(r.agaPg)}</td>
                      <td>{n2(r.att)}</td><td>{n2(r.def)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="pr-note muted">
              {t("Scored and conceded are goals per game. Rating 1.00 = league average; attack above 1 scores more than average, defence above 1 concedes more. Few games pull a rating towards the league average (or last season's strength).")}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
