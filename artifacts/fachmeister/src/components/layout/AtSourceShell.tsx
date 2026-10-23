import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { ArrowRight, ChevronDown, ClipboardList, Hammer, Menu, Phone, Search, UserRound, X } from "lucide-react";
import { SiFacebook, SiInstagram, SiTiktok, SiYoutube } from "react-icons/si";
import { countryPath } from "@/lib/country-routes";
import { useSiteConfig } from "@/hooks/useSiteConfig";
import "./at-source-shell.css";

const atLinks = [
  { label: "Startseite", href: "/at" },
  { label: "Fachbetriebssuche", href: "/at/fachbetriebssuche" },
  { label: "Aufträge", href: "/at/auftraege" },
  { label: "Arbeitssuchende", href: "/at/arbeitssuchende" },
  { label: "Tipps & Tricks", href: "/at/tipps-tricks" },
  { label: "Über uns", href: "/at/ueber-uns" },
  { label: "Kontakt", href: "/at/kontakt" },
  { label: "Meisteranzeigen", href: "/at/meisteranzeigen" },
  { label: "Premium-Shop", href: "/at/webshop" },
  { label: "Gewerke", href: "/at/gewerke" },
];

const accountItems = [
  { label: "Fachbetrieb und Anzeigen", note: "Österreichisches Fachbetriebskonto", icon: Hammer, href: "/at/konto?role=master" },
  { label: "Arbeit suchen", note: "Profil und Ergebnisse", icon: Search, href: "/at/konto?role=worker" },
  { label: "Aufträge vergeben", note: "Kunden-Aufträge", icon: ClipboardList, href: "/at/konto?role=customer" },
];

const infoLines = [
  "Gewerke nach österreichischen Bundesländern entdecken.",
  "Öffentliche Fachbetriebsanzeigen erscheinen nach Freigabe.",
  "Die Auftragsbörse führt Kunden-Aufträge; Arbeitgeber-Angebote sind davon getrennt.",
];

function countrySwitchTarget(path: string, search = "") {
  const section = path.split("/").filter(Boolean)[1] ?? "";
  const map: Record<string, string> = {
    fachbetriebssuche: "/fachbetriebssuche",
    auftraege: "/auftraege",
    arbeitssuchende: "/arbeitssuchende",
    "tipps-tricks": "/tipps-tricks",
    "ueber-uns": "/ueber-uns",
    kontakt: "/kontakt",
    meisteranzeigen: "/meisteranzeigen",
    webshop: "/webshop",
    gewerke: "/gewerke",
    konto: "/konto",
    impressum: "/impressum",
    datenschutz: "/datenschutz",
    agb: "/agb",
    "cookie-richtlinien": "/cookie-richtlinien",
  };
  const query = new URLSearchParams(search);
  query.delete("country");
  const destination = countryPath("de", map[section] ?? "/");
  return `${destination}${query.size ? `?${query.toString()}` : ""}`;
}

