import { useState, useRef, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Phone, Menu, User, X, Hammer, Search, ClipboardList, ChevronDown } from "lucide-react";
import { SiFacebook, SiInstagram, SiYoutube, SiTiktok } from "react-icons/si";
import { Button } from "@/components/ui/button";
import { useSiteConfig } from "@/hooks/useSiteConfig";
import { countryPath } from "@/lib/country-routes";

const NAV_ITEMS = [
  { label: "Startseite", path: "/" },
  { label: "🇦🇹 Österreich", path: "/at" },
  { label: "🇩🇪 Deutschland", path: "/de" },
  { label: "Handwerker-Suche", path: "/meister" },
  { label: "Jobbörse", path: "/jobborse" },
  { label: "Tipps & Tricks", path: "/tipps-tricks" },
  { label: "Inserat aufgeben", path: "/inserat-aufgeben" },
  { label: "Kontakt", path: "/kontakt" },
];

const REG_OPTIONS = [
  { href: "/registrierung/handwerker", icon: Hammer, label: "Ich bin Handwerker", sub: "Ich bewerbe meine Dienstleistungen", color: "text-[#f97316]" },
  { href: "/registrierung/arbeiter", icon: Search, label: "Ich suche Arbeit", sub: "Ich suche eine Anstellung", color: "text-[#1e3a8a]" },
  { href: "/registrierung/auftraggeber", icon: ClipboardList, label: "Ich vergebe Aufträge", sub: "Ich schalte ein Inserat auf der Jobbörse", color: "text-[#0f1f4a]" },
];

