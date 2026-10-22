import { useState, useRef, useEffect } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { Phone, Menu, User, X, Hammer, Search, ClipboardList, ChevronDown } from "lucide-react";
import { SiFacebook, SiInstagram, SiYoutube, SiTiktok } from "react-icons/si";
import { Button } from "@/components/ui/button";
import { useSiteConfig } from "@/hooks/useSiteConfig";
import { countryPath, normalizeCountrySection, type PublicCountry } from "@/lib/country-routes";
import { countryMarketSwitchSearch, mergeCountryQueries } from "@/lib/country-public-query";
import { PUBLIC_REGISTRATIONS_PAUSED } from "./InfoStrip";

const NAV_ITEMS = [
  { label: "Startseite", path: "/" },
  { label: "Handwerker-Suche", path: "/meister" },
  { label: "Jobbörse", path: "/jobborse" },
  { label: "Arbeitssuchende", path: "/arbeitssuchende" },
  { label: "Tipps & Tricks", path: "/tipps-tricks" },
  { label: "Kontakt", path: "/kontakt" },
  { label: "Inserat aufgeben", path: "/inserat-aufgeben" },
  { label: "Österreich", path: "/at" },
  { label: "Deutschland", path: "/de" },
  { label: "Gewerke", path: "/berufe" },
];

const REG_OPTIONS = [
  { href: "/registrierung/handwerker", icon: Hammer, label: "Ich bin Handwerker", sub: "Ich bewerbe meine Dienstleistungen", color: "text-[#f97316]" },
  { href: "/registrierung/arbeiter", icon: Search, label: "Ich suche Arbeit", sub: "Ich suche eine Anstellung", color: "text-[#1e3a8a]" },
  { href: "/registrierung/auftraggeber", icon: ClipboardList, label: "Ich vergebe Aufträge", sub: "Ich schalte ein Inserat auf der Jobbörse", color: "text-[#0f1f4a]" },
];

