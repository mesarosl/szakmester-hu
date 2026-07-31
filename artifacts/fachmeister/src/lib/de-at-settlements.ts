export type DeAtSettlement = { label: string; bundesland: string; country: "AT" | "DE" };

export const DE_AT_SETTLEMENTS: DeAtSettlement[] = [
  // ── Österreich — Wien ─────────────────────────────────────────────────────
  { label: "Wien", bundesland: "Wien", country: "AT" },
  // ── Österreich — Niederösterreich ─────────────────────────────────────────
  { label: "St. Pölten", bundesland: "Niederösterreich", country: "AT" },
  { label: "Krems an der Donau", bundesland: "Niederösterreich", country: "AT" },
  { label: "Wiener Neustadt", bundesland: "Niederösterreich", country: "AT" },
  { label: "Baden", bundesland: "Niederösterreich", country: "AT" },
  { label: "Mödling", bundesland: "Niederösterreich", country: "AT" },
  { label: "Klosterneuburg", bundesland: "Niederösterreich", country: "AT" },
  { label: "Amstetten", bundesland: "Niederösterreich", country: "AT" },
  { label: "Brunn am Gebirge", bundesland: "Niederösterreich", country: "AT" },
  // ── Österreich — Oberösterreich ───────────────────────────────────────────
  { label: "Linz", bundesland: "Oberösterreich", country: "AT" },
  { label: "Wels", bundesland: "Oberösterreich", country: "AT" },
  { label: "Steyr", bundesland: "Oberösterreich", country: "AT" },
  { label: "Leonding", bundesland: "Oberösterreich", country: "AT" },
  { label: "Traun", bundesland: "Oberösterreich", country: "AT" },
  { label: "Salzburg (OÖ)", bundesland: "Oberösterreich", country: "AT" },
  // ── Österreich — Steiermark ───────────────────────────────────────────────
  { label: "Graz", bundesland: "Steiermark", country: "AT" },
  { label: "Leoben", bundesland: "Steiermark", country: "AT" },
  { label: "Kapfenberg", bundesland: "Steiermark", country: "AT" },
  { label: "Bruck an der Mur", bundesland: "Steiermark", country: "AT" },
  { label: "Knittelfeld", bundesland: "Steiermark", country: "AT" },
  // ── Österreich — Tirol ────────────────────────────────────────────────────
  { label: "Innsbruck", bundesland: "Tirol", country: "AT" },
  { label: "Kufstein", bundesland: "Tirol", country: "AT" },
  { label: "Wörgl", bundesland: "Tirol", country: "AT" },
  { label: "Hall in Tirol", bundesland: "Tirol", country: "AT" },
  { label: "Schwaz", bundesland: "Tirol", country: "AT" },
  // ── Österreich — Salzburg ─────────────────────────────────────────────────
  { label: "Salzburg", bundesland: "Salzburg", country: "AT" },
  { label: "Hallein", bundesland: "Salzburg", country: "AT" },
  { label: "Wals-Siezenheim", bundesland: "Salzburg", country: "AT" },
  { label: "Saalfelden", bundesland: "Salzburg", country: "AT" },
  // ── Österreich — Kärnten ──────────────────────────────────────────────────
  { label: "Klagenfurt", bundesland: "Kärnten", country: "AT" },
  { label: "Villach", bundesland: "Kärnten", country: "AT" },
  { label: "Spittal an der Drau", bundesland: "Kärnten", country: "AT" },
  { label: "Wolfsberg", bundesland: "Kärnten", country: "AT" },
  // ── Österreich — Vorarlberg ───────────────────────────────────────────────
  { label: "Bregenz", bundesland: "Vorarlberg", country: "AT" },
  { label: "Dornbirn", bundesland: "Vorarlberg", country: "AT" },
  { label: "Feldkirch", bundesland: "Vorarlberg", country: "AT" },
  { label: "Bludenz", bundesland: "Vorarlberg", country: "AT" },
  { label: "Lustenau", bundesland: "Vorarlberg", country: "AT" },
  // ── Österreich — Burgenland ───────────────────────────────────────────────
  { label: "Eisenstadt", bundesland: "Burgenland", country: "AT" },
  { label: "Oberwart", bundesland: "Burgenland", country: "AT" },
  { label: "Mattersburg", bundesland: "Burgenland", country: "AT" },
  { label: "Neusiedl am See", bundesland: "Burgenland", country: "AT" },
  // ── Deutschland — Bayern ──────────────────────────────────────────────────
  { label: "München", bundesland: "Bayern", country: "DE" },
  { label: "Nürnberg", bundesland: "Bayern", country: "DE" },
  { label: "Augsburg", bundesland: "Bayern", country: "DE" },
  { label: "Regensburg", bundesland: "Bayern", country: "DE" },
  { label: "Würzburg", bundesland: "Bayern", country: "DE" },
  { label: "Ingolstadt", bundesland: "Bayern", country: "DE" },
  { label: "Fürth", bundesland: "Bayern", country: "DE" },
  { label: "Erlangen", bundesland: "Bayern", country: "DE" },
  // ── Deutschland — Baden-Württemberg ───────────────────────────────────────
  { label: "Stuttgart", bundesland: "Baden-Württemberg", country: "DE" },
  { label: "Karlsruhe", bundesland: "Baden-Württemberg", country: "DE" },
  { label: "Mannheim", bundesland: "Baden-Württemberg", country: "DE" },
  { label: "Freiburg im Breisgau", bundesland: "Baden-Württemberg", country: "DE" },
  { label: "Heidelberg", bundesland: "Baden-Württemberg", country: "DE" },
  { label: "Ulm", bundesland: "Baden-Württemberg", country: "DE" },
  { label: "Heilbronn", bundesland: "Baden-Württemberg", country: "DE" },
  // ── Deutschland — Nordrhein-Westfalen ─────────────────────────────────────
  { label: "Köln", bundesland: "Nordrhein-Westfalen", country: "DE" },
  { label: "Düsseldorf", bundesland: "Nordrhein-Westfalen", country: "DE" },
  { label: "Dortmund", bundesland: "Nordrhein-Westfalen", country: "DE" },
  { label: "Essen", bundesland: "Nordrhein-Westfalen", country: "DE" },
  { label: "Duisburg", bundesland: "Nordrhein-Westfalen", country: "DE" },
  { label: "Bochum", bundesland: "Nordrhein-Westfalen", country: "DE" },
  { label: "Wuppertal", bundesland: "Nordrhein-Westfalen", country: "DE" },
  { label: "Bonn", bundesland: "Nordrhein-Westfalen", country: "DE" },
  { label: "Bielefeld", bundesland: "Nordrhein-Westfalen", country: "DE" },
  { label: "Münster", bundesland: "Nordrhein-Westfalen", country: "DE" },
  // ── Deutschland — Hessen ──────────────────────────────────────────────────
  { label: "Frankfurt am Main", bundesland: "Hessen", country: "DE" },
  { label: "Wiesbaden", bundesland: "Hessen", country: "DE" },
  { label: "Kassel", bundesland: "Hessen", country: "DE" },
  { label: "Darmstadt", bundesland: "Hessen", country: "DE" },
  { label: "Offenbach am Main", bundesland: "Hessen", country: "DE" },
  // ── Deutschland — Niedersachsen ───────────────────────────────────────────
  { label: "Hannover", bundesland: "Niedersachsen", country: "DE" },
  { label: "Braunschweig", bundesland: "Niedersachsen", country: "DE" },
  { label: "Osnabrück", bundesland: "Niedersachsen", country: "DE" },
  { label: "Wolfsburg", bundesland: "Niedersachsen", country: "DE" },
  { label: "Göttingen", bundesland: "Niedersachsen", country: "DE" },
  { label: "Oldenburg", bundesland: "Niedersachsen", country: "DE" },
  // ── Deutschland — Sachsen ─────────────────────────────────────────────────
  { label: "Dresden", bundesland: "Sachsen", country: "DE" },
  { label: "Leipzig", bundesland: "Sachsen", country: "DE" },
  { label: "Chemnitz", bundesland: "Sachsen", country: "DE" },
  { label: "Zwickau", bundesland: "Sachsen", country: "DE" },
  // ── Deutschland — Berlin ──────────────────────────────────────────────────
  { label: "Berlin", bundesland: "Berlin", country: "DE" },
  // ── Deutschland — Thüringen ───────────────────────────────────────────────
  { label: "Erfurt", bundesland: "Thüringen", country: "DE" },
  { label: "Jena", bundesland: "Thüringen", country: "DE" },
  { label: "Gera", bundesland: "Thüringen", country: "DE" },
  { label: "Weimar", bundesland: "Thüringen", country: "DE" },
  // ── Deutschland — Brandenburg ─────────────────────────────────────────────
  { label: "Potsdam", bundesland: "Brandenburg", country: "DE" },
  { label: "Cottbus", bundesland: "Brandenburg", country: "DE" },
  { label: "Brandenburg an der Havel", bundesland: "Brandenburg", country: "DE" },
  // ── Deutschland — Hamburg ─────────────────────────────────────────────────
  { label: "Hamburg", bundesland: "Hamburg", country: "DE" },
  // ── Deutschland — Schleswig-Holstein ──────────────────────────────────────
  { label: "Kiel", bundesland: "Schleswig-Holstein", country: "DE" },
  { label: "Lübeck", bundesland: "Schleswig-Holstein", country: "DE" },
  { label: "Flensburg", bundesland: "Schleswig-Holstein", country: "DE" },
  // ── Deutschland — Sachsen-Anhalt ──────────────────────────────────────────
  { label: "Magdeburg", bundesland: "Sachsen-Anhalt", country: "DE" },
  { label: "Halle (Saale)", bundesland: "Sachsen-Anhalt", country: "DE" },
  // ── Deutschland — Mecklenburg-Vorpommern ──────────────────────────────────
  { label: "Rostock", bundesland: "Mecklenburg-Vorpommern", country: "DE" },
  { label: "Schwerin", bundesland: "Mecklenburg-Vorpommern", country: "DE" },
  { label: "Stralsund", bundesland: "Mecklenburg-Vorpommern", country: "DE" },
  // ── Deutschland — Saarland ────────────────────────────────────────────────
  { label: "Saarbrücken", bundesland: "Saarland", country: "DE" },
  { label: "Neunkirchen", bundesland: "Saarland", country: "DE" },
  // ── Deutschland — Rheinland-Pfalz ─────────────────────────────────────────
  { label: "Mainz", bundesland: "Rheinland-Pfalz", country: "DE" },
  { label: "Ludwigshafen am Rhein", bundesland: "Rheinland-Pfalz", country: "DE" },
  { label: "Koblenz", bundesland: "Rheinland-Pfalz", country: "DE" },
  { label: "Trier", bundesland: "Rheinland-Pfalz", country: "DE" },
  // ── Deutschland — Bremen ──────────────────────────────────────────────────
  { label: "Bremen", bundesland: "Bremen", country: "DE" },
  { label: "Bremerhaven", bundesland: "Bremen", country: "DE" },
];

