import { Link } from "wouter";
import { Phone, Mail, MapPin } from "lucide-react";
import { SiFacebook, SiInstagram, SiYoutube, SiTiktok } from "react-icons/si";
import { useSiteConfig } from "@/hooks/useSiteConfig";
import { useEffect, useState } from "react";

/* ─── Balkan cycling data ─────────────────────────────── */
const BALKAN = [
  { flag: "🇸🇮", lang: "Slovenščina",  welcome: "Dobrodošli",       country: "Slovenija"   },
  { flag: "🇭🇷", lang: "Hrvatski",     welcome: "Dobrodošli",       country: "Hrvatska"    },
  { flag: "🇷🇸", lang: "Српски",       welcome: "Добродошли",       country: "Srbija"      },
  { flag: "🇧🇦", lang: "Bosanski",     welcome: "Dobrodošli",       country: "Bosna i Herce­govina" },
  { flag: "🇲🇰", lang: "Македонски",   welcome: "Добредојдовте",    country: "Makedonija"  },
  { flag: "🇲🇪", lang: "Crnogorski",   welcome: "Dobrodošli",       country: "Crna Gora"   },
];

/* ─── Waving flag ─────────────────────────────────────── */
function WavingFlag({ flag, size = "5xl" }: { flag: string; size?: string }) {
  return (
    <span
      className={`text-${size} select-none inline-block`}
      style={{
        animation: "flagWave 2.4s ease-in-out infinite",
        transformOrigin: "left center",
        display: "inline-block",
        filter: "drop-shadow(0 4px 8px rgba(0,0,0,.5))",
        lineHeight: 1,
      }}
    >
      {flag}
    </span>
  );
}

/* ─── DACH left panel ─────────────────────────────────── */
function DACHPanel() {
  return (
    <a
      href="https://www.fachmeister.eu"
      target="_blank"
      rel="noopener noreferrer"
      className="group flex flex-col items-center gap-5 flex-1 min-w-[260px] max-w-sm px-8 py-7 rounded-2xl border border-white/10 hover:border-orange-500/40 hover:bg-white/5 transition-all duration-300 cursor-pointer no-underline"
    >
      {/* flags */}
      <div className="flex items-end gap-5">
        <WavingFlag flag="🇩🇪" size="6xl" />
        <WavingFlag flag="🇦🇹" size="6xl" />
      </div>
      {/* welcome texts */}
      <div className="text-center space-y-1">
        <p className="text-white/80 text-base font-semibold tracking-wide group-hover:text-white transition-colors">
          🤝 Willkommen, Deutschland
        </p>
        <p className="text-white/80 text-base font-semibold tracking-wide group-hover:text-white transition-colors">
          🤝 Willkommen, Österreich
        </p>
      </div>
      {/* domain */}
      <span className="text-lg font-black tracking-wide text-orange-400 group-hover:text-orange-300 transition-colors">
        www.fachmeister.eu
      </span>
      <span className="text-xs text-white/30 group-hover:text-white/50 transition-colors">
        Hamarosan — Demnächst
      </span>
    </a>
  );
}