export function Navbar() {
  const siteConfig = useSiteConfig();
  const [location] = useLocation();
  const country = location.startsWith("/at") ? "at" : location.startsWith("/de") ? "de" : null;
  const countryHome = country ? countryPath(country, "/") : "/";
  const countryInfoPath = country ? countryPath(country, "/info") : "/";
  const localizedNavItems = NAV_ITEMS.map((item) => {
    if (!country) return item;
    if (item.path === "/") return { ...item, path: countryHome };
    if (item.path === "/at" || item.path === "/de") return { ...item, isCountrySwitcher: true };
    if (item.path === "/meister") return { ...item, label: "Fachbetriebssuche", path: countryPath(country, "/masters-search") };
    if (item.path === "/jobborse") return { ...item, path: countryPath(country, "/jobs") };
    if (item.path === "/tipps-tricks") return { ...item, path: countryPath(country, "/tips") };
    if (item.path === "/inserat-aufgeben") return { ...item, label: "Einreichungen pausiert", path: countryInfoPath };
    if (item.path === "/kontakt") return { ...item, path: countryPath(country, "/contact") };
    return item;
  });
  const navItems = country
    ? [
      ...localizedNavItems.flatMap((item) => {
        if (item.path !== countryPath(country, "/jobs")) return [item];
        return [
          item,
          { label: "Arbeitssuchende", path: countryPath(country, "/worker-search") },
          { label: "Meisteranzeigen", path: `/${country}/meisteranzeigen` },
          { label: "Webshop", path: `/${country}/webshop` },
        ];
      }),
      { label: "Gewerke", path: countryPath(country, "/categories") },
      { label: "Über uns", path: countryPath(country, "/about") },
      { label: "Länderinformationen", path: countryPath(country, "/legal") },
      { label: "AT", path: "/at", isCountrySwitcher: true },
      { label: "DE", path: "/de", isCountrySwitcher: true },
      { label: "Portalübersicht", path: "/" },
    ]
    : localizedNavItems;
  const [mobileOpen, setMobileOpen] = useState(false);
  const [regOpen, setRegOpen] = useState(false);
  const regRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (regRef.current && !regRef.current.contains(e.target as Node)) {
        setRegOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <header className="w-full z-50 sticky top-0 shadow-lg">
      {/* Main Header */}
      <div className="bg-[#0f1f4a] text-white">
        <div className="container mx-auto px-2 sm:px-4 py-3 flex items-center justify-between gap-1 sm:gap-4">

          {/* LEFT: Logo */}
          <Link
            href={countryHome}
            className="shrink-0"
            aria-label={`Fachmeister — ${country === "at" ? "Startseite Österreich" : country === "de" ? "Startseite Deutschland" : "Startseite"}`}
          >
            <span className="text-3xl md:text-4xl font-black tracking-tight leading-none select-none">
              <span className="text-[#f97316]">FACH</span>
              <span className="text-white">MEISTER</span>
            </span>
            <span className="block text-[10px] text-white/50 font-medium tracking-widest uppercase -mt-1 ml-0.5 hidden md:block">
              .eu
            </span>
          </Link>

          {/* CENTER: Cursive slogan */}
          <div className="hidden lg:flex flex-1 justify-center">
            <span
              className="text-2xl xl:text-3xl text-[#fbbf24] select-none"
              style={{ fontFamily: "'Dancing Script', cursive" }}
            >
              Hier braucht man einen Fachmeister!
            </span>
          </div>

          {/* RIGHT: Social + Phone + Login */}
          <div className="flex items-center gap-1 sm:gap-3 shrink-0">
            <div className="hidden md:flex items-center gap-2 text-white/70">
              {siteConfig.facebook && (
                <a href={siteConfig.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="hover:text-white transition-colors p-1">
                  <SiFacebook className="w-4 h-4" />
                </a>
              )}
              {!siteConfig.facebook && (
                <a href="#" aria-label="Facebook" className="hover:text-white transition-colors p-1 opacity-40 pointer-events-none">
                  <SiFacebook className="w-4 h-4" />
                </a>
              )}
              {siteConfig.tiktok && (
                <a href={siteConfig.tiktok} target="_blank" rel="noopener noreferrer" aria-label="TikTok" className="hover:text-white transition-colors p-1">
                  <SiTiktok className="w-4 h-4" />
                </a>
              )}
              {!siteConfig.tiktok && (
                <a href="#" aria-label="TikTok" className="hover:text-white transition-colors p-1 opacity-40 pointer-events-none">
                  <SiTiktok className="w-4 h-4" />
                </a>
              )}
              {siteConfig.youtube && (
                <a href={siteConfig.youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="hover:text-white transition-colors p-1">
                  <SiYoutube className="w-4 h-4" />
                </a>
              )}
              {!siteConfig.youtube && (
                <a href="#" aria-label="YouTube" className="hover:text-white transition-colors p-1 opacity-40 pointer-events-none">
                  <SiYoutube className="w-4 h-4" />
                </a>
              )}
              {siteConfig.instagram && (
                <a href={siteConfig.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="hover:text-white transition-colors p-1">
                  <SiInstagram className="w-4 h-4" />
                </a>
              )}
              {!siteConfig.instagram && (
                <a href="#" aria-label="Instagram" className="hover:text-white transition-colors p-1 opacity-40 pointer-events-none">
                  <SiInstagram className="w-4 h-4" />
                </a>
              )}
            </div>
            {!country && <a
              href={siteConfig.phoneHref}
              className="hidden md:flex items-center gap-1.5 text-sm font-semibold text-white/90 hover:text-white transition-colors border-l border-white/20 pl-3"
            >
              <Phone className="w-3.5 h-3.5 text-[#f97316]" />
              {siteConfig.phone}
            </a>}
            <div className="flex items-center gap-0 sm:gap-1.5">
              <Link
                href={country ? countryInfoPath : "/anmelden"}
                className="min-h-11 min-w-11 border border-white/30 rounded-md text-white hover:bg-white/10 hover:text-white bg-transparent font-semibold px-1 sm:px-3 flex items-center justify-center gap-1.5 transition-colors"
                aria-label="Anmelden"
              >
                <User className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{country ? "Status" : "Anmelden"}</span>
              </Link>
              {/* Registrierung dropdown */}
              <div className="relative" ref={regRef}>
                <Button
                  size="sm"
                  aria-label="Registrierung"
                  aria-expanded={regOpen}
                  onClick={() => setRegOpen(!regOpen)}
                  className="min-h-11 min-w-11 bg-[#f97316] hover:bg-[#ea6c0a] text-white font-bold px-2 sm:px-4 flex items-center justify-center gap-1.5 shadow-lg shadow-orange-500/20"
                >
                  <span className="hidden sm:inline">{country ? "Registrierung pausiert" : "Registrierung"}</span>
                  <span className="sm:hidden">+</span>
                  <ChevronDown className={`w-3 h-3 transition-transform ${regOpen ? "rotate-180" : ""}`} />
                </Button>
                {regOpen && (
                  <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-gray-100 py-2 z-50">
                    {REG_OPTIONS.map((sourceOption) => {
                      const opt = country
                        ? { ...sourceOption, href: countryInfoPath, sub: "Derzeit pausiert · Statusinformationen" }
                        : sourceOption;
                      const Icon = opt.icon;
                      return (
                        <Link
                          key={opt.href}
                          href={opt.href}
                          onClick={() => setRegOpen(false)}
                          className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors"
                        >
                          <div className={`w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center shrink-0 ${opt.color}`}>
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm font-bold text-gray-800">{opt.label}</div>
                            <div className="text-xs text-gray-500 truncate">{opt.sub}</div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label={mobileOpen ? "Menü schließen" : "Menü öffnen"}
              aria-controls="main-mobile-navigation"
              aria-expanded={mobileOpen}
              className="lg:hidden min-h-11 min-w-11 flex items-center justify-center p-2 text-white hover:bg-white/10 rounded transition-colors"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Bar */}
      <nav className="bg-[#1e3a8a] text-white hidden lg:block">
        <div className="container mx-auto px-4">
          <ul className="flex flex-wrap items-center">
            {navItems.map((item, index) => {
              const isCountrySwitcher = "isCountrySwitcher" in item && item.isCountrySwitcher === true;
              const active = location === item.path || (!isCountrySwitcher && item.path !== "/" && location.startsWith(item.path));
              return (
                <li key={`${item.path}-${index}`} className="shrink-0">
                  <Link
                    href={item.path}
                    className={`flex min-h-11 items-center px-4 py-3 text-sm font-semibold transition-all whitespace-nowrap hover:bg-white/10 hover:text-[#fbbf24] ${
                      active ? "bg-white/15 text-[#fbbf24] border-b-2 border-[#f97316]" : "text-white/85"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
            <li className="ml-auto shrink-0">
              <Link href={country ? countryInfoPath : "/inserat-aufgeben"} className="mx-3 my-1.5 inline-flex min-h-11 items-center bg-[#f97316] hover:bg-[#ea6c0a] text-white text-sm font-bold px-5 py-2 rounded transition-colors">
                {country ? "Status: Einreichungen pausiert" : "+ Inserat aufgeben"}
              </Link>
            </li>
          </ul>
        </div>
      </nav>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div id="main-mobile-navigation" className="lg:hidden bg-[#0f1f4a] border-t border-white/10">
          <div className="container mx-auto px-4 py-4">
            <div
              className="text-xl text-[#fbbf24] text-center mb-4 pb-4 border-b border-white/10"
              style={{ fontFamily: "'Dancing Script', cursive" }}
            >
              Hier braucht man einen Fachmeister!
            </div>
            <div className="flex justify-center gap-3 mb-4 text-white/70">
              {siteConfig.facebook && <a href={siteConfig.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="min-h-11 min-w-11 flex items-center justify-center hover:text-white"><SiFacebook className="w-5 h-5" /></a>}
              {siteConfig.tiktok && <a href={siteConfig.tiktok} target="_blank" rel="noopener noreferrer" aria-label="TikTok" className="min-h-11 min-w-11 flex items-center justify-center hover:text-white"><SiTiktok className="w-5 h-5" /></a>}
              {siteConfig.youtube && <a href={siteConfig.youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="min-h-11 min-w-11 flex items-center justify-center hover:text-white"><SiYoutube className="w-5 h-5" /></a>}
              {siteConfig.instagram && <a href={siteConfig.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="min-h-11 min-w-11 flex items-center justify-center hover:text-white"><SiInstagram className="w-5 h-5" /></a>}
            </div>
            <nav className="flex flex-col gap-1">
            {navItems.map((item, index) => (
                <Link
                key={`${item.path}-${index}`}
                  href={item.path}
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-11 items-center px-4 py-3 text-white hover:bg-white/10 rounded font-medium transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            {!country && <a
              href={siteConfig.phoneHref}
              className="mt-4 flex min-h-11 items-center justify-center gap-2 text-white font-semibold py-3 border border-white/20 rounded"
            >
              <Phone className="w-4 h-4 text-[#f97316]" />
              {siteConfig.phone}
            </a>}
          </div>
        </div>
      )}
    </header>
  );
}
