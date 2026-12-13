// NL / FR / EN support. English text is the key.
import { ThemeSwitch } from "./theme.js";
import { TOURNEY_NL, TOURNEY_FR } from "./tourneyI18n.js";
import { PRED_NL, PRED_FR } from "./predI18n.js";
import { TL_NL, TL_FR } from "./timelineI18n.js";
const { useState, useEffect } = React;

// ── LANGUAGE (NL / FR / EN) ───────────────────────────────────────────────────
// English text is the key; missing translations fall back to English. Covers the
// Belgian Handball screens (My teams, picker, league tabs, tables, players, cards).
const LANG_KEY = "leaguesim.lang.v1";
export const LANGS = ["nl", "fr", "en"];
export const LANG_LOCALE = { nl: "nl-BE", fr: "fr-BE", en: "en-GB" };
const I18N = {
  nl: {
    "Belgian Handball": "Belgisch handbal", "Live competition data": "Live competitiegegevens", "updated": "bijgewerkt",
    "← Back": "← Terug", "← All Leagues": "← Alle reeksen", "Back to My teams and all leagues": "Terug naar mijn teams en alle reeksen",
    "Loading data…": "Gegevens laden…", "Could not load data.": "Kon de gegevens niet laden.",
    "★ My teams": "★ Mijn teams", "＋ Add club": "＋ Club toevoegen",
    "Open any league and tap ☆ next to a team to follow it. Your teams show up here, with position, form and next match.": "Open een reeks en tik op ☆ naast een team om het te volgen. Je teams verschijnen hier met positie, vorm en volgende wedstrijd.",
    "Main team": "Hoofdteam", "Make main": "Maak hoofdteam", "Next": "Volgende", "No upcoming game": "Geen volgende wedstrijd", "vs": "tegen", "at": "bij",
    "pts": "ptn", "This week · all my teams": "Deze week · al mijn teams",
    "Select a federation above to browse leagues.": "Kies hierboven een federatie om reeksen te bekijken.",
    "No competition data fetched yet — run the fetch-vhv workflow first.": "Nog geen competitiegegevens opgehaald — voer eerst de fetch-vhv workflow uit.",
    "No leagues available yet for": "Nog geen reeksen beschikbaar voor", "teams": "teams", "team": "team", "played": "gespeeld", "pending": "te spelen",
    "Which club do you follow?": "Welke club volg je?", "Skip": "Overslaan", "Search": "Zoek in", "clubs": "clubs", "No club found.": "Geen club gevonden.",
    "Type to search all clubs.": "Typ om alle clubs te doorzoeken.", "Choose the teams to follow. You can change this any time with ☆ in a table.": "Kies de teams die je wilt volgen. Je kan dit altijd aanpassen met ☆ in een klassement.",
    "Follow selected": "Volg geselecteerde",
    "Table": "Klassement", "Games": "Wedstrijden", "Players": "Spelers", "Cards & suspensions": "Kaarten & schorsingen", "Simulator": "Simulator", "Sim settings": "Sim-instellingen", "Home": "Start", "Select all": "Alles selecteren", "Deselect all": "Alles deselecteren", "Settings": "Instellingen", "Title": "Titel", "Promotion": "Promotie", "Relegation": "Degradatie", "Avg pos.": "Gem. pos.", "Full grid": "Volledig raster", "Compact view": "Compact", "Close": "Sluiten", "Main navigation": "Hoofdmenu", "Stats": "Stats", "Position after each matchday": "Positie na elke speeldag", "Matchday": "Speeldag", "Tap a team to highlight it. 1 = top of the table.": "Tik op een team om het te markeren. 1 = bovenaan het klassement.", "Show as table": "Toon als tabel", "Results": "Resultaat", "Reset all": "Alles wissen", "what-if results applied": "scenario-uitslagen toegepast", "Set the result of upcoming games and see how the odds change. The real table and games stay untouched.": "Stel de uitslag van komende wedstrijden in en zie hoe de kansen veranderen. Het echte klassement en de echte wedstrijden blijven ongewijzigd.", "Overall": "Totaal", "No date yet": "Nog geen datum", "Teams": "Teams", "Leagues": "Reeksen", "Menu": "Menu", "You're offline. Showing the last saved data.": "Je bent offline. De laatst bewaarde gegevens worden getoond.", "Sim": "Sim", "Promo": "Promo", "Releg.": "Degr.",
    "Team": "Team", "Form": "Vorm", "🗓 Games last week": "🗓 Wedstrijden vorige week", "⏭ Games this week": "⏭ Wedstrijden deze week",
    "No games last week.": "Geen wedstrijden vorige week.", "No games this week.": "Geen wedstrijden deze week.",
    "Click a team name for match details": "Klik op een teamnaam voor details", "☆ follows a team (saved on this device)": "☆ volgt een team (bewaard op dit toestel)",
    "All goals": "Alle doelpunten", "Excl. 7m": "Zonder 7m", "7m only": "Enkel 7m", "Top Scorers": "Topschutters", "Goals excluding 7m": "Doelpunten zonder 7m", "7m goals": "7m-doelpunten",
    "Search player…": "Speler zoeken…", "All clubs": "Alle clubs", "No players match.": "Geen spelers gevonden.", "Show all": "Toon alle", "Show less": "Toon minder", "Player": "Speler", "Club": "Club", "loading…": "laden…", "unavailable": "niet beschikbaar", "No scorer data found.": "Geen schuttersgegevens gevonden.",
    "7m details aren't published for this league, so only total goals are shown.": "Voor deze reeks zijn geen 7m-gegevens beschikbaar, dus enkel het totaal aantal doelpunten wordt getoond.",
    "Teams": "Teams", "Players with most suspensions": "Spelers met de meeste schorsingen",
    "No cards or suspensions published for this league (lower divisions usually don't have this data).": "Voor deze reeks zijn geen kaarten of schorsingen beschikbaar (lagere reeksen hebben deze gegevens meestal niet).",
    "2' = two-minute suspension · a blue card is a red card with a written report": "2' = twee minuten schorsing · een blauwe kaart is een rode kaart met schriftelijk rapport",
    "Goal model: home win / draw / away win chance, expected score": "Doelpuntenmodel: kans op thuiszege / gelijk / uitzege, verwachte score",
    "Running 100,000 simulations…": "100.000 simulaties draaien…",
    "All fixtures played — nothing to simulate.": "Alle wedstrijden gespeeld — niets te simuleren.",
    "Pts": "Ptn",
    "Low": "Laag",
    "High": "Hoog",
    "No fixtures added.": "Geen wedstrijden toegevoegd.",
    "Team:": "Team:",
    "All teams": "Alle teams",
    "Week:": "Week:",
    "All weeks": "Alle weken",
    "Week": "Week", "Weekend": "Weekend",
    "No fixtures for this selection.": "Geen wedstrijden voor deze selectie.",
    "override": "aangepast",
    "Base Win %": "Basis winst %",
    "Starting win % per side": "Start-winstkans per kant",
    "Base Draw %": "Basis gelijkspel %",
    "Fixed, never adjusted": "Vast, nooit aangepast",
    "Global Home %": "Thuisvoordeel %",
    "Used if no team override": "Gebruikt als er geen teamwaarde is",
    "Rank Gap % / pos": "Rangverschil % / plaats",
    "Per effective position gap": "Per effectief plaatsverschil",
    "Win score": "Score bij winst",
    "Goals for winner": "Doelpunten winnaar",
    "Loss score": "Score bij verlies",
    "Goals for loser": "Doelpunten verliezer",
    "Draw score": "Score bij gelijkspel",
    "Goals each side": "Doelpunten per kant",
    "Probability settings": "Kansinstellingen",
    "Belgian leagues are predicted with the goal model, which works from each team's goals scored and conceded (and last season's strength early on). These sliders only apply to self-made leagues.": "Belgische competities worden voorspeld met het doelpuntenmodel, dat uitgaat van de gescoorde en tegengoals van elk team (en in het begin van de sterkte van vorig seizoen). Deze schuifregelaars gelden alleen voor zelfgemaakte competities.",
    "Quick result scores": "Snelle uitslagen",
    "Highlight zones": "Gemarkeerde zones",
    "Promotion (top):": "Promotie (top):",
    "Relegation (bottom):": "Degradatie (onderaan):",
    "End-of-season tiebreakers (always applied)": "Tiebreakers einde seizoen (altijd toegepast)",
    "Most wins overall": "Meeste zeges in totaal",
    "Most points in head-to-head matches among tied teams": "Meeste punten in onderlinge duels tussen de gelijke teams",
    "Best goal difference in those head-to-head matches": "Beste doelsaldo in die onderlinge duels",
    "Teams still level: their own head-to-head game decides": "Nog gelijk: hun eigen onderlinge duel beslist",
    "Most goals scored as away team in tied opponents home fixtures": "Meeste uitdoelpunten in de thuiswedstrijden van de gelijke tegenstanders",
    "Best overall goal difference": "Beste doelsaldo in totaal",
    "Alphabetical (final fallback)": "Alfabetisch (laatste redmiddel)",
    "⚽ Top Attackers": "⚽ Beste aanvallen",
    "🛡 Top Defenders": "🛡 Beste verdedigingen",
    "🏠 Strongest Home": "🏠 Sterkste thuis",
    "✈️ Strongest Away": "✈️ Sterkste uit",
    "🔥 Most Goals (Game)": "🔥 Meeste goals (wedstrijd)",
    "🎯 Most Goals (Player)": "🎯 Meeste goals (speler)",
    "💀 Toughest Teams": "💀 Moeilijkst te verslaan",
    "🎯 Most Clutch": "🎯 Meest beslissend",
    "😤 Most Unlucky": "😤 Meeste pech",
    "🚗 Distance Travelled": "🚗 Afgelegde afstand",
    "Total goals scored across all played fixtures.": "Totaal aantal gescoorde doelpunten in alle gespeelde wedstrijden.",
    "Fewest goals conceded across all played fixtures.": "Minste doelpunten tegen in alle gespeelde wedstrijden.",
    "Combined goal difference across all home fixtures.": "Gecombineerd doelsaldo in alle thuiswedstrijden.",
    "Combined goal difference across all away fixtures.": "Gecombineerd doelsaldo in alle uitwedstrijden.",
    "Highest score by a team in a single match.": "Hoogste score van een team in één wedstrijd.",
    "Most goals scored by a player in a single match.": "Meeste doelpunten van een speler in één wedstrijd.",
    "How tough a team is to beat, scored by total GD opponents face against them.": "Hoe moeilijk een team te verslaan is, op basis van het totale doelsaldo van tegenstanders tegen hen.",
    "How tough a team is to beat.": "Hoe moeilijk een team te verslaan is.",
    "Comparison for teams by other teams. Decided by total GD over Home and Away Fixture.": "Vergelijking van teams onderling. Bepaald door het totale doelsaldo in thuis- en uitwedstrijden.",
    "Number of wins by 1 or 2 goals.": "Aantal zeges met 1 of 2 doelpunten verschil.",
    "Draw = 3 pts · Loss 1GD = 2 pts · Loss 2GD = 1 pt.": "Gelijkspel = 3 ptn · Verlies met 1 doelpunt = 2 ptn · Verlies met 2 doelpunten = 1 pt.",
    "Driving distance there and back, from each team's home venue to every away game played this season.": "Rijafstand heen en terug van de thuishal van elk team naar elke uitwedstrijd dit seizoen.",
    "No played games yet.": "Nog geen gespeelde wedstrijden.",
    "No data yet.": "Nog geen gegevens.",
    "Played": "Gespeeld",
    "Won": "Gewonnen",
    "Draw": "Gelijk",
    "Lost": "Verloren",
    "Goals For": "Doelpunten voor",
    "Goals Against": "Doelpunten tegen",
    "Goal Difference": "Doelsaldo",
    "Points": "Punten",
    "Last 5 games (oldest → newest)": "Laatste 5 wedstrijden (oudste → nieuwste)",
  },
  fr: {
    "Belgian Handball": "Handball belge", "Live competition data": "Données de compétition en direct", "updated": "mis à jour",
    "← Back": "← Retour", "← All Leagues": "← Toutes les séries", "Back to My teams and all leagues": "Retour à mes équipes et à toutes les séries",
    "Loading data…": "Chargement des données…", "Could not load data.": "Impossible de charger les données.",
    "★ My teams": "★ Mes équipes", "＋ Add club": "＋ Ajouter un club",
    "Open any league and tap ☆ next to a team to follow it. Your teams show up here, with position, form and next match.": "Ouvrez une série et touchez ☆ à côté d'une équipe pour la suivre. Vos équipes apparaissent ici avec position, forme et prochain match.",
    "Main team": "Équipe principale", "Make main": "Définir comme principale", "Next": "Prochain", "No upcoming game": "Aucun match à venir", "vs": "contre", "at": "à",
    "pts": "pts", "This week · all my teams": "Cette semaine · toutes mes équipes",
    "Select a federation above to browse leagues.": "Choisissez une fédération ci-dessus pour parcourir les séries.",
    "No competition data fetched yet — run the fetch-vhv workflow first.": "Aucune donnée récupérée — lancez d'abord le workflow fetch-vhv.",
    "No leagues available yet for": "Aucune série disponible pour", "teams": "équipes", "team": "équipe", "played": "joués", "pending": "à jouer",
    "Which club do you follow?": "Quel club suivez-vous ?", "Skip": "Passer", "Search": "Rechercher parmi", "clubs": "clubs", "No club found.": "Aucun club trouvé.",
    "Type to search all clubs.": "Tapez pour chercher parmi tous les clubs.", "Choose the teams to follow. You can change this any time with ☆ in a table.": "Choisissez les équipes à suivre. Modifiable à tout moment avec ☆ dans un classement.",
    "Follow selected": "Suivre la sélection",
    "Table": "Classement", "Games": "Matchs", "Players": "Joueurs", "Cards & suspensions": "Cartons & suspensions", "Simulator": "Simulateur", "Sim settings": "Paramètres sim.", "Home": "Accueil", "Select all": "Tout sélectionner", "Deselect all": "Tout désélectionner", "Settings": "Paramètres", "Title": "Titre", "Promotion": "Promotion", "Relegation": "Relégation", "Avg pos.": "Pos. moy.", "Full grid": "Grille complète", "Compact view": "Vue compacte", "Close": "Fermer", "Main navigation": "Menu principal", "Stats": "Stats", "Position after each matchday": "Position après chaque journée", "Matchday": "Journée", "Tap a team to highlight it. 1 = top of the table.": "Touchez une équipe pour la mettre en avant. 1 = tête du classement.", "Show as table": "Afficher en tableau", "Results": "Résultats", "Reset all": "Tout effacer", "what-if results applied": "résultats hypothétiques appliqués", "Set the result of upcoming games and see how the odds change. The real table and games stay untouched.": "Fixez le résultat des matchs à venir et voyez l'effet sur les chances. Le vrai classement et les vrais matchs ne changent pas.", "Overall": "Général", "No date yet": "Pas encore de date", "Teams": "Équipes", "Leagues": "Séries", "Menu": "Menu", "You're offline. Showing the last saved data.": "Hors ligne. Dernières données enregistrées affichées.", "Sim": "Sim", "Promo": "Promo", "Releg.": "Relég.",
    "Team": "Équipe", "Form": "Forme", "🗓 Games last week": "🗓 Matchs de la semaine dernière", "⏭ Games this week": "⏭ Matchs de cette semaine",
    "No games last week.": "Aucun match la semaine dernière.", "No games this week.": "Aucun match cette semaine.",
    "Click a team name for match details": "Cliquez sur une équipe pour les détails", "☆ follows a team (saved on this device)": "☆ suit une équipe (enregistré sur cet appareil)",
    "All goals": "Tous les buts", "Excl. 7m": "Hors 7m", "7m only": "7m seulement", "Top Scorers": "Meilleurs buteurs", "Goals excluding 7m": "Buts hors 7m", "7m goals": "Buts sur 7m",
    "Search player…": "Rechercher un joueur…", "All clubs": "Tous les clubs", "No players match.": "Aucun joueur trouvé.", "Show all": "Tout afficher", "Show less": "Afficher moins", "Player": "Joueur", "Club": "Club", "loading…": "chargement…", "unavailable": "indisponible", "No scorer data found.": "Aucune donnée de buteurs.",
    "7m details aren't published for this league, so only total goals are shown.": "Les données de 7m ne sont pas publiées pour cette série ; seul le total de buts est affiché.",
    "Teams": "Équipes", "Players with most suspensions": "Joueurs les plus suspendus",
    "No cards or suspensions published for this league (lower divisions usually don't have this data).": "Aucun carton ni suspension publié pour cette série (les séries inférieures n'ont généralement pas ces données).",
    "2' = two-minute suspension · a blue card is a red card with a written report": "2' = suspension de deux minutes · un carton bleu est un carton rouge avec rapport écrit",
    "Goal model: home win / draw / away win chance, expected score": "Modèle de buts : chances de victoire domicile / nul / victoire extérieur, score attendu",
    "Running 100,000 simulations…": "100 000 simulations en cours…",
    "All fixtures played — nothing to simulate.": "Tous les matchs sont joués — rien à simuler.",
    "Pts": "Pts",
    "Low": "Faible",
    "High": "Élevé",
    "No fixtures added.": "Aucun match ajouté.",
    "Team:": "Équipe :",
    "All teams": "Toutes les équipes",
    "Week:": "Semaine :",
    "All weeks": "Toutes les semaines",
    "Week": "Semaine", "Weekend": "Week-end",
    "No fixtures for this selection.": "Aucun match pour cette sélection.",
    "override": "modifié",
    "Base Win %": "% victoire de base",
    "Starting win % per side": "% de victoire initial par camp",
    "Base Draw %": "% nul de base",
    "Fixed, never adjusted": "Fixe, jamais ajusté",
    "Global Home %": "Avantage domicile %",
    "Used if no team override": "Utilisé sans valeur par équipe",
    "Rank Gap % / pos": "Écart de rang % / place",
    "Per effective position gap": "Par place d'écart effective",
    "Win score": "Score victoire",
    "Goals for winner": "Buts du vainqueur",
    "Loss score": "Score défaite",
    "Goals for loser": "Buts du perdant",
    "Draw score": "Score nul",
    "Goals each side": "Buts par camp",
    "Probability settings": "Paramètres de probabilité",
    "Belgian leagues are predicted with the goal model, which works from each team's goals scored and conceded (and last season's strength early on). These sliders only apply to self-made leagues.": "Les championnats belges sont pronostiqués avec le modèle de buts, basé sur les buts marqués et encaissés de chaque équipe (et, en début de saison, sur la force de la saison passée). Ces curseurs ne s'appliquent qu'aux championnats créés manuellement.",
    "Quick result scores": "Scores rapides",
    "Highlight zones": "Zones surlignées",
    "Promotion (top):": "Promotion (haut) :",
    "Relegation (bottom):": "Relégation (bas) :",
    "End-of-season tiebreakers (always applied)": "Départages de fin de saison (toujours appliqués)",
    "Most wins overall": "Plus de victoires au total",
    "Most points in head-to-head matches among tied teams": "Plus de points dans les confrontations directes entre équipes à égalité",
    "Best goal difference in those head-to-head matches": "Meilleure différence de buts dans ces confrontations",
    "Teams still level: their own head-to-head game decides": "Toujours à égalité : leur propre confrontation directe départage",
    "Most goals scored as away team in tied opponents home fixtures": "Plus de buts marqués à l'extérieur chez les adversaires à égalité",
    "Best overall goal difference": "Meilleure différence de buts générale",
    "Alphabetical (final fallback)": "Alphabétique (dernier recours)",
    "⚽ Top Attackers": "⚽ Meilleures attaques",
    "🛡 Top Defenders": "🛡 Meilleures défenses",
    "🏠 Strongest Home": "🏠 Plus fort à domicile",
    "✈️ Strongest Away": "✈️ Plus fort à l'extérieur",
    "🔥 Most Goals (Game)": "🔥 Plus de buts (match)",
    "🎯 Most Goals (Player)": "🎯 Plus de buts (joueur)",
    "💀 Toughest Teams": "💀 Équipes les plus dures à battre",
    "🎯 Most Clutch": "🎯 Plus décisif",
    "😤 Most Unlucky": "😤 Plus malchanceux",
    "🚗 Distance Travelled": "🚗 Distance parcourue",
    "Total goals scored across all played fixtures.": "Total de buts marqués sur tous les matchs joués.",
    "Fewest goals conceded across all played fixtures.": "Moins de buts encaissés sur tous les matchs joués.",
    "Combined goal difference across all home fixtures.": "Différence de buts cumulée sur tous les matchs à domicile.",
    "Combined goal difference across all away fixtures.": "Différence de buts cumulée sur tous les matchs à l'extérieur.",
    "Highest score by a team in a single match.": "Meilleur score d'une équipe sur un seul match.",
    "Most goals scored by a player in a single match.": "Plus de buts marqués par un joueur sur un seul match.",
    "How tough a team is to beat, scored by total GD opponents face against them.": "Difficulté à battre une équipe, d'après la différence de buts totale des adversaires contre elle.",
    "How tough a team is to beat.": "Difficulté à battre une équipe.",
    "Comparison for teams by other teams. Decided by total GD over Home and Away Fixture.": "Comparaison des équipes entre elles. Déterminé par la différence de buts totale à domicile et à l'extérieur.",
    "Number of wins by 1 or 2 goals.": "Nombre de victoires à 1 ou 2 buts d'écart.",
    "Draw = 3 pts · Loss 1GD = 2 pts · Loss 2GD = 1 pt.": "Nul = 3 pts · Défaite à 1 but = 2 pts · Défaite à 2 buts = 1 pt.",
    "Driving distance there and back, from each team's home venue to every away game played this season.": "Distance en voiture aller-retour entre la salle de chaque équipe et chaque match à l'extérieur joué cette saison.",
    "No played games yet.": "Aucun match joué pour l'instant.",
    "No data yet.": "Pas encore de données.",
    "Played": "Joués",
    "Won": "Gagnés",
    "Draw": "Nuls",
    "Lost": "Perdus",
    "Goals For": "Buts marqués",
    "Goals Against": "Buts encaissés",
    "Goal Difference": "Différence de buts",
    "Points": "Points",
    "Last 5 games (oldest → newest)": "5 derniers matchs (du plus ancien au plus récent)",
  },
};
function detectLang() {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (LANGS.includes(saved)) return saved;
  } catch {}
  const nav = (typeof navigator !== "undefined" && (navigator.language || "") || "").slice(0, 2).toLowerCase();
  return LANGS.includes(nav) ? nav : "en";
}
// Tournament strings: existing keys (Teams, Team, Home, ...) keep their earlier translation.
I18N.nl = { ...TOURNEY_NL, ...PRED_NL, ...TL_NL, ...I18N.nl }; I18N.fr = { ...TOURNEY_FR, ...PRED_FR, ...TL_FR, ...I18N.fr };
const langListeners = new Set();
export function useLang() {
  const [lang, setLangState] = useState(detectLang);
  useEffect(() => { langListeners.add(setLangState); return () => { langListeners.delete(setLangState); }; }, []);
  const setLang = l => { try { localStorage.setItem(LANG_KEY, l); } catch {} langListeners.forEach(fn => fn(l)); };
  const t = key => (I18N[lang] && I18N[lang][key]) || key;
  return { lang, setLang, t };
}
export function LangSwitch() {
  const { lang, setLang } = useLang();
  return (
    <span style={{ display: "inline-flex", gap: ".4rem", alignItems: "center" }}>
    <div role="group" aria-label="Language" style={{ display: "inline-flex", gap: ".15rem" }}>
      {LANGS.map(l => (
        <button key={l} aria-pressed={lang === l} className={"btn" + (lang === l ? "" : " btn-ghost")}
          style={{ fontSize: ".7rem", padding: ".2rem .5rem", minWidth: "2.2rem" }} onClick={() => setLang(l)}>{l.toUpperCase()}</button>
      ))}
    </div>
    <ThemeSwitch />
    </span>
  );
}