/* ─── Balkan right panel ──────────────────────────────── */
function BalkanPanel() {
  const [idx, setIdx] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const iv = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setIdx((i) => (i + 1) % BALKAN.length);
        setVisible(true);
      }, 400);
    }, 2800);
    return () => clearInterval(iv);
  }, []);

  const cur = BALKAN[idx];

  return (
    <a
      href="https://www.mojmajstor.eu"
      target="_blank"
      rel="noopener noreferrer"
      className="group flex flex-col items-center gap-5 flex-1 min-w-[260px] max-w-sm px-8 py-7 rounded-2xl border border-white/10 hover:border-sky-500/40 hover:bg-white/5 transition-all duration-300 cursor-pointer no-underline"
    >
      {/* cycling flag */}
      <div
        className="transition-all duration-300"
        style={{ opacity: visible ? 1 : 0, transform: visible ? "scale(1)" : "scale(0.85)" }}
      >
        <WavingFlag flag={cur.flag} size="7xl" />
      </div>
      {/* cycling welcome text */}
      <div
        className="text-center space-y-1 min-h-[3.5rem] flex flex-col justify-center transition-all duration-300"
        style={{ opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(8px)" }}
      >
        <p className="text-white/50 text-xs uppercase tracking-widest">{cur.lang} — {cur.country}</p>
        <p className="text-white/90 text-xl font-black group-hover:text-white transition-colors">
          🤝 {cur.welcome}
        </p>
      </div>
      {/* all flags row */}
      <div className="flex items-center gap-2 flex-wrap justify-center">
        {BALKAN.map((b, i) => (
          <span
            key={b.country}
            className="text-2xl select-none transition-all duration-300"
            style={{
              opacity: i === idx ? 1 : 0.35,
              transform: i === idx ? "scale(1.25)" : "scale(1)",
              filter: i === idx ? "drop-shadow(0 2px 6px rgba(0,0,0,.5))" : "none",
            }}
          >
            {b.flag}
          </span>
        ))}
      </div>
      {/* domain */}
      <span className="text-lg font-black tracking-wide text-sky-400 group-hover:text-sky-300 transition-colors">
        www.mojmajstor.eu
      </span>
      <span className="text-xs text-white/30 group-hover:text-white/50 transition-colors">
        Hamarosan — Uskoro
      </span>
    </a>
  );
}

/* ─── Main Footer ─────────────────────────────────────── */
export function Footer() {
  const siteConfig = useSiteConfig();
  return (
    <>
    {/* ── Testvérplatformok sáv ── */}
    <div className="bg-[#060e1c] border-t border-white/5">
      <style>{`
        @keyframes flagWave {
          0%   { transform: rotate(0deg)  skewY(0deg); }
          15%  { transform: rotate(-4deg) skewY(-2deg); }
          30%  { transform: rotate(3deg)  skewY(1.5deg); }
          45%  { transform: rotate(-3deg) skewY(-1.5deg); }
          60%  { transform: rotate(4deg)  skewY(2deg); }
          75%  { transform: rotate(-2deg) skewY(-1deg); }
          90%  { transform: rotate(2deg)  skewY(1deg); }
          100% { transform: rotate(0deg)  skewY(0deg); }
        }
      `}</style>
      <div className="container mx-auto px-4 py-10">
        <p className="text-center text-xs font-bold uppercase tracking-widest text-white/20 mb-8">
          Testvérplatformok — Sister platforms
        </p>
        <div className="flex flex-wrap justify-center items-stretch gap-6">
          <DACHPanel />
          <div className="w-px bg-white/10 self-stretch hidden sm:block" />
          <BalkanPanel />
        </div>
      </div>
    </div>

    <footer className="bg-[#0a1628] text-white pt-14 pb-6 mt-auto">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-10">
          {/* Column 1: Logo & About */}
          <div className="md:col-span-1 flex flex-col gap-4">
            <Link href="/" className="inline-block">
              <span className="text-3xl font-black tracking-tight">
                <span className="text-[#f97316]">SZAK</span>
                <span className="text-white">MESTER</span>
                <span className="text-white/40 text-lg">.hu</span>
              </span>
            </Link>
            <p className="text-gray-400 text-sm leading-relaxed">
              Magyarország legmegbízhatóbb szakember keresője. Találja meg a megfelelő mestert, vagy jelentkezzen kivitelezőnek!
            </p>
            <div className="flex gap-4 text-gray-400">
              <a href="#" className="hover:text-[#f97316] transition-colors"><SiFacebook className="w-5 h-5" /></a>
              <a href="#" className="hover:text-[#f97316] transition-colors"><SiTiktok className="w-5 h-5" /></a>
              <a href="#" className="hover:text-[#f97316] transition-colors"><SiYoutube className="w-5 h-5" /></a>
              <a href="#" className="hover:text-[#f97316] transition-colors"><SiInstagram className="w-5 h-5" /></a>
            </div>
          </div>

          {/* Column 2: Navigation */}
          <div className="flex flex-col gap-3">
            <h3 className="text-sm font-black uppercase tracking-widest text-white/50 mb-1">Navigáció</h3>
            <ul className="flex flex-col gap-2 text-sm text-gray-400">
              <li><Link href="/" className="hover:text-white transition-colors">Főoldal</Link></li>
              <li><Link href="/szakmesterek" className="hover:text-white transition-colors">Szakmester kereső</Link></li>
              <li><Link href="/munkaborze" className="hover:text-white transition-colors">Munkabörze</Link></li>
              <li><Link href="/tippek-trukkok" className="hover:text-white transition-colors">Tippek és trükkök</Link></li>
              <li><Link href="/mesterségek" className="hover:text-white transition-colors">Mesterségek leírása</Link></li>
              <li><Link href="/hirdetes-feladasa" className="hover:text-white transition-colors">Hirdetés feladása</Link></li>
              <li><Link href="/reklamanyagok" className="hover:text-white transition-colors">Reklámanyagok</Link></li>
              <li><Link href="/kontakt" className="hover:text-white transition-colors">Kontakt</Link></li>
            </ul>
          </div>

          {/* Column 3: Legal */}
          <div className="flex flex-col gap-3">
            <h3 className="text-sm font-black uppercase tracking-widest text-white/50 mb-1">Jogi</h3>
            <ul className="flex flex-col gap-2 text-sm text-gray-400">
              <li><Link href="/aszf" className="hover:text-white transition-colors">ÁSZF</Link></li>
              <li><Link href="/adatvedelem" className="hover:text-white transition-colors">Adatvédelem (GDPR)</Link></li>
              <li><Link href="/cookie-kezeles" className="hover:text-white transition-colors">Cookie kezelés</Link></li>
              <li><Link href="/arjegyzek" className="hover:text-white transition-colors">Árjegyzék</Link></li>
              <li><Link href="/impresszum" className="hover:text-white transition-colors">Impresszum</Link></li>
              <li><Link href="/rolunk" className="hover:text-white transition-colors">Rólunk</Link></li>
              <li><Link href="/szabalyzat" className="hover:text-white transition-colors">Szabályzat</Link></li>
            </ul>
          </div>

          {/* Column 4: Contact */}
          <div className="flex flex-col gap-3">
            <h3 className="text-sm font-black uppercase tracking-widest text-white/50 mb-1">Elérhetőség</h3>
            <ul className="flex flex-col gap-3 text-sm text-gray-400">
              <li className="flex items-start gap-2">
                <Phone className="w-4 h-4 text-[#f97316] shrink-0 mt-0.5" />
                <a href={siteConfig.phoneHref} className="hover:text-white transition-colors">{siteConfig.phone}</a>
              </li>
              <li className="flex items-start gap-2">
                <Mail className="w-4 h-4 text-[#f97316] shrink-0 mt-0.5" />
                <a href={`mailto:${siteConfig.email}`} className="hover:text-white transition-colors">{siteConfig.email}</a>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#f97316] shrink-0 mt-0.5" />
                <span>{siteConfig.address}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-3 text-sm text-gray-500">
          <p>© {new Date().getFullYear()} SZAKMESTER.HU — Minden jog fenntartva.</p>
          <p className="text-gray-500">Megbízható Magyar Szolgáltatói Platform</p>
        </div>
      </div>
    </footer>
    </>
  );
}