function AtSourceNavbar() {
  const siteConfig = useSiteConfig();
  const [location] = useLocation();
  const search = useSearch();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onOutside = (event: MouseEvent) => {
      if (accountRef.current && !accountRef.current.contains(event.target as Node)) setAccountOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);
  useEffect(() => {
    setMobileOpen(false);
    setAccountOpen(false);
  }, [location]);

  return <header className="at-source-navbar country-site-header">
    <div className="at-source-navbar__main">
      <div className="at-source-navbar__top">
        <Link href="/at" aria-label="Fachmeister Österreich — Startseite" className="at-source-brand">
          <span><b>FACH</b>MEISTER</span>
          <small>.EU <i>ÖSTERREICH</i></small>
        </Link>
        <p className="at-source-navbar__slogan">Gute Arbeit beginnt mit dem richtigen Gewerk.</p>
        <div className="at-source-navbar__actions">
          <div className="at-source-navbar__socials" aria-label="Soziale Medien">
            {siteConfig.facebook && <a href={siteConfig.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook"><SiFacebook aria-hidden="true" /></a>}
            {siteConfig.tiktok && <a href={siteConfig.tiktok} target="_blank" rel="noopener noreferrer" aria-label="TikTok"><SiTiktok aria-hidden="true" /></a>}
            {siteConfig.youtube && <a href={siteConfig.youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube"><SiYoutube aria-hidden="true" /></a>}
            {siteConfig.instagram && <a href={siteConfig.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram"><SiInstagram aria-hidden="true" /></a>}
          </div>
          <a href={siteConfig.phoneHref} className="at-source-phone"><Phone aria-hidden="true" />{siteConfig.phone}</a>
          <Link href="/at/konto" className="at-source-account-link"><UserRound aria-hidden="true" /><span>Konto</span></Link>
          <div className="at-source-account-menu" ref={accountRef}>
            <button type="button" onClick={() => setAccountOpen((open) => !open)} aria-expanded={accountOpen} aria-controls="at-account-menu">
              Einstieg <ChevronDown aria-hidden="true" className={accountOpen ? "is-open" : ""} />
            </button>
            {accountOpen && <div id="at-account-menu" className="at-source-account-menu__panel">
              {accountItems.map(({ label, note, icon: Icon, href }) => <Link href={href} key={href} onClick={() => setAccountOpen(false)}>
                <Icon aria-hidden="true" /><span><strong>{label}</strong><small>{note}</small></span><ArrowRight aria-hidden="true" />
              </Link>)}
            </div>}
          </div>
          <button className="at-source-mobile-toggle" type="button" onClick={() => setMobileOpen((open) => !open)} aria-controls="at-source-mobile-nav" aria-expanded={mobileOpen} aria-label={mobileOpen ? "Menü schließen" : "Menü öffnen"}>
            {mobileOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
      </div>
    </div>
    <nav className="at-source-desktop-nav" aria-label="Hauptnavigation Österreich">
      <div className="at-source-nav-inner">
        {atLinks.map((item) => <Link key={item.href} href={item.href} aria-current={location === item.href ? "page" : undefined}>{item.label}</Link>)}
        <a className="at-source-nav-sos" href={`${import.meta.env.BASE_URL}sos-notdienst.php?country=AT`}>SOS 0–24</a>
        <div className="at-source-language-switch" aria-label="Länderauswahl">
          <Link href="/at" aria-current="page"><img src={`${import.meta.env.BASE_URL}flags/at.svg`} alt="" width="18" height="12" />AT</Link>
          <Link href={countrySwitchTarget(location, search)}><img src={`${import.meta.env.BASE_URL}flags/de.svg`} alt="" width="18" height="12" />DE</Link>
        </div>
      </div>
    </nav>
    {mobileOpen && <nav id="at-source-mobile-nav" className="at-source-mobile-nav" aria-label="Mobile Navigation Österreich">
      <div className="at-source-mobile-nav__country">
        <Link href="/at" aria-current="page"><img src={`${import.meta.env.BASE_URL}flags/at.svg`} alt="" width="20" height="14" />Österreich</Link>
        <Link href={countrySwitchTarget(location, search)}><img src={`${import.meta.env.BASE_URL}flags/de.svg`} alt="" width="20" height="14" />Deutschland</Link>
      </div>
      {atLinks.map((item) => <Link key={item.href} href={item.href} aria-current={location === item.href ? "page" : undefined}>{item.label}<ArrowRight aria-hidden="true" /></Link>)}
      <a href={`${import.meta.env.BASE_URL}sos-notdienst.php?country=AT`}>SOS 0–24 <ArrowRight aria-hidden="true" /></a>
      {accountItems.map(({ label, href, icon: Icon }) => <Link key={href} href={href}><Icon aria-hidden="true" />{label}</Link>)}
      <a className="at-source-mobile-phone" href={siteConfig.phoneHref}><Phone aria-hidden="true" />{siteConfig.phone}</a>
      <div className="at-source-mobile-socials">
        {siteConfig.facebook && <a href={siteConfig.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook"><SiFacebook aria-hidden="true" /></a>}
        {siteConfig.tiktok && <a href={siteConfig.tiktok} target="_blank" rel="noopener noreferrer" aria-label="TikTok"><SiTiktok aria-hidden="true" /></a>}
        {siteConfig.youtube && <a href={siteConfig.youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube"><SiYoutube aria-hidden="true" /></a>}
        {siteConfig.instagram && <a href={siteConfig.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram"><SiInstagram aria-hidden="true" /></a>}
      </div>
    </nav>}
  </header>;
}

function AtSourceInfoStrip() {
  const [current, setCurrent] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setCurrent((index) => (index + 1) % infoLines.length), 6000);
    return () => window.clearInterval(timer);
  }, []);
  return <div className="at-source-info-strip">
    <div className="at-source-info-strip__inner">
      <span>INFO <b>AT</b></span>
      <p key={current} aria-live="polite">{infoLines[current]}</p>
      <Link href="/at/ueber-uns">Informationen <ArrowRight aria-hidden="true" /></Link>
      <div className="at-source-info-strip__dots" aria-label="Informationsmeldungen auswählen">
        {infoLines.map((line, index) => <button key={line} type="button" onClick={() => setCurrent(index)} aria-label={`Meldung ${index + 1}`} aria-current={current === index ? "true" : undefined} />)}
      </div>
    </div>
  </div>;
}

function AtSourceFooter() {
  const siteConfig = useSiteConfig();
  return <footer className="at-source-footer">
    <div className="at-source-footer__main">
      <section className="at-source-footer__brand">
        <Link href="/at" className="at-source-brand"><span><b>FACH</b>MEISTER</span><small>.EU <i>ÖSTERREICH</i></small></Link>
        <p>Österreichische Gewerke, Fachbetriebe und Kunden-Aufträge – in einem Verzeichnis.</p>
        <div className="at-source-footer__countries"><Link href="/at">Österreich</Link><Link href={countrySwitchTarget("/at")}>Deutschland</Link></div>
        <div className="at-source-footer__socials">
          {siteConfig.facebook && <a href={siteConfig.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook"><SiFacebook aria-hidden="true" /></a>}
          {siteConfig.tiktok && <a href={siteConfig.tiktok} target="_blank" rel="noopener noreferrer" aria-label="TikTok"><SiTiktok aria-hidden="true" /></a>}
          {siteConfig.youtube && <a href={siteConfig.youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube"><SiYoutube aria-hidden="true" /></a>}
          {siteConfig.instagram && <a href={siteConfig.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram"><SiInstagram aria-hidden="true" /></a>}
        </div>
      </section>
      <section>
        <h2>Navigation</h2>
        <ul>
          {atLinks.map((item) => <li key={item.href}><Link href={item.href}>{item.label}</Link></li>)}
          <li><a href={`${import.meta.env.BASE_URL}master/dashboard.php?country=AT`}>Fachbetriebskonto</a></li>
        </ul>
      </section>
      <section>
        <h2>Rechtliches</h2>
        <ul>
          <li><Link href="/at/impressum">Impressum</Link></li>
          <li><Link href="/at/datenschutz">Datenschutz</Link></li>
          <li><Link href="/at/agb">Allgemeine Geschäftsbedingungen</Link></li>
          <li><Link href="/at/cookie-richtlinien">Cookie-Richtlinien</Link></li>
          <li><Link href="/at/ueber-uns">Über Fachmeister</Link></li>
        </ul>
      </section>
      <section className="at-source-footer__contact">
        <h2>Kontakt</h2>
        <p>Fragen zu Fachmeister Österreich?</p>
        <p className="at-source-footer__contact-details"><a href={siteConfig.phoneHref}>{siteConfig.phone}</a><a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a></p>
        <Link href="/at/kontakt">Kontaktmöglichkeiten ansehen <ArrowRight aria-hidden="true" /></Link>
      </section>
    </div>
    <div className="at-source-footer__service">
      <div><span>01 / SERVICE</span><h2>SOS 0–24</h2><p>Der bestehende österreichische Notdienst ist eine eigenständige Funktion. Verfügbarkeit und Rückmeldung hängen von den jeweils angezeigten Bedingungen ab.</p></div>
      <a href={`${import.meta.env.BASE_URL}sos-notdienst.php?country=AT`}>SOS-Notdienst öffnen <ArrowRight aria-hidden="true" /></a>
    </div>
    <div className="at-source-footer__bottom"><span>Fachmeister Österreich</span><span>Österreich · Deutsch</span><Link href="/at">Zur Startseite ↑</Link></div>
  </footer>;
}

function AtBannerSlot({ slot, label }: { slot: 1 | 2 | 3; label: string }) {
  const [location] = useLocation();
  const home = location === "/at" || location === "/at/";
  if (home && slot !== 3) return null;
  return <aside className={`managed-banner-slot country-ad-slot at-source-banner at-source-banner--${slot}`} data-banner-studio-live="" data-slot-number={String(slot)} data-country="AT" aria-label={label} />;
}

export function AtSourceLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  useEffect(() => {
    document.documentElement.lang = "de-AT";
  }, [location]);
  return <div className="at-source-layout">
    <AtSourceNavbar />
    <AtSourceInfoStrip />
    <div className="at-source-layout__main">{children}</div>
    <AtBannerSlot slot={1} label="Werbefläche am Seitenanfang" />
    <AtBannerSlot slot={2} label="Werbefläche im Seitenverlauf" />
    <AtBannerSlot slot={3} label="Werbefläche am Seitenende" />
    <AtSourceFooter />
    <aside className="at-source-floating-slot" data-country="AT" data-banner-slot="floating" aria-label="Schwebende Werbefläche" />
  </div>;
}
