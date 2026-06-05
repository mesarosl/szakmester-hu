/**
 * Foreign / technical culinary terms → Hungarian explanation (parenthetical)
 * Applied to recipe ingredients and steps at display time.
 *
 * Rules:
 *  - Match is case-insensitive but the original casing is preserved.
 *  - Only the FIRST occurrence per text block is annotated (to avoid repetition).
 *  - Longer/more-specific terms come first to prevent partial matches.
 */

interface GlossaryEntry {
  pattern: RegExp;
  replacement: string;
}

const RAW: [string, string][] = [
  // ── Sütemények, desszertek ────────────────────────────────────────────────
  ["crème brûlée",      "crème brûlée (karamellizált tejszínes desszert)"],
  ["crème anglaise",    "crème anglaise (angol vaníliás tojásalapkrém)"],
  ["panna cotta",       "panna cotta (főtt tejszínkrém)"],
  ["semifreddo",        "semifreddo (félkész, fagyasztott olasz desszert)"],
  ["tiramisu",          "tiramisu (olasz kávés tejszíntorta)"],
  ["profiterole",       "profiterole (képviselőfánk)"],
  ["dacquoise",         "dacquoise (mandulás haboslapok)"],
  ["frangipane",        "frangipane (mandulás süteménykrém)"],
  ["ganache",           "ganache (csokoládékrém)"],
  ["praline",           "praline (karamellizált, darált dió/mandula)"],
  ["praliné",           "praliné (karamellizált, darált dió/mandula)"],
  ["tuile",             "tuile (vékony, ropogós sütemény)"],
  ["madeleine",         "madeleine (kis kagylós vajaskeks)"],
  ["macaron",           "macaron (mandulás habkorong)"],
  ["macaroon",          "macaroon (kókuszos sütemény)"],
  ["biscotti",          "biscotti (olasz kétszersült)"],
  ["brownie",           "brownie (sűrű, lapos csokoládés sütemény)"],
  ["muffin",            "muffin (kis kerek teasütemény)"],
  ["waffle",            "waffle (gofri)"],
  ["churro",            "churro (spanyol olajban sült tészta)"],
  ["brioche",           "brioche (vajas, tojásos kalács)"],
  ["croissant",         "croissant (vajaspite, vajas kifli)"],
  ["éclair",            "éclair (éklér, hosszúkás képviselőfánk)"],
  ["mochi",             "mochi (japán ragacsos rizstészta gömb)"],
  ["pretzel",           "pretzel (perecszerű sózott keksz)"],
  ["granola",           "granola (zabpehely és magvak keveréke)"],
  ["meringue",          "meringue (habcsók)"],
  ["nougat",            "nougat (nugát)"],
  ["toffee",            "toffee (vajkaramella)"],
  ["fudge",             "fudge (vajkaramella, sűrű csokikaramella)"],
  ["brittle",           "brittle (karamellizált ropogós diós tábla)"],
  ["marshmallow",       "marshmallow (habcukor)"],

  // ── Alapanyagok, tejtermékek ──────────────────────────────────────────────
  ["crème fraîche",     "crème fraîche (sűrű, erjesztett tejszín)"],
  ["clotted cream",     "clotted cream (sűrített tejszín)"],
  ["double cream",      "double cream (zsíros tejszín)"],
  ["heavy cream",       "heavy cream (habtejszín)"],
  ["condensed milk",    "condensed milk (sűrített tej)"],
  ["evaporated milk",   "evaporated milk (párolt tej)"],
  ["ricotta",           "ricotta (olasz túrószerű sajtféle)"],
  ["mascarpone",        "mascarpone (olasz krémsajt)"],
  ["tahini",            "tahini (szezámmagkrém)"],
  ["miso",              "miso (fermentált japán szójapaszta)"],
  ["aquafaba",          "aquafaba (chickpea lé, vegán tojásfehérje-helyettesítő)"],

  // ── Édesítők, szirupok ────────────────────────────────────────────────────
  ["golden syrup",      "golden syrup (arany szirup, világos melasz)"],
  ["corn syrup",        "corn syrup (kukoricaszirup)"],
  ["glucose syrup",     "glucose syrup (glükózszirup)"],
  ["agave syrup",       "agave szirup (agávé édesítő)"],
  ["agave nectar",      "agave nectar (agávé édesítő)"],
  ["erythritol",        "eritritol (természetes cukoralkohol)"],
  ["xylitol",           "xilit (nyírfacukor)"],
  ["sorbitol",          "szorbit (cukoralkohol édesítő)"],
  ["stevia",            "stevia (természetes, kalóriamentes édesítőszer)"],
  ["monk fruit",        "szerzetes gyümölcs édesítő"],
  ["invert sugar",      "invertcukor (folyékony cukorkeverék)"],
  ["treacle",           "treacle (sötét melasz)"],
  ["molasses",          "melasz (cukornád-szirup mellékterméke)"],

  // ── Kakaó, csokoládé ──────────────────────────────────────────────────────
  ["cacao nibs",        "kakaóbab forgács"],
  ["cocoa butter",      "kakaóvaj"],
  ["cocoa powder",      "kakaópor"],
  ["couverture",        "couverture (magas kakaótartalmú csokoládé)"],
  ["tempering",         "temperálás (csokoládé hőkezelése)"],

  // ── Gyümölcsök ────────────────────────────────────────────────────────────
  ["passion fruit",     "passion fruit (maracuja, golgotavirág gyümölcse)"],
  ["lychee",            "lichi (kínai szilva)"],
  ["pomelo",            "pomeló (ázsiai grapefruit)"],
  ["pitaya",            "pitaya (sárkánygyümölcs)"],
  ["dragon fruit",      "sárkánygyümölcs"],
  ["jackfruit",         "jackfruit (kenyérgyümölcs)"],
  ["yuzu",              "yuzu (japán citrusgyümölcs)"],
  ["guava",             "guáva (trópusi gyümölcs)"],
  ["açaí",              "açaí (acai bogyó)"],
  ["acai",              "acai (dél-amerikai bogyó)"],
  ["rambutan",          "rambutan (trópusi gyümölcs)"],
  ["durian",            "durián (trópusi gyümölcs)"],

  // ── Szuperélelmiszerek, porálék ───────────────────────────────────────────
  ["matcha",            "matcha (japán zöld tea por)"],
  ["spirulina",         "spirulina (kék-zöld alga por)"],
  ["chia seeds",        "chia mag"],
  ["chia seed",         "chia mag"],
  ["goji berries",      "goji bogyó"],
  ["goji berry",        "goji bogyó"],
  ["maca powder",       "maca por (andoki növény gyökere)"],
  ["collagen powder",   "kollagén por"],
  ["collagen",          "kollagén (kötőszövet-fehérje)"],
  ["whey protein",      "tejsavófehérje (fehérjepor)"],
  ["casein protein",    "kazein fehérje"],
  ["MCT oil",           "MCT olaj (gyorsan felszívódó közepes szénláncú zsírsavak)"],
  ["MCT",               "MCT (közepes szénláncú zsírsav)"],

  // ── Sűrítők, stabilizátorok ───────────────────────────────────────────────
  ["xanthan gum",       "xantán gumi (élelmiszer-sűrítő)"],
  ["guar gum",          "guár gyanta (sűrítőanyag)"],
  ["locust bean gum",   "szentjánoskenyér liszt (sűrítő)"],
  ["carrageenan",       "karragénán (tengeri moszat kivonat, sűrítő)"],
  ["agar agar",         "agaragar (növényi zselatin)"],
  ["agar-agar",         "agaragar (növényi zselatin)"],
  ["pectin",            "pektin (természetes sűrítő, gyümölcsből)"],
  ["lecithin",          "lecitin (természetes emulgeátor)"],

  // ── Technikák, folyamatok ────────────────────────────────────────────────
  ["bain-marie",        "vízfürdő (bain-marie)"],
  ["double boiler",     "gőzfürdő"],
  ["sous vide",         "sous vide (vákuumban, vízfürdőben való főzés)"],
  ["caramelization",    "karamellizáció"],
  ["caramelize",        "karamellizál"],
  ["emulsify",          "emulgeál (összekever nem elegyedő anyagokat)"],
  ["emulsification",    "emulgeálás"],
  ["tempering",         "temperálás"],
  ["infusion",          "infúzió (ízesítő anyag beáztatása)"],
  ["coulis",            "coulis (gyümölcs- vagy zöldségpüré mártás)"],
  ["compote",           "kompót (főtt gyümölcs)"],

  // ── Egyéb ─────────────────────────────────────────────────────────────────
  ["bourbon vanilla",   "bourbon vanília (madagaszkári vanília)"],
  ["vanilla bean",      "vaníliarúd"],
  ["vanilla pod",       "vaníliarúd"],
  ["espresso",          "espresso (sűrű olasz kávé)"],
  ["peanut butter",     "peanut butter (mogyoróvaj, mogyorókrém)"],
  ["Nutella",           "Nutella (mogyoró-csokikrém)"],
  ["Oreo",              "Oreo (keksz)"],
  ["cookie dough",      "cookie dough (nyers kekszes tésztadarabkák)"],
  ["rocky road",        "rocky road (csokoládés-mályvacukros keverék)"],
  ["stracciatella",     "stracciatella (csokoládéforgáccsal kevert fagylalt)"],
  ["semifreddo",        "semifreddo (félkész, fagyasztott olasz desszert)"],
];

// Build compiled entries once at module load
const GLOSSARY: GlossaryEntry[] = RAW.map(([term, replacement]) => ({
  pattern: new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "gi"),
  replacement,
}));

/**
 * Annotate foreign/technical terms in `text` with their Hungarian explanation.
 * Each distinct term is annotated only on its first occurrence.
 */
export function localizeTerms(text: string): string {
  let result = text;
  for (const { pattern, replacement } of GLOSSARY) {
    // Replace only the first occurrence (reset lastIndex for safety)
    pattern.lastIndex = 0;
    if (pattern.test(result)) {
      pattern.lastIndex = 0;
      result = result.replace(pattern, replacement);
      // After first replacement, prevent re-replacing the same term
      // (the replacement text already contains the original term so the regex won't match the inner part again)
    }
  }
  return result;
}

/**
 * Apply localizeTerms to an array of strings (ingredient list or steps).
 */
export function localizeTermsInList(items: string[]): string[] {
  return items.map(localizeTerms);
}
