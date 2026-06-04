import { motion } from "framer-motion";
import { stores } from "@/lib/data";
import { AdZone } from "@/components/shared/AdZone";
import { MapPin, Clock, Star, Navigation } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SEOHead } from "@/components/shared/SEOHead";

const storesJsonLd = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Legjobb fagyizók Magyarországon",
  description: "Magyarország legjobb fagyizói és cukrászdái egy helyen — értékelésekkel, nyitvatartással és elérhetőségekkel.",
  url: "https://fagyi.com/uzletek",
  itemListElement: stores.map((s, i) => ({
    "@type": "ListItem",
    position: i + 1,
    item: {
      "@type": "IceCreamShop",
      name: s.name,
      address: { "@type": "PostalAddress", streetAddress: s.address, addressCountry: "HU" },
      aggregateRating: { "@type": "AggregateRating", ratingValue: s.rating, bestRating: "5" },
      openingHours: s.hours,
    },
  })),
};

export default function Stores() {
  return (
    <>
      <SEOHead
        title="Fagyizók és Cukrászdák Magyarországon – Térkép és Lista | fagyi.com"
        description="Magyarország legjobb fagyizói és cukrászdái értékelésekkel, nyitvatartással és térképpel. Budapest, Debrecen, Pécs, Győr, Miskolc és más városok."
        keywords="fagyizók Magyarország, cukrászdák térkép, legjobb fagyizó Budapest, fagyizó közelben, fagyizó kereső"
        canonical="/uzletek"
        jsonLd={storesJsonLd}
      />
    <div className="min-h-screen bg-muted/20 pt-24 pb-24">
      {/* Header */}
      <div className="bg-white border-b border-border py-12 mb-8">
        <div className="container mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-8">
          <div>
            <motion.h1 
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              className="text-4xl md:text-5xl font-serif font-bold text-foreground mb-4"
            >
              Fagyizók <span className="text-secondary-foreground italic">&</span> Cukrászdák
            </motion.h1>
            <motion.p 
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="text-lg text-muted-foreground max-w-xl"
            >
              Fedezd fel Magyarország legkedveltebb fagyizóit. Térképes keresőnkkel könnyedén megtalálod a hozzád legközelebb eső hűsítő pontokat.
            </motion.p>
          </div>
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="hidden md:block"
          >
            <div className="bg-secondary/20 text-secondary-foreground px-6 py-4 rounded-2xl font-bold font-serif text-xl border border-secondary/30">
              🍦 6+ Kiemelt Helyszín
            </div>
          </motion.div>
        </div>
      </div>

      <div className="container mx-auto px-4">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Main Content */}
          <div className="flex-1 space-y-8">
            
            {/* Map Placeholder */}
            <motion.div 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="w-full h-[400px] bg-white rounded-3xl shadow-sm border border-border overflow-hidden relative group"
            >
              <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cartographer.png')] opacity-10"></div>
              <div className="absolute inset-0 bg-secondary/5 mix-blend-multiply"></div>
              
              {/* Fake map pins */}
              <div className="absolute top-[30%] left-[45%] w-6 h-6 bg-primary rounded-full shadow-[0_0_15px_rgba(244,63,94,0.5)] transform -translate-x-1/2 -translate-y-1/2 animate-bounce flex items-center justify-center text-white text-[10px] font-bold">1</div>
              <div className="absolute top-[50%] left-[30%] w-5 h-5 bg-primary/80 rounded-full transform -translate-x-1/2 -translate-y-1/2"></div>
              <div className="absolute top-[60%] left-[70%] w-5 h-5 bg-primary/80 rounded-full transform -translate-x-1/2 -translate-y-1/2"></div>
              
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/40 backdrop-blur-[2px] transition-all group-hover:bg-white/10 group-hover:backdrop-blur-none">
                <Button size="lg" className="rounded-full shadow-xl bg-foreground hover:bg-primary font-bold px-8">
                  <Navigation className="w-4 h-4 mr-2" />
                  Interaktív térkép megnyitása
                </Button>
                <p className="mt-4 text-sm font-medium text-foreground bg-white/80 px-4 py-1 rounded-full shadow-sm">Kattints a böngészéshez</p>
              </div>
            </motion.div>

            {/* List */}
            <div className="space-y-6">
              {stores.map((store, i) => (
                <motion.div
                  key={store.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + (i * 0.1) }}
                  className="bg-white rounded-3xl p-6 shadow-sm hover:shadow-lg transition-shadow border border-border flex flex-col sm:flex-row gap-6"
                >
                  <div className="w-full sm:w-48 h-48 sm:h-auto rounded-2xl overflow-hidden flex-shrink-0 relative">
                    <img src={store.image} alt={store.name} className="w-full h-full object-cover" />
                    <div className="absolute top-2 left-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg text-xs font-bold shadow-sm">
                      {store.city}
                    </div>
                  </div>
                  
                  <div className="flex-1 flex flex-col">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-2xl font-bold font-serif text-foreground">{store.name}</h3>
                      <div className="flex items-center bg-yellow-100 text-yellow-700 px-2 py-1 rounded-lg font-bold text-sm">
                        <Star className="w-4 h-4 mr-1 fill-current" /> {store.rating}
                      </div>
                    </div>
                    
                    <p className="text-muted-foreground mb-4 line-clamp-2">{store.description}</p>
                    
                    <div className="mt-auto space-y-2">
                      <div className="flex items-center text-sm font-medium text-foreground/80">
                        <MapPin className="w-4 h-4 mr-2 text-primary" /> {store.address}
                      </div>
                      <div className="flex items-center text-sm font-medium text-foreground/80">
                        <Clock className="w-4 h-4 mr-2 text-secondary-foreground" /> {store.hours}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center sm:border-l border-border sm:pl-6 mt-4 sm:mt-0">
                    <Button variant="outline" className="w-full sm:w-auto rounded-xl hover:bg-primary hover:text-white hover:border-primary transition-colors" data-testid={`btn-store-details-${store.id}`}>
                      Részletek
                    </Button>
                  </div>
                </motion.div>
              ))}
            </div>
            
          </div>

          {/* Sidebar */}
          <div className="lg:w-[320px] flex-shrink-0 space-y-8">
            <div className="sticky top-24 space-y-8">
              <AdZone type="rectangle" />
              
              <div className="bg-primary/5 border border-primary/20 rounded-3xl p-6 text-center">
                <h4 className="font-serif font-bold text-xl text-primary mb-3">Hiányzik egy üzlet?</h4>
                <p className="text-sm text-muted-foreground mb-6">Ismersz egy kiváló fagyizót, ami nincs a térképen? Küldd be nekünk!</p>
                <Button className="w-full rounded-xl bg-primary text-white hover:bg-primary/90">
                  Üzlet ajánlása
                </Button>
              </div>

              <AdZone type="rectangle" className="hidden lg:flex" />
            </div>
          </div>
        </div>
      </div>
    </div>
    </>
  );
}
