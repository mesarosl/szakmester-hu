import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AdZone } from "@/components/shared/AdZone";
import { MapPin, Clock, Star, Phone, Mail, Globe, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SEOHead } from "@/components/shared/SEOHead";
import { PageHeroSlider } from "@/components/shared/PageHeroSlider";
import { COUNTIES } from "@/lib/storesData";

interface Store {
  id: number;
  name: string;
  county: string;
  city: string;
  address: string;
  phone?: string;
  email?: string;
  website?: string;
  facebook?: string;
  instagram?: string;
  tiktok?: string;
  whatsapp?: string;
  viber?: string;
  description: string;
  rating?: string;
  hours?: string;
  image?: string;
}

const IMG = "/images/fagylalt_receptek_jegkrem_fagyi/";
const FALLBACK_IMG = `${IMG}vaniliasfagyi_jegkremvaniliabol_fagyi_hideg_desszert_fagyi.com.webp`;

const UZLETEK_SLIDES = [
  {
    image: `${IMG}gelato_olaszfagylalt_jegkrem_hazikeszitesu_hideg_desszert_fagyi.com.webp`,
    tag: "Fagyizó Kalauz",
    title: "Fagyizók & Cukrászdák",
    subtitle: "Fedezd fel Magyarország legkedveltebb fagyizóit — értékelésekkel, nyitvatartással és elérhetőségekkel",
    accent: "#16a34a",
  },
  {
    image: `${IMG}epresfagyi_jegkremeperbol_fagyi_hideg_desszert_fagyi.com.webp`,
    tag: "Budapest",
    title: "Prémium Gelateriák",
    subtitle: "A főváros legfinomabb kézműves fagyizói — ahol minőség és szenvedély találkozik",
    accent: "#f43f5e",
  },
  {
    image: `${IMG}hotfudgesundae_fagyi_jegkrem_melegcsoki_sundae_hideg_desszert_fagyi.com.webp`,
    tag: "Vidék",
    title: "Balatontól Debrecenig",
    subtitle: "A nyár elmaradhatatlan rituáléja: tölcséres fagyi friss vízparton vagy a főtéren",
    accent: "#b45309",
  },
];

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
    </svg>
  );
}

function TikTokIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.69a8.18 8.18 0 004.77 1.52V6.75a4.85 4.85 0 01-1-.06z"/>
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
    </svg>
  );
}

function ViberIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
      <path d="M11.4 0C5.2.3.3 5.6 0 11.8c-.2 3.8.9 7.4 3.2 10.2L2 24l2.1-1.3c2.3 1.5 5 2.3 7.8 2.3h.1c6.2 0 11.2-5 11.7-11.2.5-6.5-4.3-12.3-12.3-13.8zM11.9 22c-2.5 0-5-.7-7.1-2l-.5-.3-1.2.7.5-1.7-.3-.4C1.6 16.6.6 13.3.7 10c.3-5.5 4.7-9.9 11.2-10.1h.1c5.9.9 9.9 5.9 9.5 11.7-.4 5.4-4.7 10.4-11.6 10.4zm5.9-7.5c-.3-.2-1.8-.9-2.1-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.2-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.5-.6c.1-.2.2-.3.3-.5.1-.2 0-.4-.1-.5-.1-.2-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-.9 2.5.1 1.5 1.1 2.9 1.2 3.1.2.2 2.1 3.3 5.2 4.6.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4-.1-.1-.3-.2-.5-.3z"/>
    </svg>
  );
}

function StoreImage({ store }: { store: Store }) {
  const [imgSrc, setImgSrc] = useState(`/uzletek/${store.id}.webp`);
  return (
    <img
      src={imgSrc}
      alt={store.name}
      loading="lazy"
      width={240}
      height={240}
      className="w-full h-full object-cover"
      onError={() => setImgSrc(FALLBACK_IMG)}
    />
  );
}