export function Navbar() {
  const siteConfig = useSiteConfig();
  const [location] = useLocation();
  const browserSearch = useSearch();
  const country = location.startsWith("/at") ? "at" : location.startsWith("/de") ? "de" : null;
  const marketHref = (destination: PublicCountry) => countryMenuHref(location, browserSearch, country, destination);
  const countryHome = country ? countryPath(country, "/") : "/";
  const navItems = country === "at"
    ? [
      { label: "Startseite", path: countryHome },
      { label: "Fachbetriebssuche", path: countryPath(country, "/masters-search") },
      { label: "Aufträge & Jobs", path: countryPath(country, "/jobs") },
      { label: "Arbeitssuchende", path: countryPath(country, "/worker-search") },
      { label: "Tipps & Tricks", path: countryPath(country, "/tips") },
      { label: "Über uns", path: countryPath(country, "/about") },
      { label: "Kontakt", path: countryPath(country, "/contact") },
      { label: "Meisteranzeigen", path: `/${country}/meisteranzeigen` },
      { label: "Markt & Vermietung", path: `/${country}/webshop` },
      { label: "SOS 0–24", path: `${import.meta.env.BASE_URL}sos-notdienst.php?country=AT`, external: true },
      { label: "Gewerke", path: countryPath(country, "/categories") },
    ]
    : country
    ? [
      { label: "Startseite", path: countryHome },
      { label: "Fachbetriebssuche", path: countryPath(country, "/masters-search") },
      { label: "Aufträge & Stellen", path: countryPath(country, "/jobs") },
      { label: "Arbeitssuchende", path: countryPath(country, "/worker-search") },
      { label: "Tipps & Tricks", path: countryPath(country, "/tips") },
      { label: "Kontakt", path: countryPath(country, "/contact") },
      { label: "Meisteranzeigen", path: `/${country}/meisteranzeigen` },
      { label: country === "de" || country === "at" ? "Online-Marktplatz und Vermietung" : "Webshop", path: `/${country}/webshop` },
      { label: "Gewerke", path: countryPath(country, "/categories") },
      { label: "Über uns", path: countryPath(country, "/about") },
    ]
    : NAV_ITEMS;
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

  useEffect(() => {
    if (country) setRegOpen(false);
  }, [country]);

  return (
    <header className={`w-full z-50 sticky top-0 shadow-lg${country ? " country-site-header" : ""}`}>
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
              Arbeiten wir zusammen!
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
            {country && <div className="hidden sm:flex items-center gap-1 border-r border-white/20 pr-2 text-xs font-bold">
              <Link href={marketHref("at")} aria-label="Fachmeister Österreich" aria-current={country === "at" ? "page" : undefined} className={`rounded px-2 py-2 transition-colors hover:bg-white/10 ${country === "at" ? "text-[#fbbf24]" : "text-white/75"}`}>
                <img src={`${import.meta.env.BASE_URL}flags/at.svg`} alt="" width="20" height="14" className="mr-1.5 inline-block align-[-2px]" />AT
              </Link>
              <Link href={marketHref("de")} aria-label="Fachmeister Deutschland" aria-current={country === "de" ? "page" : undefined} className={`rounded px-2 py-2 transition-colors hover:bg-white/10 ${country === "de" ? "text-[#fbbf24]" : "text-white/75"}`}>
                <img src={`${import.meta.env.BASE_URL}flags/de.svg`} alt="" width="20" height="14" className="mr-1.5 inline-block align-[-2px]" />DE
              </Link>
            </div>}
            {!country && <a
              href={siteConfig.phoneHref}
              className="hidden md:flex items-center gap-1.5 text-sm font-semibold text-white/90 hover:text-white transition-colors border-l border-white/20 pl-3"
            >
              <Phone className="w-3.5 h-3.5 text-[#f97316]" />
              {siteConfig.phone}
            </a>}
            <div className="flex items-center gap-0 sm:gap-1.5">
              <Link
                href={country ? countryPath(country, "/konto") : "/anmelden"}
                className="min-h-11 min-w-11 border border-white/30 rounded-md text-white hover:bg-white/10 hover:text-white bg-transparent font-semibold px-1 sm:px-3 flex items-center justify-center gap-1.5 transition-colors"
                aria-label={country ? "Mein Konto" : "Anmelden"}
              >
                <User className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{country ? "Mein Konto" : "Anmelden"}</span>
              </Link>
              {/* Registrierung dropdown */}
              <div className="relative" ref={regRef}>
                <Button
                  size="sm"
                   aria-label={!country && PUBLIC_REGISTRATIONS_PAUSED ? "Registrierung pausiert — Rolleninformationen öffnen" : "Rollen und Konto öffnen"}
                  aria-expanded={regOpen}
                  onClick={() => setRegOpen(!regOpen)}
                   className={`min-h-11 min-w-11 text-white font-bold px-2 sm:px-4 flex items-center justify-center gap-1.5 ${!country && PUBLIC_REGISTRATIONS_PAUSED ? "bg-[#657181] hover:bg-[#526071] shadow-none" : "bg-[#f97316] hover:bg-[#ea6c0a] shadow-lg shadow-orange-500/20"}`}
                >
                   <span className="hidden sm:inline">{!country && PUBLIC_REGISTRATIONS_PAUSED ? "Registrierung pausiert" : country ? "Konto" : "Registrierung"}</span>
                   <span className="sm:hidden max-w-[62px] text-center text-[9px] leading-tight">{!country && PUBLIC_REGISTRATIONS_PAUSED ? "Registrierung pausiert" : "+"}</span>
                  <ChevronDown className={`w-3 h-3 transition-transform ${regOpen ? "rotate-180" : ""}`} />
                </Button>
                {regOpen && (
                  <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-gray-100 py-2 z-50">
                    {REG_OPTIONS.map((sourceOption) => {
                      const opt = country
                        ? {
                          ...sourceOption,
                          href: countryPath(country, `/konto?role=${sourceOption.icon === Hammer ? "master" : sourceOption.icon === Search ? "worker" : "customer"}`),
                          label: sourceOption.icon === Hammer ? "Ich bin Fachkraft" : sourceOption.icon === Search ? "Ich suche Arbeit" : "Ich vergebe Aufträge",
                          sub: sourceOption.icon === Hammer ? "Fachbetrieb und Anzeigen verwalten" : sourceOption.icon === Search ? "Profil und Übungsergebnisse" : "Aufträge und Anfragen ansehen",
                        }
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
          <ul className="flex flex-wrap items-center justify-center">
            {navItems.map((item, index) => {
              const isCountrySwitcher = "isCountrySwitcher" in item && item.isCountrySwitcher === true;
              const active = location === item.path || (!isCountrySwitcher && item.path !== "/" && location.startsWith(item.path));
              return (
                <li key={`${item.path}-${index}`} className="shrink-0">
                  {"external" in item && item.external ? <a
                    href={item.path}
                    data-master-suite="sos-link"
                    className="master-suite-sos-link flex min-h-11 items-center rounded-lg border border-[#f97316]/40 bg-[#f97316]/10 px-3 py-3 text-xs font-extrabold text-[#fbbf24] whitespace-nowrap xl:text-sm"
                  >
                    {item.label}
                  </a> : <Link
                    href={item.path}
                    className={`flex min-h-11 items-center px-3 xl:px-4 py-3 text-xs xl:text-sm font-semibold transition-all whitespace-nowrap hover:bg-white/10 hover:text-[#fbbf24] ${
                      `${country ? "text-[12px] font-semibold" : "text-xs xl:text-sm font-semibold"} ${active ? "bg-white/15 text-[#fbbf24] border-b-2 border-[#f97316]" : "text-white/85"}`
                    }`}
                  >
                    {!country && item.path === "/at" && <img src={`${import.meta.env.BASE_URL}flags/at.svg`} alt="" aria-hidden="true" width="18" height="12" className="mr-1.5 inline-block" />}
                    {!country && item.path === "/de" && <img src={`${import.meta.env.BASE_URL}flags/de.svg`} alt="" aria-hidden="true" width="18" height="12" className="mr-1.5 inline-block" />}
                    {item.label}
                  </Link>}
                </li>
              );
            })}
            {!country && <li className="ml-auto shrink-0">
              <Link href="/inserat-aufgeben" className="mx-3 my-1.5 inline-flex min-h-11 items-center bg-[#f97316] hover:bg-[#ea6c0a] text-white text-sm font-bold px-5 py-2 rounded transition-colors">
                + Inserat aufgeben
              </Link>
            </li>}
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
              Arbeiten wir zusammen!
            </div>
            {country && <div className="flex justify-center gap-3 pb-3 sm:hidden" aria-label="Länderauswahl">
              <Link href={marketHref("at")} aria-current={country === "at" ? "page" : undefined} className="flex min-h-11 items-center gap-2 rounded border border-white/20 px-4 text-white">
                <img src={`${import.meta.env.BASE_URL}flags/at.svg`} alt="" width="20" height="14" />Österreich
              </Link>
              <Link href={marketHref("de")} aria-current={country === "de" ? "page" : undefined} className="flex min-h-11 items-center gap-2 rounded border border-white/20 px-4 text-white">
                <img src={`${import.meta.env.BASE_URL}flags/de.svg`} alt="" width="20" height="14" />Deutschland
              </Link>
            </div>}
            <div className="flex justify-center gap-3 mb-4 text-white/70">
              {siteConfig.facebook && <a href={siteConfig.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="min-h-11 min-w-11 flex items-center justify-center hover:text-white"><SiFacebook className="w-5 h-5" /></a>}
              {siteConfig.tiktok && <a href={siteConfig.tiktok} target="_blank" rel="noopener noreferrer" aria-label="TikTok" className="min-h-11 min-w-11 flex items-center justify-center hover:text-white"><SiTiktok className="w-5 h-5" /></a>}
              {siteConfig.youtube && <a href={siteConfig.youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="min-h-11 min-w-11 flex items-center justify-center hover:text-white"><SiYoutube className="w-5 h-5" /></a>}
              {siteConfig.instagram && <a href={siteConfig.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="min-h-11 min-w-11 flex items-center justify-center hover:text-white"><SiInstagram className="w-5 h-5" /></a>}
            </div>
            <nav className="flex flex-col gap-1">
            {navItems.map((item, index) => (
                "external" in item && item.external ? <a
                  key={`${item.path}-${index}`}
                  href={item.path}
                  onClick={() => setMobileOpen(false)}
                  data-master-suite="sos-link"
                  className="master-suite-sos-link flex min-h-11 items-center rounded-lg border border-[#f97316]/40 bg-[#f97316]/10 px-4 py-3 font-extrabold text-[#fbbf24]"
                >
                  {item.label}
                </a> : <Link
                key={`${item.path}-${index}`}
                  href={item.path}
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-11 items-center px-4 py-3 text-white hover:bg-white/10 rounded font-medium transition-colors"
                >
                  {!country && item.path === "/at" && <img src={`${import.meta.env.BASE_URL}flags/at.svg`} alt="" aria-hidden="true" width="20" height="14" className="mr-2" />}
                  {!country && item.path === "/de" && <img src={`${import.meta.env.BASE_URL}flags/de.svg`} alt="" aria-hidden="true" width="20" height="14" className="mr-2" />}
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

function countryMenuHref(
  location: string,
  browserSearch: string,
  sourceCountry: PublicCountry | null,
  destinationCountry: PublicCountry,
) {
  if (!sourceCountry) return `/${destinationCountry}`;
  const path = location.split("?")[0].split("#")[0] ?? "/";
  const segments = path.split("/").filter(Boolean);
  const sectionRaw = segments[1] ?? "";
  const section = normalizeCountrySection(sectionRaw);
  const search = mergeCountryQueries(location, browserSearch);
  const childPath = section === "categories" ? "" : segments.length > 2 ? `/${segments.slice(2).join("/")}` : "";
  const sectionPath = section === "home"
    ? `/${destinationCountry}`
    : countryPath(destinationCountry, `/${section}${childPath}`);
  const switched = countryMarketSwitchSearch(search, sourceCountry, destinationCountry, section);
  if (["masters-search", "jobs", "worker-search"].includes(section)) switched.delete("id");
  const query = switched.toString();
  return `${sectionPath}${query ? `?${query}` : ""}`;
}
