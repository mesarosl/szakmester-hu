import type { Recipe } from "@/lib/data";

export type FlavorInfo = {
  ingredientEmoji: string;
  gradient: string;
  scoopColor: string;
  scoopColor2?: string;
};

const AI_IMAGES: Array<{ keys: string[]; path: string }> = [
  { keys: ["eper", "szamóca", "strawberry"], path: "/images/ai/eper.png" },
  { keys: ["csoki", "csokoládé", "chocolate", "cioccolato"], path: "/images/ai/csoki.png" },
  { keys: ["vanília", "vanilla", "fior di latte"], path: "/images/ai/vanilia.png" },
  { keys: ["pisztácia", "pistachio", "pistacchio"], path: "/images/ai/pisztacia.png" },
  { keys: ["mangó", "mango"], path: "/images/ai/mango.png" },
  { keys: ["citrom", "lemon", "limone", "lime"], path: "/images/ai/citrom.png" },
  { keys: ["kókusz", "coconut", "cocco"], path: "/images/ai/kokusz.png" },
  { keys: ["mogyoró", "hazelnut", "nocciola", "dió", "walnut"], path: "/images/ai/mogyoro.png" },
  { keys: ["kávé", "espresso", "coffee", "tiramisu", "kahlua"], path: "/images/ai/kave.png" },
  { keys: ["matcha", "zöldtea", "green tea"], path: "/images/ai/matcha.png" },
  { keys: ["karamell", "caramel", "dulce", "tejkaramell"], path: "/images/ai/karamell.png" },
  { keys: ["málna", "raspberry", "lampone"], path: "/images/ai/malna.png" },
  { keys: ["áfonya", "blueberry", "szeder", "blackberry"], path: "/images/ai/afonya.png" },
  { keys: ["őszibarack", "barackos", "sárgabarack", "pesca", "albicocca", "peach"], path: "/images/ai/oszibarack.png" },
  { keys: ["banán", "banana"], path: "/images/ai/banan.png" },
  { keys: ["cseresznye", "meggy", "cherry"], path: "/images/ai/cseresznye.png" },
  { keys: ["levendula", "lavender"], path: "/images/ai/levendula.png" },
  { keys: ["dinnye", "watermelon", "melon"], path: "/images/ai/dinnye.png" },
  { keys: ["menta", "mint"], path: "/images/ai/menta.png" },
];

const CATEGORY_IMAGES: Record<string, string> = {
  "Klasszikus Fagylalt": "/images/ai/cat-klasszikus.png",
  "Gelato": "/images/ai/cat-gelato.png",
  "Sorbet": "/images/ai/cat-sorbet.png",
  "Parfé": "/images/ai/cat-parfe.png",
  "Granita": "/images/ai/cat-granita.png",
  "Gyümölcs": "/images/ai/cat-gyumolcs.png",
  "Vegán": "/images/ai/cat-vegan.png",
  "Cukormentes": "/images/ai/cat-cukormentes.png",
  "Diétás": "/images/ai/cat-dietas.png",
  "Keto": "/images/ai/cat-keto.png",
  "Cukorbeteg": "/images/ai/cat-cukorbeteg.png",
  "Protein": "/images/ai/cat-protein.png",
  "Gyerekeknek": "/images/ai/cat-gyerekeknek.png",
  "Tölcséres": "/images/ai/cat-tolcseres.png",
  "Sundae": "/images/ai/cat-sundae.png",
  "Prémium": "/images/ai/cat-premium.png",
  "Alkoholos": "/images/ai/cat-alkoholos.png",
  "Különleges": "/images/ai/cat-kulonleges.png",
};

export function getRecipeImage(recipe: Recipe): string {
  const combined = (recipe.title + " " + recipe.keywords.join(" ")).toLowerCase();
  for (const entry of AI_IMAGES) {
    if (entry.keys.some((k) => combined.includes(k))) return entry.path;
  }
  return CATEGORY_IMAGES[recipe.category] ?? recipe.image;
}