/** Grouped by Bundesland for dropdowns */
export type BundeslandGroup = { bundesland: string; country: "AT" | "DE"; cities: string[] };

export const AT_BUNDESLAENDER: BundeslandGroup[] = [
  { bundesland: "Wien",              country: "AT", cities: ["Wien"] },
  { bundesland: "Niederösterreich", country: "AT", cities: ["St. Pölten", "Krems an der Donau", "Wiener Neustadt", "Baden", "Mödling", "Klosterneuburg", "Amstetten", "Brunn am Gebirge"] },
  { bundesland: "Oberösterreich",   country: "AT", cities: ["Linz", "Wels", "Steyr", "Leonding", "Traun"] },
  { bundesland: "Steiermark",       country: "AT", cities: ["Graz", "Leoben", "Kapfenberg", "Bruck an der Mur", "Knittelfeld"] },
  { bundesland: "Tirol",            country: "AT", cities: ["Innsbruck", "Kufstein", "Wörgl", "Hall in Tirol", "Schwaz"] },
  { bundesland: "Salzburg",         country: "AT", cities: ["Salzburg", "Hallein", "Wals-Siezenheim", "Saalfelden"] },
  { bundesland: "Kärnten",          country: "AT", cities: ["Klagenfurt", "Villach", "Spittal an der Drau", "Wolfsberg"] },
  { bundesland: "Vorarlberg",       country: "AT", cities: ["Bregenz", "Dornbirn", "Feldkirch", "Bludenz", "Lustenau"] },
  { bundesland: "Burgenland",       country: "AT", cities: ["Eisenstadt", "Oberwart", "Mattersburg", "Neusiedl am See"] },
];

