import { useState, useRef, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Phone, Menu, User, X, Hammer, Search, ClipboardList, ChevronDown } from "lucide-react";
import { SiFacebook, SiInstagram, SiYoutube, SiTiktok } from "react-icons/si";
import { Button } from "@/components/ui/button";
import { useSiteConfig } from "@/hooks/useSiteConfig";

const NAV_ITEMS = [
  { label: "Početna", path: "/" },
  { label: "Majstori", path: "/majstori" },
  { label: "Burza rada", path: "/burza-rada" },
  { label: "Tražim posao", path: "/trazim-posao" },
  { label: "Savjeti i trikovi", path: "/savjeti" },
  { label: "Kontakt", path: "/kontakt" },
  { label: "Objavi oglas", path: "/objavi-oglas" },
  { label: "Reklamni materijali", path: "/reklamni-materijali" },
  { label: "Zanati", path: "/zanati" },
];

const REG_OPTIONS = [
  { href: "/hrvatska/registracija?role=master", icon: Hammer, label: "Ja sam majstor", sub: "Informacije za majstore · registracija pauzirana", color: "text-[#f97316]" },
  { href: "/hrvatska/registracija?role=worker", icon: Search, label: "Tražim posao", sub: "Informacije za tražitelje posla · registracija pauzirana", color: "text-[#1e3a8a]" },
  { href: "/hrvatska/registracija?role=customer", icon: ClipboardList, label: "Dajem posao", sub: "Informacije za naručitelje · registracija pauzirana", color: "text-[#0f1f4a]" },
];

export function Navbar() {
  const siteConfig = useSiteConfig();
  const [location] = useLocation();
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
          <Link href="/" className="shrink-0">
            <span className="text-3xl md:text-4xl font-black tracking-tight leading-none select-none">
              <span className="text-[#f97316]">MOJ</span>
              <span className="text-white">MAJSTOR</span>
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
              Radimo zajedno!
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
            <a
              href={siteConfig.phoneHref}
              className="hidden md:flex items-center gap-1.5 text-sm font-semibold text-white/90 hover:text-white transition-colors border-l border-white/20 pl-3"
            >
              <Phone className="w-3.5 h-3.5 text-[#f97316]" />
              {siteConfig.phone}
            </a>
            <div className="flex items-center gap-0 sm:gap-1.5">
              <Link href="/prijava">
                <Button
                  size="sm"
                  aria-label="Prijava"
                  variant="outline"
                  className="min-h-11 min-w-11 border-white/30 text-white hover:bg-white/10 hover:text-white bg-transparent font-semibold px-1 sm:px-3 flex items-center justify-center gap-1.5"
                >
                  <User className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Prijava</span>
                </Button>
              </Link>
              {/* Registracija dropdown */}
              <div className="relative" ref={regRef}>
                <Button
                  size="sm"
                  aria-label="Registracija — pauzirana"
                  title="Registracija je privremeno pauzirana; informacije i izbor uloge ostaju dostupni."
                  aria-expanded={regOpen}
                  onClick={() => setRegOpen(!regOpen)}
                  className="min-h-11 min-w-11 bg-[#66737a] hover:bg-[#59676d] text-white font-bold px-2 sm:px-3 flex items-center justify-center gap-1.5 shadow-none"
                >
                  <span className="hidden sm:inline">Registracija</span>
                  <span className="hidden sm:inline rounded bg-white/15 px-1.5 py-0.5 text-[9px] uppercase tracking-wide">Pauzirana</span>
                  <span className="sm:hidden text-[9px] uppercase tracking-wide">Pauza</span>
                  <ChevronDown className={`w-3 h-3 transition-transform ${regOpen ? "rotate-180" : ""}`} />
                </Button>
                {regOpen && (
                  <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-gray-100 py-2 z-50">
                    {REG_OPTIONS.map((opt) => {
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
              aria-label={mobileOpen ? "Zatvori izbornik" : "Otvori izbornik"}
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
          <ul className="flex items-center">
            {NAV_ITEMS.map((item) => {
              const active = location === item.path || (item.path !== "/" && location.startsWith(item.path));
              return (
                <li key={item.path}>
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
            <li className="ml-auto">
              <Link href="/objavi-oglas">
                <button className="mx-3 my-1.5 min-h-11 bg-[#f97316] hover:bg-[#ea6c0a] text-white text-sm font-bold px-5 py-2 rounded transition-colors">
                  + Objavi oglas
                </button>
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
              Radimo zajedno!
            </div>
            <div className="flex justify-center gap-3 mb-4 text-white/70">
              {siteConfig.facebook && <a href={siteConfig.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="min-h-11 min-w-11 flex items-center justify-center hover:text-white"><SiFacebook className="w-5 h-5" /></a>}
              {siteConfig.tiktok && <a href={siteConfig.tiktok} target="_blank" rel="noopener noreferrer" aria-label="TikTok" className="min-h-11 min-w-11 flex items-center justify-center hover:text-white"><SiTiktok className="w-5 h-5" /></a>}
              {siteConfig.youtube && <a href={siteConfig.youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="min-h-11 min-w-11 flex items-center justify-center hover:text-white"><SiYoutube className="w-5 h-5" /></a>}
              {siteConfig.instagram && <a href={siteConfig.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="min-h-11 min-w-11 flex items-center justify-center hover:text-white"><SiInstagram className="w-5 h-5" /></a>}
            </div>
            <nav className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.path}
                  href={item.path}
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-11 items-center px-4 py-3 text-white hover:bg-white/10 rounded font-medium transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <a
              href={siteConfig.phoneHref}
              className="mt-4 flex min-h-11 items-center justify-center gap-2 text-white font-semibold py-3 border border-white/20 rounded"
            >
              <Phone className="w-4 h-4 text-[#f97316]" />
              {siteConfig.phone}
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