export function getFlavorInfo(recipe: Recipe): FlavorInfo {
  const combined = (recipe.title + " " + recipe.keywords.join(" ")).toLowerCase();

  if (combined.includes("eper") || combined.includes("szamóca") || combined.includes("strawberry"))
    return { ingredientEmoji: "🍓", gradient: "from-pink-200 via-rose-100 to-pink-50", scoopColor: "#f9a8d4", scoopColor2: "#fecdd3" };
  if (combined.includes("málna") || combined.includes("raspberry") || combined.includes("lampone"))
    return { ingredientEmoji: "🍇", gradient: "from-fuchsia-200 via-pink-100 to-rose-50", scoopColor: "#e879f9", scoopColor2: "#f0abfc" };
  if (combined.includes("csoki") || combined.includes("csokoládé") || combined.includes("chocolate") || combined.includes("cioccolato"))
    return { ingredientEmoji: "🍫", gradient: "from-amber-900/20 via-orange-100 to-amber-50", scoopColor: "#92400e", scoopColor2: "#b45309" };
  if (combined.includes("vanília") || combined.includes("vanilla") || combined.includes("fior di latte"))
    return { ingredientEmoji: "🌿", gradient: "from-yellow-100 via-amber-50 to-yellow-50", scoopColor: "#fef3c7", scoopColor2: "#fde68a" };
  if (combined.includes("pisztácia") || combined.includes("pistachio") || combined.includes("pistacchio"))
    return { ingredientEmoji: "🥜", gradient: "from-green-200 via-emerald-100 to-green-50", scoopColor: "#86efac", scoopColor2: "#4ade80" };
  if (combined.includes("mangó") || combined.includes("mango"))
    return { ingredientEmoji: "🥭", gradient: "from-orange-200 via-amber-100 to-yellow-50", scoopColor: "#fb923c", scoopColor2: "#fdba74" };
  if (combined.includes("citrom") || combined.includes("lemon") || combined.includes("limone") || combined.includes("lime"))
    return { ingredientEmoji: "🍋", gradient: "from-yellow-200 via-lime-100 to-yellow-50", scoopColor: "#fef08a", scoopColor2: "#fde047" };
  if (combined.includes("kókusz") || combined.includes("coconut") || combined.includes("cocco"))
    return { ingredientEmoji: "🥥", gradient: "from-sky-100 via-blue-50 to-cyan-50", scoopColor: "#e0f2fe", scoopColor2: "#bae6fd" };
  if (combined.includes("banán") || combined.includes("banana"))
    return { ingredientEmoji: "🍌", gradient: "from-yellow-200 via-yellow-100 to-amber-50", scoopColor: "#fef08a", scoopColor2: "#fde047" };
  if (combined.includes("ananász") || combined.includes("pineapple") || combined.includes("ananas"))
    return { ingredientEmoji: "🍍", gradient: "from-yellow-300 via-lime-100 to-green-50", scoopColor: "#fde047", scoopColor2: "#a3e635" };
  if (combined.includes("őszibarack") || combined.includes("barackos") || combined.includes("sárgabarack") || combined.includes("pesca") || combined.includes("albicocca") || combined.includes("peach"))
    return { ingredientEmoji: "🍑", gradient: "from-orange-100 via-amber-50 to-orange-50", scoopColor: "#fed7aa", scoopColor2: "#fdba74" };
  if (combined.includes("alma") || combined.includes("apple"))
    return { ingredientEmoji: "🍎", gradient: "from-red-100 via-rose-50 to-pink-50", scoopColor: "#fca5a5", scoopColor2: "#f87171" };
  if (combined.includes("körte") || combined.includes("pear") || combined.includes("pera"))
    return { ingredientEmoji: "🍐", gradient: "from-lime-200 via-green-100 to-emerald-50", scoopColor: "#bbf7d0", scoopColor2: "#86efac" };
  if (combined.includes("szeder") || combined.includes("blackberry") || combined.includes("more"))
    return { ingredientEmoji: "🫐", gradient: "from-violet-200 via-purple-100 to-indigo-50", scoopColor: "#c4b5fd", scoopColor2: "#a78bfa" };
  if (combined.includes("áfonya") || combined.includes("blueberry"))
    return { ingredientEmoji: "🫐", gradient: "from-blue-200 via-indigo-100 to-blue-50", scoopColor: "#93c5fd", scoopColor2: "#60a5fa" };
  if (combined.includes("ribizli") || combined.includes("currant"))
    return { ingredientEmoji: "🍒", gradient: "from-red-200 via-rose-100 to-pink-50", scoopColor: "#fca5a5", scoopColor2: "#f87171" };
  if (combined.includes("dinnye") || combined.includes("watermelon") || combined.includes("melon"))
    return { ingredientEmoji: "🍉", gradient: "from-red-100 via-green-50 to-emerald-50", scoopColor: "#fca5a5", scoopColor2: "#bbf7d0" };
  if (combined.includes("gesztenye") || combined.includes("chestnut") || combined.includes("marron"))
    return { ingredientEmoji: "🌰", gradient: "from-amber-200 via-orange-100 to-amber-50", scoopColor: "#d97706", scoopColor2: "#b45309" };
  if (combined.includes("dió") || combined.includes("walnut") || combined.includes("mogyoró") || combined.includes("hazelnut") || combined.includes("nocciola"))
    return { ingredientEmoji: "🥜", gradient: "from-amber-200 via-yellow-100 to-amber-50", scoopColor: "#d97706", scoopColor2: "#fbbf24" };
  if (combined.includes("kávé") || combined.includes("espresso") || combined.includes("coffee") || combined.includes("tiramisu") || combined.includes("kahlua"))
    return { ingredientEmoji: "☕", gradient: "from-amber-900/20 via-stone-100 to-amber-50", scoopColor: "#78350f", scoopColor2: "#92400e" };
  if (combined.includes("matcha") || combined.includes("zöldtea") || combined.includes("green tea"))
    return { ingredientEmoji: "🍵", gradient: "from-green-300 via-emerald-100 to-green-50", scoopColor: "#4ade80", scoopColor2: "#86efac" };
  if (combined.includes("levendula") || combined.includes("lavender"))
    return { ingredientEmoji: "💜", gradient: "from-violet-200 via-purple-100 to-violet-50", scoopColor: "#c4b5fd", scoopColor2: "#ddd6fe" };
  if (combined.includes("rózsa") || combined.includes("rose"))
    return { ingredientEmoji: "🌹", gradient: "from-rose-200 via-pink-100 to-rose-50", scoopColor: "#fda4af", scoopColor2: "#fecdd3" };
  if (combined.includes("méz") || combined.includes("honey") || combined.includes("miele"))
    return { ingredientEmoji: "🍯", gradient: "from-yellow-200 via-amber-100 to-yellow-50", scoopColor: "#fbbf24", scoopColor2: "#fde68a" };
  if (combined.includes("sütőtök") || combined.includes("pumpkin"))
    return { ingredientEmoji: "🎃", gradient: "from-orange-200 via-amber-100 to-orange-50", scoopColor: "#fb923c", scoopColor2: "#fdba74" };
  if (combined.includes("fahéj") || combined.includes("cinnamon") || combined.includes("cannella"))
    return { ingredientEmoji: "🍂", gradient: "from-orange-200 via-amber-100 to-yellow-50", scoopColor: "#d97706", scoopColor2: "#f59e0b" };
  if (combined.includes("passió") || combined.includes("marakuja") || combined.includes("passion"))
    return { ingredientEmoji: "🌺", gradient: "from-orange-200 via-yellow-100 to-amber-50", scoopColor: "#fb923c", scoopColor2: "#fbbf24" };
  if (combined.includes("rum") || combined.includes("whisky") || combined.includes("bourbon") || combined.includes("alkohol") || combined.includes("pálinka") || combined.includes("limoncello"))
    return { ingredientEmoji: "🥃", gradient: "from-amber-200 via-orange-100 to-amber-50", scoopColor: "#b45309", scoopColor2: "#d97706" };
  if (combined.includes("hibiszkusz") || combined.includes("hibiscus"))
    return { ingredientEmoji: "🌸", gradient: "from-rose-200 via-pink-100 to-fuchsia-50", scoopColor: "#fb7185", scoopColor2: "#f43f5e" };
  if (combined.includes("szilva") || combined.includes("plum"))
    return { ingredientEmoji: "🍇", gradient: "from-purple-200 via-violet-100 to-purple-50", scoopColor: "#a855f7", scoopColor2: "#c084fc" };
  if (combined.includes("füge") || combined.includes("fig") || combined.includes("fico"))
    return { ingredientEmoji: "🍈", gradient: "from-purple-100 via-violet-50 to-pink-50", scoopColor: "#d8b4fe", scoopColor2: "#e9d5ff" };
  if (combined.includes("narancs") || combined.includes("orange") || combined.includes("arancia") || combined.includes("mandarin"))
    return { ingredientEmoji: "🍊", gradient: "from-orange-200 via-amber-100 to-orange-50", scoopColor: "#fb923c", scoopColor2: "#fed7aa" };
  if (combined.includes("avokádó") || combined.includes("avocado"))
    return { ingredientEmoji: "🥑", gradient: "from-green-200 via-lime-100 to-emerald-50", scoopColor: "#4ade80", scoopColor2: "#86efac" };
  if (combined.includes("cseresznye") || combined.includes("cherry"))
    return { ingredientEmoji: "🍒", gradient: "from-red-200 via-rose-100 to-pink-50", scoopColor: "#ef4444", scoopColor2: "#f87171" };
  if (combined.includes("meggy"))
    return { ingredientEmoji: "🍒", gradient: "from-red-300 via-red-100 to-rose-50", scoopColor: "#dc2626", scoopColor2: "#ef4444" };
  if (combined.includes("karamell") || combined.includes("caramel") || combined.includes("tejkaramell") || combined.includes("dulce"))
    return { ingredientEmoji: "🍮", gradient: "from-amber-200 via-yellow-100 to-amber-50", scoopColor: "#d97706", scoopColor2: "#fbbf24" };
  if (combined.includes("mák") || combined.includes("poppy"))
    return { ingredientEmoji: "🌸", gradient: "from-slate-200 via-gray-100 to-slate-50", scoopColor: "#94a3b8", scoopColor2: "#cbd5e1" };
  if (combined.includes("túró") || combined.includes("ricotta") || combined.includes("mascarpone"))
    return { ingredientEmoji: "🧀", gradient: "from-yellow-100 via-amber-50 to-yellow-50", scoopColor: "#fef9c3", scoopColor2: "#fef3c7" };
  if (combined.includes("sáfrány") || combined.includes("saffron") || combined.includes("zafferano"))
    return { ingredientEmoji: "🌼", gradient: "from-yellow-200 via-amber-100 to-orange-50", scoopColor: "#fbbf24", scoopColor2: "#fde68a" };
  if (combined.includes("gyömbér") || combined.includes("ginger") || combined.includes("zenzero"))
    return { ingredientEmoji: "🫚", gradient: "from-amber-100 via-yellow-50 to-orange-50", scoopColor: "#fbbf24", scoopColor2: "#fde68a" };
  if (combined.includes("szezám") || combined.includes("sesame") || combined.includes("tahini"))
    return { ingredientEmoji: "🌾", gradient: "from-slate-200 via-stone-100 to-gray-50", scoopColor: "#44403c", scoopColor2: "#78716c" };
  if (combined.includes("bodza") || combined.includes("elderflower"))
    return { ingredientEmoji: "🌸", gradient: "from-violet-100 via-purple-50 to-pink-50", scoopColor: "#d8b4fe", scoopColor2: "#e9d5ff" };
  if (combined.includes("protein") || combined.includes("fehérje"))
    return { ingredientEmoji: "💪", gradient: "from-blue-200 via-indigo-100 to-sky-50", scoopColor: "#60a5fa", scoopColor2: "#93c5fd" };
  if (combined.includes("keto"))
    return { ingredientEmoji: "⚡", gradient: "from-green-200 via-teal-100 to-cyan-50", scoopColor: "#2dd4bf", scoopColor2: "#5eead4" };
  if (combined.includes("vegán") || combined.includes("vegan"))
    return { ingredientEmoji: "🌱", gradient: "from-emerald-200 via-green-100 to-teal-50", scoopColor: "#34d399", scoopColor2: "#6ee7b7" };
  if (combined.includes("diétás"))
    return { ingredientEmoji: "🥗", gradient: "from-lime-200 via-green-100 to-emerald-50", scoopColor: "#a3e635", scoopColor2: "#d9f99d" };
  if (combined.includes("cukorbeteg") || combined.includes("cukormentes"))
    return { ingredientEmoji: "💙", gradient: "from-sky-200 via-blue-100 to-cyan-50", scoopColor: "#38bdf8", scoopColor2: "#7dd3fc" };
  if (combined.includes("gyerek") || combined.includes("unicorn") || combined.includes("szivárvány"))
    return { ingredientEmoji: "🦄", gradient: "from-pink-200 via-purple-100 to-blue-50", scoopColor: "#f0abfc", scoopColor2: "#c4b5fd" };
  if (combined.includes("gelato"))
    return { ingredientEmoji: "🇮🇹", gradient: "from-green-100 via-white to-red-100", scoopColor: "#86efac", scoopColor2: "#fca5a5" };
  if (combined.includes("prémium") || combined.includes("luxus") || combined.includes("arany"))
    return { ingredientEmoji: "✨", gradient: "from-yellow-200 via-amber-100 to-orange-50", scoopColor: "#fbbf24", scoopColor2: "#f59e0b" };
  if (combined.includes("sorbet") || combined.includes("granita"))
    return { ingredientEmoji: "🧊", gradient: "from-sky-200 via-blue-100 to-cyan-50", scoopColor: "#7dd3fc", scoopColor2: "#bae6fd" };
  if (combined.includes("sundae") || combined.includes("parfé") || combined.includes("parfait"))
    return { ingredientEmoji: "🍨", gradient: "from-amber-100 via-yellow-50 to-pink-50", scoopColor: "#fde68a", scoopColor2: "#fda4af" };

  return { ingredientEmoji: "🍦", gradient: "from-pink-100 via-amber-50 to-yellow-50", scoopColor: "#fde68a", scoopColor2: "#fecdd3" };
}
