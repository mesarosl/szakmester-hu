import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { ChevronDown, ClipboardList, Hammer, Menu, Phone, Search, User, X } from "lucide-react";
import { SiFacebook, SiInstagram, SiTiktok, SiYoutube } from "react-icons/si";
import { useSeo } from "@/mirror/primary/hooks/useSeo";
import { CATEGORY_BASE_PATH } from "@/mirror/primary/lib/category-paths";
import { MASTER_BASE_PATH } from "@/mirror/primary/lib/master-paths";
import { JOB_BASE_PATH } from "@/mirror/primary/lib/job-paths";
import { useSiteConfig } from "@/mirror/primary/hooks/useSiteConfig";
import { InfoStrip } from "@/mirror/primary/components/layout/InfoStrip";
import { Footer } from "@/mirror/primary/components/layout/Footer";
import { BannerSlot, BannerOutsideListings, MiddleBannerFallback } from "@/mirror/primary/components/ads/BannerSlot";
import { isHandheldDevice } from "@/mirror/primary/lib/navigation-device";
import { MasterRegistrationPresentation } from "@/mirror/primary/components/MasterRegistrationPresentation";

const navigation = [
  { href: "/", label: "Pagina principală" },
  { href: CATEGORY_BASE_PATH, label: "Categorii" },
  { href: MASTER_BASE_PATH, label: "Meseriași" },
  { href: JOB_BASE_PATH, label: "Bursa de lucru" },
  { href: "/munkat-keresok", label: "Persoane în căutarea unui loc de muncă" },
  { href: "/tippek-trukkok", label: "Sfaturi și trucuri" },
  { href: "/rolunk", label: "Despre noi" },
  { href: "/kontakt", label: "Contact" },
  { href: "/mesterek-hirdetesei", label: "Anunțuri de la meseriași" },
  { href: "/hirdetes-feladasa", label: "Adaugă un anunț" },
  { href: "/publicitate", label: "Publicitate" },
  { href: "/webshop", label: "Online piac és bérlés" },
];

const registrationOptions = [
  { href: "/regisztracio/mester", label: "Sunt meseriaș", Icon: Hammer },
  { href: "/regisztracio/munkas", label: "Caut de lucru", Icon: Search },
  { href: "/regisztracio/megrendelo", label: "Public o lucrare", Icon: ClipboardList },
];

function safeSocialUrl(value: string): string | null {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

function SocialIcons({ socials }: { socials: { label: string; href: string | null; Icon: typeof SiFacebook }[] }) {
  return (
            <div className="flex items-center justify-center gap-1" aria-label="Rețele sociale">
      {socials.map(({ label, href, Icon }) => href ? (
        <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}
          className="rounded p-2 text-white/80 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-[#fbbf24]">
          <Icon className="h-4 w-4" aria-hidden="true" />
        </a>
      ) : (
        <span key={label} role="img" aria-label={`${label} – linkul nu este specificat`} title={`${label} – linkul nu este specificat`}
          className="rounded p-2 text-white/40">
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
      ))}
    </div>
  );
}

