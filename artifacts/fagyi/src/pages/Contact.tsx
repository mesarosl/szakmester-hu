import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, MapPin, Phone, Megaphone, Send, Loader2, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { SEOHead } from "@/components/shared/SEOHead";
import { PageHeroSlider } from "@/components/shared/PageHeroSlider";

const IMG = "/images/fagylalt_receptek_jegkrem_fagyi/";

const KONTAKT_SLIDES = [
  {
    image: `${IMG}vaniliasfagyi_jegkremvaniliabol_fagyi_hideg_desszert_fagyi.com.webp`,
    tag: "Kapcsolat",
    title: "Lépj velünk Kapcsolatba",
    subtitle: "Kérdésed van? Javaslatod? Kedvenc fagyizódat ajánlanád? Írj nekünk bármikor!",
    accent: "#f59e0b",
  },
  {
    image: `${IMG}epresfagyi_jegkremeperbol_fagyi_hideg_desszert_fagyi.com.webp`,
    tag: "Email",
    title: "kontakt@fagyi.com",
    subtitle: "Jellemzően 24 órán belül válaszolunk — hétvégén legkésőbb hétfőn",
    accent: "#f43f5e",
  },
  {
    image: `${IMG}gelato_olaszfagylalt_jegkrem_hazikeszitesu_hideg_desszert_fagyi.com.webp`,
    tag: "Ajánlj Fagyizót!",
    title: "Ismersz Egy Remek Helyet?",
    subtitle: "Oszd meg velünk a kedvenc fagyizódat — felvesszük a listára és kiemeljük az oldalon",
    accent: "#16a34a",
  },
  {
    image: `${IMG}csokoladefagyi_jegkremcsokoladebol_fagyi_hideg_desszert_fagyi.com.webp`,
    tag: "Visszajelzés",
    title: "Hibát Találtál?",
    subtitle: "A receptjeinkben vagy az oldal tartalmában — szólj nekünk, gyorsan javítjuk!",
    accent: "#92400e",
  },
  {
    image: `${IMG}malnasfagyi_jegkremmalnabol_fagyi_hideg_desszert_fagyi.com.webp`,
    tag: "Hirdetés",
    title: "Hirdetési Érdeklődés?",
    subtitle: "A Hirdessen nálunk! oldalon részletes csomagokat és az első INGYENES hónapot találod",
    accent: "#db2777",
  },
];

