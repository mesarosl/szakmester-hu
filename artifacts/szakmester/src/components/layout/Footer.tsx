import { Link } from "wouter";
import { Phone, Mail, MapPin } from "lucide-react";
import { SiFacebook, SiInstagram, SiYoutube, SiTiktok } from "react-icons/si";
import { useSiteConfig } from "@/hooks/useSiteConfig";
import { CATEGORY_BASE_PATH } from "@/lib/category-paths";
import { MASTER_BASE_PATH } from "@/lib/master-paths";
import { JOB_BASE_PATH } from "@/lib/job-paths";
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
                  <span className="text-[#f97316]">SZAK</span>
                  <span className="text-white">MESTER</span>
                  <span className="text-lg text-white/40">.hu</span>
                </span>
              </Link>
              <p className="text-sm leading-relaxed text-gray-400">
                {paused
                  ? "A szakmakategóriák és tájékoztató oldalak elérhetők. A nyilvános hirdetések és regisztrációk átmenetileg szünetelnek."
                  : "Magyarország legmegbízhatóbb szakember keresője. Találja meg a megfelelő mestert, vagy jelentkezzen kivitelezőnek!"}
              </p>
              <div className="flex gap-2 text-gray-400">
                {siteConfig.facebook && <a href={siteConfig.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="flex min-h-11 min-w-11 items-center justify-center transition-colors hover:text-[#f97316]"><SiFacebook className="h-5 w-5" /></a>}
                {siteConfig.tiktok && <a href={siteConfig.tiktok} target="_blank" rel="noopener noreferrer" aria-label="TikTok" className="flex min-h-11 min-w-11 items-center justify-center transition-colors hover:text-[#f97316]"><SiTiktok className="h-5 w-5" /></a>}
                {siteConfig.youtube && <a href={siteConfig.youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="flex min-h-11 min-w-11 items-center justify-center transition-colors hover:text-[#f97316]"><SiYoutube className="h-5 w-5" /></a>}
                {siteConfig.instagram && <a href={siteConfig.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="flex min-h-11 min-w-11 items-center justify-center transition-colors hover:text-[#f97316]"><SiInstagram className="h-5 w-5" /></a>}
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <h3 className="mb-1 text-sm font-black uppercase tracking-widest text-white/50">Navigáció</h3>
              <ul className="flex flex-col gap-2 text-sm text-gray-400">
                <li><Link href="/" className="flex min-h-11 items-center hover:text-white">Főoldal</Link></li>
                <li><Link href={MASTER_BASE_PATH} className="flex min-h-11 items-center hover:text-white">Szakmester kereső</Link></li>
                <li><Link href={JOB_BASE_PATH} className="flex min-h-11 items-center hover:text-white">Munkabörze</Link></li>
                <li><Link href="/allasborze-allashirdetesek-allas-kereses" className="flex min-h-11 items-center hover:text-white">Állásbörze</Link></li>
                <li><Link href="/tippek-trukkok" className="hover:text-white">Tippek és trükkök</Link></li>
                <li><Link href={CATEGORY_BASE_PATH} className="hover:text-white">Kategóriák – mesterségek leírása</Link></li>
                <li><Link href="/hirdetes-feladasa" className="hover:text-white">Hirdetés feladása</Link></li>
                <li><Link href="/szakember-hirdetesek" className="hover:text-white">Szakember hirdetések</Link></li>
                <li><Link href="/webshop" className="hover:text-white">Online piac és bérlés</Link></li>
                <li><Link href="/kontakt" className="hover:text-white">Kontakt</Link></li>
                <li><a href={`${import.meta.env.BASE_URL}master/dashboard.php`} className="hover:text-white">Mesteri felület</a></li>
              </ul>
            </div>

            <div className="flex flex-col gap-3">
              <h3 className="mb-1 text-sm font-black uppercase tracking-widest text-white/50">Jogi</h3>
              <ul className="flex flex-col gap-2 text-sm text-gray-400">
                <li><Link href="/aszf" className="hover:text-white">ÁSZF</Link></li>
                <li><Link href="/adatvedelem" className="hover:text-white">Adatvédelem (GDPR)</Link></li>
                <li><Link href="/cookie-kezeles" className="hover:text-white">Cookie kezelés</Link></li>
                <li><Link href="/arjegyzek" className="hover:text-white">Árjegyzék</Link></li>
                <li><Link href="/impresszum" className="hover:text-white">Impresszum</Link></li>
                <li><Link href="/rolunk" className="hover:text-white">Rólunk</Link></li>
                <li><Link href="/szabalyzat" className="hover:text-white">Szabályzat</Link></li>
              </ul>
            </div>

            <div className="flex flex-col gap-3">
              <h3 className="mb-1 text-sm font-black uppercase tracking-widest text-white/50">Elérhetőség</h3>
              <ul className="flex flex-col gap-3 text-sm text-gray-400">
                <li className="flex items-start gap-2">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#f97316]" />
                  <a href={siteConfig.phoneHref} className="hover:text-white">{siteConfig.phone}</a>
                </li>
                <li className="flex items-start gap-2">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#f97316]" />
                  <a href={`mailto:${siteConfig.email}`} className="hover:text-white">{siteConfig.email}</a>
                </li>
                <li className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#f97316]" />
                  <span>{siteConfig.address}</span>
                </li>
              </ul>
            </div>
          </div>

          <section className="master-suite-footer-explainer mb-7 grid grid-cols-1 gap-6 rounded-lg border border-white/10 border-l-4 border-l-[#f97316] bg-[#123565] px-5 py-6 text-white md:grid-cols-2 md:px-9" data-master-suite="footer-explainer" aria-label="Szakmester SOS és Maximalista szolgáltatások">
            <div>
              <h2 className="mb-2.5 text-[15px] font-extrabold tracking-wide text-white">Mit jelent az SOS 0–24?</h2>
              <p className="m-0 text-[13px] leading-7 text-[#e4ecf4]">A segítségkérések bármikor beküldhetők. A 60 km-es körzeti értesítés jelenleg a megfelelő mesterek belső inboxába érkezik; a készenlét önkéntes vállalás, legfeljebb 12 órára, és nem garantál választ vagy kiszállást. Viber- vagy WhatsApp-megosztásnál a felhasználó választja ki a címzettet. Automatikus telefonhívás, SMS vagy közösségi üzenetküldés nincs.</p>
            </div>
            <div>
              <h2 className="mb-2.5 text-[15px] font-extrabold tracking-wide text-white">Maximalista · brigádok · gépbérlet</h2>
              <p className="m-0 text-[13px] leading-7 text-[#e4ecf4]">A Maximalista csomaghoz tartozik a hozzájárulással működő mesterbrigádok kezelése, valamint az eladó és bérbeadó gép- és eszközhirdetések feladása. A bérleti árak napi díjak, a platform nem számít fel közvetítői jutalékot. Az egyeztetés és a fizetés külön, közvetlenül a hirdetővel megállapodva történik; online fizetés nincs.</p>
              <a className="master-suite-footer-links inline-flex min-h-11 items-center" href={`${import.meta.env.BASE_URL}premium-shop/index.php?type=rental`}>Bérelhető gépek megnyitása</a>
            </div>
          </section>

          <div className="flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-sm text-gray-500 md:flex-row">
            <p>© {new Date().getFullYear()} SZAKMESTER.HU — Minden jog fenntartva.</p>
            <p>Megbízható Magyar Szolgáltatói Platform</p>
          </div>
        </div>
      </footer>
    </>
  );
}