import { Link } from "wouter";
import { Phone, Mail, MapPin } from "lucide-react";
import { SiFacebook, SiInstagram, SiYoutube, SiTiktok } from "react-icons/si";
import { useSiteConfig } from "@/mirror/primary/hooks/useSiteConfig";
import { CATEGORY_BASE_PATH } from "@/mirror/primary/lib/category-paths";
import { MASTER_BASE_PATH } from "@/mirror/primary/lib/master-paths";
import { JOB_BASE_PATH } from "@/mirror/primary/lib/job-paths";
import { ExpansionVote } from "./ExpansionVote";
import { SisterPlatforms } from "./SisterPlatforms";

export function Footer({ paused = false }: { paused?: boolean }) {
  const siteConfig = useSiteConfig();

  return (
    <>
      <SisterPlatforms />
      <ExpansionVote />
      <footer className="mt-auto bg-[#0a1628] pb-6 pt-12 text-white">
        <div className="container mx-auto px-4">
          <div className="mb-10 grid grid-cols-1 gap-10 md:grid-cols-4">
            <div className="flex flex-col gap-4">
              <Link href="/" className="inline-block">
                <span className="text-3xl font-black tracking-tight">
                  <span className="text-[#f97316]">MASTER</span>
                  <span className="text-white">BUN</span>
                  <span className="text-lg text-white/40">.ro</span>
                </span>
              </Link>
              <p className="text-sm leading-relaxed text-gray-400">
                {paused
                  ? "Categoriile de meserii și paginile informative sunt disponibile. Anunțurile publice și înregistrările sunt suspendate temporar."
                  : "Platformă pentru găsirea meseriașilor din România. Găsiți specialistul potrivit sau înscrieți-vă ca meseriaș."}
              </p>
              <div className="flex gap-2 text-gray-400">
                {siteConfig.facebook && <a href={siteConfig.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="flex min-h-11 min-w-11 items-center justify-center transition-colors hover:text-[#f97316]"><SiFacebook className="h-5 w-5" /></a>}
                {siteConfig.tiktok && <a href={siteConfig.tiktok} target="_blank" rel="noopener noreferrer" aria-label="TikTok" className="flex min-h-11 min-w-11 items-center justify-center transition-colors hover:text-[#f97316]"><SiTiktok className="h-5 w-5" /></a>}
                {siteConfig.youtube && <a href={siteConfig.youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="flex min-h-11 min-w-11 items-center justify-center transition-colors hover:text-[#f97316]"><SiYoutube className="h-5 w-5" /></a>}
                {siteConfig.instagram && <a href={siteConfig.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="flex min-h-11 min-w-11 items-center justify-center transition-colors hover:text-[#f97316]"><SiInstagram className="h-5 w-5" /></a>}
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <h3 className="mb-1 text-sm font-black uppercase tracking-widest text-white/50">Navigație</h3>
              <ul className="flex flex-col gap-2 text-sm text-gray-400">
                <li><Link href="/" className="flex min-h-11 items-center hover:text-white">Pagina principală</Link></li>
                <li><Link href={MASTER_BASE_PATH} className="flex min-h-11 items-center hover:text-white">Caută un meseriaș</Link></li>
                <li><Link href={JOB_BASE_PATH} className="flex min-h-11 items-center hover:text-white">Bursa de lucru</Link></li>
                <li><Link href="/munkat-keresok" className="flex min-h-11 items-center hover:text-white">Persoane în căutarea unui loc de muncă</Link></li>
                <li><Link href="/tippek-trukkok" className="hover:text-white">Sfaturi și trucuri</Link></li>
                <li><Link href="/hirdetes-feladasa" className="hover:text-white">Adaugă un anunț</Link></li>
                <li><Link href="/publicitate" className="hover:text-white">Publicitate</Link></li>
                <li><Link href={CATEGORY_BASE_PATH} className="hover:text-white">Descrierea meseriilor</Link></li>
                <li><Link href="/hirdetes-feladasa" className="hover:text-white">Publică un anunț</Link></li>
                <li><Link href="/mesterek-hirdetesei" className="hover:text-white">Anunțuri de la meseriași</Link></li>
                <li><Link href="/webshop" className="hover:text-white">Online piac és bérlés</Link></li>
                <li><Link href="/kontakt" className="hover:text-white">Contact</Link></li>
              </ul>
            </div>

            <div className="flex flex-col gap-3">
              <h3 className="mb-1 text-sm font-black uppercase tracking-widest text-white/50">Informații legale</h3>
              <ul className="flex flex-col gap-2 text-sm text-gray-400">
                <li><Link href="/aszf" className="hover:text-white">Termeni și condiții</Link></li>
                <li><Link href="/adatvedelem" className="hover:text-white">Confidențialitate (GDPR)</Link></li>
                <li><Link href="/cookie-kezeles" className="hover:text-white">Politica privind cookie-urile</Link></li>
                <li><Link href="/arjegyzek" className="hover:text-white">Lista de prețuri</Link></li>
                <li><Link href="/impresszum" className="hover:text-white">Informații legale</Link></li>
                <li><Link href="/rolunk" className="hover:text-white">Despre noi</Link></li>
                <li><Link href="/szabalyzat" className="hover:text-white">Regulament</Link></li>
              </ul>
            </div>

            <div className="flex flex-col gap-3">
              <h3 className="mb-1 text-sm font-black uppercase tracking-widest text-white/50">Contact</h3>
              <ul className="flex flex-col gap-3 text-sm text-gray-400">
                {siteConfig.phone && <li className="flex items-start gap-2">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#f97316]" />
                  <a href={siteConfig.phoneHref} className="hover:text-white">{siteConfig.phone}</a>
                </li>}
                {siteConfig.email && <li className="flex items-start gap-2">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#f97316]" />
                  <a href={`mailto:${siteConfig.email}`} className="hover:text-white">{siteConfig.email}</a>
                </li>}
                {siteConfig.address && <li className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#f97316]" />
                  <span>{siteConfig.address}</span>
                </li>}
              </ul>
            </div>
          </div>

          <div className="flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-sm text-gray-500 md:flex-row">
            <p>© {new Date().getFullYear()} MASTERBUN.RO — Toate drepturile rezervate.</p>
            <p>Platform de servicii de încredere</p>
          </div>
        </div>
      </footer>
    </>
  );
}