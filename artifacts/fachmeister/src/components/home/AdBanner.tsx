import { Link, useLocation } from "wouter";
import { AdRotator } from "@/components/ads/AdRotator";
import { countryPath } from "@/lib/country-routes";

const SLOT_BILLBOARD = import.meta.env.VITE_ADSENSE_SLOT_BILLBOARD as string | undefined;
const SLOT_SIDEBAR   = import.meta.env.VITE_ADSENSE_SLOT_SIDEBAR   as string | undefined;

type AdBannerVariant = "leaderboard" | "billboard" | "sidebar" | "skyscraper";

interface AdBannerProps {
  variant?: AdBannerVariant;
  className?: string;
}

/* ── Leaderboard: always internal promo ── */
const LEADERBOARD_ADS = [
  {
    label: "PREMIUM-PARTNER",
    headline: "Werben Sie bei uns und erreichen Sie täglich über 50.000 Menschen auf Fachhandwerker-Suche.",
    cta: "Angebot anfordern",
    link: "/werbematerialien",
    bg: "from-[#0f1f4a] to-[#1e3a8a]",
  },
  {
    label: "EMPFEHLUNG",
    headline: "Registrieren Sie sich kostenlos als Handwerker und präsentieren Sie Ihr Profil.",
    cta: "Registrieren",
    link: "/registrierung/handwerker",
    bg: "from-[#c2410c] to-[#f97316]",
  },
];

const ad = LEADERBOARD_ADS[0];

/* ── Promo content: billboard (horizontal) ── */
const BillboardPromo = (
  <div className="w-full h-full bg-gradient-to-br from-[#0f1f4a] to-[#1e3a8a] rounded-2xl flex flex-col md:flex-row items-center gap-6 p-8 md:p-10 text-white">
    <div className="flex-1 text-center md:text-left">
      <span className="text-xs font-black uppercase tracking-widest text-[#fbbf24]">Bevorzugter Werbeplatz</span>
      <h3 className="text-2xl md:text-3xl font-black mt-2">Ihr Unternehmen könnte hier erscheinen!</h3>
      <p className="text-blue-200 mt-2 text-sm">Über 50.000 Besucher täglich, gezielte Reichweite und eine Premium-Position.</p>
    </div>
    <div className="shrink-0 flex flex-col items-center gap-3">
      <Link href="/werbematerialien">
        <button className="bg-[#f97316] hover:bg-[#ea6c0a] text-white font-black px-8 py-3 rounded-xl transition-colors">
          Interesse? →
        </button>
      </Link>
    </div>
  </div>
);

/* ── Promo content: sidebar / skyscraper (vertical) ── */
const SidebarPromo = ({ registrationHref }: { registrationHref: string }) => (
  <div className="w-full h-full bg-gradient-to-b from-[#0f1f4a] to-[#1e3a8a] rounded-2xl flex flex-col items-center justify-center gap-4 p-5 text-white text-center">
    <div className="text-4xl">👷</div>
    <div>
      <p className="text-xs font-black uppercase tracking-widest text-[#fbbf24]">Sind Sie Handwerker?</p>
      <p className="text-base font-black mt-1">Registrieren Sie sich kostenlos!</p>
    </div>
    <Link href={registrationHref}>
      <button className="bg-[#f97316] hover:bg-[#ea6c0a] text-white font-black px-5 py-2 rounded-xl text-sm transition-colors">
        Profil erstellen →
      </button>
    </Link>
    <p className="text-[10px] text-blue-300">✓ Kostenlos ✓ Privat ✓ Jederzeit löschbar</p>
  </div>
);

