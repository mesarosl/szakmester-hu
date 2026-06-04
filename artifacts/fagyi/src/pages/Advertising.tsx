import { useState } from "react";
import { motion } from "framer-motion";
import { Megaphone, Gift, CheckCircle2, Mail, Send, Loader2, Star, TrendingUp, Users, BarChart3, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { SEOHead } from "@/components/shared/SEOHead";
import { PageHeroSlider } from "@/components/shared/PageHeroSlider";

const IMG = "/images/fagylalt_receptek_jegkrem_fagyi/";

const HIRDETES_SLIDES = [
  {
    image: `${IMG}aranytolcser_fagyi_luxus_jegkrem_arany_csillogo_tolcser_fagyi.com.webp`,
    tag: "2026-ban az első hónap INGYEN",
    title: "Hirdessen nálunk!",
    subtitle: "Érje el Magyarország 50\u00a0000+ havi fagylaltrajongóját — prémium megjelenés, megfizethető áron",
    accent: "#d97706",
  },
  {
    image: `${IMG}espressogelato_olaszfagyi_jegkremespressobol_kavesgelato_fagyi.com.webp`,
    tag: "Forgalom",
    title: "50\u00a0000+ Havi Látogató",
    subtitle: "Magyarország legolvasottabb fagylaltos portálja — a legjobb célzott közönség az édes iparnak",
    accent: "#1c1917",
  },
  {
    image: `${IMG}hotfudgesundae_fagyi_jegkrem_melegcsoki_sundae_hideg_desszert_fagyi.com.webp`,
    tag: "Megjelenés",
    title: "Banner · PR Cikk · Térkép",
    subtitle: "Háromféle megjelenési csomag — az alap bannertől a komplex prémium csomagig",
    accent: "#b45309",
  },
  {
    image: `${IMG}gelato_olaszfagylalt_jegkrem_hazikeszitesu_hideg_desszert_fagyi.com.webp`,
    tag: "Ajánlat",
    title: "Az Első Hónap Teljesen INGYEN",
    subtitle: "2026-ban indulóknak — szerződés és pótdíj nélkül. Indítsa el ma, kockázat nélkül!",
    accent: "#16a34a",
  },
  {
    image: `${IMG}vaniliasfagyi_jegkremvaniliabol_fagyi_hideg_desszert_fagyi.com.webp`,
    tag: "Riport",
    title: "Heti Statisztikák, Átláthatóan",
    subtitle: "Kattintásszám, megjelenések, heti és havi riportok — mindig tudja, mit kap a pénzéért",
    accent: "#f59e0b",
  },
];

const PACKAGES = [
  {
    id: "banner",
    name: "Alap Banner",
    desc: "728×90 leaderboard banner, minden oldalon megjelenik",
    price: "15 000 Ft/hét",
    monthly: "45 000 Ft/hó",
    highlight: false,
    features: [
      "728×90 px leaderboard banner",
      "Minden aloldalon megjelenik",
      "Kattintásszám statisztika",
      "Heti teljesítményjelentés",
    ],
    emoji: "📌",
  },
  {
    id: "doboz",
    name: "Oldalsó Doboz",
    desc: "300×250 rectangle, receptek és cikkek mellett",
    price: "10 000 Ft/hét",
    monthly: "30 000 Ft/hó",
    highlight: false,
    features: [
      "300×250 px rectangle doboz",
      "Receptoldalak jobb oldala",
      "Kattintásszám statisztika",
      "Heti teljesítményjelentés",
    ],
    emoji: "📦",
  },
  {
    id: "premium",
    name: "Prémium Csomag",
    desc: "Teljes megjelenés: banner + PR cikk + térkép kiemelés",
    price: "45 000 Ft/hó",
    monthly: null,
    highlight: true,
    features: [
      "Banner minden oldalon (728×90)",
      "Oldalsó doboz (300×250)",
      "1 szponzorált PR cikk/hó",
      "Kiemelés a fagyizók térképén",
      "Szponzor blokk a főoldalon",
      "Részletes havi riport",
    ],
    emoji: "⭐",
  },
  {
    id: "szponzor",
    name: "Szponzori Partner",
    desc: "Kizárólagos kategóriaszponzor — logó + link + cikk sorozat",
    price: "Egyedi ajánlat",
    monthly: null,
    highlight: false,
    features: [
      "Kizárólagos kategória szponzorálás",
      "Logó az összes releváns oldalon",
      "Havi 2 szponzorált cikk",
      "Közösségi média megjelenés",
      "Saját landing oldal",
      "Dedikált account manager",
    ],
    emoji: "🏆",
  },
];

const STATS = [
  { icon: Users, value: "50 000+", label: "látogató / hónap", color: "text-primary" },
  { icon: TrendingUp, value: "120 000+", label: "oldalmegtekintés / hónap", color: "text-accent" },
  { icon: BarChart3, value: "72%", label: "visszatérő látogató", color: "text-secondary" },
  { icon: Star, value: "4.8 / 5", label: "átlagos elégedettség", color: "text-amber-500" },
];

export default function Advertising() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", subject: "Hirdetési érdeklődés", message: "" });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm(prev => ({ ...prev, [e.target.id]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/contact.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok) {
        toast({
          title: "Érdeklődés elküldve! 🍦",
          description: "24 órán belül felvesszük veled a kapcsolatot az ingyenes hónap részleteivel.",
          duration: 6000,
        });
        setForm({ name: "", email: "", subject: "Hirdetési érdeklődés", message: "" });
      } else {
        toast({
          title: "Hiba történt",
          description: data.error ?? "Kérjük próbáld újra, vagy írj közvetlenül a kontakt@fagyi.com-ra.",
          variant: "destructive",
          duration: 6000,
        });
      }
    } catch {
      toast({
        title: "Hálózati hiba",
        description: "Ellenőrizd az internetkapcsolatod, vagy írj közvetlenül a kontakt@fagyi.com-ra.",
        variant: "destructive",
        duration: 6000,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SEOHead
        title="Hirdessen nálunk! Ingyenes indulás | fagyi.com"
        description="Hirdessen a fagyi.com-on! 50 000+ látogató/hó. 2026-ban indulóknak az első hónap teljesen ingyenes — szerződés és pótdíj nélkül. Bannerek, PR cikkek, prémium csomagok."
        keywords="fagyi.com hirdetés, fagylalt portál reklám, cukrászda hirdetés, fagyizó reklám, online marketing édesipari"
        canonical="/hirdetes"
      />
      <div className="min-h-screen bg-white">
        <PageHeroSlider slides={HIRDETES_SLIDES} />

        {/* Free month CTA */}
        <div className="bg-primary text-white py-6 text-center">
          <div className="container mx-auto px-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <p className="font-bold text-lg">🎉 2026-ban indulóknak: az első hónap teljesen INGYEN</p>
              <a href="#kapcsolat">
                <Button size="sm" className="rounded-full px-6 font-bold bg-white text-primary hover:bg-white/90 border-0 shadow">
                  Ingyenes hónapot kérek! <Gift className="ml-2 w-4 h-4" />
                </Button>
              </a>
          </div>
        </div>

        {/* Free month banner */}
        <div className="bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500">
          <div className="container mx-auto px-4 py-5">
            <div className="flex flex-col md:flex-row items-center justify-center gap-4 text-center">
              <Gift className="w-8 h-8 text-amber-900 flex-shrink-0" />
              <div>
                <p className="font-bold text-amber-900 text-lg">
                  🎉 2026-os indulási ajánlat — Az első hónap teljesen <span className="underline">INGYENES</span>
                </p>
                <p className="text-amber-800 text-sm">
                  Nincs szerződés · Nincs pótdíj · Nincs rejtett feltétel · Csak írd meg az érdeklődésed ↓
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <section className="py-16 bg-muted/20 border-b border-border">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {STATS.map((stat, i) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08 }}
                  className="text-center"
                >
                  <stat.icon className={`w-8 h-8 mx-auto mb-3 ${stat.color}`} />
                  <p className={`text-3xl font-serif font-bold mb-1 ${stat.color}`}>{stat.value}</p>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Packages */}
        <section className="py-24 bg-background">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-serif font-bold text-foreground mb-4">Hirdetési Csomagok</h2>
              <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                Válassza ki az igényeinek megfelelő megoldást. Az első hónap minden csomagnál ingyenes.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
              {PACKAGES.map((pkg, i) => (
                <motion.div
                  key={pkg.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08 }}
                >
                  <Card className={`h-full flex flex-col rounded-3xl border-2 transition-all hover:shadow-xl ${
                    pkg.highlight
                      ? "border-primary shadow-lg shadow-primary/10 relative overflow-hidden"
                      : "border-border"
                  }`}>
                    {pkg.highlight && (
                      <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-primary via-accent to-secondary" />
                    )}
                    {pkg.highlight && (
                      <div className="absolute top-4 right-4 bg-primary text-white text-xs font-bold px-2.5 py-1 rounded-full">
                        Legnépszerűbb
                      </div>
                    )}
                    <CardContent className="p-7 flex flex-col h-full">
                      <div className="text-4xl mb-4">{pkg.emoji}</div>
                      <h3 className="text-xl font-serif font-bold text-foreground mb-2">{pkg.name}</h3>
                      <p className="text-sm text-muted-foreground mb-5">{pkg.desc}</p>

                      <div className="mb-6">
                        <p className={`text-2xl font-bold ${pkg.highlight ? "text-primary" : "text-foreground"}`}>
                          {pkg.price}
                        </p>
                        {pkg.monthly && (
                          <p className="text-xs text-muted-foreground mt-0.5">vagy {pkg.monthly}</p>
                        )}
                        <p className="text-xs font-bold text-amber-600 mt-1.5 flex items-center gap-1">
                          <Gift className="w-3 h-3" /> 1. hónap ingyenes!
                        </p>
                      </div>

                      <ul className="space-y-2.5 mb-8 flex-1">
                        {pkg.features.map((f) => (
                          <li key={f} className="flex items-start gap-2.5 text-sm text-foreground">
                            <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                            {f}
                          </li>
                        ))}
                      </ul>

                      <a href="#kapcsolat">
                        <Button
                          className={`w-full rounded-xl font-bold ${
                            pkg.highlight
                              ? "bg-primary text-white hover:bg-primary/90"
                              : "bg-muted text-foreground hover:bg-primary hover:text-white"
                          }`}
                        >
                          Ezt kérem!
                        </Button>
                      </a>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Why advertise here */}
        <section className="py-20 bg-muted/20 border-y border-border">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">Miért érdemes nálunk hirdetni?</h2>
              <p className="text-muted-foreground text-lg">Célzott közönség, prémium felület, mérhetelen eredmény.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
              {[
                { emoji: "🎯", title: "Célzott közönség", text: "Látogatóink aktívan keresnek fagyizókat és fagylaltrecepteket — ők a te ideális vevőid." },
                { emoji: "📈", title: "Mért eredmények", text: "Minden hirdetőnek részletes statisztikát küldünk: megjelenések, kattintások, konverziók." },
                { emoji: "🤝", title: "Rugalmas feltételek", text: "Nincs minimális futási idő, nincs szerződéskötési kötelezettség. Az első hónap mindig ingyenes." },
              ].map((item, i) => (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-white rounded-3xl p-8 text-center shadow-sm border border-border"
                >
                  <div className="text-5xl mb-4">{item.emoji}</div>
                  <h3 className="font-serif font-bold text-xl text-foreground mb-3">{item.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{item.text}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Contact form */}
        <section id="kapcsolat" className="py-24 bg-white">
          <div className="container mx-auto px-4 max-w-3xl">
            <div className="text-center mb-12">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                className="inline-flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-full px-5 py-2 text-sm font-bold text-amber-700 mb-6"
              >
                <Gift className="w-4 h-4" /> Az első hónap ingyenes — most jelentkezz!
              </motion.div>
              <h2 className="text-4xl font-serif font-bold text-foreground mb-4">Jelentkezés hirdetésre</h2>
              <p className="text-muted-foreground text-lg">
                Töltsd ki az űrlapot és 24 órán belül visszaírunk az ingyenes indulás részleteivel.
              </p>
            </div>

            <Card className="border-0 shadow-2xl rounded-[2rem] overflow-hidden">
              <div className="h-2 bg-gradient-to-r from-primary via-accent to-secondary" />
              <CardContent className="p-8 sm:p-12">
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="name" className="text-base font-bold">Neved / Cégneved</Label>
                      <Input
                        id="name"
                        value={form.name}
                        onChange={handleChange}
                        placeholder="Pl.: Gombóc Cukrászda"
                        required
                        disabled={loading}
                        className="rounded-xl px-4 py-6 bg-muted/20 border-muted-foreground/20 focus-visible:ring-primary"
                        data-testid="input-adv-name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email" className="text-base font-bold">E-mail cím</Label>
                      <Input
                        id="email"
                        value={form.email}
                        onChange={handleChange}
                        type="email"
                        placeholder="info@cukraszda.hu"
                        required
                        disabled={loading}
                        className="rounded-xl px-4 py-6 bg-muted/20 border-muted-foreground/20 focus-visible:ring-primary"
                        data-testid="input-adv-email"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="subject" className="text-base font-bold">Melyik csomag érdekli?</Label>
                    <Input
                      id="subject"
                      value={form.subject}
                      onChange={handleChange}
                      placeholder="Pl.: Prémium Csomag iránt érdeklődöm"
                      required
                      disabled={loading}
                      className="rounded-xl px-4 py-6 bg-muted/20 border-muted-foreground/20 focus-visible:ring-primary"
                      data-testid="input-adv-subject"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="message" className="text-base font-bold">Üzenet (opcionális)</Label>
                    <Textarea
                      id="message"
                      value={form.message}
                      onChange={handleChange}
                      placeholder="Meséljetek a fagyizótokról, mikor szeretnétek indulni, esetleg különleges igény..."
                      rows={5}
                      disabled={loading}
                      className="rounded-xl px-4 py-4 bg-muted/20 border-muted-foreground/20 focus-visible:ring-primary resize-none"
                      data-testid="input-adv-message"
                    />
                  </div>

                  <Button
                    type="submit"
                    size="lg"
                    disabled={loading}
                    className="w-full rounded-xl py-6 text-lg font-bold bg-primary text-white hover:bg-primary/90 disabled:opacity-70"
                    data-testid="btn-adv-submit"
                  >
                    {loading ? (
                      <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Küldés...</>
                    ) : (
                      <><Megaphone className="w-5 h-5 mr-2" /> Ingyenes indulást kérek!</>
                    )}
                  </Button>

                  <div className="flex flex-wrap justify-center gap-6 text-sm text-muted-foreground pt-2">
                    <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-green-500" /> Nincs szerződés</span>
                    <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-green-500" /> Nincs pótdíj</span>
                    <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-green-500" /> 1 hónap ingyenes</span>
                    <span className="flex items-center gap-1.5"><Mail className="w-4 h-4 text-primary" />
                      <a href="mailto:kontakt@fagyi.com" className="text-primary hover:underline font-semibold">kontakt@fagyi.com</a>
                    </span>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        </section>

      </div>
    </>
  );
}