export function PausedSiteLayout({ children }: { children: ReactNode }) {
  const { slogan, phone, phoneHref, facebook, instagram, tiktok, youtube, registrationVisible, registrationLabel } = useSiteConfig();
  const [location] = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [registrationOpen, setRegistrationOpen] = useState(false);
  const [touchNavigation] = useState(isHandheldDevice);
  const socials = [
    { label: "Facebook", href: safeSocialUrl(facebook), Icon: SiFacebook },
    { label: "TikTok", href: safeSocialUrl(tiktok), Icon: SiTiktok },
    { label: "YouTube", href: safeSocialUrl(youtube), Icon: SiYoutube },
    { label: "Instagram", href: safeSocialUrl(instagram), Icon: SiInstagram },
  ];

  useEffect(() => {
    setMenuOpen(false);
    setRegistrationOpen(false);
  }, [location]);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className={`${touchNavigation ? "site-touch-navigation " : ""}relative z-50 bg-[#0f1f4a] text-white`}>
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-5">
          <Link href="/" onClick={() => setMenuOpen(false)} className="shrink-0 text-xl font-black tracking-tight sm:text-2xl">
            <span className="text-[#f97316]">MASTER</span>BUN<span className="text-xs">.RO</span>
          </Link>
          <span className="hidden flex-1 text-center text-xl text-[#fbbf24] lg:block" style={{ fontFamily: "'Dancing Script', cursive" }}>
            {slogan}
          </span>
          <div className="hidden items-center gap-2 md:flex">
            <SocialIcons socials={socials} />
            {phone && (
              <a href={phoneHref} className="ml-1 inline-flex items-center gap-1.5 border-l border-white/20 pl-3 text-sm font-semibold hover:text-[#fbbf24]">
                <Phone className="h-4 w-4 text-[#f97316]" aria-hidden="true" />{phone}
              </a>
            )}
          <Link href="/belepés" className="ml-1 inline-flex items-center gap-1 text-sm font-semibold text-white/90 hover:text-[#fbbf24]">
              <User className="h-4 w-4" aria-hidden="true" />Autentificare
            </Link>
            {registrationVisible && (
              <div className="relative">
                <button type="button" aria-expanded={registrationOpen} aria-controls="paused-registration-options"
                  onClick={() => setRegistrationOpen(open => !open)}
                  className="inline-flex items-center gap-1 rounded bg-[#f97316] px-3 py-2 text-sm font-bold text-white hover:bg-[#ea6c0a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#fbbf24]">
                  {registrationLabel}<ChevronDown className="h-4 w-4" aria-hidden="true" />
                </button>
                {registrationOpen && (
                  <div id="paused-registration-options" className="absolute right-0 top-full z-50 mt-2 w-60 rounded-xl bg-white p-2 text-[#0f1f4a] shadow-xl">
                    <p className="px-2 py-1 text-xs text-slate-500">Înregistrările sunt suspendate temporar.</p>
                    {registrationOptions.map(({ href, label, Icon }) => (
                      <Link key={href} href={href} onClick={() => setRegistrationOpen(false)}
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold hover:bg-slate-100">
                        <Icon className="h-4 w-4 text-[#f97316]" aria-hidden="true" />{label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
          <button
            type="button"
            aria-label={menuOpen ? "Închide meniul" : "Deschide meniul"}
            aria-controls="paused-mobile-navigation"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(open => !open)}
            className="site-mobile-navigation-toggle min-h-11 shrink-0 items-center gap-1.5 rounded-lg border border-white/30 px-2.5 text-sm font-bold hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#fbbf24]"
          >
            {menuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            Meniu
          </button>
        </div>
        <div className="border-t border-white/10 px-4 py-2 text-center text-xl text-[#fbbf24] lg:hidden"
          style={{ fontFamily: "'Dancing Script', cursive" }}>
          {slogan}
        </div>
        <div className="flex justify-center border-t border-white/10 pb-1 md:hidden">
          <SocialIcons socials={socials} />
        </div>
        <nav aria-label="Navigație principală" className="site-desktop-navigation bg-[#1e3a8a]">
           <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center px-3 text-xs font-semibold">
              {navigation.map(item => (
                  <Link key={item.href} href={item.href} aria-current={location === item.href ? "page" : undefined} className="shrink-0 px-2 py-2.5 hover:bg-white/10 hover:text-[#fbbf24] focus-visible:outline-2 focus-visible:outline-[#fbbf24]">{item.label}</Link>
              ))}
          </div>
        </nav>
        <nav
          id="paused-mobile-navigation"
          aria-label="Navigație mobilă"
          className={`${menuOpen ? "flex" : "hidden"} site-mobile-navigation absolute inset-x-0 top-full max-h-[calc(100dvh-4.5rem)] flex-col overflow-y-auto border-t border-white/15 bg-[#0f1f4a] px-5 py-2 shadow-xl`}
          onKeyDown={event => { if (event.key === "Escape") setMenuOpen(false); }}
        >
          {phone && (
            <a href={phoneHref} className="flex items-center justify-center gap-2 border-b border-white/10 py-3 font-semibold">
              <Phone className="h-4 w-4 text-[#f97316]" aria-hidden="true" />{phone}
            </a>
          )}
          {navigation.map(item => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              aria-current={location === item.href ? "page" : undefined}
              className="border-b border-white/10 px-2 py-3 text-base font-semibold last:border-0 hover:text-[#fbbf24] focus-visible:outline-2 focus-visible:outline-[#fbbf24]"
            >
              {item.label}
            </Link>
          ))}
          <Link href="/belepés" onClick={() => setMenuOpen(false)}
            className="border-b border-white/10 px-2 py-3 text-base font-semibold hover:text-[#fbbf24]">Autentificare – suspendată</Link>
          {registrationVisible && (
            <div className="border-t border-white/10 py-2">
              <div className="px-2 py-2 text-base font-bold text-[#fbbf24]">{registrationLabel} – suspendată temporar</div>
              {registrationOptions.map(({ href, label, Icon }) => (
                <Link key={href} href={href} onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 rounded px-4 py-2 text-sm font-semibold hover:bg-white/10">
                  <Icon className="h-4 w-4" aria-hidden="true" />{label}
                </Link>
              ))}
            </div>
          )}
        </nav>
      </header>
      <InfoStrip />
      <div className="flex-1">{children}</div>
      <BannerOutsideListings slot="top" />
      <MiddleBannerFallback />
      <BannerSlot slot="bottom" />
      <Footer paused />
      <BannerSlot slot="floating" />
    </div>
  );
}

export function PublicContentPaused() {
  useSeo({
    title: "Anunțurile nu sunt disponibile momentan | Masterbun.ro",
    description: "Anunțurile și profilurile publice Masterbun.ro nu sunt disponibile momentan. Categoriile pot fi consultate în continuare.",
  });

  return (
    <main className="mx-auto flex min-h-[65vh] max-w-3xl items-center justify-center px-5 py-16">
      <section role="status" className="w-full rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm sm:px-12">
        <h1 className="text-3xl font-black text-[#0f1f4a] sm:text-4xl">Momentan nu există anunțuri</h1>
        <p className="mx-auto mt-5 max-w-xl text-lg leading-8 text-slate-600">
          Anunțurile anterioare, profilurile meseriașilor și profilurile persoanelor în căutarea unui loc de muncă au fost eliminate.
          Publicarea de noi înregistrări și trimiterea publică sunt suspendate temporar.
        </p>
        <Link
          href={CATEGORY_BASE_PATH}
          className="mt-8 inline-flex min-h-12 items-center justify-center rounded-xl bg-[#1e3a8a] px-6 py-3 font-bold text-white hover:bg-[#0f1f4a] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-300"
        >
          Vizualizați categoriile
        </Link>
      </section>
    </main>
  );
}

export function AdvertisingPaused() {
  useSeo({
    title: "Publicitate și colaborări | Masterbun.ro",
    description: "Informații despre spațiile publicitare și posibilitățile de promovare pe Masterbun.ro. Solicitările sunt suspendate momentan.",
    canonical: "/publicitate",
  });

  return (
    <main className="mx-auto flex min-h-[65vh] max-w-3xl items-center justify-center px-5 py-16">
      <section role="status" className="w-full rounded-2xl border border-slate-200 bg-white px-6 py-12 shadow-sm sm:px-12">
        <h1 className="text-3xl font-black text-[#0f1f4a] sm:text-4xl">Publicitate și colaborări</h1>
        <p className="mt-5 text-lg leading-8 text-slate-600">
          Informații despre spațiile publicitare și posibilitățile de promovare pe MasterBun.ro.
        </p>
        <div className="mt-8 space-y-6 border-t border-slate-200 pt-6">
          <section>
            <h2 className="text-xl font-bold text-[#0f1f4a]">Campanii aprobate</h2>
            <p className="mt-2 leading-7 text-slate-600">
              Materialele publicitare apar numai după aprobarea și activarea campaniei. Sloturile neocupate sunt marcate ca spații disponibile, nu ca parteneriate active.
            </p>
          </section>
          <section>
            <h2 className="text-xl font-bold text-[#0f1f4a]">Solicitări momentan indisponibile</h2>
            <p className="mt-2 leading-7 text-slate-600">
              Nu este activ formularul de rezervare sau cumpărare a unui spațiu publicitar. Pentru clarificări, consultă pagina de contact.
            </p>
          </section>
        </div>
        <Link href="/kontakt" className="mt-8 inline-flex min-h-12 items-center justify-center rounded-xl bg-[#1e3a8a] px-6 py-3 font-bold text-white hover:bg-[#0f1f4a]">
          Pagina de contact
        </Link>
      </section>
    </main>
  );
}

export function MasterAdsPaused() {
  useSeo({
    title: "Anunțuri de la meseriași | MasterBun.ro",
    description: "Spațiu planificat pentru prezentări și oferte publicate de meseriași. Publicarea este suspendată temporar.",
    canonical: "/anunturi-de-la-mesteri",
  });

  return (
    <main className="mx-auto flex min-h-[65vh] max-w-3xl items-center justify-center px-5 py-16">
      <section role="status" className="w-full rounded-2xl border border-slate-200 bg-white px-6 py-10 shadow-sm sm:px-12">
        <h1 className="text-3xl font-black text-[#0f1f4a] sm:text-4xl">Anunțuri de la meseriași</h1>
        <p className="mt-5 text-lg leading-8 text-slate-600">
          Spațiu planificat pentru prezentări și oferte publicate de meseriași.
        </p>
        <div className="mt-8 space-y-6 border-t border-slate-200 pt-6">
          <section>
            <h2 className="text-xl font-bold text-[#0f1f4a]">Nu există anunțuri publice</h2>
            <p className="mt-2 leading-7 text-slate-600">
              Adăugarea și consultarea anunțurilor promoționale sunt suspendate. Nu prezentăm materiale fictive.
            </p>
          </section>
          <section>
            <h2 className="text-xl font-bold text-[#0f1f4a]">Înscriere suspendată</h2>
            <p className="mt-2 leading-7 text-slate-600">
              Publicarea de conținut va fi disponibilă după reluarea serviciului.
            </p>
          </section>
        </div>
      </section>
    </main>
  );
}

export function RegistrationPaused() {
  useSeo({
    title: "Înregistrarea și autentificarea sunt suspendate temporar | Masterbun.ro",
    description: "Înregistrările noi și autentificarea pe Masterbun.ro sunt suspendate momentan. Conținutul informativ rămâne disponibil.",
  });
  return (
    <main className="mx-auto flex min-h-[55vh] max-w-3xl items-center justify-center px-5 py-16">
      <section role="status" className="w-full rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm sm:px-12">
        <h1 className="text-3xl font-black text-[#0f1f4a]">Înregistrarea și autentificarea sunt suspendate temporar</h1>
        <p className="mt-5 text-lg leading-8 text-slate-600">
          Momentan nu acceptăm înregistrări noi pentru meseriași, persoane în căutarea unui loc de muncă sau clienți.
          Puteți explora în continuare categoriile de meserii și sfaturile.
        </p>
        <Link href={CATEGORY_BASE_PATH} className="mt-8 inline-flex rounded-xl bg-[#1e3a8a] px-6 py-3 font-bold text-white hover:bg-[#0f1f4a]">
          Vizualizați categoriile
        </Link>
      </section>
    </main>
  );
}

export function MasterRegistrationPaused() {
  return (
    <div className="mx-auto w-full max-w-6xl px-5 pt-12 sm:pt-16">
      <MasterRegistrationPresentation />
      <div className="mx-auto max-w-3xl">
        <RegistrationPaused />
      </div>
    </div>
  );
}