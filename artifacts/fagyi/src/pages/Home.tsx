import { useState, useEffect } from "react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, IceCream, MapPin, Clock, ArrowRight } from "lucide-react";
import { AdZone } from "@/components/shared/AdZone";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { recipes, stores } from "@/lib/data";
import { SEOHead } from "@/components/shared/SEOHead";
import { getRecipeImage } from "@/lib/flavorInfo";

const totalRecipeCount = recipes.length;

const homeJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  name: "fagyi.com – Magyarország Fagylalt Portálja",
  description: `${totalRecipeCount} házi fagylalt recept, fagyizók térképe, ízvilág kalauz és profi tippek. Fedezd fel Magyarország legnagyobb fagylalt oldalát.`,
  url: "https://fagyi.com",
  isPartOf: { "@type": "WebSite", name: "fagyi.com", url: "https://fagyi.com" },
};

const HERO_SLIDES = [
  { image: "/images/hero-1.png", title: "A nyár íze", subtitle: "Epres csoda ropogós tölcsérben" },
  { image: "/images/hero-2.png", title: "Krémes élvezet", subtitle: "Klasszikus vanília karamellel" },
  { image: "/images/hero-3.png", title: "Pisztácia mennyország", subtitle: "Olasz életérzés" },
  { image: "/images/hero-4.png", title: "Csokibomba", subtitle: "A csokoládé szerelmeseinek" },
  { image: "/images/hero-5.png", title: "Frissítő gyümölcs", subtitle: "Jégkrémpálcikán" },
  { image: "/images/hero-6.png", title: "Trópusi mangó", subtitle: "Selymes sorbet" },
];