export function AdBanner({ variant = "leaderboard", className = "" }: AdBannerProps) {
  const [location] = useLocation();
  const country = location.startsWith("/at") ? "at" : location.startsWith("/de") ? "de" : null;
  const registrationHref = country ? countryPath(country, "/info") : "/registrierung/handwerker";
  const countryName = country === "at" ? "Österreich" : "Deutschland";
  const statusNote = country ? (
    <p className="mt-2 rounded-md bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-950" role="status">
      Hinweis für {countryName}: öffentliche Registrierungen sind pausiert; Reichweiten- und Angebotsangaben sind nicht bestätigt.{" "}
      <Link href={registrationHref} className="font-bold underline underline-offset-2">Status ansehen</Link>
    </p>
  ) : null;
  /* ── Leaderboard: internal promotion (does not rotate) ── */
  if (variant === "leaderboard") {
    return (
      <div className={`w-full ${className}`}>
        <div className={`w-full bg-gradient-to-r ${ad.bg} rounded-xl overflow-hidden shadow-md`}>
          <div className="flex items-center justify-between px-6 md:px-10 py-4 gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <span className="text-[10px] font-black uppercase tracking-widest text-white/50 shrink-0 hidden sm:block">
                {ad.label}
              </span>
              <p className="text-sm md:text-base font-bold text-white truncate">{ad.headline}</p>
            </div>
            <Link href={ad.link} className="shrink-0">
              <button className="bg-white text-[#1e3a8a] hover:bg-gray-100 font-black px-5 py-2 rounded-lg text-sm whitespace-nowrap transition-colors">
                {ad.cta} →
              </button>
            </Link>
          </div>
        </div>
        <div className="text-right mt-1">
          <span className="text-[10px] text-gray-300 italic">Anzeige</span>
        </div>
        {statusNote}
      </div>
    );
  }

  /* ── Billboard: 4-second promotion → AdSense ── */
  if (variant === "billboard") {
    return (
      <div className={`w-full ${className}`}>
        <AdRotator
          slot={SLOT_BILLBOARD}
          adFormat="horizontal"
          promoContent={BillboardPromo}
          promoSeconds={4}
          minHeight={180}
          className="w-full rounded-2xl overflow-hidden shadow-lg"
        />
        <div className="text-right mt-1">
          <span className="text-[10px] text-gray-300 italic">Anzeige</span>
        </div>
        {statusNote}
      </div>
    );
  }

  /* ── Sidebar / Skyscraper: 4-second promotion → AdSense ── */
  if (variant === "sidebar" || variant === "skyscraper") {
    return (
      <div className={`w-full ${className}`}>
        <AdRotator
          slot={SLOT_SIDEBAR}
          adFormat="vertical"
          promoContent={<SidebarPromo registrationHref={registrationHref} />}
          promoSeconds={4}
          minHeight={280}
          className="w-full rounded-2xl overflow-hidden shadow-lg"
        />
        <div className="text-right mt-1">
          <span className="text-[10px] text-gray-300 italic">Anzeige</span>
        </div>
        {statusNote}
      </div>
    );
  }

  return null;
}

/* Grid of advertiser spots */
export function AdvertiserGrid() {
  const PARTNERS = [
    { name: "BoschService", emoji: "🔧", color: "bg-red-50 border-red-200 text-red-700" },
    { name: "OBI Baumarkt", emoji: "🏪", color: "bg-orange-50 border-orange-200 text-orange-700" },
    { name: "HungaroBau", emoji: "🧱", color: "bg-amber-50 border-amber-200 text-amber-700" },
    { name: "Baustoffhandel", emoji: "🪵", color: "bg-yellow-50 border-yellow-200 text-yellow-700" },
  ];

  const EMPTY = Array.from({ length: 12 });

  return (
    <div className="py-14 bg-[#f8fafc]">
      <div className="container mx-auto px-4">
        <div className="flex items-end justify-between mb-6">
          <div>
            <span className="text-xs font-black uppercase tracking-widest text-[#f97316]">Unsere Partner</span>
            <h2 className="text-2xl font-black text-[#0f1f4a] mt-1">Ausgewählte Werbepartner &amp; B2B-Partner</h2>
          </div>
          <Link href="/werbematerialien">
            <button className="text-sm font-bold text-[#1e3a8a] hover:underline hidden sm:block">Werden Sie Partner →</button>
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
          {PARTNERS.map((p) => (
            <Link key={p.name} href="/werbematerialien">
              <div className={`aspect-square rounded-xl border-2 ${p.color} flex flex-col items-center justify-center p-2 text-center hover:scale-105 transition-transform cursor-pointer shadow-sm`}>
                <div className="text-3xl mb-1">{p.emoji}</div>
                <span className="text-[10px] font-bold leading-tight">{p.name}</span>
              </div>
            </Link>
          ))}
          {EMPTY.map((_, i) => (
            <Link key={i} href="/werbematerialien">
              <div className="aspect-square bg-white border-2 border-dashed border-gray-200 hover:border-[#f97316] rounded-xl flex flex-col items-center justify-center p-2 text-center cursor-pointer hover:bg-orange-50 transition-all group">
                <div className="text-xl mb-1 text-gray-300 group-hover:text-[#f97316] transition-colors">+</div>
                <span className="text-[10px] font-bold text-gray-300 group-hover:text-[#f97316] transition-colors leading-tight">
                  Freier Werbeplatz
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
