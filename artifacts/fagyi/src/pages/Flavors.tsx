import { motion } from "framer-motion";
import { Link } from "wouter";
import { SEOHead } from "@/components/shared/SEOHead";
import { AdZone } from "@/components/shared/AdZone";
import { ArrowRight } from "lucide-react";
import { PageHeroSlider } from "@/components/shared/PageHeroSlider";

const IMG = "/images/fagylalt_receptek_jegkrem_fagyi/";

const IZVILAG_SLIDES = [
  {
    image: `${IMG}vaniliasfagyi_jegkremvaniliabol_fagyi_hideg_desszert_fagyi.com.webp`,
    tag: "Kalauz",
    title: "Az Ízek Világa",
    subtitle: "Ismerd meg a legkedveltebb fagylalt ízeket — eredetüktől az ideális párosításokig",
    accent: "#f59e0b",
  },
  {
    image: `${IMG}csokoladefagyi_jegkremcsokoladebol_fagyi_hideg_desszert_fagyi.com.webp`,
    tag: "Csokoládé",
    title: "Az Örök Klasszikus",
    subtitle: "Belga étcsokoládétól a fehér csokiig — minden formában csodálatos és utánozhatatlan",
    accent: "#92400e",
  },
  {
    image: `${IMG}epresfagyi_jegkremeperbol_fagyi_hideg_desszert_fagyi.com.webp`,
    tag: "Eper",
    title: "A Nyár Legigazibb Íze",
    subtitle: "Édes, savas, friss — nyáron leszedett magyar eperből a legjobb. Gyümölcsös tökéletesség",
    accent: "#f43f5e",
  },
  {
    image: `${IMG}gelato_olaszfagylalt_jegkrem_hazikeszitesu_hideg_desszert_fagyi.com.webp`,
    tag: "Gelato",
    title: "Szicíliai Mesterség",
    subtitle: "Valódi Bronte-pisztáciával, kézzel — az olasz gelato 500 éves hagyománya vár rád",
    accent: "#16a34a",
  },
  {
    image: `${IMG}malnasfagyi_jegkremmalnabol_fagyi_hideg_desszert_fagyi.com.webp`,
    tag: "Bogyósok",
    title: "Erdő Gyümölcsei",
    subtitle: "Málna, szeder, áfonya — a természet legjobb nyáriízei fagylaltban is páratlanok",
    accent: "#db2777",
  },
];