export default function Home() {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <>
      <SEOHead
        title={`fagyi.com – Magyarország #1 Fagylalt Portálja | ${totalRecipeCount} Recept`}
        description={`Fedezd fel Magyarország legnagyobb fagylalt oldalát. ${totalRecipeCount} házi fagylalt recept: gelato, sorbet, parfé, keto, diétás, cukorbeteg, gyerekeknek receptek lépésről-lépésre. Fagyizók térképe és profi tippek.`}
        keywords="fagylalt recept, házi fagylalt, fagyi recept, gelato recept, sorbet recept, fagyizók Magyarország, házi fagyi, vanílias fagylalt, csokoládé fagylalt"
        canonical="/"
        jsonLd={homeJsonLd}
      />
    <div className="min-h-screen">
      {/* Hero Slider */}
      <section className="relative h-[80vh] min-h-[600px] w-full overflow-hidden bg-black">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2 }}
            className="absolute inset-0"
          >
            <img 
              src={HERO_SLIDES[currentSlide].image} 
              alt="Ice cream" 
              className="w-full h-full object-cover opacity-70"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          </motion.div>
        </AnimatePresence>

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
          <motion.h1 
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="text-5xl md:text-7xl lg:text-8xl font-serif font-bold text-white drop-shadow-lg mb-4"
          >
            A tökéletes <span className="text-primary italic">gombóc</span>
          </motion.h1>
          <motion.p 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className="text-lg md:text-2xl text-white/90 max-w-2xl font-light mb-8 drop-shadow-md"
          >
            Fedezd fel Magyarország legjobb fagyizóit és legfinomabb receptjeit egy helyen.
          </motion.p>
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.7, duration: 0.8 }}
            className="flex gap-4"
          >
            <Link href="/receptek">
              <Button size="lg" className="rounded-full text-lg px-8 py-6 bg-primary hover:bg-primary/90 text-white border-0 shadow-[0_0_40px_-10px_rgba(244,63,94,0.8)]" data-testid="btn-hero-recipes">
                Receptek <ChevronRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
            <Link href="/uzletek">
              <Button size="lg" variant="outline" className="rounded-full text-lg px-8 py-6 bg-white/10 backdrop-blur-md border-white/30 text-white hover:bg-white hover:text-black transition-all" data-testid="btn-hero-stores">
                Fagyizót keresek
              </Button>
            </Link>
          </motion.div>
        </div>
        
        {/* Slide Indicators */}
        <div className="absolute bottom-8 left-0 right-0 flex justify-center gap-3 z-20">
          {HERO_SLIDES.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentSlide(idx)}
              className={`w-3 h-3 rounded-full transition-all ${idx === currentSlide ? 'bg-primary scale-125' : 'bg-white/50 hover:bg-white/80'}`}
              data-testid={`btn-slide-${idx}`}
              aria-label={`Slide ${idx + 1}`}
            />
          ))}
        </div>
      </section>

      {/* Featured Recipes */}
      <section className="py-24 bg-background relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-4xl md:text-5xl font-serif font-bold text-foreground mb-4">Legjobb Receptek</h2>
              <p className="text-muted-foreground text-lg max-w-xl">Készíts kézműves fagylaltot otthon! Válogatott receptjeinkkel garantált a siker.</p>
            </div>
            <Link href="/receptek" className="hidden md:flex items-center text-primary font-bold hover:underline" data-testid="link-all-recipes">
              Összes recept <ChevronRight className="ml-1 w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {recipes.slice(0, 3).map((recipe, i) => (
              <motion.div 
                key={recipe.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ delay: i * 0.1, duration: 0.6 }}
              >
                <Card className="overflow-hidden border-0 shadow-lg group hover:shadow-xl transition-all duration-300 rounded-3xl bg-white">
                  <div className="h-64 overflow-hidden relative">
                    <img src={getRecipeImage(recipe)} alt={recipe.title} className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700" />
                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-primary">
                      {recipe.difficulty}
                    </div>
                  </div>
                  <CardContent className="p-6">
                    <h3 className="text-xl font-bold font-serif mb-2 group-hover:text-primary transition-colors">{recipe.title}</h3>
                    <div className="flex items-center text-muted-foreground text-sm mb-6">
                      <Clock className="w-4 h-4 mr-1" /> {recipe.time} elkészítés
                    </div>
                    <Button variant="outline" className="w-full rounded-full border-primary/20 text-primary hover:bg-primary hover:text-white" data-testid={`btn-recipe-${recipe.id}`}>
                      Mutasd a receptet
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
          
          <div className="mt-8 text-center md:hidden">
            <Link href="/receptek">
              <Button className="rounded-full px-8 bg-primary">Összes recept</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Ad Zone 1 */}
      <section className="bg-muted/30 py-8">
        <div className="container mx-auto px-4">
          <AdZone type="leaderboard" />
        </div>
      </section>

      {/* Flavor Grid & Sidebar Ad */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-4 flex flex-col lg:flex-row gap-16">
          <div className="flex-1">
            <h2 className="text-4xl md:text-5xl font-serif font-bold text-foreground mb-4">Ízvilág</h2>
            <p className="text-muted-foreground text-lg mb-10">Milyen kedved van ma? Válaszd ki a kedvencedet!</p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { name: "Vanília",   emoji: "🍦", image: "/images/fagylalt_receptek_jegkrem_fagyi/vaniliaiz_fagylalt_jegkrem_bourbon_hideg_desszert_fagyi.com.png",   q: "vanília",   accent: "from-amber-500/70 to-yellow-700/70" },
                { name: "Csokoládé",emoji: "🍫", image: "/images/fagylalt_receptek_jegkrem_fagyi/csokoladeiz_fagylalt_jegkrem_etcsokolade_hideg_desszert_fagyi.com.png", q: "csokoládé",  accent: "from-amber-900/80 to-stone-800/80" },
                { name: "Eper",      emoji: "🍓", image: "/images/fagylalt_receptek_jegkrem_fagyi/eperiz_fagylalt_jegkrem_friss_eper_hideg_desszert_fagyi.com.png",      q: "eper",       accent: "from-rose-500/70 to-red-700/70" },
                { name: "Pisztácia", emoji: "🌿", image: "/images/fagylalt_receptek_jegkrem_fagyi/pisztaciaiz_fagylalt_jegkrem_olasz_hideg_desszert_fagyi.com.png", q: "pisztácia",  accent: "from-green-600/70 to-emerald-800/70" },
                { name: "Citrom",    emoji: "🍋", image: "/images/fagylalt_receptek_jegkrem_fagyi/citromiz_fagylalt_jegkrem_citrusos_frissito_hideg_desszert_fagyi.com.png",    q: "citrom",     accent: "from-yellow-400/70 to-lime-600/70" },
                { name: "Málna",     emoji: "🫐", image: "/images/fagylalt_receptek_jegkrem_fagyi/malnaiz_fagylalt_jegkrem_bogyos_hideg_desszert_fagyi.com.png",     q: "málna",      accent: "from-fuchsia-500/70 to-rose-700/70" },
                { name: "Karamell",  emoji: "🍬", image: "/images/fagylalt_receptek_jegkrem_fagyi/karamelliz_fagylalt_jegkrem_karamellos_hideg_desszert_fagyi.com.png",  q: "karamell",   accent: "from-orange-500/70 to-amber-700/70" },
                { name: "Kókusz",    emoji: "🥥", image: "/images/fagylalt_receptek_jegkrem_fagyi/kokusziz_fagylalt_jegkrem_tropikus_hideg_desszert_fagyi.com.png",    q: "kókusz",     accent: "from-cyan-400/70 to-sky-600/70" },
              ].map((flavor, i) => (
                <motion.div
                  key={flavor.name}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Link
                    href={`/receptek?q=${encodeURIComponent(flavor.q)}`}
                    className="block aspect-square rounded-2xl overflow-hidden relative group cursor-pointer shadow-sm hover:shadow-xl transition-all duration-500"
                    aria-label={`${flavor.name} receptek`}
                  >
                    <img
                      src={flavor.image}
                      alt={flavor.name}
                      loading="lazy"
                      className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
                    />
                    <div className={`absolute inset-0 bg-gradient-to-t ${flavor.accent} opacity-50 group-hover:opacity-40 transition-opacity duration-500`} />
                    <div className="absolute top-2 left-2 text-xl drop-shadow-lg select-none group-hover:scale-125 transition-transform duration-300">
                      {flavor.emoji}
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/70 to-transparent">
                      <span className="text-white font-bold font-serif text-sm drop-shadow block">{flavor.name}</span>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>

            <div className="mt-8">
              <Link href="/izek" className="inline-flex items-center gap-2 text-primary font-bold hover:underline text-sm">
                Összes íz felfedezése <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
          
          <div className="lg:w-[300px] flex-shrink-0 flex items-center justify-center">
            <div className="sticky top-24">
              <AdZone type="rectangle" />
            </div>
          </div>
        </div>
      </section>

      {/* Shops Preview */}
      <section className="py-24 bg-secondary/10 relative">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-serif font-bold text-foreground mb-4">Kiemelt Üzleteink</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">Látogass el Magyarország legkiválóbb cukrászdáiba és fagyizóiba.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
            {stores.slice(0, 3).map((store, i) => (
              <motion.div
                key={store.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-white p-6 rounded-3xl shadow-sm hover:shadow-xl transition-all border border-border"
              >
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-xl font-bold font-serif">{store.name}</h3>
                  <div className="bg-accent/10 text-accent font-bold px-2 py-1 rounded text-sm flex items-center">
                    ★ {store.rating}
                  </div>
                </div>
                <p className="text-sm text-muted-foreground flex items-center mb-2">
                  <MapPin className="w-4 h-4 mr-1 text-primary" /> {store.address}
                </p>
                <p className="text-sm text-muted-foreground flex items-center mb-6">
                  <Clock className="w-4 h-4 mr-1 text-secondary" /> {store.hours}
                </p>
                <Link href="/uzletek">
                  <Button variant="ghost" className="w-full text-primary hover:bg-primary hover:text-white rounded-xl">
                    Megnézem
                  </Button>
                </Link>
              </motion.div>
            ))}
          </div>
          
          <div className="text-center">
            <Link href="/uzletek">
              <Button size="lg" className="rounded-full px-12 bg-foreground text-background hover:bg-foreground/90 font-bold">
                Térkép megnyitása
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Ad Zone 2 */}
      <section className="bg-white py-12">
        <div className="container mx-auto px-4">
          <AdZone type="leaderboard" />
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-24 bg-primary text-primary-foreground relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('/images/textures/ice-cream.png')] opacity-10 mix-blend-overlay"></div>
        <div className="container mx-auto px-4 relative z-10 text-center">
          <IceCream className="w-16 h-16 mx-auto mb-6 text-white" />
          <h2 className="text-4xl md:text-5xl font-serif font-bold mb-4">Maradj Gombóc Közelben!</h2>
          <p className="text-lg md:text-xl text-white/80 max-w-2xl mx-auto mb-10">
            Iratkozz fel hírlevelünkre, hogy elsőként értesülj az új receptekről, a szezonális ízekről és a legjobb hazai fagyizókról.
          </p>
          <form className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto" onSubmit={(e) => e.preventDefault()}>
            <input 
              type="email" 
              placeholder="E-mail címed..." 
              className="px-6 py-4 rounded-full text-foreground flex-1 focus:outline-none focus:ring-4 focus:ring-white/30 border-0 shadow-inner"
              required
              data-testid="input-newsletter"
            />
            <Button size="lg" className="rounded-full px-8 py-6 bg-accent hover:bg-accent/90 text-white font-bold text-lg border-0 shadow-lg" data-testid="btn-newsletter">
              Feliratkozom
            </Button>
          </form>
        </div>
      </section>
    </div>
    </>
  );
}
