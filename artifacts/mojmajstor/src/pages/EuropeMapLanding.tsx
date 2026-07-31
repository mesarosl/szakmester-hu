import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ExternalLink, MapPin, Users, Wrench, Globe } from "lucide-react";
import { EuropeMap } from "@/components/EuropeMap";
import { PLATFORM_COUNTRIES, PlatformCountry } from "@/lib/europe-countries";
import { useToast } from "@/hooks/use-toast";

// ── Animated counter ─────────────────────────────────────────────────────────
function AnimatedCounter({ target, suffix = "" }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const duration = 1800;
          const steps = 60;
          const stepTime = duration / steps;
          let step = 0;
          const timer = setInterval(() => {
            step++;
            const progress = step / steps;
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.floor(eased * target));
            if (step >= steps) {
              clearInterval(timer);
              setCount(target);
            }
          }, stepTime);
        }
      },
      { threshold: 0.5 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [target]);

  return (
    <span ref={ref}>
      {count}
      {suffix}
    </span>
  );
}

// ── Geo banner ────────────────────────────────────────────────────────────────
interface GeoBannerProps {
  country: PlatformCountry;
  onDismiss: () => void;
}

function GeoBanner({ country, onDismiss }: GeoBannerProps) {
  return (
    <motion.div
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: -80, opacity: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-orange-600 to-orange-500 shadow-lg"
    >
      <div className="container mx-auto px-4 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <span className="text-2xl flex-shrink-0">{country.flag}</span>
          <p className="text-white text-sm font-medium truncate">
            Čini se da ste iz{" "}
            <strong>
              {country.nameHr}
            </strong>
            .{" "}
            <strong>{country.platform}</strong> je za vas!
          </p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {country.isActive ? (
            <a
              href={country.url}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white text-orange-600 text-sm font-bold px-4 py-1.5 rounded-lg hover:bg-orange-50 transition-colors flex items-center gap-1"
              data-testid="geo-banner-visit"
            >
              Posjeti <ExternalLink className="w-3.5 h-3.5" />
            </a>
          ) : (
            <span className="bg-white/20 text-white text-sm px-4 py-1.5 rounded-lg">
              Uskoro
            </span>
          )}
          <button
            onClick={onDismiss}
            className="text-white/80 hover:text-white p-1 rounded transition-colors"
            data-testid="geo-banner-dismiss"
            aria-label="Zatvori"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

// ── Country Card ──────────────────────────────────────────────────────────────
function CountryCard({ country, onClick }: { country: PlatformCountry; onClick: () => void }) {
  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.02 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      className={`relative rounded-2xl p-5 cursor-pointer transition-all duration-200 group
        ${
          country.isActive
            ? "bg-gradient-to-br from-[#1a2535] to-[#0f1c2e] border border-orange-500/40 shadow-[0_0_20px_rgba(249,115,22,0.15)]"
            : "bg-[#131c29] border border-white/8 hover:border-white/20"
        }`}
      onClick={onClick}
      data-testid={`country-card-${country.code}`}
    >
      {country.comingSoon && (
        <span className="absolute top-3 right-3 text-[10px] font-bold bg-white/10 text-white/50 rounded-full px-2 py-0.5 uppercase tracking-wider">
          Uskoro
        </span>
      )}
      {country.isActive && (
        <span className="absolute top-3 right-3 text-[10px] font-bold bg-orange-500 text-white rounded-full px-2 py-0.5 uppercase tracking-wider">
          Aktivno
        </span>
      )}

      <div className="text-4xl mb-3">{country.flag}</div>
      <h3 className="text-white font-bold text-base leading-tight mb-0.5">
        {country.nameLocal}
      </h3>
      <p className="text-white/40 text-xs mb-3">{country.nameHr}</p>
      <p className="text-orange-400/80 text-xs font-mono truncate mb-4">{country.platform}</p>

      {country.isActive ? (
        <button className="w-full bg-orange-500 hover:bg-orange-400 text-white font-bold text-sm py-2 rounded-xl transition-colors flex items-center justify-center gap-2">
          Posjeti <ExternalLink className="w-3.5 h-3.5" />
        </button>
      ) : (
        <div className="w-full bg-white/5 text-white/30 text-sm py-2 rounded-xl text-center font-medium">
          Uskoro dostupno
        </div>
      )}
    </motion.div>
  );
}

// ── Sister platforms footer section ──────────────────────────────────────────
const SISTER_PLATFORMS = [
  { flag: "🇭🇺", name: "mojmajstor.eu", url: "https://www.mojmajstor.eu", active: true },
  { flag: "🇩🇪🇦🇹", name: "fachmeister.eu", url: "https://www.fachmeister.eu", active: false },
  { flag: "🇳🇱", name: "werkbijons.eu", url: "https://www.werkbijons.eu", active: false },
];

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function EuropeMapLanding() {
  const { toast } = useToast();
  const [geoBanner, setGeoBanner] = useState<PlatformCountry | null>(null);
  const [geoDismissed, setGeoDismissed] = useState(false);

  // IP Geolocation on mount
  useEffect(() => {
    const dismissed = localStorage.getItem("mmeu_geo_dismissed");
    if (dismissed) return;

    fetch("https://ip-api.com/json/?fields=countryCode,country")
      .then((res) => res.json())
      .then((data: { countryCode?: string; country?: string }) => {
        if (data.countryCode) {
          const code = data.countryCode.toLowerCase();
          const match = PLATFORM_COUNTRIES.find((c) => c.code === code);
          if (match) {
            setGeoBanner(match);
          }
        }
      })
      .catch(() => {
        // Silent fail — geolocation is optional
      });
  }, []);

  const handleGeoDismiss = () => {
    localStorage.setItem("mmeu_geo_dismissed", "1");
    setGeoDismissed(true);
    setGeoBanner(null);
  };

  const handleCountryClick = (country: PlatformCountry) => {
    if (country.isActive) {
      window.open(country.url, "_blank", "noopener,noreferrer");
    } else if (country.comingSoon) {
      toast({
        title: `${country.flag} ${country.nameHr}`,
        description: "Uskoro dostupno! Platforma je u pripremi.",
        duration: 3000,
      });
    }
  };

  const showBanner = geoBanner && !geoDismissed;

  return (
    <div className="min-h-screen bg-[#0d1117] text-white" style={{ fontFamily: "'Inter', sans-serif" }}>
      {/* Geo Banner */}
      <AnimatePresence>
        {showBanner && (
          <GeoBanner country={geoBanner} onDismiss={handleGeoDismiss} />
        )}
      </AnimatePresence>

      {/* ── NAVBAR ─────────────────────────────────────────────────────────── */}
      <nav
        className="sticky top-0 z-40 bg-[#0d1117]/95 backdrop-blur-md border-b border-white/8"
        style={{ paddingTop: showBanner ? "48px" : undefined }}
      >
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <a href="/" className="flex items-center gap-0">
            <span
              className="font-bold text-2xl leading-none"
              style={{ fontFamily: "'Dancing Script', cursive" }}
            >
              <span className="text-white">moj</span>
              <span className="text-white font-black" style={{ fontFamily: "'Inter', sans-serif", letterSpacing: "-0.02em" }}>
                MAJSTOR
              </span>
              <span className="text-[#f97316] font-black text-xl" style={{ fontFamily: "'Inter', sans-serif" }}>
                .eu
              </span>
            </span>
          </a>

          <div className="flex items-center gap-3">
            <span className="text-white/40 text-xs hidden sm:block">
              Europski portal za majstore
            </span>
            <a
              href="https://www.mojmajstor.eu"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-orange-500 hover:bg-orange-400 text-white text-sm font-bold px-4 py-2 rounded-xl transition-colors flex items-center gap-1.5"
              data-testid="nav-cta"
            >
              🇭🇺 mojmajstor.eu
            </a>
          </div>
        </div>
      </nav>

      {/* ── HERO ───────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#0d1117] via-[#0f1623] to-[#0d1117] pt-20 pb-8">
        {/* Background texture */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 25% 25%, #f97316 0%, transparent 50%), radial-gradient(circle at 75% 75%, #3b82f6 0%, transparent 50%)",
          }}
        />

        <div className="container mx-auto px-4 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          >
            <p className="text-orange-400/80 text-sm font-bold uppercase tracking-widest mb-4">
              🌍 Europska mreža platformi
            </p>
            <h1 className="text-4xl md:text-6xl font-black text-white leading-tight mb-5" style={{ letterSpacing: "-0.02em" }}>
              Pronađite{" "}
              <span
                className="text-orange-400 relative inline-block"
                style={{ textShadow: "0 0 40px rgba(249,115,22,0.5)" }}
              >
                majstora
              </span>
              <br />
              <span className="text-3xl md:text-5xl text-white/90">u vašoj zemlji</span>
            </h1>
            <p className="text-white/55 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed">
              Kliknite na svoju državu na karti Europe ili odaberite iz liste ispod
            </p>
          </motion.div>
        </div>
      </section>

      {/* ── STATS BAR ──────────────────────────────────────────────────────── */}
      <section className="bg-[#0f1826] border-y border-white/8 py-6">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            {[
              { icon: <MapPin className="w-5 h-5" />, value: 10, suffix: "", label: "država" },
              { icon: <Users className="w-5 h-5" />, value: 1000, suffix: "+", label: "majstora" },
              { icon: <Wrench className="w-5 h-5" />, value: 70, suffix: "+", label: "zanata" },
              { icon: <Globe className="w-5 h-5" />, value: 1, suffix: "", label: "Europa" },
            ].map(({ icon, value, suffix, label }, i) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * i, duration: 0.5 }}
                className="flex flex-col items-center gap-1"
                data-testid={`stat-${label}`}
              >
                <div className="text-orange-400 mb-1">{icon}</div>
                <div className="text-2xl md:text-3xl font-black text-white">
                  {label === "Europa" ? "🌍" : <AnimatedCounter target={value} suffix={suffix} />}
                </div>
                <div className="text-white/40 text-xs uppercase tracking-wider">{label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── EUROPE MAP ─────────────────────────────────────────────────────── */}
      <section className="py-12 bg-[#0d1117]">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="flex justify-center"
          >
            <div className="w-full max-w-4xl">
              {/* Legend */}
              <div className="flex items-center justify-center gap-6 mb-6 flex-wrap">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-[#f97316]" />
                  <span className="text-white/60 text-xs">Aktivno</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded" style={{ background: "rgba(249,115,22,0.28)" }} />
                  <span className="text-white/60 text-xs">Uskoro</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-[#1e2a3a]" />
                  <span className="text-white/60 text-xs">Ostale zemlje</span>
                </div>
              </div>

              <EuropeMap onCountryClick={handleCountryClick} />

              <p className="text-center text-white/30 text-xs mt-4">
                Kliknite na označenu zemlju za posjet platformi
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── COUNTRY CARDS GRID ─────────────────────────────────────────────── */}
      <section className="py-16 bg-gradient-to-b from-[#0d1117] to-[#0a1020]">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-black text-white mb-3">
              Odaberite svoju zemlju
            </h2>
            <p className="text-white/40 text-base">
              Sve platforme na jednom mjestu
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 max-w-5xl mx-auto">
            {PLATFORM_COUNTRIES.map((country) => (
              <CountryCard
                key={country.code}
                country={country}
                onClick={() => handleCountryClick(country)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ── PLATFORM HIGHLIGHT ─────────────────────────────────────────────── */}
      <section className="py-16 bg-[#0a1020]">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="text-center mb-10">
            <h2 className="text-2xl font-black text-white mb-2">
              Sada dostupno na
            </h2>
          </div>

          <motion.a
            href="https://www.mojmajstor.eu"
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ scale: 1.02 }}
            transition={{ type: "spring", stiffness: 400 }}
            className="block bg-gradient-to-br from-[#1a2535] to-[#0f1c2e] border border-orange-500/30 rounded-2xl p-8 text-center shadow-[0_0_40px_rgba(249,115,22,0.1)] hover:shadow-[0_0_60px_rgba(249,115,22,0.2)] transition-shadow"
            data-testid="szakmester-highlight"
          >
            <div className="text-6xl mb-4">🇭🇺</div>
            <h3 className="text-3xl font-black text-white mb-2">
              <span className="text-orange-400">SZAK</span>MESTER
              <span className="text-white/40">.hu</span>
            </h3>
            <p className="text-white/60 mb-6 text-base">
              Mađarska #1 platforma za majstore i obrtnike
            </p>
            <div className="grid grid-cols-3 gap-4 mb-6">
              {[
                ["1000+", "Majstora"],
                ["70+", "Zanata"],
                ["#1", "Mađarska"],
              ].map(([num, lbl]) => (
                <div key={lbl} className="text-center">
                  <div className="text-2xl font-black text-orange-400">{num}</div>
                  <div className="text-white/40 text-xs">{lbl}</div>
                </div>
              ))}
            </div>
            <div className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-400 text-white font-bold px-8 py-3 rounded-xl text-lg transition-colors">
              Posjeti mojmajstor.eu <ExternalLink className="w-5 h-5" />
            </div>
          </motion.a>
        </div>
      </section>

      {/* ── FOOTER ─────────────────────────────────────────────────────────── */}
      <footer className="bg-[#060e1c] border-t border-white/8 pt-12 pb-6">
        <div className="container mx-auto px-4">
          {/* Sister platforms */}
          <div className="mb-10">
            <p className="text-center text-xs font-bold uppercase tracking-widest text-white/20 mb-6">
              Sister platforms — Sestrinske platforme
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              {SISTER_PLATFORMS.map(({ flag, name, url, active }) => (
                <a
                  key={name}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex items-center gap-2 px-5 py-3 rounded-xl border transition-all duration-200 text-sm font-bold ${
                    active
                      ? "border-orange-500/40 bg-orange-500/10 text-orange-400 hover:bg-orange-500/20"
                      : "border-white/10 bg-white/5 text-white/40 hover:border-white/20"
                  }`}
                  data-testid={`footer-platform-${name}`}
                >
                  <span className="text-xl">{flag}</span>
                  <span>{name}</span>
                  {!active && (
                    <span className="text-[10px] bg-white/10 rounded-full px-2 py-0.5 text-white/30">
                      Uskoro
                    </span>
                  )}
                </a>
              ))}
            </div>
          </div>

          {/* Multilingual tagline */}
          <div className="border-t border-white/8 pt-8 mb-8">
            <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs text-white/25">
              <span>🇭🇺 Szakember kereső Európában</span>
              <span>🇭🇷 Pronađi majstora u Europi</span>
              <span>🇩🇪 Handwerker in Europa finden</span>
              <span>🇷🇸 Pronađi majstora u Evropi</span>
              <span>🇸🇮 Poišči mojstra v Evropi</span>
              <span>🇧🇦 Pronađi majstora u Europi</span>
              <span>🇳🇱 Vakman vinden in Europa</span>
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-center justify-between gap-3 text-sm text-white/25">
            <div className="flex items-center gap-2">
              <span
                className="font-bold text-white/40"
                style={{ fontFamily: "'Dancing Script', cursive" }}
              >
                mojMAJSTOR
              </span>
              <span className="text-orange-400/60 font-bold">.eu</span>
            </div>
            <p>© 2025 mojmajstor.eu – Sve za majstore i vlasnike</p>
            <p>Europski portal za majstore i obrtnike</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
