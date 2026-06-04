import { motion } from "framer-motion";
import { Link } from "wouter";
import { SEOHead } from "@/components/shared/SEOHead";
import { AdZone } from "@/components/shared/AdZone";
import { Button } from "@/components/ui/button";

const flavors = [
  {
    name: "Vanília", color: "bg-amber-50 border-amber-200", emoji: "🍦",
    description: "A fagylalt anyja. Bourbon vanília, crème brûlée, vajas karamell jegyek.",
    pairings: ["Csokoládé szósz", "Friss eper", "Pirított mogyoró"],
    slug: "vanilia", origin: "Mexikó",
    keywords: "vaníliás fagylalt, vanília fagyi, házi vanília fagylalt",
    seasonality: "Egész évben",
  },
  {
    name: "Csokoládé", color: "bg-amber-900/10 border-amber-900/20", emoji: "🍫",
    description: "Belga étcsokoládétól a fehér csokiig — a csokoládé minden formában csodálatos.",
    pairings: ["Pirított mandula", "Málna", "Sós karamell"],
    slug: "csokolade", origin: "Mexikó / Belgium",
    keywords: "csokis fagylalt, csokoládé fagyi, belga csokoládé",
    seasonality: "Egész évben",
  },
  {
    name: "Eper", color: "bg-red-50 border-red-200", emoji: "🍓",
    description: "Édes, savas és friss. Nyáron leszedett friss eperből a legjobb.",
    pairings: ["Fehér csokoládé", "Tejszínhab", "Bazsalikom"],
    slug: "eper", origin: "Magyarország",
    keywords: "epres fagylalt, eper fagyi, epersorbet",
    seasonality: "Május – Augusztus",
  },
  {
    name: "Pisztácia", color: "bg-green-50 border-green-200", emoji: "🌿",
    description: "Szicíliai módra — valódi Bronte-pisztáciával. Sós, diós és zseniálisan zöld.",
    pairings: ["Rózsa", "Fehér csokoládé", "Sáfrány"],
    slug: "pisztacia", origin: "Szicília, Olaszország",
    keywords: "pisztáciás fagylalt, pisztácia gelato, olasz pisztácia fagyi",
    seasonality: "Egész évben",
  },
  {
    name: "Citrom", color: "bg-yellow-50 border-yellow-200", emoji: "🍋",
    description: "Intenzíven savas, frissítő szicíliai granita vagy krémes lemon curd fagylalt.",
    pairings: ["Levendula", "Menta", "Mézeskalács"],
    slug: "citrom", origin: "Szicília",
    keywords: "citromos fagylalt, citrom sorbet, citrom granita recept",
    seasonality: "Egész évben",
  },
  {
    name: "Málna", color: "bg-pink-50 border-pink-200", emoji: "🫐",
    description: "Savas, élénkpiros, antioxidáns-bomba. Friss vagy mélyhűtött, mindig kiváló.",
    pairings: ["Fehér csokoládé", "Rózsa", "Menta"],
    slug: "malna", origin: "Magyarország",
    keywords: "málnás fagylalt, málna sorbet, málna fagyi recept",
    seasonality: "Június – Szeptember",
  },
  {
    name: "Karamell", color: "bg-orange-50 border-orange-200", emoji: "🍬",
    description: "Sós karamell, barna cukros karamell vagy égett karamell — mindegyik isteni.",
    pairings: ["Sós mogyoró", "Vajaskeksz", "Vanília"],
    slug: "karamell", origin: "Franciaország / Bretagne",
    keywords: "karamell fagylalt, sós karamell fagyi, karamelles recept",
    seasonality: "Egész évben",
  },
  {
    name: "Kókusz", color: "bg-cyan-50 border-cyan-200", emoji: "🥥",
    description: "Trópusi álom — vegánok és tejérzékenyek első választása. Gazdag és krémes.",
    pairings: ["Mangó", "Lime", "Passiógyümölcs"],
    slug: "kokusz", origin: "Délkelet-Ázsia / Karibi",
    keywords: "kókuszos fagylalt, kókusz fagyi, vegán kókusz fagylalt recept",
    seasonality: "Egész évben",
  },
  {
    name: "Mangó", color: "bg-orange-50 border-orange-200", emoji: "🥭",
    description: "Alfonsó mangóból a legjobb. Édes, selymes és tropikusan frissítő.",
    pairings: ["Kókusz", "Lime", "Chili"],
    slug: "mango", origin: "India / Mexikó",
    keywords: "mangós fagylalt, mangó sorbet, mangó fagyi recept",
    seasonality: "Egész évben",
  },
  {
    name: "Tiramisu", color: "bg-stone-50 border-stone-200", emoji: "☕",
    description: "Mascarpone, erős kávé, Kahlúa és savoiardi — az olasz desszert jeges változata.",
    pairings: ["Kakaó", "Amaretto", "Dió"],
    slug: "tiramisu", origin: "Treviso, Olaszország",
    keywords: "tiramisu fagylalt, kávés fagyi, mascarpone fagylalt recept",
    seasonality: "Egész évben",
  },
  {
    name: "Matcha", color: "bg-emerald-50 border-emerald-200", emoji: "🍵",
    description: "Japán ceremonial matcha — keserű-édes, intenzíven zöld és tele egészséges anyagokkal.",
    pairings: ["Fehér csokoládé", "Málna", "Szezám"],
    slug: "matcha", origin: "Japán",
    keywords: "matcha fagylalt, zöldtea fagyi, matcha gelato recept",
    seasonality: "Egész évben",
  },
  {
    name: "Levendula", color: "bg-purple-50 border-purple-200", emoji: "💜",
    description: "Provence-i levendulával — virágos, enyhe és kielégítően elegáns.",
    pairings: ["Méz", "Citrom", "Eper"],
    slug: "levendula", origin: "Provence, Franciaország",
    keywords: "levendulás fagylalt, levendula fagyi, provence fagylalt recept",
    seasonality: "Június – Augusztus",
  },
];

const flavorJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  name: "Fagylalt ízek – Teljes ízkalauzt | fagyi.com",
  description: "12 fagylalt íz részletes jellemzésével, párosítási tippjeivel és recept linkjeivel.",
  url: "https://fagyi.com/izek",
};

export default function Flavors() {
  return (
    <>
      <SEOHead
        title="Fagylalt Ízek – Teljes Ízkalauz | fagyi.com"
        description="12 fagylalt íz részletes bemutatása: vanília, csokoládé, eper, pisztácia, matcha és sok más. Párosítási tippek, eredetek és a legjobb receptek."
        keywords="fagylalt ízek, fagyi ízek, melyik fagylalt a legjobb, fagylalt kalauz, ízek párosítása, pisztácia fagylalt, vanília fagyi, karamell fagylalt"
        canonical="/izek"
        jsonLd={flavorJsonLd}
      />

      <div className="min-h-screen pt-24 pb-24 bg-background">
        {/* Header */}
        <div className="bg-gradient-to-br from-primary/5 to-secondary/5 py-20 mb-16 border-b border-border">
          <div className="container mx-auto px-4 text-center">
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-primary font-bold uppercase tracking-widest text-sm mb-3"
            >
              Kalauz a fagylalt ízek világában
            </motion.p>
            <motion.h1
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.05 }}
              className="text-4xl md:text-6xl font-serif font-bold mb-6"
            >
              Az <span className="text-primary italic">Ízek</span> Világa
            </motion.h1>
            <motion.p
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="text-lg text-muted-foreground max-w-2xl mx-auto"
            >
              Ismerd meg a legkedveltebb fagylalt ízeket — eredetüktől az ideális párosításokig. Minden ízhez megtalálod a legjobb receptünket is.
            </motion.p>
          </div>
        </div>

        <div className="container mx-auto px-4">
          <AdZone type="leaderboard" />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-12">
            {flavors.map((flavor, i) => (
              <motion.article
                key={flavor.slug}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ delay: i * 0.04 }}
                className={`rounded-3xl border-2 p-6 ${flavor.color} hover:shadow-xl transition-all duration-300`}
                data-testid={`flavor-card-${flavor.slug}`}
              >
                <div className="text-5xl mb-4" aria-hidden="true">{flavor.emoji}</div>
                <div className="flex items-start justify-between mb-3">
                  <h2 className="text-2xl font-serif font-bold">{flavor.name}</h2>
                  <span className="text-xs text-muted-foreground bg-white/60 px-2 py-1 rounded-full">{flavor.origin}</span>
                </div>
                <p className="text-muted-foreground mb-4 leading-relaxed">{flavor.description}</p>

                <div className="mb-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground mb-2">Legjobb párosítások</p>
                  <div className="flex flex-wrap gap-2">
                    {flavor.pairings.map((p) => (
                      <span key={p} className="text-xs bg-white/70 px-2 py-1 rounded-full">{p}</span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">
                    Szezon: <strong>{flavor.seasonality}</strong>
                  </span>
                  <Link href={`/receptek?kategoria=${encodeURIComponent(flavor.name)}`}>
                    <Button size="sm" variant="outline" className="rounded-full text-xs" data-testid={`btn-flavor-recipes-${flavor.slug}`}>
                      Receptek
                    </Button>
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>

          <div className="mt-16">
            <AdZone type="leaderboard" />
          </div>
        </div>
      </div>
    </>
  );
}
