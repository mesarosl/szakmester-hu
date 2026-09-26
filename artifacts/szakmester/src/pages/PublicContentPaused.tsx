import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { Menu, Phone, X } from "lucide-react";
import { SiFacebook, SiInstagram, SiTiktok, SiYoutube } from "react-icons/si";
import { useSeo } from "@/hooks/useSeo";
import { useSiteConfig } from "@/hooks/useSiteConfig";
import { InfoStrip } from "@/components/layout/InfoStrip";
import { Footer } from "@/components/layout/Footer";
import { BannerSlot, BannerOutsideListings, MiddleBannerFallback } from "@/components/ads/BannerSlot";
import { isHandheldDevice } from "@/lib/navigation-device";

const navigation = [
  { href: "/", label: "Főoldal" },
  { href: "/mesterségek", label: "Kategóriák" },
  { href: "/szakmesterek", label: "Szakmesterek" },
  { href: "/munkaborze", label: "Munkabörze" },
  { href: "/munkat-keresok", label: "Munkát keresők" },
  { href: "/rolunk", label: "Rólunk" },
  { href: "/kontakt", label: "Kapcsolat" },
];

function safeSocialUrl(value: string): string | null {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

export function PausedSiteLayout({ children }: { children: ReactNode }) {
  const { slogan, phone, phoneHref, facebook, instagram, tiktok, youtube } = useSiteConfig();
  const [location] = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [touchNavigation] = useState(isHandheldDevice);
  const socials = [
    { label: "Facebook", href: safeSocialUrl(facebook), Icon: SiFacebook },
    { label: "TikTok", href: safeSocialUrl(tiktok), Icon: SiTiktok },
    { label: "YouTube", href: safeSocialUrl(youtube), Icon: SiYoutube },
    { label: "Instagram", href: safeSocialUrl(instagram), Icon: SiInstagram },
  ].filter((item): item is typeof item & { href: string } => item.href !== null);

  useEffect(() => {
    setMenuOpen(false);
  }, [location]);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className={`${touchNavigation ? "site-touch-navigation " : ""}relative z-50 bg-[#0f1f4a] text-white`}>
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-5">
          <Link href="/" onClick={() => setMenuOpen(false)} className="shrink-0 text-xl font-black tracking-tight sm:text-2xl">
            <span className="text-[#f97316]">SZAK</span>MESTER<span className="text-xs">.HU</span>
          </Link>
          <span className="site-paused-slogan hidden flex-1 text-center text-xl text-[#fbbf24] lg:block" style={{ fontFamily: "'Dancing Script', cursive" }}>
            {slogan}
          </span>
          <div className="hidden items-center gap-2 md:flex">
            {socials.map(({ label, href, Icon }) => (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}
                className="rounded p-1.5 text-white/80 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-[#fbbf24]">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </a>
            ))}
            {phone && (
              <a href={phoneHref} className="ml-1 inline-flex items-center gap-1.5 border-l border-white/20 pl-3 text-sm font-semibold hover:text-[#fbbf24]">
                <Phone className="h-4 w-4 text-[#f97316]" aria-hidden="true" />{phone}
              </a>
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
        <nav aria-label="Fő navigáció" className="site-desktop-navigation bg-[#1e3a8a]">
          <div className="mx-auto flex max-w-6xl items-center justify-center gap-2 px-5 text-sm font-semibold">
              {navigation.map(item => (
                 <Link key={item.href} href={item.href} aria-current={location === item.href ? "page" : undefined} className="shrink-0 px-3 py-2.5 hover:bg-white/10 hover:text-[#fbbf24] focus-visible:outline-2 focus-visible:outline-[#fbbf24]">{item.label}</Link>
              ))}
          </div>
        </nav>
        <nav
          id="paused-mobile-navigation"
          aria-label="Mobil navigáció"
          className={`${menuOpen ? "flex" : "hidden"} site-mobile-navigation absolute inset-x-0 top-full max-h-[calc(100dvh-4.5rem)] flex-col overflow-y-auto border-t border-white/15 bg-[#0f1f4a] px-5 py-2 shadow-xl`}
          onKeyDown={event => { if (event.key === "Escape") setMenuOpen(false); }}
        >
          {socials.length > 0 && (
            <div className="flex justify-center gap-4 border-b border-white/10 py-3">
              {socials.map(({ label, href, Icon }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}
                  className="rounded p-2 text-white/80 hover:text-[#fbbf24] focus-visible:outline-2 focus-visible:outline-[#fbbf24]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </a>
              ))}
            </div>
          )}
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
          href="/mesterségek"
          className="mt-8 inline-flex min-h-12 items-center justify-center rounded-xl bg-[#1e3a8a] px-6 py-3 font-bold text-white hover:bg-[#0f1f4a] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-300"
        >
          Kategóriák megtekintése
        </Link>
      </section>
    </main>
  );
}