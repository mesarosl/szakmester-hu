import { useState, useEffect } from "react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight } from "lucide-react";
import { SEOHead } from "@/components/shared/SEOHead";
import { AdZone } from "@/components/shared/AdZone";
import { RecipeCard } from "@/components/shared/RecipeCard";
import { RECEPTEK, FELTETEK, TIPPEK } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const slides = [
  {
    title: "A tökéletes palacsinta titka",
    subtitle: "Fedezze fel a nagymama receptjét",
    gradient: "from-primary to-orange-400",
  },
  {
    title: "Sós és édes csodák",
    subtitle: "Több mint 100 kipróbált recept",
    gradient: "from-orange-500 to-amber-500",
  },
  {
    title: "Hortobágyitól a Gundelig",
    subtitle: "A magyar gasztronómia remekei",
    gradient: "from-amber-400 to-yellow-500",
  }
];

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

export default function Home() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterStatus, setNewsletterStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [newsletterMessage, setNewsletterMessage] = useState("");

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 7000);
    return () => clearInterval(timer);
  }, []);

  async function handleNewsletter(e: React.FormEvent) {
    e.preventDefault();
    if (!newsletterEmail) return;
    setNewsletterStatus("loading");
    try {
      const res = await fetch(`${BASE}/../palacsinta-api/newsletter`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: newsletterEmail }),
      });
      const data = await res.json() as { ok?: boolean; error?: string; message?: string };
      if (res.ok && data.ok) {
        setNewsletterStatus("success");
        setNewsletterMessage(data.message ?? "Sikeresen feliratkozott!");
        setNewsletterEmail("");
      } else {
        setNewsletterStatus("error");
        setNewsletterMessage(data.error ?? "Hiba történt, kérjük próbálja újra.");
      }
    } catch {
      setNewsletterStatus("error");
      setNewsletterMessage("Hálózati hiba. Kérjük próbálja újra.");
    }
  }

  return (
    <>
      <SEOHead 
        title="Főoldal" 
        description="Magyarország palacsinta portálja. A legjobb palacsinta receptek, tippek és palacsintázók egy helyen." 
      />

      {/* Hero Slider */}
      <section className="relative h-[60vh] min-h-[400px] flex items-center justify-center overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            className={`absolute inset-0 bg-gradient-to-br ${slides[currentSlide].gradient}`}
          >
            <div className="absolute inset-0 bg-black/20" />
          </motion.div>
        </AnimatePresence>

        <div className="relative z-10 text-center text-white px-4">
          <motion.h1 
            key={`title-${currentSlide}`}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-4xl md:text-6xl font-serif font-bold mb-4 drop-shadow-md"
          >
            {slides[currentSlide].title}
          </motion.h1>
          <motion.p 
            key={`subtitle-${currentSlide}`}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-xl md:text-2xl drop-shadow mb-8"
          >
            {slides[currentSlide].subtitle}
          </motion.p>
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.7 }}
          >
            <Button asChild size="lg" className="bg-white text-primary hover:bg-white/90 font-bold rounded-full">
              <Link href="/receptek">Receptek felfedezése</Link>
            </Button>
          </motion.div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-12">
        <AdZone type="leaderboard" className="mb-12" />

        {/* Kiemelt Receptek */}
        <section className="mb-20">
          <div className="flex justify-between items-end mb-8">
            <div>
              <h2 className="text-3xl font-serif font-bold text-foreground mb-2">Kiemelt receptek</h2>
              <p className="text-muted-foreground">A legnépszerűbb klasszikusok és újragondolt kedvencek.</p>
            </div>
            <Button asChild variant="ghost" className="hidden md:flex text-primary hover:text-primary/80 hover:bg-primary/10">
              <Link href="/receptek">Összes recept <ChevronRight className="w-4 h-4 ml-1" /></Link>
            </Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {RECEPTEK.slice(0, 6).map((recipe) => (
              <RecipeCard key={recipe.id} recipe={recipe} />
            ))}
          </div>
          
          <Button asChild variant="outline" className="w-full mt-6 md:hidden text-primary border-primary hover:bg-primary/10">
            <Link href="/receptek">Összes recept</Link>
          </Button>
        </section>

        {/* Feltétek világa */}
        <section className="mb-20 bg-muted/30 rounded-3xl p-8 md:p-12">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-serif font-bold text-foreground mb-2">Feltétek világa</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">Végtelen ízkombinációk, melyekkel minden palacsinta egyedi mesterművé válik.</p>
          </div>
          
          <div className="flex flex-wrap justify-center gap-4">
            {FELTETEK.slice(0, 8).map((feltet, idx) => (
              <Link key={idx} href="/izek">
                <div className={`px-6 py-3 rounded-full text-white font-medium shadow-sm hover:shadow-md transition-all hover:-translate-y-1 cursor-pointer ${feltet.accentColor}`}>
                  {feltet.name}
                </div>
              </Link>
            ))}
          </div>
        </section>

        <div className="grid md:grid-cols-2 gap-8 mb-20">
          {/* Palacsintázók */}
          <section className="bg-orange-50 border border-orange-100 rounded-3xl p-8 flex flex-col items-center text-center justify-center">
            <h2 className="text-3xl font-serif font-bold text-foreground mb-4">Palacsintázók Magyarországon</h2>
            <p className="text-muted-foreground mb-6">Fedezze fel a legjobb helyeket, ahol igazi, házias palacsintát kóstolhat az ország bármely pontján.</p>
            <Button asChild size="lg" className="rounded-full">
              <Link href="/uzletek">Keresés a térképen</Link>
            </Button>
          </section>

          {/* Tippek */}
          <section className="bg-amber-50 border border-amber-100 rounded-3xl p-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-serif font-bold text-foreground">Tippek mesterfogásokhoz</h2>
              <Button asChild variant="link" className="text-primary p-0">
                <Link href="/tippek">Még több tipp <ChevronRight className="w-4 h-4" /></Link>
              </Button>
            </div>
            <div className="space-y-4">
              {TIPPEK.slice(0, 3).map((tip) => (
                <div key={tip.id} className="bg-white p-4 rounded-xl shadow-sm border border-border">
                  <h4 className="font-bold text-foreground mb-1">{tip.title}</h4>
                  <p className="text-sm text-muted-foreground line-clamp-2">{tip.content}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Hírlevél feliratkozás */}
        <section className="mb-20 bg-gradient-to-br from-primary to-orange-400 rounded-3xl p-10 md:p-16 text-white text-center">
          <h2 className="text-3xl md:text-4xl font-serif font-bold mb-4">Maradjon naprakész!</h2>
          <p className="text-white/90 max-w-xl mx-auto mb-8 text-lg">
            Iratkozzon fel hírlevelünkre, és elsőként értesüljön az új receptekről, tippekről és palacsintás eseményekről.
          </p>
          {newsletterStatus === "success" ? (
            <div className="bg-white/20 rounded-2xl px-8 py-6 max-w-md mx-auto">
              <p className="text-white font-semibold text-lg">{newsletterMessage}</p>
            </div>
          ) : (
            <form onSubmit={handleNewsletter} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <Input
                type="email"
                required
                placeholder="Az Ön e-mail címe"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                className="bg-white/95 text-foreground placeholder:text-muted-foreground rounded-full border-0 focus-visible:ring-2 focus-visible:ring-white"
                disabled={newsletterStatus === "loading"}
              />
              <Button
                type="submit"
                size="lg"
                disabled={newsletterStatus === "loading"}
                className="bg-white text-primary hover:bg-white/90 font-bold rounded-full whitespace-nowrap shrink-0"
              >
                {newsletterStatus === "loading" ? "Küldés..." : "Feliratkozás"}
              </Button>
            </form>
          )}
          {newsletterStatus === "error" && (
            <p className="text-white/80 mt-3 text-sm">{newsletterMessage}</p>
          )}
        </section>

        <AdZone type="rectangle" className="mb-12" />
      </div>
    </>
  );
}
