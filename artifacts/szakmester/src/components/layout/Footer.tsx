import { Link } from "wouter";
import { Phone, Mail, MapPin } from "lucide-react";
import { SiFacebook, SiInstagram, SiYoutube, SiTiktok } from "react-icons/si";
import { useSiteConfig } from "@/hooks/useSiteConfig";

const DACH_FLAGS = [
  { flag: "🇩🇪", label: "Deutschland" },
  { flag: "🇦🇹", label: "Österreich" },
];
const BALKAN_FLAGS = [
  { flag: "🇸🇮", label: "Slovenija" },
  { flag: "🇭🇷", label: "Hrvatska" },
  { flag: "🇷🇸", label: "Srbija" },
  { flag: "🇧🇦", label: "Bosna" },
  { flag: "🇲🇰", label: "Makedonija" },
  { flag: "🇲🇪", label: "Crna Gora" },
];

function FlagGroup({
  flags, domain, accent,
}: { flags: typeof DACH_FLAGS; domain: string; accent: string }) {
  return (
    <a
      href={`https://${domain}`}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex flex-col items-center gap-2 px-6 py-4 rounded-2xl border border-white/10 hover:border-white/30 transition-all duration-200 hover:bg-white/5 cursor-pointer no-underline"
    >
      <div className="flex items-center gap-2">
        {flags.map((f) => (
          <span key={f.label} title={f.label} className="text-3xl leading-none select-none" style={{ filter: "drop-shadow(0 1px 3px rgba(0,0,0,.4))" }}>
            {f.flag}
          </span>
        ))}
      </div>
      <span
        className="text-sm font-black tracking-wide transition-colors group-hover:text-white"
        style={{ color: accent }}
      >
        {domain}
      </span>
      <span className="text-xs text-white/30 group-hover:text-white/50 transition-colors">
        Hamarosan — Coming soon
      </span>
    </a>
  );
}

export function Footer() {
  const siteConfig = useSiteConfig();
  return (
    <>
    {/* ── Nemzetközi partnerdomainek ── */}
    <div className="bg-[#060e1c] border-t border-white/5">
      <div className="container mx-auto px-4 py-8">
        <p className="text-center text-xs font-bold uppercase tracking-widest text-white/25 mb-5">
          Testvérplatformok — Sister platforms
        </p>
        <div className="flex flex-wrap justify-center items-center gap-4">
          <FlagGroup flags={DACH_FLAGS}   domain="www.fachmeister.eu" accent="#f97316" />
          <div className="w-px h-16 bg-white/10 hidden sm:block" />
          <FlagGroup flags={BALKAN_FLAGS} domain="www.mojmajstor.eu"  accent="#38bdf8" />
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