function SocialLinks({ store }: { store: Store }) {
  const links: { href: string; label: string; icon: React.ReactNode; color: string }[] = [];

  if (store.phone) {
    links.push({
      href: `tel:${store.phone.replace(/\s/g, "")}`,
      label: store.phone,
      icon: <Phone className="w-3.5 h-3.5" />,
      color: "bg-slate-100 text-slate-700 hover:bg-slate-200",
    });
  }
  if (store.email) {
    links.push({
      href: `mailto:${store.email}`,
      label: store.email,
      icon: <Mail className="w-3.5 h-3.5" />,
      color: "bg-blue-50 text-blue-700 hover:bg-blue-100",
    });
  }
  if (store.website) {
    links.push({
      href: store.website,
      label: "Weboldal",
      icon: <Globe className="w-3.5 h-3.5" />,
      color: "bg-gray-100 text-gray-700 hover:bg-gray-200",
    });
  }
  if (store.facebook) {
    links.push({
      href: store.facebook,
      label: "Facebook",
      icon: <FacebookIcon />,
      color: "bg-blue-600 text-white hover:bg-blue-700",
    });
  }
  if (store.instagram) {
    links.push({
      href: store.instagram,
      label: "Instagram",
      icon: <InstagramIcon />,
      color: "bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 text-white hover:opacity-90",
    });
  }
  if (store.tiktok) {
    links.push({
      href: store.tiktok,
      label: "TikTok",
      icon: <TikTokIcon />,
      color: "bg-black text-white hover:bg-gray-900",
    });
  }
  if (store.whatsapp) {
    links.push({
      href: `https://wa.me/${store.whatsapp.replace(/[^0-9]/g, "")}`,
      label: "WhatsApp",
      icon: <WhatsAppIcon />,
      color: "bg-green-500 text-white hover:bg-green-600",
    });
  }
  if (store.viber) {
    links.push({
      href: `viber://chat?number=${store.viber.replace(/[^0-9]/g, "")}`,
      label: "Viber",
      icon: <ViberIcon />,
      color: "bg-purple-600 text-white hover:bg-purple-700",
    });
  }

  if (links.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2 mt-3">
      {links.map((link) => (
        <a
          key={link.label}
          href={link.href}
          target={link.href.startsWith("tel:") || link.href.startsWith("mailto:") || link.href.startsWith("viber:") ? "_self" : "_blank"}
          rel="noopener noreferrer"
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all duration-200 ${link.color}`}
        >
          {link.icon}
          <span>{link.label}</span>
        </a>
      ))}
    </div>
  );
}

export default function Stores() {
  const [storesList, setStoresList] = useState<Store[]>([]);
  const [selectedCounty, setSelectedCounty] = useState<string>("Összes");
  const [mobileDropdownOpen, setMobileDropdownOpen] = useState(false);

  useEffect(() => {
    fetch("/api/stores")
      .then((r) => r.json())
      .then((data: Store[]) => setStoresList(data))
      .catch(() => null);
  }, []);

  const storesJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Legjobb fagyizók Magyarországon",
    description: "Magyarország legjobb fagyizói és cukrászdái egy helyen — elérhetőségekkel és megye szerint szűrve.",
    url: "https://fagyi.com/uzletek",
    itemListElement: storesList.map((s, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "IceCreamShop",
        name: s.name,
        address: { "@type": "PostalAddress", streetAddress: s.address, addressCountry: "HU" },
        ...(s.rating ? { aggregateRating: { "@type": "AggregateRating", ratingValue: s.rating, bestRating: "5" } } : {}),
        ...(s.hours ? { openingHours: s.hours } : {}),
      },
    })),
  };

  const activeCounties = useMemo(() => {
    const used = new Set(storesList.map((s) => s.county));
    return COUNTIES.filter((c) => used.has(c));
  }, [storesList]);

  const filtered = useMemo(() => {
    if (selectedCounty === "Összes") return storesList;
    return storesList.filter((s) => s.county === selectedCounty);
  }, [selectedCounty, storesList]);

  return (
    <>
      <SEOHead
        title="Fagyizók és Cukrászdák Magyarországon – Megye szerint | fagyi.com"
        description="Magyarország legjobb fagyizói és cukrászdái megye szerint keresve. Elérhetőség, nyitvatartás, telefon, weboldal és social média. Budapest, Debrecen, Pécs, Győr és még több város."
        keywords="fagyizók Magyarország, cukrászdák lista, legjobb fagyizó Budapest, fagyizó kereső megye, fagyizó Debrecen, fagyizó Pécs"
        canonical="/uzletek"
        jsonLd={storesJsonLd}
      />
      <div className="min-h-screen bg-muted/20 pb-24">
        <PageHeroSlider slides={UZLETEK_SLIDES} />

        <div className="container mx-auto px-4 pt-10">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Main Content */}
            <div className="flex-1 space-y-6">

              {/* County Filter */}
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="bg-white rounded-3xl shadow-sm border border-border p-5"
              >
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-serif font-bold text-xl text-foreground">Megye szerinti szűrés</h2>
                  <span className="text-sm text-muted-foreground bg-muted px-3 py-1 rounded-full font-medium">
                    {filtered.length} üzlet
                  </span>
                </div>

                {/* Mobile dropdown */}
                <div className="sm:hidden relative">
                  <button
                    onClick={() => setMobileDropdownOpen((v) => !v)}
                    className="w-full flex items-center justify-between px-4 py-3 bg-muted rounded-2xl font-semibold text-foreground border border-border"
                  >
                    <span>{selectedCounty}</span>
                    <ChevronDown className={`w-4 h-4 transition-transform ${mobileDropdownOpen ? "rotate-180" : ""}`} />
                  </button>
                  <AnimatePresence>
                    {mobileDropdownOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-border z-30 overflow-hidden"
                      >
                        {["Összes", ...activeCounties].map((county) => (
                          <button
                            key={county}
                            onClick={() => { setSelectedCounty(county); setMobileDropdownOpen(false); }}
                            className={`w-full text-left px-4 py-3 text-sm font-medium transition-colors border-b border-border/50 last:border-0 ${selectedCounty === county ? "bg-primary text-white" : "hover:bg-muted"}`}
                          >
                            {county}
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Desktop pills */}
                <div className="hidden sm:flex flex-wrap gap-2">
                  {["Összes", ...activeCounties].map((county) => (
                    <button
                      key={county}
                      onClick={() => setSelectedCounty(county)}
                      className={`px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 border ${
                        selectedCounty === county
                          ? "bg-primary text-white border-primary shadow-md scale-105"
                          : "bg-white text-foreground border-border hover:border-primary/40 hover:bg-primary/5"
                      }`}
                    >
                      {county}
                    </button>
                  ))}
                </div>
              </motion.div>

              {/* Store Cards */}
              <AnimatePresence mode="popLayout">
                {filtered.length === 0 ? (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="bg-white rounded-3xl p-12 text-center border border-border shadow-sm"
                  >
                    <p className="text-4xl mb-4">🍦</p>
                    <p className="font-serif font-bold text-xl text-foreground mb-2">Még nincs üzlet ebből a megyéből</p>
                    <p className="text-muted-foreground text-sm">Hamarosan bővítjük a listát!</p>
                  </motion.div>
                ) : (
                  filtered.map((store, i) => (
                    <motion.div
                      key={store.id}
                      layout
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ delay: i * 0.05 }}
                      className="bg-white rounded-3xl shadow-sm hover:shadow-lg transition-shadow border border-border overflow-hidden"
                    >
                      <div className="flex flex-col sm:flex-row">
                        {/* Image */}
                        <div className="w-full sm:w-56 h-48 sm:h-auto flex-shrink-0 relative bg-muted overflow-hidden">
                          <StoreImage store={store} />
                          <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-xl text-xs font-bold shadow-sm text-foreground">
                            {store.county}
                          </div>
                          {store.rating && (
                            <div className="absolute top-3 right-3 flex items-center gap-1 bg-yellow-400/90 backdrop-blur-sm px-2 py-1 rounded-xl text-xs font-bold shadow-sm text-yellow-900">
                              <Star className="w-3 h-3 fill-current" />
                              {store.rating}
                            </div>
                          )}
                        </div>

                        {/* Content */}
                        <div className="flex-1 p-5 flex flex-col">
                          <div className="mb-3">
                            <h3 className="text-xl font-bold font-serif text-foreground leading-tight">{store.name}</h3>
                            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{store.description}</p>
                          </div>

                          <div className="space-y-1.5 mb-1">
                            <div className="flex items-start gap-2 text-sm text-foreground/80">
                              <MapPin className="w-4 h-4 mt-0.5 text-primary flex-shrink-0" />
                              <span>{store.address}</span>
                            </div>
                            {store.hours && (
                              <div className="flex items-center gap-2 text-sm text-foreground/80">
                                <Clock className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                                <span>{store.hours}</span>
                              </div>
                            )}
                          </div>

                          <SocialLinks store={store} />
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>

            {/* Sidebar */}
            <div className="lg:w-[300px] flex-shrink-0 space-y-8">
              <div className="sticky top-24 space-y-8">
                <AdZone type="rectangle" />

                <div className="bg-primary/5 border border-primary/20 rounded-3xl p-6 text-center">
                  <p className="text-3xl mb-3">🍦</p>
                  <h4 className="font-serif font-bold text-xl text-primary mb-3">Hiányzik egy üzlet?</h4>
                  <p className="text-sm text-muted-foreground mb-5">Ismersz egy kiváló fagyizót, ami nincs a listán? Küldd be nekünk!</p>
                  <a
                    href="mailto:kontakt@fagyi.com?subject=Üzlet ajánlása"
                    className="block w-full py-2.5 rounded-xl bg-primary text-white text-sm font-semibold text-center hover:bg-primary/90 transition-colors"
                  >
                    Üzlet ajánlása
                  </a>
                </div>

                <div className="bg-white border border-border rounded-3xl p-5">
                  <h4 className="font-bold text-base text-foreground mb-2">📸 Képek feltöltése</h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Üzlet fotókat az <code className="bg-muted px-1 py-0.5 rounded text-xs">/uzletek/</code> mappába tölts fel, a fájlnév legyen az üzlet azonosítója, pl. <code className="bg-muted px-1 py-0.5 rounded text-xs">1.webp</code>
                  </p>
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