export default function Contact() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm(prev => ({ ...prev, [e.target.id]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok) {
        toast({
          title: "Üzenet elküldve! 🍦",
          description: "Hamarosan felvesszük veled a kapcsolatot.",
          duration: 5000,
        });
        setForm({ name: "", email: "", subject: "", message: "" });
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
        title="Kapcsolat | fagyi.com"
        description="Lépj kapcsolatba a fagyi.com csapatával! Kérdés, javaslat, kedvenc fagyizó ajánlása — írj nekünk bármikor."
        keywords="fagyi.com kapcsolat, fagylalt portál kapcsolat, írj nekünk, fagyi kérdés"
        canonical="/kontakt"
      />
    <div className="min-h-screen bg-white pb-24">
      <PageHeroSlider slides={KONTAKT_SLIDES} />
      <div className="container mx-auto px-4 max-w-5xl pt-16">

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-12 lg:gap-20">

          {/* Left: contact info + hirdetés CTA */}
          <div className="lg:col-span-2 space-y-10">
            <motion.div
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="space-y-6"
            >
              <h3 className="text-2xl font-serif font-bold text-foreground border-b border-border pb-4">Elérhetőségek</h3>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary flex-shrink-0">
                  <Mail className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-foreground">Email cím</h4>
                  <a href="mailto:kontakt@fagyi.com" className="text-muted-foreground hover:text-primary transition-colors">
                    kontakt@fagyi.com
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center text-accent flex-shrink-0">
                  <Phone className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-foreground">Telefonszám</h4>
                  <a href="tel:+36306547123" className="text-muted-foreground hover:text-primary transition-colors">
                    +36 30 6547123
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-secondary/20 flex items-center justify-center text-secondary-foreground flex-shrink-0">
                  <MapPin className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-foreground">Iroda</h4>
                  <p className="text-muted-foreground">1051 Budapest, Fagylalt utca 1.</p>
                </div>
              </div>
            </motion.div>

            {/* Hirdetés CTA card */}
            <motion.a
              href="/hirdetes"
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.35 }}
              className="block bg-gradient-to-br from-primary/90 to-accent/80 rounded-3xl p-7 text-white relative overflow-hidden group hover:shadow-xl transition-shadow"
            >
              <div className="absolute top-0 right-0 p-5 opacity-10">
                <Megaphone className="w-24 h-24" />
              </div>
              <p className="text-xs uppercase tracking-widest font-bold text-white/70 mb-3">Hirdetés</p>
              <h3 className="text-xl font-serif font-bold mb-2 relative z-10">Hirdessen nálunk!</h3>
              <p className="text-sm text-white/80 mb-4 relative z-10">
                2026-ban indulóknak az <strong>első hónap ingyenes</strong> — nincs szerződés, nincs pótdíj.
              </p>
              <span className="inline-flex items-center gap-1.5 text-sm font-bold bg-white text-primary px-4 py-2 rounded-full group-hover:bg-white/90 transition-colors relative z-10">
                Árlistát megnézem <ChevronRight className="w-4 h-4" />
              </span>
            </motion.a>
          </div>

          {/* Right: Form */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="lg:col-span-3"
          >
            <Card className="border-0 shadow-2xl rounded-[2rem] bg-white overflow-hidden">
              <div className="h-2 bg-gradient-to-r from-primary via-accent to-secondary" />
              <CardContent className="p-8 sm:p-12">
                <h3 className="text-3xl font-serif font-bold text-foreground mb-8">Írj egy üzenetet</h3>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-base font-bold">Neved</Label>
                    <Input
                      id="name"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Gombóc Artúr"
                      required
                      disabled={loading}
                      className="rounded-xl px-4 py-6 bg-muted/20 border-muted-foreground/20 focus-visible:ring-primary"
                      data-testid="input-contact-name"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-base font-bold">E-mail címed</Label>
                    <Input
                      id="email"
                      value={form.email}
                      onChange={handleChange}
                      type="email"
                      placeholder="artur@pelda.hu"
                      required
                      disabled={loading}
                      className="rounded-xl px-4 py-6 bg-muted/20 border-muted-foreground/20 focus-visible:ring-primary"
                      data-testid="input-contact-email"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="subject" className="text-base font-bold">Tárgy</Label>
                    <Input
                      id="subject"
                      value={form.subject}
                      onChange={handleChange}
                      placeholder="Miben segíthetünk?"
                      required
                      disabled={loading}
                      className="rounded-xl px-4 py-6 bg-muted/20 border-muted-foreground/20 focus-visible:ring-primary"
                      data-testid="input-contact-subject"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="message" className="text-base font-bold">Üzenet</Label>
                    <Textarea
                      id="message"
                      value={form.message}
                      onChange={handleChange}
                      placeholder="Írd le a kérdésed, javaslatod..."
                      rows={6}
                      required
                      disabled={loading}
                      className="rounded-xl px-4 py-4 bg-muted/20 border-muted-foreground/20 focus-visible:ring-primary resize-none"
                      data-testid="input-contact-message"
                    />
                  </div>

                  <Button
                    type="submit"
                    size="lg"
                    disabled={loading}
                    className="w-full rounded-xl py-6 text-lg font-bold bg-foreground text-background hover:bg-primary transition-colors disabled:opacity-70"
                    data-testid="btn-contact-submit"
                  >
                    {loading ? (
                      <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Küldés...</>
                    ) : (
                      <><Send className="w-5 h-5 mr-2" /> Üzenet Küldése</>
                    )}
                  </Button>

                  <p className="text-xs text-center text-muted-foreground">
                    Vagy írj közvetlenül:{" "}
                    <a href="mailto:kontakt@fagyi.com" className="text-primary hover:underline font-semibold">
                      kontakt@fagyi.com
                    </a>
                  </p>
                </form>
              </CardContent>
            </Card>
          </motion.div>

        </div>
      </div>
    </div>
    </>
  );
}
