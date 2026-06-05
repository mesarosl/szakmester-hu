import type { Recipe } from "./data";

// ─── Flavor keyword → ingredient snippets ────────────────────────────────────
const FLAVOR_MAP: { keywords: string[]; ingredients: string[] }[] = [
  { keywords: ["vanília", "vaníliás"], ingredients: ["2 rúd bourbon vanília", "1 tk vaníliaesszencia"] },
  { keywords: ["eper", "epres"], ingredients: ["400 g friss eper", "2 ek citromlé"] },
  { keywords: ["csoki", "csokoládé", "csokis", "kakaó"], ingredients: ["150 g étcsokoládé (70%)", "3 ek holland kakaópor"] },
  { keywords: ["citrom", "citromos"], ingredients: ["3 citrom leve és héja", "2 ek citromlé"] },
  { keywords: ["málna", "málnás"], ingredients: ["400 g friss málna", "2 ek citromlé"] },
  { keywords: ["mangó", "mangós"], ingredients: ["400 g érett mangó", "1 lime leve"] },
  { keywords: ["kókusz", "kókuszos"], ingredients: ["400 ml kókusztej", "50 g kókuszreszelék"] },
  { keywords: ["fahéj", "fahéjas"], ingredients: ["2 tk őrölt fahéj", "1/4 tk szerecsendió"] },
  { keywords: ["alma", "almás"], ingredients: ["400 g édes alma", "1 tk fahéj"] },
  { keywords: ["őszibarack", "barack"], ingredients: ["400 g érett őszibarack", "2 ek citromlé"] },
  { keywords: ["görögdinnye"], ingredients: ["600 g görögdinnye (kicsumázva)", "1 lime leve"] },
  { keywords: ["kávé", "kávés", "espresso", "mocha", "mokka"], ingredients: ["100 ml erős espresso", "2 ek instant kávépor"] },
  { keywords: ["karamell", "karamellás"], ingredients: ["150 g cukor (karamellhez)", "50 ml tejszín (karamellhez)"] },
  { keywords: ["mogyoró", "mogyorós"], ingredients: ["100 g pirított mogyoró", "3 ek mogyoróvaj"] },
  { keywords: ["mandula", "mandulás"], ingredients: ["100 g darált mandula", "1 tk mandulaaroma"] },
  { keywords: ["pisztácia", "pisztáciás"], ingredients: ["100 g sózatlan pisztácia", "1 ek pisztáciaolaj"] },
  { keywords: ["citrus", "narancs", "narancsos"], ingredients: ["2 narancs leve és héja", "1 citrom leve"] },
  { keywords: ["lime"], ingredients: ["3 lime leve és héja", "1 tk lime-héj"] },
  { keywords: ["banán", "banános"], ingredients: ["3 érett banán", "1 tk citromlé"] },
  { keywords: ["áfonya", "áfonyás"], ingredients: ["350 g friss áfonya", "2 ek citromlé"] },
  { keywords: ["meggy", "meggyes"], ingredients: ["400 g kimagozott meggy", "2 ek citromlé"] },
  { keywords: ["cseresznye", "cseresznyés"], ingredients: ["400 g kimagozott cseresznye", "2 ek citromlé"] },
  { keywords: ["avokádó", "avokadó"], ingredients: ["2 érett avokádó", "2 ek citromlé"] },
  { keywords: ["menta", "mentas", "mentás"], ingredients: ["1 csokor friss menta", "1 tk mentalé"] },
  { keywords: ["levendula"], ingredients: ["2 ek szárított levendulavirág", "1 tk levendulaaroma"] },
  { keywords: ["rózsa", "rózsás"], ingredients: ["2 ek rózsavíz", "2 ek szárított rózsasziro"] },
  { keywords: ["bodza", "bodzás"], ingredients: ["100 ml bodzaszörp", "1 citrom leve"] },
  { keywords: ["dió", "diós", "walnut"], ingredients: ["100 g dárált dió", "2 ek méz"] },
  { keywords: ["méz", "mézes"], ingredients: ["4 ek akácméz", "1 ek citromlé"] },
  { keywords: ["só", "sós karamell"], ingredients: ["1 tk fleur de sel", "150 g cukor (karamellhez)"] },
  { keywords: ["szeder", "szedres"], ingredients: ["350 g friss szeder", "2 ek citromlé"] },
  { keywords: ["barackpálinka", "pálinka", "rum", "baileys", "amaretto", "whisky", "prosecco"], ingredients: ["60 ml alkohol (ízlés szerint)", "1 ek cukor (az alkoholhoz)"] },
  { keywords: ["fehércsoki", "fehér csoki", "fehércsokoládé"], ingredients: ["150 g fehér csokoládé", "1 tk vanília"] },
  { keywords: ["tiramisu", "mascarpone"], ingredients: ["250 g mascarpone", "100 ml erős kávé", "2 ek marsala vagy rum"] },
  { keywords: ["joghurt", "joghurtos"], ingredients: ["400 g görög joghurt (10%)", "2 ek méz"] },
  { keywords: ["sajt", "sajtos", "cheesecake"], ingredients: ["200 g krémsajt", "100 ml tejföl"] },
  { keywords: ["sáfrány"], ingredients: ["0.5 g sáfrány", "2 ek meleg víz"] },
  { keywords: ["matcha"], ingredients: ["2 ek matcha por", "50 ml forró víz"] },
  { keywords: ["kurkuma"], ingredients: ["1 tk kurkuma", "1 tk gyömbér"] },
  { keywords: ["protein", "fehérje"], ingredients: ["40 g fehérjepor (vanília/csokoládé)", "200 ml tej vagy növényi ital"] },
  { keywords: ["keto"], ingredients: ["eritritol (ízlés szerint)", "200 ml teljes zsírtartalmú tejszín"] },
  { keywords: ["stevia", "stevias", "cukorbeteg", "diabetikus"], ingredients: ["15-20 csepp folyékony stevia", "2 ek eritritol"] },
  { keywords: ["gyerek", "gyerekeknek", "baba"], ingredients: ["cukor helyett banán vagy datolya", "1 tk vanília"] },
];

