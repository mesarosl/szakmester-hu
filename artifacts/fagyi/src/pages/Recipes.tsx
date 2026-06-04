import { useState, useMemo } from "react";
import { Link, useSearch } from "wouter";
import { motion } from "framer-motion";
import { recipes, recipeCategories } from "@/lib/data";
import type { Recipe } from "@/lib/data";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock, ChefHat, Play, Search, Users, Star } from "lucide-react";
import { AdZone } from "@/components/shared/AdZone";
import { SEOHead } from "@/components/shared/SEOHead";

const PAGE_SIZE = 12;
const totalRecipeCount = recipes.length;

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: `Fagylalt Receptek – ${totalRecipeCount} Házi Fagylalt Recept`,
  description: `${totalRecipeCount} részletes házi fagylalt recept: gelato, sorbet, parfé, granita, vegán, keto, diétás, gyerekeknek és cukorbeteg receptek lépésről-lépésre.`,
  url: "https://fagyi.com/receptek",
  publisher: { "@type": "Organization", name: "fagyi.com", url: "https://fagyi.com" },
};

type FlavorInfo = {
  ingredientEmoji: string;
  extraEmoji?: string;
  gradient: string;
  scoopColor: string;
  scoopColor2?: string;
};

function getFlavorInfo(recipe: Recipe): FlavorInfo {
  const combined = (recipe.title + " " + recipe.keywords.join(" ")).toLowerCase();

  if (combined.includes("eper") || combined.includes("szamóca") || combined.includes("strawberry"))
    return { ingredientEmoji: "🍓", gradient: "from-pink-200 via-rose-100 to-pink-50", scoopColor: "#f9a8d4", scoopColor2: "#fecdd3" };
  if (combined.includes("málna") || combined.includes("raspberry") || combined.includes("lampone"))
    return { ingredientEmoji: "🍇", gradient: "from-fuchsia-200 via-pink-100 to-rose-50", scoopColor: "#e879f9", scoopColor2: "#f0abfc" };
  if (combined.includes("csoki") || combined.includes("csokoládé") || combined.includes("chocolate") || combined.includes("cioccolato"))
    return { ingredientEmoji: "🍫", gradient: "from-amber-900/20 via-orange-100 to-amber-50", scoopColor: "#92400e", scoopColor2: "#b45309" };
  if (combined.includes("vanília") || combined.includes("vanilla") || combined.includes("fior di latte"))
    return { ingredientEmoji: "🌿", gradient: "from-yellow-100 via-amber-50 to-cream-50", scoopColor: "#fef3c7", scoopColor2: "#fde68a" };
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
    return { ingredientEmoji: "🍑", gradient: "from-orange-100 via-peach-100 to-amber-50", scoopColor: "#fed7aa", scoopColor2: "#fdba74" };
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
    return { ingredientEmoji: "💜", gradient: "from-violet-200 via-purple-100 to-lavender-50", scoopColor: "#c4b5fd", scoopColor2: "#ddd6fe" };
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
  if (combined.includes("körte") || combined.includes("birsalma") || combined.includes("naspolya"))
    return { ingredientEmoji: "🍐", gradient: "from-green-100 via-lime-50 to-yellow-50", scoopColor: "#86efac", scoopColor2: "#d9f99d" };
  if (combined.includes("füge") || combined.includes("fig") || combined.includes("fico"))
    return { ingredientEmoji: "🍈", gradient: "from-purple-100 via-violet-50 to-pink-50", scoopColor: "#d8b4fe", scoopColor2: "#e9d5ff" };
  if (combined.includes("narancs") || combined.includes("orange") || combined.includes("arancia") || combined.includes("mandarin"))
    return { ingredientEmoji: "🍊", gradient: "from-orange-200 via-amber-100 to-orange-50", scoopColor: "#fb923c", scoopColor2: "#fed7aa" };
  if (combined.includes("vérnarancs") || combined.includes("blood orange") || combined.includes("arancia rossa"))
    return { ingredientEmoji: "🍊", gradient: "from-red-200 via-orange-100 to-rose-50", scoopColor: "#f87171", scoopColor2: "#fb923c" };
  if (combined.includes("avokádó") || combined.includes("avocado"))
    return { ingredientEmoji: "🥑", gradient: "from-green-200 via-lime-100 to-emerald-50", scoopColor: "#4ade80", scoopColor2: "#86efac" };
  if (combined.includes("datolya") || combined.includes("date"))
    return { ingredientEmoji: "🌴", gradient: "from-amber-200 via-orange-100 to-yellow-50", scoopColor: "#d97706", scoopColor2: "#f59e0b" };
  if (combined.includes("cseresznye") || combined.includes("cherry"))
    return { ingredientEmoji: "🍒", gradient: "from-red-200 via-rose-100 to-pink-50", scoopColor: "#ef4444", scoopColor2: "#f87171" };
  if (combined.includes("meggy"))
    return { ingredientEmoji: "🍒", gradient: "from-red-300 via-red-100 to-rose-50", scoopColor: "#dc2626", scoopColor2: "#ef4444" };
  if (combined.includes("karamell") || combined.includes("caramel"))
    return { ingredientEmoji: "🍬", gradient: "from-amber-200 via-yellow-100 to-amber-50", scoopColor: "#d97706", scoopColor2: "#fbbf24" };
  if (combined.includes("tejkaramell") || combined.includes("dulce"))
    return { ingredientEmoji: "🍮", gradient: "from-amber-200 via-orange-100 to-yellow-50", scoopColor: "#b45309", scoopColor2: "#d97706" };
  if (combined.includes("mák") || combined.includes("poppy"))
    return { ingredientEmoji: "🌸", gradient: "from-slate-200 via-gray-100 to-slate-50", scoopColor: "#94a3b8", scoopColor2: "#cbd5e1" };
  if (combined.includes("túró") || combined.includes("ricotta") || combined.includes("mascarpone") || combined.includes("krémsajt"))
    return { ingredientEmoji: "🧀", gradient: "from-yellow-100 via-cream-50 to-amber-50", scoopColor: "#fef9c3", scoopColor2: "#fef3c7" };
  if (combined.includes("szarvasgomba") || combined.includes("truffle") || combined.includes("tartufo"))
    return { ingredientEmoji: "🍄", gradient: "from-stone-200 via-amber-100 to-stone-50", scoopColor: "#78716c", scoopColor2: "#a8a29e" };
  if (combined.includes("sáfrány") || combined.includes("saffron") || combined.includes("zafferano"))
    return { ingredientEmoji: "🌼", gradient: "from-yellow-200 via-amber-100 to-orange-50", scoopColor: "#fbbf24", scoopColor2: "#fde68a" };
  if (combined.includes("gyömbér") || combined.includes("ginger") || combined.includes("zenzero"))
    return { ingredientEmoji: "🫚", gradient: "from-amber-100 via-yellow-50 to-orange-50", scoopColor: "#fbbf24", scoopColor2: "#fde68a" };
  if (combined.includes("miso"))
    return { ingredientEmoji: "🍜", gradient: "from-amber-200 via-orange-100 to-yellow-50", scoopColor: "#d97706", scoopColor2: "#f59e0b" };
  if (combined.includes("szezám") || combined.includes("sesame") || combined.includes("sesamo") || combined.includes("tahini"))
    return { ingredientEmoji: "🌾", gradient: "from-slate-200 via-stone-100 to-gray-50", scoopColor: "#1c1917", scoopColor2: "#44403c" };
  if (combined.includes("lychee") || combined.includes("lichi") || combined.includes("licsi"))
    return { ingredientEmoji: "🍈", gradient: "from-pink-100 via-rose-50 to-fuchsia-50", scoopColor: "#fda4af", scoopColor2: "#fecdd3" };
  if (combined.includes("uborka") || combined.includes("cucumber"))
    return { ingredientEmoji: "🥒", gradient: "from-green-100 via-emerald-50 to-lime-50", scoopColor: "#86efac", scoopColor2: "#d9f99d" };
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
  if (combined.includes("sundae") || combined.includes("pohár"))
    return { ingredientEmoji: "🍨", gradient: "from-amber-100 via-yellow-50 to-cream-50", scoopColor: "#fde68a", scoopColor2: "#fef3c7" };
  if (combined.includes("tölcsér") || combined.includes("cone") || combined.includes("kúp"))
    return { ingredientEmoji: "🍦", gradient: "from-amber-100 via-orange-50 to-yellow-50", scoopColor: "#fbbf24", scoopColor2: "#fde68a" };
  if (combined.includes("parfé") || combined.includes("parfait"))
    return { ingredientEmoji: "🍮", gradient: "from-pink-100 via-rose-50 to-amber-50", scoopColor: "#fda4af", scoopColor2: "#fed7aa" };
  if (combined.includes("granita") || combined.includes("sorbet"))
    return { ingredientEmoji: "🧊", gradient: "from-sky-200 via-blue-100 to-cyan-50", scoopColor: "#7dd3fc", scoopColor2: "#bae6fd" };
  if (combined.includes("gelato"))
    return { ingredientEmoji: "🇮🇹", gradient: "from-green-100 via-white to-red-100", scoopColor: "#86efac", scoopColor2: "#fca5a5" };
  if (combined.includes("prémium") || combined.includes("luxus") || combined.includes("arany"))
    return { ingredientEmoji: "✨", gradient: "from-yellow-200 via-amber-100 to-orange-50", scoopColor: "#fbbf24", scoopColor2: "#f59e0b" };

  return { ingredientEmoji: "🍦", gradient: "from-pink-100 via-amber-50 to-yellow-50", scoopColor: "#fde68a", scoopColor2: "#fecdd3" };
}

