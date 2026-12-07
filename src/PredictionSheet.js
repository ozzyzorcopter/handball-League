// How the goal model predicted a game that is yet to be played, with the numbers used for that game.
import { useLang } from "./i18n.js";
import { cleanTeamName } from "./names.js";
import { matchStamp } from "./weeks.js";
import { explainMatch } from "./probabilities.js";
import { ProbBar } from "./ProbBar.js";
const { useMemo } = React;

const n2 = v => (v == null ? "–" : (Math.round(v * 100) / 100).toFixed(2));
const n1 = v => (v == null ? "–" : (Math.round(v * 10) / 10).toFixed(1));
const n3 = v => (Math.round(v * 1000) / 1000).toFixed(3);
const pc = v => Math.round(v * 100) + "%";

function Strength({ name, r, t }) {
  return (
    <tr>
      <td className="tl">{name}</td>
      <td>{r.n}</td>
      <td>{n1(r.gfPg)}</td>
      <td>{n1(r.gaPg)}</td>
      <td title={r.n ? n2(r.rawAtt) + " → " + n2(r.att) : ""}>{n2(r.att)}</td>
      <td title={r.n ? n2(r.rawDef) + " → " + n2(r.def) : ""}>{n2(r.def)}</td>
    </tr>
  );
}

export function PredictionSheet({ fixture, teams, fixtures, onClose }) {
  const { t } = useLang();
  const x = useMemo(() => explainMatch(fixture.homeIdx, fixture.awayIdx, teams, fixtures), [fixture, teams, fixtures]);
  const hn = cleanTeamName(teams[fixture.homeIdx]?.name) || "?";
  const an = cleanTeamName(teams[fixture.awayIdx]?.name) || "?";
  const shrink = r => (
    <div key={r.name} className="muted pr-note">
      {r.name}: {t("weight of this season")} {Math.round(r.w * 100)}% ({r.n}/({r.n}+{r.k})) · {t("With few games a team is pulled towards its starting point:")}{" "}
      {r.hasPrior ? t("last season's strength") + " (" + n2(r.start.att) + " / " + n2(r.start.def) + ")" : t("league average") + " (1.00 / 1.00)"}
    </div>
  );
  return (
    <>
      <div className="detail-overlay lu-over" onClick={onClose} />
      <div className="detail-panel lu-panel" role="dialog" aria-modal="true" aria-label={t("Prediction")}>
        <div className="sheet-grip"><span /></div>
        <div className="detail-h">
          <h3>{t("Prediction")}</h3>
          <button className="detail-close" aria-label={t("Close")} onClick={onClose}>✕</button>
        </div>
        <div className="lu-head">
          <span className="lu-hn">{hn}</span>
          <span className="lu-hscore">vs</span>
          <span className="lu-hn">{an}</span>
        </div>
        {matchStamp(fixture) && <div className="muted lu-when">{matchStamp(fixture)}</div>}
        {!x && <div className="muted" style={{ padding: "1rem 0" }}>{t("Not enough played games yet for the goal model (it needs 6).")}</div>}
        {x && (
          <>
            <div style={{ margin: ".5rem 0 .8rem" }}>
              <ProbBar h={Math.round(x.homeWin * 100)} d={Math.round(x.draw * 100)} a={Math.max(0, 100 - Math.round(x.homeWin * 100) - Math.round(x.draw * 100))} eh={Math.round(x.eh)} ea={Math.round(x.ea)} />
            </div>
            <div className="pr-sec">{t("1. League averages")}</div>
            <div className="pr-p">
              {x.nPlayed} {t("played games")}: {t("Home teams score")} <b>{n1(x.lgH)}</b>, {t("away teams score")} <b>{n1(x.lgA)}</b> {t("goals per game")}. {t("Average")}: <b>{n2(x.lg)}</b>.
            </div>
            <div className="pr-sec">{t("2. Team strength")}</div>
            <div className="tbl-wrap">
              <table className="ltbl pr-tbl">
                <thead><tr><th className="tl"></th><th>{t("Games")}</th><th title={t("per game")}>{t("Scored")}</th><th title={t("per game")}>{t("Conceded")}</th><th>{t("Attack")}</th><th>{t("Defence")}</th></tr></thead>
                <tbody>
                  <Strength name={hn} r={x.home} t={t} />
                  <Strength name={an} r={x.away} t={t} />
                </tbody>
              </table>
            </div>
            <div className="muted pr-note">{t("1.00 = league average. Every game is compared with the average of its own venue (home goals with the home average, away goals with the away average). Attack above 1 scores more than average; defence above 1 concedes more.")}</div>
            {shrink({ ...x.home, name: hn })}
            {shrink({ ...x.away, name: an })}
            <div className="pr-sec">{t("3. Expected goals")}</div>
            <div className="pr-p">{t("league average × own attack × opponent defence")}</div>
            <div className="pr-calc">{hn}: {n2(x.lgH)} × {n2(x.home.att)} × {n2(x.away.def)} = <b>{n1(x.eh)}</b></div>
            <div className="pr-calc">{an}: {n2(x.lgA)} × {n2(x.away.att)} × {n2(x.home.def)} = <b>{n1(x.ea)}</b></div>
            <div className="pr-sec">{t("4. Chances")}</div>
            <div className="pr-p">
              {t("Expected margin")}: <b>{n1(x.eh)} − {n1(x.ea)} = {n1(x.mu)}</b>
            </div>
            <div className="pr-p">
              {t("Typical spread of results")}: <b>{n1(x.sdRaw)} × 0.8 = {n1(x.sd)}</b> {t("goals")} <span className="muted">({t("spread of the goal difference in all played games of this league, times 0.8 because part of that spread is already explained by team strength")})</span>
            </div>
            <div className="pr-p">{t("The result is assumed to follow a bell curve around the expected margin. Φ(z) is the chance that the margin ends up below z spreads from the expected one.")}</div>
            <div className="pr-calc">{t("Home win")}: z = (0.5 − {n1(x.mu)}) / {n1(x.sd)} = {n2(x.zHi)} → 1 − Φ({n2(x.zHi)}) = 1 − {n3(x.cdfHi)} = <b>{pc(x.homeWin)}</b></div>
            <div className="pr-calc">{t("Draw")}: z = (−0.5 − {n1(x.mu)}) / {n1(x.sd)} = {n2(x.zLo)} → Φ({n2(x.zHi)}) − Φ({n2(x.zLo)}) = {n3(x.cdfHi)} − {n3(x.cdfLo)} = <b>{pc(x.draw)}</b></div>
            <div className="pr-calc">{t("Away win")}: Φ({n2(x.zLo)}) = {n3(x.cdfLo)} = <b>{Math.max(0, 100 - Math.round(x.homeWin * 100) - Math.round(x.draw * 100))}%</b></div>
            <div className="muted pr-note">{t("A draw is a margin between −0.5 and +0.5; the rest is split into a home and an away win.")} {t("Shown percentages are rounded; the away win takes what is left so the three add up to 100%.")}</div>
          </>
        )}
      </div>
    </>
  );
}