// ─── Base ingredient lists by category ──────────────────────────────────────
function getBaseIngredients(recipe: Recipe): string[] {
  const cat = recipe.category;
  const title = recipe.title.toLowerCase();
  const desc = recipe.description.toLowerCase();

  const isVegan = cat === "Vegán" || title.includes("vegán") || title.includes("vegan") || title.includes("növényi");
  const isDiabetic = cat === "Cukorbeteg" || cat === "Cukormentes" || title.includes("cukorbeteg") || title.includes("stevia") || title.includes("eritritol");
  const isKeto = cat === "Keto" || title.includes("keto");
  const isProtein = cat === "Protein" || title.includes("protein") || title.includes("fehérje");

  const sweetener = isDiabetic || isKeto
    ? ["40 g eritritol", "10-15 csepp folyékony stevia"]
    : isProtein
    ? ["30 g méz vagy eritritol"]
    : ["120-150 g cukor"];

  if (cat === "Sorbet" || title.includes("sorbet")) {
    return ["200 ml víz", ...sweetener, "2 ek citromlé", "csipet só"];
  }
  if (cat === "Granita" || title.includes("granita")) {
    return ["300 ml víz", ...sweetener, "2 ek citromlé", "friss menta (tálaláshoz)"];
  }
  if (cat === "Parfé" || title.includes("parfé")) {
    return ["4 tojássárgája", ...sweetener, "300 ml tejszín (35%)", "csipet só"];
  }
  if (isVegan) {
    return ["400 ml kókusz- vagy mandulatej", "150 ml kókusztejszín", ...sweetener, "1 ek kókuszolaj", "csipet só"];
  }
  if (cat === "Gelato" || title.includes("gelato")) {
    return ["500 ml teljes tej", "100 ml tejszín", "4 tojássárgája", ...sweetener, "csipet só"];
  }
  if (isProtein) {
    return ["300 ml tej vagy növényi ital", "200 g görög joghurt", ...sweetener, "1 ek kókuszolaj"];
  }
  // Default: classic cream base
  return ["500 ml tejszín (30-35%)", "250 ml teljes tej", "4 tojássárgája", ...sweetener, "csipet só"];
}