function IceCreamConeIllustration({ scoopColor, scoopColor2 }: { scoopColor: string; scoopColor2?: string }) {
  const c2 = scoopColor2 || scoopColor;
  return (
    <svg viewBox="0 0 120 160" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
      <defs>
        <radialGradient id={`s1-${scoopColor.replace('#','')}`} cx="50%" cy="40%" r="55%">
          <stop offset="0%" stopColor={c2} />
          <stop offset="100%" stopColor={scoopColor} />
        </radialGradient>
        <radialGradient id={`s2-${scoopColor.replace('#','')}`} cx="50%" cy="40%" r="55%">
          <stop offset="0%" stopColor={c2} stopOpacity="0.9" />
          <stop offset="100%" stopColor={scoopColor} stopOpacity="0.85" />
        </radialGradient>
        <linearGradient id="cone-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#d97706" />
          <stop offset="50%" stopColor="#b45309" />
          <stop offset="100%" stopColor="#92400e" />
        </linearGradient>
        <filter id="scoop-shadow">
          <feDropShadow dx="0" dy="3" stdDeviation="3" floodOpacity="0.2" />
        </filter>
      </defs>

      {/* Cone body */}
      <polygon points="60,148 28,74 92,74" fill="url(#cone-grad)" />
      {/* Cone waffle lines */}
      <line x1="44" y1="74" x2="36" y2="148" stroke="#78350f" strokeWidth="1.2" opacity="0.5" />
      <line x1="52" y1="74" x2="46" y2="148" stroke="#78350f" strokeWidth="1.2" opacity="0.5" />
      <line x1="60" y1="74" x2="58" y2="148" stroke="#78350f" strokeWidth="1.2" opacity="0.5" />
      <line x1="68" y1="74" x2="72" y2="148" stroke="#78350f" strokeWidth="1.2" opacity="0.5" />
      <line x1="76" y1="74" x2="83" y2="148" stroke="#78350f" strokeWidth="1.2" opacity="0.5" />
      <line x1="32" y1="88" x2="88" y2="88" stroke="#78350f" strokeWidth="1.2" opacity="0.4" />
      <line x1="30" y1="102" x2="90" y2="102" stroke="#78350f" strokeWidth="1.2" opacity="0.4" />
      <line x1="32" y1="116" x2="88" y2="116" stroke="#78350f" strokeWidth="1.2" opacity="0.3" />
      <line x1="37" y1="130" x2="83" y2="130" stroke="#78350f" strokeWidth="1.2" opacity="0.3" />

      {/* Second scoop (back) */}
      <ellipse cx="68" cy="62" rx="26" ry="24" fill={`url(#s2-${scoopColor.replace('#','')})`} filter="url(#scoop-shadow)" />
      <ellipse cx="68" cy="55" rx="12" ry="8" fill={c2} opacity="0.4" />

      {/* First scoop (front) */}
      <ellipse cx="52" cy="66" rx="28" ry="26" fill={`url(#s1-${scoopColor.replace('#','')})`} filter="url(#scoop-shadow)" />
      <ellipse cx="52" cy="58" rx="13" ry="9" fill={c2} opacity="0.5" />

      {/* Cone rim highlight */}
      <ellipse cx="60" cy="74" rx="32" ry="6" fill="#f59e0b" opacity="0.6" />
    </svg>
  );
}