const flavors = [
  {
    name: "Vanília",
    emoji: "🍦",
    image: "/images/fagylalt_receptek_jegkrem_fagyi/vaniliaiz_fagylalt_jegkrem_bourbon_hideg_desszert_fagyi.com.webp",
    searchQuery: "vanília",
    description: "A fagylalt anyja. Bourbon vanília, crème brûlée, vajas karamell jegyek.",
    pairings: ["Csokoládé szósz", "Friss eper", "Pirított mogyoró"],
    slug: "vanilia",
    origin: "Mexikó",
    seasonality: "Egész évben",
    accentColor: "from-amber-400/80 to-yellow-600/80",
    badgeColor: "bg-amber-100 text-amber-800",
  },
  {
    name: "Csokoládé",
    emoji: "🍫",
    image: "/images/fagylalt_receptek_jegkrem_fagyi/csokoladeiz_fagylalt_jegkrem_etcsokolade_hideg_desszert_fagyi.com.webp",
    searchQuery: "csokoládé",
    description: "Belga étcsokoládétól a fehér csokiig — a csokoládé minden formában csodálatos.",
    pairings: ["Pirított mandula", "Málna", "Sós karamell"],
    slug: "csokolade",
    origin: "Mexikó / Belgium",
    seasonality: "Egész évben",
    accentColor: "from-amber-900/80 to-stone-800/80",
    badgeColor: "bg-amber-100 text-amber-900",
  },
  {
    name: "Eper",
    emoji: "🍓",
    image: "/images/fagylalt_receptek_jegkrem_fagyi/eperiz_fagylalt_jegkrem_friss_eper_hideg_desszert_fagyi.com.webp",
    searchQuery: "eper",
    description: "Édes, savas és friss. Nyáron leszedett friss eperből a legjobb.",
    pairings: ["Fehér csokoládé", "Tejszínhab", "Bazsalikom"],
    slug: "eper",
    origin: "Magyarország",
    seasonality: "Május – Augusztus",
    accentColor: "from-rose-500/80 to-red-700/80",
    badgeColor: "bg-red-100 text-red-800",
  },
  {
    name: "Pisztácia",
    emoji: "🌿",
    image: "/images/fagylalt_receptek_jegkrem_fagyi/pisztaciaiz_fagylalt_jegkrem_olasz_hideg_desszert_fagyi.com.webp",
    searchQuery: "pisztácia",
    description: "Szicíliai módra — valódi Bronte-pisztáciával. Sós, diós és zseniálisan zöld.",
    pairings: ["Rózsa", "Fehér csokoládé", "Sáfrány"],
    slug: "pisztacia",
    origin: "Szicília, Olaszország",
    seasonality: "Egész évben",
    accentColor: "from-green-600/80 to-emerald-800/80",
    badgeColor: "bg-green-100 text-green-800",
  },
  {
    name: "Citrom",
    emoji: "🍋",
    image: "/images/fagylalt_receptek_jegkrem_fagyi/citromiz_fagylalt_jegkrem_citrusos_frissito_hideg_desszert_fagyi.com.webp",
    searchQuery: "citrom",
    description: "Intenzíven savas, frissítő szicíliai granita vagy krémes lemon curd fagylalt.",
    pairings: ["Levendula", "Menta", "Mézeskalács"],
    slug: "citrom",
    origin: "Szicília",
    seasonality: "Egész évben",
    accentColor: "from-yellow-400/80 to-lime-600/80",
    badgeColor: "bg-yellow-100 text-yellow-800",
  },
  {
    name: "Málna",
    emoji: "🫐",
    image: "/images/fagylalt_receptek_jegkrem_fagyi/malnaiz_fagylalt_jegkrem_bogyos_hideg_desszert_fagyi.com.webp",
    searchQuery: "málna",
    description: "Savas, élénkpiros, antioxidáns-bomba. Friss vagy mélyhűtött, mindig kiváló.",
    pairings: ["Fehér csokoládé", "Rózsa", "Menta"],
    slug: "malna",
    origin: "Magyarország",
    seasonality: "Június – Szeptember",
    accentColor: "from-fuchsia-500/80 to-rose-700/80",
    badgeColor: "bg-pink-100 text-pink-800",
  },
  {
    name: "Karamell",
    emoji: "🍬",
    image: "/images/fagylalt_receptek_jegkrem_fagyi/karamelliz_fagylalt_jegkrem_karamellos_hideg_desszert_fagyi.com.webp",
    searchQuery: "karamell",
    description: "Sós karamell, barna cukros karamell vagy égett karamell — mindegyik isteni.",
    pairings: ["Sós mogyoró", "Vajaskeksz", "Vanília"],
    slug: "karamell",
    origin: "Franciaország / Bretagne",
    seasonality: "Egész évben",
    accentColor: "from-orange-500/80 to-amber-700/80",
    badgeColor: "bg-orange-100 text-orange-800",
  },
  {
    name: "Kókusz",
    emoji: "🥥",
    image: "/images/fagylalt_receptek_jegkrem_fagyi/kokusziz_fagylalt_jegkrem_tropikus_hideg_desszert_fagyi.com.webp",
    searchQuery: "kókusz",
    description: "Trópusi álom — vegánok és tejérzékenyek első választása. Gazdag és krémes.",
    pairings: ["Mangó", "Lime", "Passiógyümölcs"],
    slug: "kokusz",
    origin: "Délkelet-Ázsia / Karibi",
    seasonality: "Egész évben",
    accentColor: "from-cyan-400/80 to-sky-600/80",
    badgeColor: "bg-cyan-100 text-cyan-800",
  },
  {
    name: "Mangó",
    emoji: "🥭",
    image: "/images/fagylalt_receptek_jegkrem_fagyi/mangoiz_fagylalt_jegkrem_tropikus_hideg_desszert_fagyi.com.webp",
    searchQuery: "mangó",
    description: "Alfonsó mangóból a legjobb. Édes, selymes és tropikusan frissítő.",
    pairings: ["Kókusz", "Lime", "Chili"],
    slug: "mango",
    origin: "India / Mexikó",
    seasonality: "Egész évben",
    accentColor: "from-orange-400/80 to-yellow-600/80",
    badgeColor: "bg-orange-100 text-orange-800",
  },
  {
    name: "Tiramisu",
    emoji: "☕",
    image: "/images/fagylalt_receptek_jegkrem_fagyi/tiramisuiz_fagylalt_jegkrem_olasz_hideg_desszert_fagyi.com.webp",
    searchQuery: "tiramisu",
    description: "Mascarpone, erős kávé, Kahlúa és savoiardi — az olasz desszert jeges változata.",
    pairings: ["Kakaó", "Amaretto", "Dió"],
    slug: "tiramisu",
    origin: "Treviso, Olaszország",
    seasonality: "Egész évben",
    accentColor: "from-stone-600/80 to-amber-900/80",
    badgeColor: "bg-stone-100 text-stone-800",
  },
  {
    name: "Matcha",
    emoji: "🍵",
    image: "/images/fagylalt_receptek_jegkrem_fagyi/matchaiz_fagylalt_jegkrem_japan_zoldtea_hideg_desszert_fagyi.com.webp",
    searchQuery: "matcha",
    description: "Japán ceremonial matcha — keserű-édes, intenzíven zöld és tele egészséges anyagokkal.",
    pairings: ["Fehér csokoládé", "Málna", "Szezám"],
    slug: "matcha",
    origin: "Japán",
    seasonality: "Egész évben",
    accentColor: "from-emerald-500/80 to-green-800/80",
    badgeColor: "bg-emerald-100 text-emerald-800",
  },
  {
    name: "Levendula",
    emoji: "💜",
    image: "/images/fagylalt_receptek_jegkrem_fagyi/levendulaiz_fagylalt_jegkrem_provence_hideg_desszert_fagyi.com.webp",
    searchQuery: "levendula",
    description: "Provence-i levendulával — virágos, enyhe és kielégítően elegáns.",
    pairings: ["Méz", "Citrom", "Eper"],
    slug: "levendula",
    origin: "Provence, Franciaország",
    seasonality: "Június – Augusztus",
    accentColor: "from-violet-500/80 to-purple-800/80",
    badgeColor: "bg-purple-100 text-purple-800",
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

      <div className="min-h-screen pb-24 bg-background">
        <PageHeroSlider slides={IZVILAG_SLIDES} />

        <div className="container mx-auto px-4 pt-16">
          <AdZone type="leaderboard" />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-12">
            {flavors.map((flavor, i) => (
              <motion.article
                key={flavor.slug}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ delay: i * 0.04 }}
                data-testid={`flavor-card-${flavor.slug}`}
              >
                <Link
                  href={`/receptek?q=${encodeURIComponent(flavor.searchQuery)}`}
                  className="block rounded-3xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-500 group cursor-pointer"
                  aria-label={`${flavor.name} ízű fagylalt receptek megtekintése`}
                >
                  {/* Image header */}
                  <div className="relative h-52 overflow-hidden">
                    <img
                      src={flavor.image}
                      alt={`${flavor.name} fagylalt gombóc a főbb alapanyaggal`}
                      className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
                      loading="lazy"
                      width={600}
                      height={400}
                    />
                    {/* Dark gradient overlay */}
                    <div className={`absolute inset-0 bg-gradient-to-t ${flavor.accentColor} opacity-50 group-hover:opacity-40 transition-opacity duration-500`} />

                    {/* Big emoji icon — top left */}
                    <div className="absolute top-4 left-4 text-4xl drop-shadow-lg select-none group-hover:scale-110 transition-transform duration-300">
                      {flavor.emoji}
                    </div>

                    {/* Origin badge — top right */}
                    <span className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm text-xs font-semibold px-2.5 py-1 rounded-full text-muted-foreground shadow-sm">
                      {flavor.origin}
                    </span>

                    {/* Name overlay at bottom */}
                    <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/70 to-transparent">
                      <h2 className="text-white text-2xl font-serif font-bold drop-shadow">{flavor.name}</h2>
                      <p className="text-white/70 text-xs mt-0.5">{flavor.seasonality}</p>
                    </div>
                  </div>

                  {/* Card body */}
                  <div className="bg-white p-5">
                    <p className="text-muted-foreground text-sm leading-relaxed mb-4">
                      {flavor.description}
                    </p>

                    <div className="mb-4">
                      <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground mb-2">Legjobb párosítások</p>
                      <div className="flex flex-wrap gap-1.5">
                        {flavor.pairings.map((p) => (
                          <span key={p} className={`text-xs px-2.5 py-1 rounded-full font-medium ${flavor.badgeColor}`}>
                            {p}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-border">
                      <span className="text-xs text-muted-foreground font-medium">
                        Receptek megtekintése
                      </span>
                      <span className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary transition-colors duration-300">
                        <ArrowRight className="w-4 h-4 text-primary group-hover:text-white transition-colors duration-300" />
                      </span>
                    </div>
                  </div>
                </Link>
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
