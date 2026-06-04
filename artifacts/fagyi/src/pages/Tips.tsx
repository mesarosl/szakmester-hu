import { motion } from "framer-motion";
import { SEOHead } from "@/components/shared/SEOHead";
import { AdZone } from "@/components/shared/AdZone";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

const tips = [
  {
    id: 1,
    title: "A tökéletes krémes alap titka: Crème Anglaise",
    category: "Technika",
    readTime: "5 perc",
    description: "A legtöbb krémes fagylalt alapja a tojásos főzött krém. Megtanítjuk lépésről-lépésre, hogyan főzd le 82°C-ra anélkül, hogy megzabálnád a tojásokat.",
    tips: [
      "Mindig mérj hőmérővel — a 82°C az arany középút",
      "Ha nincs hőmérőd: a krém akkor kész, ha befedi a kanál hátát",
      "Mindig szűrd le a kész krémet — eltávolítja a koagulált tojást",
      "Hűtsd le jégfürdőben, hogy ne melegedjen tovább",
    ],
    image: "/images/recipe-1.png",
  },
  {
    id: 2,
    title: "Fagylaltgép nélkül is krémes: 3 módszer",
    category: "Gép nélkül",
    readTime: "7 perc",
    description: "Nincs fagylaltgéped? Nem baj! Háromféle módszerrel is készíthetsz otthon krémes fagyit anélkül, hogy jégkristályossá válna.",
    tips: [
      "Parfé technika: a felvert tojás és tejszín nem kristályosodik",
      "2 óránkénti felkeverés mélyhűtőben — fárasztó, de működik",
      "Konyhai robotgépben simára turmixolt banán — 1 hozzávalóból kész",
      "Sűrített tejből felvert krémes alap — szuper egyszerű",
    ],
    image: "/images/recipe-8.png",
  },
  {
    id: 3,
    title: "Miért lett jégkristályos a fagyid? Okok és megoldások",
    category: "Hibakeresés",
    readTime: "4 perc",
    description: "A jégkristályos fagylalt a legtöbb kezdő problémája. Néhány egyszerű trükkel megelőzhető — és ha már megtörtént, megmenthető.",
    tips: [
      "Hűtsd le az alapot teljesen mielőtt fagylaltozod",
      "Cukor, alkohol és glükóz alacsonyabb fagypontot adnak",
      "A fagylalt miután megdermed, tárolj fóliával lefedve",
      "Ha kristályos lett: olvaszd fel kicsit és merd le újra gépben",
    ],
    image: "/images/recipe-5.png",
  },
  {
    id: 4,
    title: "Szezonális gyümölcsök: mikor melyiket?",
    category: "Alapanyagok",
    readTime: "6 perc",
    description: "A legjobb fagylalt a legjobb alapanyagból készül. Megtanítjuk, mikor érdemes melyik gyümölcsöt begyűjteni — és hogyan konzerváld télire.",
    tips: [
      "Eper: május-június csúcs, utána fagyasztva is kiváló",
      "Barack: július-augusztus, érésnél legízletesebb",
      "Málna: június-szeptember, fagyaszthatóak kiválóan",
      "Szilva: augusztus-szeptember, sütőben karamellizálandó",
    ],
    image: "/images/recipe-9.png",
  },
  {
    id: 5,
    title: "Cukor szerepe és helyettesítői: édes tudás",
    category: "Alapanyagok",
    readTime: "8 perc",
    description: "A cukor nem csak édesít — csökkenti a fagypontot és adja a krémes textúrát. Ismerd meg az egyes cukorféléket és egészséges helyettesítőiket.",
    tips: [
      "Glükózszirup: rugalmasabbá teszi a fagyit, csökkenti a kristályosodást",
      "Juharcukor: karamelles mellékízt ad és kiválóan működik",
      "Méz: természetes, de erős ízű — 30%-al kevesebbet adj mint a kristálycukorból",
      "Eritritol: 1:1 cukor arányban, fagypontot viszont kevésbé csökkenti",
    ],
    image: "/images/recipe-7.png",
  },
  {
    id: 6,
    title: "Hogyan díszítsd profiként a fagyidat?",
    category: "Prezentáció",
    readTime: "5 perc",
    description: "A szem is eszik! Megtanítjuk a profi fagylaltosok trükkjeit: honnan gombócolj, hogyan díszíts és hogyan fényképezz instagramra méltó fagyit.",
    tips: [
      "Meleg vízbe mártott gombócolóval mindig tökéletes a gombóc",
      "Friss gyümölcsök és morzsák az utolsó pillanatban kerüljenek rá",
      "Természetes fények az ablak mellett — fagylalt fotózáshoz ideális",
      "Kontraszt: sötét tálban a pasztell fagylalt jobban érvényesül",
    ],
    image: "/images/recipe-4.png",
  },
  {
    id: 7,
    title: "Vegán és laktózmentes fagylalt: nem kell lemondani!",
    category: "Diéta",
    readTime: "6 perc",
    description: "Tejérzékeny vagy vegán vagy? Bemutatjuk a legjobb tejhelyettesítőket és azok viselkedését fagyiban.",
    tips: [
      "Kókusztej: a leggazdagabb, legkrémesebb tej alternatíva",
      "Cashew tej: neurálisan ízletes, bármi ízesíthető",
      "Mandulattej: alacsonyabb zsírtartalom, vékonyabb állag",
      "Zabtej: édes mellékíz, kiváló sorbethez",
    ],
    image: "/images/recipe-8.png",
  },
  {
    id: 8,
    title: "Az 5 legjobb ízpárosítás a fagylaltban",
    category: "Ízesítés",
    readTime: "4 perc",
    description: "Néhány klasszikus párosítás annyira tökéletes, hogy nem szabad módosítani. Bemutatjuk a top 5-öt és azt is, miért működnek.",
    tips: [
      "Csokoládé + málna: savas és keserű tökéletes egyensúlya",
      "Vanília + karamell: az alapok mesterpárosítása",
      "Citrom + levendula: provence-i elegancia",
      "Pisztácia + rózsa: perzsa ihletésű luxus",
      "Eper + bazsalikom: friss és meglepő, de imádni fogod",
    ],
    image: "/images/recipe-2.png",
  },
  {
    id: 9,
    title: "Hogyan tárold a házi fagyidat?",
    category: "Tárolás",
    readTime: "3 perc",
    description: "A házi fagylalt gyorsabban kristályosodik mint a bolti. Néhány egyszerű módszerrel megelőzheted és hetekig élvezheted.",
    tips: [
      "Tárold légmentesen záródó dobozban — az oxigén kristályosít",
      "Tegyen egyenes fóliát a fagylalt felszínére a dobozban",
      "-18°C ideális; a hőmérséklet-ingadozás rontja a textúrát",
      "Legjobb a fogyasztást legtöbb 2 héten belül befejezni",
    ],
    image: "/images/recipe-3.png",
  },
];

const tipsJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  name: "Fagylalt Tippek & Trükkök | fagyi.com",
  description: "Profi fagylalt készítési tippek: textúra, technika, alapanyagok, tárolás és díszítés. Minden amit tudni kell a tökéletes házi fagylalthoz.",
  url: "https://fagyi.com/tippek",
};

export default function Tips() {
  return (
    <>
      <SEOHead
        title="Fagylalt Tippek & Trükkök – Hogyan Csináljunk Házi Fagyit | fagyi.com"
        description="Profi fagylalt készítési tippek és trükkök: textúra, krémesség, gép nélküli módszerek, ízpárosítás, tárolás. Minden amit tudni kell a tökéletes házi fagylalthoz."
        keywords="fagylalt tippek, házi fagylalt trükkök, hogyan csináljak fagylaltot, fagyi technika, krémes fagylalt tipp, fagylalt hibák, fagyi gép nélkül tipp"
        canonical="/tippek"
        jsonLd={tipsJsonLd}
      />

      <div className="min-h-screen pt-24 pb-24 bg-background">
        {/* Header */}
        <div className="bg-gradient-to-br from-secondary/5 to-primary/5 py-20 mb-16 border-b border-border">
          <div className="container mx-auto px-4 text-center">
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-primary font-bold uppercase tracking-widest text-sm mb-3"
            >
              Profik titkos fegyverei
            </motion.p>
            <motion.h1
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.05 }}
              className="text-4xl md:text-6xl font-serif font-bold mb-6"
            >
              Tippek &amp; <span className="text-primary italic">Trükkök</span>
            </motion.h1>
            <motion.p
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="text-lg text-muted-foreground max-w-2xl mx-auto"
            >
              A különbség a jó és a tökéletes fagylalt között néhány egyszerű trükk. Tanulj a profiktól.
            </motion.p>
          </div>
        </div>

        <div className="container mx-auto px-4">
          <AdZone type="leaderboard" />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-12">
            {tips.map((tip, i) => (
              <motion.article
                key={tip.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ delay: i * 0.06 }}
                className="bg-white rounded-3xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden"
                data-testid={`tip-card-${tip.id}`}
              >
                <div className="h-44 overflow-hidden relative">
                  <img
                    src={tip.image}
                    alt={`${tip.title} – fagylalt tipp`}
                    className="w-full h-full object-cover"
                    loading="lazy"
                    width={400}
                    height={250}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                  <span className="absolute top-3 left-3 bg-primary text-white text-xs font-bold px-3 py-1 rounded-full">
                    {tip.category}
                  </span>
                  <span className="absolute bottom-3 right-3 text-white text-xs bg-black/40 px-2 py-1 rounded-full">
                    {tip.readTime} olvasás
                  </span>
                </div>
                <div className="p-6">
                  <h2 className="text-xl font-serif font-bold mb-3 leading-tight">{tip.title}</h2>
                  <p className="text-muted-foreground text-sm leading-relaxed mb-4">{tip.description}</p>
                  <ul className="space-y-2 mb-5">
                    {tip.tips.map((t, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm">
                        <span className="w-4 h-4 rounded-full bg-primary/20 text-primary text-xs flex items-center justify-center flex-shrink-0 mt-0.5 font-bold">
                          {idx + 1}
                        </span>
                        <span className="text-foreground">{t}</span>
                      </li>
                    ))}
                  </ul>
                  <Link href="/receptek">
                    <Button variant="outline" className="w-full rounded-xl" data-testid={`btn-tip-recipes-${tip.id}`}>
                      Receptek megtekintése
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
