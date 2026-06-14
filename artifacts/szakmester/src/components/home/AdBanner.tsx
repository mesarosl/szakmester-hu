import { Link } from "wouter";

interface AdBannerProps {
  variant?: "leaderboard" | "billboard" | "sidebar";
  className?: string;
}

const LEADERBOARD_ADS = [
  {
    label: "PRÉMIUM PARTNER",
    headline: "Hirdessenek nálunk! Érje el napi 50.000+ szakmester-kereső látogatót.",
    cta: "Ajánlatkérés",
    link: "/reklamanyagok",
    bg: "from-[#0f1f4a] to-[#1e3a8a]",
  },
  {
    label: "AJÁNLOTT",
    headline: "Regisztráljon mesterként INGYEN – prémium csomagtól 4.900 Ft/hó!",
    cta: "Regisztráció",
    link: "/hirdetes-feladasa",
    bg: "from-[#c2410c] to-[#f97316]",
  },
];

const ad = LEADERBOARD_ADS[0];

export function AdBanner({ variant = "leaderboard", className = "" }: AdBannerProps) {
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
          <span className="text-[10px] text-gray-300 italic">Hirdetés</span>
        </div>
      </div>
    );
  }

  if (variant === "billboard") {
    return (
      <div className={`w-full ${className}`}>
        <div className="w-full bg-gradient-to-br from-[#0f1f4a] to-[#1e3a8a] rounded-2xl overflow-hidden shadow-lg p-8 md:p-10 text-white flex flex-col md:flex-row items-center gap-6">
          <div className="flex-1 text-center md:text-left">
            <span className="text-xs font-black uppercase tracking-widest text-[#fbbf24]">Kiemelt hirdetési felület</span>
            <h3 className="text-2xl md:text-3xl font-black mt-2">Az Ön vállalkozása ide kerülhetne!</h3>
            <p className="text-blue-200 mt-2 text-sm">Napi 50.000+ látogató, célzott elérés, prémium pozíció.</p>
          </div>
          <div className="shrink-0 flex flex-col items-center gap-3">
            <div className="text-center">
              <div className="text-3xl font-black text-[#fbbf24]">9.900 Ft</div>
              <div className="text-blue-200 text-xs">/ hónaptól</div>
            </div>
            <Link href="/reklamanyagok">
              <button className="bg-[#f97316] hover:bg-[#ea6c0a] text-white font-black px-8 py-3 rounded-xl transition-colors">
                Érdekel! →
              </button>
            </Link>
          </div>
        </div>
        <div className="text-right mt-1">
          <span className="text-[10px] text-gray-300 italic">Hirdetés</span>
        </div>
      </div>
    );
  }

  return null;
}

/* Grid of 8 advertiser spots */
export function AdvertiserGrid() {
  const PARTNERS = [
    { name: "BoschService", emoji: "🔧", color: "bg-red-50 border-red-200 text-red-700" },
    { name: "OBI Áruház", emoji: "🏪", color: "bg-orange-50 border-orange-200 text-orange-700" },
    { name: "HungaroBau", emoji: "🧱", color: "bg-amber-50 border-amber-200 text-amber-700" },
    { name: "ÉpítőAnyag.hu", emoji: "🪵", color: "bg-yellow-50 border-yellow-200 text-yellow-700" },
  ];

  const EMPTY = Array.from({ length: 12 });

  return (
    <div className="py-14 bg-[#f8fafc]">
      <div className="container mx-auto px-4">
        <div className="flex items-end justify-between mb-6">
          <div>
            <span className="text-xs font-black uppercase tracking-widest text-[#f97316]">Partnereink</span>
            <h2 className="text-2xl font-black text-[#0f1f4a] mt-1">Kiemelt hirdetők &amp; B2B partnerek</h2>
          </div>
          <Link href="/hirdetes-feladasa">
            <button className="text-sm font-bold text-[#1e3a8a] hover:underline hidden sm:block">Legyen Ön is partner →</button>
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
          {/* Active partner spots */}
          {PARTNERS.map((p) => (
            <Link key={p.name} href="/hirdetes-feladasa">
              <div className={`aspect-square rounded-xl border-2 ${p.color} flex flex-col items-center justify-center p-2 text-center hover:scale-105 transition-transform cursor-pointer shadow-sm`}>
                <div className="text-3xl mb-1">{p.emoji}</div>
                <span className="text-[10px] font-bold leading-tight">{p.name}</span>
              </div>
            </Link>
          ))}
          {/* Empty / available spots */}
          {EMPTY.map((_, i) => (
            <Link key={i} href="/hirdetes-feladasa">
              <div className="aspect-square bg-white border-2 border-dashed border-gray-200 hover:border-[#f97316] rounded-xl flex flex-col items-center justify-center p-2 text-center cursor-pointer hover:bg-orange-50 transition-all group">
                <div className="text-xl mb-1 text-gray-300 group-hover:text-[#f97316] transition-colors">+</div>
                <span className="text-[10px] font-bold text-gray-300 group-hover:text-[#f97316] transition-colors leading-tight">
                  Szabad hely
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
