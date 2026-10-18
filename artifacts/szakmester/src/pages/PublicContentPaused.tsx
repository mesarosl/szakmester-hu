import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { ChevronDown, ClipboardList, Hammer, Menu, Phone, Search, User, X } from "lucide-react";
import { SiFacebook, SiInstagram, SiTiktok, SiYoutube } from "react-icons/si";
import { useSeo } from "@/hooks/useSeo";
import { CATEGORY_BASE_PATH } from "@/lib/category-paths";
import { MASTER_BASE_PATH } from "@/lib/master-paths";
import { JOB_BASE_PATH } from "@/lib/job-paths";
import { useSiteConfig } from "@/hooks/useSiteConfig";
import { InfoStrip } from "@/components/layout/InfoStrip";
import { Footer } from "@/components/layout/Footer";
import { BannerSlot, BannerOutsideListings, MiddleBannerFallback } from "@/components/ads/BannerSlot";
import { isHandheldDevice } from "@/lib/navigation-device";
import { MasterRegistrationPresentation } from "@/components/MasterRegistrationPresentation";

const navigation = [
  { href: "/", label: "Főoldal" },
  { href: CATEGORY_BASE_PATH, label: "Kategóriák" },
  { href: MASTER_BASE_PATH, label: "Szakmesterek" },
  { href: JOB_BASE_PATH, label: "Munkabörze" },
  { href: "/munkat-keresok", label: "Munkát keresők" },
  { href: "/tippek-trukkok", label: "Tippek és trükkök" },
  { href: "/rolunk", label: "Rólunk" },
  { href: "/kontakt", label: "Kapcsolat" },
  { href: "/mesterek-hirdetesei", label: "Mesterek hirdetései" },
  { href: "/webshop", label: "Online piac és bérlés" },
];

const registrationOptions = [
  { href: "/regisztracio/mester", label: "Szakember vagyok", Icon: Hammer },
  { href: "/regisztracio/munkas", label: "Munkát keresek", Icon: Search },
  { href: "/regisztracio/megrendelo", label: "Munkát adok fel", Icon: ClipboardList },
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
    <div className="flex items-center justify-center gap-1" aria-label="Közösségi oldalak">
      {socials.map(({ label, href, Icon }) => href ? (
        <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}
          className="rounded p-2 text-white/80 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-[#fbbf24]">
          <Icon className="h-4 w-4" aria-hidden="true" />
        </a>
      ) : (
        <span key={label} role="img" aria-label={`${label} – link nincs megadva`} title={`${label} – link nincs megadva`}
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
            <span className="text-[#f97316]">SZAK</span>MESTER<span className="text-xs">.HU</span>
          </Link>
          <span data-logo-slogan="" data-platform-slogan-font="" className="hidden flex-1 text-center text-xl text-[#fbbf24] lg:block" style={{ fontFamily: '"Szakmester Slogan Reference", cursive', fontSize: "20px", lineHeight: "28px", fontWeight: 700, textTransform: "none" }}>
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
              <User className="h-4 w-4" aria-hidden="true" />Belépés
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
                    <p className="px-2 py-1 text-xs text-slate-500">A regisztráció átmenetileg szünetel.</p>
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
            aria-label={menuOpen ? "Menü bezárása" : "Menü megnyitása"}
            aria-controls="paused-mobile-navigation"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(open => !open)}
            className="site-mobile-navigation-toggle min-h-11 shrink-0 items-center gap-1.5 rounded-lg border border-white/30 px-2.5 text-sm font-bold hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#fbbf24]"
          >
            {menuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            Menü
          </button>
        </div>
        <div data-logo-slogan="" data-platform-slogan-font="" className="border-t border-white/10 px-4 py-2 text-center text-xl text-[#fbbf24] lg:hidden"
          style={{ fontFamily: '"Szakmester Slogan Reference", cursive', fontSize: "20px", lineHeight: "28px", fontWeight: 700, textTransform: "none" }}>
          {slogan}
        </div>
        <div className="flex justify-center border-t border-white/10 pb-1 md:hidden">
          <SocialIcons socials={socials} />
        </div>
        <nav aria-label="Fő navigáció" className="site-desktop-navigation bg-[#1e3a8a]">
           <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center px-3 text-xs font-semibold">
              {navigation.map(item => (
                  <Link key={item.href} href={item.href} aria-current={location === item.href ? "page" : undefined} className="shrink-0 px-2 py-2.5 hover:bg-white/10 hover:text-[#fbbf24] focus-visible:outline-2 focus-visible:outline-[#fbbf24]">{item.label}</Link>
              ))}
              <a data-master-suite="sos-link" className="master-suite-sos-link shrink-0 px-3 py-2.5" href={`${import.meta.env.BASE_URL}sos-mentoszolgalat.php`}>SOS 0–24</a>
          </div>
        </nav>
        <nav
          id="paused-mobile-navigation"
          aria-label="Mobil navigáció"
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
            className="border-b border-white/10 px-2 py-3 text-base font-semibold hover:text-[#fbbf24]">Belépés – szünetel</Link>
          {registrationVisible && (
            <div className="border-t border-white/10 py-2">
              <div className="px-2 py-2 text-base font-bold text-[#fbbf24]">{registrationLabel} – átmenetileg szünetel</div>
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
    title: "A hirdetések átmenetileg nem érhetők el | Szakmester.hu",
    description: "A Szakmester.hu nyilvános hirdetései és profiljai átmenetileg nem érhetők el. A kategóriák továbbra is megtekinthetők.",
  });

  return (
    <main className="mx-auto flex min-h-[65vh] max-w-3xl items-center justify-center px-5 py-16">
      <section role="status" className="w-full rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm sm:px-12">
        <h1 className="text-3xl font-black text-[#0f1f4a] sm:text-4xl">Jelenleg nincsenek hirdetések</h1>
        <p className="mx-auto mt-5 max-w-xl text-lg leading-8 text-slate-600">
          A korábbi hirdetéseket, mesterprofilokat és munkakereső profilokat eltávolítottuk.
          Az új bejegyzések megjelenítése és a nyilvános beküldés átmenetileg szünetel.
        </p>
        <Link
          href={CATEGORY_BASE_PATH}
          className="mt-8 inline-flex min-h-12 items-center justify-center rounded-xl bg-[#1e3a8a] px-6 py-3 font-bold text-white hover:bg-[#0f1f4a] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-300"
        >
          Kategóriák megtekintése
        </Link>
      </section>
    </main>
  );
}

export function RegistrationPaused() {
  useSeo({
    title: "A regisztráció és belépés átmenetileg szünetel | Szakmester.hu",
    description: "A Szakmester.hu új regisztrációi és a belépés jelenleg szünetelnek. A tájékoztató tartalmak továbbra is elérhetők.",
  });
  return (
    <main className="mx-auto flex min-h-[55vh] max-w-3xl items-center justify-center px-5 py-16">
      <section role="status" className="w-full rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm sm:px-12">
        <h1 className="text-3xl font-black text-[#0f1f4a]">A regisztráció és belépés átmenetileg szünetel</h1>
        <p className="mt-5 text-lg leading-8 text-slate-600">
          Új szakember-, munkakereső- és megrendelői regisztrációt jelenleg nem fogadunk.
          A szakmakategóriákat és a tippeket továbbra is böngészheti.
        </p>
        <Link href={CATEGORY_BASE_PATH} className="mt-8 inline-flex rounded-xl bg-[#1e3a8a] px-6 py-3 font-bold text-white hover:bg-[#0f1f4a]">
          Kategóriák megtekintése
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