// ─── Steps by category and difficulty ────────────────────────────────────────
function getSteps(recipe: Recipe, flavorIngredients: string[]): string[] {
  const cat = recipe.category;
  const diff = recipe.difficulty;
  const title = recipe.title.toLowerCase();

  const isVegan = cat === "Vegán" || title.includes("vegán");
  const isNoChurn = diff === "Könnyű" && (cat === "Parfé" || title.includes("gép nélkül"));

  if (cat === "Sorbet" || title.includes("sorbet")) {
    return [
      "Készítsd el a cukorszirupot: forrald fel a vizet és a cukrot, 2-3 percig főzd, majd hűtsd szobahőmérsékletűre.",
      "Turmixold simára a gyümölcsöt (vagy facsard ki a levet), majd szűrd át egy szitán a magok és héj eltávolításához.",
      "Keverd össze a gyümölcspürét a sziruppal és a citromlével — kóstold meg, szükség esetén adj hozzá édesítőt.",
      "Öntsd fagylaltgépbe és dolgozd 20-25 percig kremesre; vagy töltsd sekély tepsibe, tedd a mélyhűtőbe és 30 percenként villa-forgasd meg 3-4 óráig.",
      "Tálalás előtt 5-10 perccel vedd ki a mélyhűtőből, hogy gömbölyíthető legyen. Díszítsd friss gyümölccsel.",
    ];
  }

  if (cat === "Granita" || title.includes("granita")) {
    return [
      "Főzd fel a vizet a cukorral, amíg teljesen feloldódik, majd hűtsd le.",
      "Keverd össze a szirupot a gyümölcslével és az ízesítőkkel.",
      "Öntsd sekély, fagyasztható tepsibe (max. 3 cm mély).",
      "Tedd a mélyhűtőbe. Minden 30 percben vedd elő és villa-forgasd/kapard fel a kristályos részeket.",
      "4-5 óra után kész a szemcsés, jékkristályos granita. Tálald mélyhűtőből kivett pohárban, friss mentával.",
    ];
  }

  if (cat === "Parfé" || title.includes("parfé")) {
    const easySteps = [
      "Verd kemény habbá a tejszínt, tedd hűtőbe.",
      "Keverd össze az ízesítőket (gyümölcs, csoki, stb.) a cukorral.",
      "Lazán forgasd össze a tejszínhabot az ízesítőkkel — ne keverd el teljesen, maradjanak márvány-erezetek.",
      "Töltsd hosszú kenyérformába (béleld sütőpapírral), fagyaszd legalább 6 órán át.",
      "Tálaláskor mártsd a formát 5 másodpercre langyos vízbe, borítsd ki és szeleteld.",
    ];
    const hardSteps = [
      "Verd fel a tojássárgákat a cukor felével fehéredésig, szalagos állagig.",
      "A cukor másik felével főzz 118°C-os cukorszirupot (cukorhőmérő szükséges).",
      "A forró szirupot vékony sugárban öntsd a tojássárgájához, folyamatosan keverve, amíg kihűl.",
      "Kemény habbá verde a tejszínt, és külön keverd az ízesítőket.",
      "Lazán forgasd össze a tojáshab alapot a tejszínhabbal és az ízesítőkkel.",
      "Töltsd formába, fagyaszd legalább 8 óráig.",
      "Tálaláskor 5 másodpercre merítsd a formát meleg vízbe, borítsd ki, szeleteld azonnal.",
    ];
    return diff === "Haladó" ? hardSteps : easySteps;
  }

  if (isVegan) {
    return [
      "Melegítsd fel a növényi tejet és a kókusztejszínt 80°C-ra. Ne forrald fel!",
      "Add hozzá az édesítőt és az ízesítőket (gyümölcs, vaníliaaroma stb.), keverd simára.",
      "Turmixold simára az egész keveréket, majd szűrd le ha szükséges.",
      "Hűtsd le teljesen (legalább 4 óra hűtőben), majd dolgozd le a fagylaltgépben 25-30 percig.",
      "Tedd mélyhűtőbe 2-4 óráig, amíg megfelelő állagú lesz. Tálalás előtt 10 perccel vedd ki.",
    ];
  }

  const baseSteps: string[] = [];

  if (diff === "Könnyű") {
    baseSteps.push(
      "Készítsd elő az összes hozzávalót: mérj ki, mosd meg, szükség esetén turmixold le a gyümölcsöt.",
      "Keverd össze az alapot: a tejet/tejszínt, az édesítőt és az ízesítőket simára.",
      "Ha szükséges, röviden melegítsd 70°C-ra (de ne forrald), majd hűtsd le teljesen.",
      "Öntsd fagylaltgépbe és dolgozd 25-30 percig krémesre; gépe nélkül: töltsd dobozba és 2 óránként forgasd meg.",
      "Fagyaszd legalább 2-4 óráig. Tálalás előtt 10 perccel vedd ki a mélyhűtőből."
    );
  } else if (diff === "Közepes") {
    baseSteps.push(
      "Melegítsd a tejet és a tejszínt a vanília/ízesítő összetevőkkel együtt 80°C-ra (ne forrald).",
      "Egy tálban keverd össze alaposan a tojássárgákat az édesítővel, amíg kissé fehéredik.",
      "Lassan, folyamatos keverés közben öntsd a meleg tejszínt a tojáskeverékhez (tempering).",
      "Öntsd vissza a lábosba, és közepes lángon, folyamatosan kevergetve főzd 82-84°C-ra — amíg a krém annyira besűrűsödik, hogy a fakanálra tapad.",
      "Szűrd le, hűtsd szobahőmérsékletre, majd tedd hűtőbe legalább 4 órára (legjobb éjjelre).",
      "Dolgozd le a fagylaltgépben 25-30 percig, majd fagyaszd mélyhűtőben 4 óráig."
    );
  } else {
    // Haladó
    baseSteps.push(
      "Melegítsd a tejet és tejszínt az ízesítő összetevőkkel (vanília, fűszer, gyümölcshéj) 82°C-ra, majd infúzionáld 15 percig.",
      "Keverd össze alaposan a tojássárgákat az édesítővel, amíg halvány és kissé besűrűsödik.",
      "Lassan adagold a meleg tejszínt a tojáshoz — először csak 2-3 evőkanállal, hogy a tojás ne ugorjon össze.",
      "Öntsd vissza a lábosba, és 82-84°C-ra főzd sűrűre, állandó keverés mellett. Szűrd le azonnal.",
      "Hűtsd jégfürdőben 20°C alá, majd hűtőbe tedd legalább 8 órára (érlelés).",
      "Fagylaltgépben dolgozd 25-30 percig, közben add hozzá az esetleges darabos kiegészítőket.",
      "Tölts-mix-le a formába, fagyaszd 4-6 óráig. Tálalás előtt 10-15 percig temperálj szobahőn."
    );
  }

  return baseSteps;
}