export default function Recipes() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const initialCat = params.get("kategoria") || "Összes";

  const [activeCategory, setActiveCategory] = useState(initialCat);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    let list = recipes;
    if (activeCategory !== "Összes") {
      list = list.filter((r) => r.category === activeCategory);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          r.keywords.some((k) => k.includes(q))
      );
    }
    return list;
  }, [activeCategory, searchQuery]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <>
      <SEOHead
        title={`${totalRecipeCount} Házi Fagylalt Recept – Gelato, Sorbet, Keto, Diétás | fagyi.com`}
        description={`${totalRecipeCount} részletes házi fagylalt recept: klasszikus vaníliás, gelato, sorbet, parfé, granita, vegán, keto, diétás, cukorbeteg és gyerekeknek receptek. Lépésről-lépésre fotókkal.`}
        keywords="fagylalt recept, házi fagylalt, gelato recept, sorbet recept, keto fagylalt, diétás fagylalt, cukorbeteg fagylalt, gyerek fagylalt, tölcséres fagyi, sundae recept, alkoholos fagylalt, prémium fagyi"
        canonical="/receptek"
        jsonLd={organizationJsonLd}
      />

      <div className="min-h-screen bg-muted/10 pt-24 pb-24">
        {/* Header */}
        <div className="bg-white border-b border-border py-16 mb-12">
          <div className="container mx-auto px-4 text-center">
            <motion.p
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="text-primary font-bold tracking-widest uppercase text-sm mb-3"
            >
              Magyarország legnagyobb fagylalt recepttára
            </motion.p>
            <motion.h1
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.05 }}
              className="text-4xl md:text-6xl font-serif font-bold text-foreground mb-6"
            >
              <span className="text-primary italic">{totalRecipeCount}</span> Fagylalt Recept
            </motion.h1>
            <motion.p
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8"
            >
              Klasszikus vaníliástól az egzotikus perzsa sáfrányos gelatóig — minden ízlésnek és tudásszintnek.
            </motion.p>

            {/* Search */}
            <div className="relative max-w-md mx-auto">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Keress receptet..."
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
                className="w-full pl-10 pr-4 py-3 rounded-full border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
                data-testid="input-recipe-search"
                aria-label="Fagylalt recept keresés"
              />
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4">
          {/* Ad Zone Top */}
          <div className="mb-10">
            <AdZone type="leaderboard" />
          </div>

          {/* Category Filters */}
          <div className="flex flex-wrap gap-2 mb-10 justify-center" role="group" aria-label="Recept kategóriák">
            {recipeCategories.map((cat) => (
              <button
                key={cat}
                onClick={() => { setActiveCategory(cat); setPage(1); }}
                className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                  activeCategory === cat
                    ? "bg-primary text-white shadow-md"
                    : "bg-white border border-border text-foreground hover:border-primary hover:text-primary"
                }`}
                data-testid={`filter-${cat}`}
              >
                {cat}
              </button>
            ))}
          </div>

          <p className="text-muted-foreground text-sm mb-8 text-center">
            {filtered.length} recept találat
          </p>

          {/* Recipes Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {paginated.map((recipe, i) => {
              const flavor = getFlavorInfo(recipe);
              return (
                <motion.div
                  key={recipe.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                >
                  <Link href={`/receptek/${recipe.slug}`} data-testid={`card-recipe-${recipe.id}`}>
                    <Card className="overflow-hidden border-0 shadow-md hover:shadow-2xl transition-all duration-500 rounded-3xl bg-white group flex flex-col h-full cursor-pointer">

                      {/* Visual Area */}
                      <div className={`h-52 relative overflow-hidden bg-gradient-to-br ${flavor.gradient} flex flex-col items-center justify-between px-4 pt-4 pb-0`}>

                        {/* Badges row */}
                        <div className="w-full flex justify-between items-start z-10">
                          <span className="bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-full text-xs font-bold text-primary shadow-sm">
                            {recipe.difficulty}
                          </span>
                          <div className="flex gap-1.5">
                            <span className="bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-full text-xs font-semibold text-muted-foreground shadow-sm flex items-center gap-1">
                              <Clock className="w-3 h-3" /> {recipe.time}
                            </span>
                            {recipe.hasVideo && (
                              <span className="bg-primary/90 backdrop-blur-sm px-2 py-1 rounded-full text-xs font-bold text-white shadow-sm flex items-center gap-1">
                                <Play className="w-3 h-3 fill-white" /> Videó
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Ingredient emoji — big, centered */}
                        <div className="flex-1 flex items-center justify-center">
                          <span
                            className="select-none drop-shadow-md group-hover:scale-125 transition-transform duration-500"
                            style={{ fontSize: "3.5rem", lineHeight: 1 }}
                            aria-label={`${recipe.title} alapanyag`}
                          >
                            {flavor.ingredientEmoji}
                          </span>
                        </div>

                        {/* Ice cream cone illustration — bottom */}
                        <div className="w-24 h-24 -mb-2 drop-shadow-lg group-hover:-translate-y-1 transition-transform duration-500">
                          <IceCreamConeIllustration
                            scoopColor={flavor.scoopColor}
                            scoopColor2={flavor.scoopColor2}
                          />
                        </div>
                      </div>

                      <CardContent className="p-4 flex-1 flex flex-col">
                        <div className="flex items-center text-accent font-medium text-xs tracking-wider uppercase mb-2">
                          <ChefHat className="w-3 h-3 mr-1" /> {recipe.category}
                        </div>
                        <h2 className="text-base font-bold font-serif mb-1 text-foreground group-hover:text-primary transition-colors leading-snug line-clamp-2">
                          {recipe.title}
                        </h2>
                        <p className="text-xs text-muted-foreground line-clamp-2 mb-3 leading-relaxed">
                          {recipe.description}
                        </p>
                        <div className="mt-auto flex items-center gap-3 pt-2">
                          <span className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Users className="w-3 h-3" /> {recipe.servings} adag
                          </span>
                          <span className="flex items-center gap-1 text-xs text-amber-500">
                            <Star className="w-3 h-3 fill-amber-400" />
                            <Star className="w-3 h-3 fill-amber-400" />
                            <Star className="w-3 h-3 fill-amber-400" />
                            <Star className="w-3 h-3 fill-amber-400" />
                            <Star className="w-3 h-3 fill-amber-400/40" />
                          </span>
                        </div>
                        <Button
                          className="w-full mt-3 rounded-xl bg-foreground text-background hover:bg-primary font-bold transition-colors py-2 text-sm"
                          data-testid={`btn-recipe-detail-${recipe.id}`}
                          aria-label={`${recipe.title} recept megtekintése`}
                        >
                          Recept megtekintése
                        </Button>
                      </CardContent>
                    </Card>
                  </Link>
                </motion.div>
              );
            })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-12 flex-wrap">
              <Button
                variant="outline"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                data-testid="btn-prev-page"
              >
                Előző
              </Button>
              {Array.from({ length: Math.min(totalPages, 10) }, (_, i) => {
                const pageNum = page <= 5 ? i + 1 : page - 4 + i;
                if (pageNum < 1 || pageNum > totalPages) return null;
                return (
                  <button
                    key={pageNum}
                    onClick={() => setPage(pageNum)}
                    className={`w-9 h-9 rounded-full text-sm font-semibold transition-all ${
                      pageNum === page ? "bg-primary text-white" : "bg-white border border-border hover:border-primary"
                    }`}
                    data-testid={`btn-page-${pageNum}`}
                  >
                    {pageNum}
                  </button>
                );
              })}
              {totalPages > 10 && <span className="text-muted-foreground text-sm">… {totalPages}</span>}
              <Button
                variant="outline"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                data-testid="btn-next-page"
              >
                Következő
              </Button>
            </div>
          )}

          {/* Ad Zone Bottom */}
          <div className="mt-16">
            <AdZone type="leaderboard" />
          </div>
        </div>
      </div>
    </>
  );
}