export const DE_BUNDESLAENDER: BundeslandGroup[] = [
  { bundesland: "Bayern",                      country: "DE", cities: ["München", "Nürnberg", "Augsburg", "Regensburg", "Würzburg", "Ingolstadt", "Fürth", "Erlangen"] },
  { bundesland: "Baden-Württemberg",           country: "DE", cities: ["Stuttgart", "Karlsruhe", "Mannheim", "Freiburg im Breisgau", "Heidelberg", "Ulm", "Heilbronn"] },
  { bundesland: "Nordrhein-Westfalen",         country: "DE", cities: ["Köln", "Düsseldorf", "Dortmund", "Essen", "Duisburg", "Bochum", "Wuppertal", "Bonn", "Bielefeld", "Münster"] },
  { bundesland: "Hessen",                      country: "DE", cities: ["Frankfurt am Main", "Wiesbaden", "Kassel", "Darmstadt", "Offenbach am Main"] },
  { bundesland: "Niedersachsen",               country: "DE", cities: ["Hannover", "Braunschweig", "Osnabrück", "Wolfsburg", "Göttingen", "Oldenburg"] },
  { bundesland: "Sachsen",                     country: "DE", cities: ["Dresden", "Leipzig", "Chemnitz", "Zwickau"] },
  { bundesland: "Berlin",                      country: "DE", cities: ["Berlin"] },
  { bundesland: "Thüringen",                   country: "DE", cities: ["Erfurt", "Jena", "Gera", "Weimar"] },
  { bundesland: "Brandenburg",                 country: "DE", cities: ["Potsdam", "Cottbus", "Brandenburg an der Havel"] },
  { bundesland: "Hamburg",                     country: "DE", cities: ["Hamburg"] },
  { bundesland: "Schleswig-Holstein",          country: "DE", cities: ["Kiel", "Lübeck", "Flensburg"] },
  { bundesland: "Sachsen-Anhalt",              country: "DE", cities: ["Magdeburg", "Halle (Saale)"] },
  { bundesland: "Mecklenburg-Vorpommern",      country: "DE", cities: ["Rostock", "Schwerin", "Stralsund"] },
  { bundesland: "Saarland",                    country: "DE", cities: ["Saarbrücken", "Neunkirchen"] },
  { bundesland: "Rheinland-Pfalz",             country: "DE", cities: ["Mainz", "Ludwigshafen am Rhein", "Koblenz", "Trier"] },
  { bundesland: "Bremen",                      country: "DE", cities: ["Bremen", "Bremerhaven"] },
];

export const ALL_BUNDESLAENDER: BundeslandGroup[] = [...AT_BUNDESLAENDER, ...DE_BUNDESLAENDER];

/** Settlements with a fake zip field for compatibility with Szakmesterek.tsx search */
export type CompatSettlement = { label: string; zip: string; bundesland: string; country: "AT" | "DE" };

export function searchSettlements(query: string, max = 10): CompatSettlement[] {
  if (query.length < 2) return [];
  const q = query.toLowerCase();
  const results: CompatSettlement[] = [];
  for (const item of DE_AT_SETTLEMENTS) {
    if (item.label.toLowerCase().includes(q) || item.bundesland.toLowerCase().includes(q)) {
      results.push({ ...item, zip: "" });
      if (results.length >= max) break;
    }
  }
  return results;
}