// ─── Main export ─────────────────────────────────────────────────────────────
export function generateRecipeContent(recipe: Recipe): { ingredients: string[]; steps: string[] } {
  const title = recipe.title.toLowerCase();
  const desc = recipe.description.toLowerCase();

  // 1. Detect flavor-specific ingredients
  const flavorIngredients: string[] = [];
  for (const { keywords, ingredients } of FLAVOR_MAP) {
    if (keywords.some((kw) => title.includes(kw) || desc.includes(kw))) {
      flavorIngredients.push(...ingredients);
      if (flavorIngredients.length >= 4) break; // max 2 flavor groups
    }
  }

  // 2. Build base ingredients
  const base = getBaseIngredients(recipe);

  // 3. Merge: base + flavor additions (deduplicated)
  const combined = [...flavorIngredients, ...base];
  const seen = new Set<string>();
  const ingredients = combined.filter((ing) => {
    const key = ing.toLowerCase().replace(/\d+/g, "").trim();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  // 4. Steps
  const steps = getSteps(recipe, flavorIngredients);

  return { ingredients, steps };
}

// ─── SEO meta description generator ─────────────────────────────────────────

export function generateSEODescription(recipe: Recipe): string {
  // If already long enough, return as-is
  if (recipe.metaDescription && recipe.metaDescription.length >= 140) {
    return recipe.metaDescription;
  }

  const title = recipe.title;
  const cat = recipe.category;
  const diff = recipe.difficulty;
  const time = recipe.time;

  // Pick 1-2 top keywords (skip generic ones already in title)
  const genericKw = new Set(["fagylalt", "recept", "házi", "fagyi", "elkészítés"]);
  const topKw = recipe.keywords
    .filter((k) => !genericKw.has(k.toLowerCase()) && !title.toLowerCase().includes(k.toLowerCase().split(" ")[0]))
    .slice(0, 2)
    .join(", ");

  // Build a rich description aiming for 150-160 chars
  // Pattern: "[Title] recept lépésről-lépésre. [Cat] fagylalt, [diff] szintű, [time] alatt elkészíthető. [keywords/desc snippet]."
  const base = `${title} recept lépésről-lépésre. ${cat} fagylalt, ${diff.toLowerCase()} szintű, ${time} alatt elkészíthető.`;
  let desc = base;

  if (topKw) {
    desc = `${base} ${topKw.charAt(0).toUpperCase() + topKw.slice(1)}.`;
  }

  // If still short, append excerpt from description
  if (desc.length < 130 && recipe.description) {
    const excerpt = recipe.description.split("—")[0].trim().replace(/\.$/, "");
    const remaining = 158 - desc.length;
    if (remaining > 20) {
      desc = `${desc} ${excerpt.substring(0, remaining - 1)}.`;
    }
  }

  return desc.length > 160 ? desc.substring(0, 157) + "…" : desc;
}
