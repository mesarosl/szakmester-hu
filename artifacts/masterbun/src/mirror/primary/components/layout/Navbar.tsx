import { useState, useRef, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Phone, Menu, User, X, Hammer, Search, ClipboardList, ChevronDown } from "lucide-react";
import { SiFacebook, SiInstagram, SiYoutube, SiTiktok } from "react-icons/si";
import { Button } from "@/mirror/primary/components/ui/button";
import { useSiteConfig } from "@/mirror/primary/hooks/useSiteConfig";
import { isHandheldDevice } from "@/mirror/primary/lib/navigation-device";
import { MASTER_BASE_PATH } from "@/mirror/primary/lib/master-paths";
import { JOB_BASE_PATH } from "@/mirror/primary/lib/job-paths";

const NAV_ITEMS = [
  { label: "Pagina principală", path: "/" },
  { label: "Caută un meseriaș", path: MASTER_BASE_PATH },
  { label: "Bursa de lucru", path: JOB_BASE_PATH },
  { label: "Persoane în căutarea unui loc de muncă", path: "/munkat-keresok" },
  { label: "Sfaturi și trucuri", path: "/tippek-trukkok" },
  { label: "Contact", path: "/kontakt" },
  { label: "Anunțuri de la meseriași", path: "/mesterek-hirdetesei" },
  { label: "Online piac és bérlés", path: "/webshop" },
  { label: "Categorii", path: "/categorii" },
  { label: "Adaugă un anunț", path: "/adauga-anunt" },
  { label: "Publicitate", path: "/publicitate" },
];

const REG_OPTIONS = [
  { href: "/regisztracio/mester", icon: Hammer, label: "Sunt meseriaș", sub: "Îmi prezint serviciile", color: "text-[#f97316]" },
  { href: "/regisztracio/munkas", icon: Search, label: "Caut de lucru", sub: "Îmi caut un loc de muncă sau vreau o schimbare", color: "text-[#1e3a8a]" },
  { href: "/regisztracio/megrendelo", icon: ClipboardList, label: "Public o lucrare", sub: "Public un anunț în bursa de lucru", color: "text-[#0f1f4a]" },
];

export function Navbar() {
  const siteConfig = useSiteConfig();
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [touchNavigation] = useState(isHandheldDevice);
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
    <header className={`${touchNavigation ? "site-touch-navigation " : ""}w-full z-50 sticky top-0 shadow-lg`}>
      {/* Main Header */}
      <div className="bg-[#0f1f4a] text-white">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between gap-4">

          {/* LEFT: Logo */}
          <Link href="/" className="shrink-0">
            <span className="text-3xl md:text-4xl font-black tracking-tight leading-none select-none">
              <span className="text-[#f97316]">MASTER</span>
              <span className="text-white">BUN</span>
            </span>
            <span className="block text-[10px] text-white/50 font-medium tracking-widest uppercase -mt-1 ml-0.5 hidden md:block">
              .ro
            </span>
          </Link>

          {/* CENTER: Cursive slogan */}
          <div className="hidden lg:flex flex-1 justify-center">
            <span
              className="text-2xl xl:text-3xl text-[#fbbf24] select-none"
              style={{ fontFamily: "'Dancing Script', cursive" }}
            >
              {siteConfig.slogan}
            </span>
          </div>

          {/* RIGHT: Social + Phone + Login */}
          <div className="flex items-center gap-3 shrink-0">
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
            <div className="flex items-center gap-1.5">
              <Link href="/belepés">
                <Button
                  size="sm"
                  aria-label="Autentificare"
                  variant="outline"
                  className="min-h-11 border-white/30 text-white hover:bg-white/10 hover:text-white bg-transparent font-semibold px-3 flex items-center gap-1.5"
                >
                  <User className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Autentificare</span>
                </Button>
              </Link>
              {/* Meniu de înregistrare */}
              <div className="relative" ref={regRef}>
                <Button
                  size="sm"
                  aria-label={siteConfig.registrationLabel}
                  aria-expanded={regOpen}
                  onClick={() => setRegOpen(!regOpen)}
                  className="min-h-11 bg-[#f97316] hover:bg-[#ea6c0a] text-white font-bold px-4 flex items-center gap-1.5 shadow-lg shadow-orange-500/20"
                >
                  <span className="hidden sm:inline">{siteConfig.registrationLabel}</span>
                  <span className="sm:hidden">+</span>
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
              aria-label={mobileOpen ? "Închide meniul" : "Deschide meniul"}
              aria-controls="main-mobile-navigation"
              aria-expanded={mobileOpen}
              className="site-mobile-navigation-toggle min-h-11 min-w-11 flex items-center justify-center p-2 text-white hover:bg-white/10 rounded transition-colors"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Bar */}
      <nav aria-label="Navigație principală" className="site-desktop-navigation bg-[#1e3a8a] text-white">
        <div className="container mx-auto px-4">
          <ul className="flex flex-wrap items-center justify-center">
            {NAV_ITEMS.map((item) => {
              const active = location === item.path || (item.path !== "/" && location.startsWith(item.path));
              return (
                <li key={item.path}>
                  <Link
                    href={item.path}
                   className={`flex min-h-11 items-center px-3 py-3 text-xs xl:text-sm font-semibold transition-all whitespace-nowrap hover:bg-white/10 hover:text-[#fbbf24] ${
                      active ? "bg-white/15 text-[#fbbf24] border-b-2 border-[#f97316]" : "text-white/85"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div id="main-mobile-navigation" className="site-mobile-navigation bg-[#0f1f4a] border-t border-white/10">
          <div className="container mx-auto px-4 py-4">
            <div
              className="text-xl text-[#fbbf24] text-center mb-4 pb-4 border-b border-white/10"
              style={{ fontFamily: "'Dancing Script', cursive" }}
            >
              {siteConfig.slogan}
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
