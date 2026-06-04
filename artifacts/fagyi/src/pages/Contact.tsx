import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, MapPin, Phone, Megaphone, Send, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { SEOHead } from "@/components/shared/SEOHead";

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
        title="Kapcsolat és Hirdetési Lehetőségek | fagyi.com"
        description="Lépj kapcsolatba a fagyi.com csapatával! Hirdetési lehetőségek fagyizóknak és cukrászdáknak. Banner, doboz reklám és prémium csomag elérhető."
        keywords="fagyi.com kapcsolat, hirdetés fagylalt oldalon, cukrászda hirdetés, fagyizó hirdetés, fagylalt portál hirdetés"
        canonical="/kontakt"
      />
    <div className="min-h-screen bg-white pt-24 pb-24">
      <div className="container mx-auto px-4 max-w-6xl">
        
        <div className="text-center mb-16">
          <motion.h1 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="text-4xl md:text-6xl font-serif font-bold text-foreground mb-6"
          >
            Lépj velünk <span className="text-primary italic">Kapcsolatba</span>
          </motion.h1>
          <motion.p 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-lg text-muted-foreground max-w-2xl mx-auto"
          >
            Kérdésed van? Hirdetni szeretnél? Vagy csak megosztanád velünk a kedvenc fagyizód? Írj nekünk!
          </motion.p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-12 lg:gap-24">
          
          {/* Contact Info & Ads */}
          <div className="lg:col-span-2 space-y-12">
            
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
                  <a href="tel:+36301234567" className="text-muted-foreground hover:text-primary transition-colors">
                    +36 30 123 4567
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

            <motion.div 
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="bg-muted/30 rounded-3xl p-8 border border-border relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-6 opacity-10">
                <Megaphone className="w-24 h-24 text-foreground" />
              </div>
              <h3 className="text-2xl font-serif font-bold text-foreground mb-6 relative z-10">Hirdetési lehetőségek</h3>
              <p className="text-sm text-muted-foreground mb-6 relative z-10">
                Érj el havonta több tízezer édesszájú látogatót. Kínálatunk prémium hirdetési felületeket tartalmaz fagyizók és cukrászdák számára.
              </p>
              
              <div className="space-y-4 relative z-10">
                <div className="bg-white p-4 rounded-2xl border border-border shadow-sm flex justify-between items-center">
                  <div>
                    <h5 className="font-bold text-foreground">Kiemelt Banner</h5>
                    <p className="text-xs text-muted-foreground">728x90, minden oldalon</p>
                  </div>
                  <span className="font-bold text-primary">15.000 Ft/hét</span>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-border shadow-sm flex justify-between items-center">
                  <div>
                    <h5 className="font-bold text-foreground">Oldalsó Doboz</h5>
                    <p className="text-xs text-muted-foreground">300x250, cikkek mellett</p>
                  </div>
                  <span className="font-bold text-primary">10.000 Ft/hét</span>
                </div>
                <div className="bg-primary text-primary-foreground p-4 rounded-2xl shadow-md flex justify-between items-center">
                  <div>
                    <h5 className="font-bold">Prémium Csomag</h5>
                    <p className="text-xs text-white/80">Banner + PR Cikk + Térkép kiemelés</p>
                  </div>
                  <span className="font-bold text-white">45.000 Ft/hó</span>
                </div>
              </div>
            </motion.div>

          </div>

          {/* Form */}
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="lg:col-span-3"
          >
            <Card className="border-0 shadow-2xl rounded-[2rem] bg-white overflow-hidden">
              <div className="h-2 bg-gradient-to-r from-primary via-accent to-secondary"></div>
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
