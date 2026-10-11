import { Link, useLocation } from "wouter";
import { Phone, Mail, MapPin } from "lucide-react";
import { SiFacebook, SiInstagram, SiYoutube, SiTiktok } from "react-icons/si";
import { useSiteConfig } from "@/hooks/useSiteConfig";
import { useEffect, useRef, useState } from "react";
import { countryPath } from "@/lib/country-routes";
import { ExpansionVote } from "./ExpansionVote";

const localFlagSrc = (code: string) => `${import.meta.env.BASE_URL}flags/${code}.svg`;

/* ─── Canvas waving flag ──────────────────────────────────────────────────
   Draws the flag image column-by-column with a sine-wave vertical offset
   that grows from left (flagpole) to right (free end) — real wind effect.
────────────────────────────────────────────────────────────────────────── */
function WavingFlag({
  code,
  width = 200,
  height = 120,
  speed = 2.2,
  amplitude = 10,
  style,
}: {
  code: string;
  width?: number;
  height?: number;
  speed?: number;
  amplitude?: number;
  style?: React.CSSProperties;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef  = useRef<number>(0);

  useEffect(() => {
    const img = new Image();
    img.src = localFlagSrc(code);

    let startTime = 0;
    let inViewport = false;
    let reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const FREQ = 0.055;

    function drawStatic() {
      const cvs = canvasRef.current;
      const ctx = cvs?.getContext("2d");
      if (!ctx || !img.complete || !img.naturalWidth) return;
      ctx.clearRect(0, 0, width, height + amplitude * 2);
      for (let x = 0; x < width; x++) {
        ctx.drawImage(img, (x / width) * img.naturalWidth, 0, img.naturalWidth / width, img.naturalHeight, x, 0, 1, height);
      }
    }

    function draw(now: number) {
      if (!inViewport || reducedMotion) return;
      if (!startTime) startTime = now;
      const t   = (now - startTime) / 1000;
      const cvs = canvasRef.current;
      if (!cvs) return;
      const ctx = cvs.getContext("2d");
      if (!ctx || !img.complete || !img.naturalWidth) {
        animRef.current = requestAnimationFrame(draw);
        return;
      }

      ctx.clearRect(0, 0, width, height + amplitude * 2);

      const srcW = img.naturalWidth;
      const srcH = img.naturalHeight;

      for (let x = 0; x < width; x++) {
        const progress = x / width;
        const dy       = Math.sin(x * FREQ - t * speed) * amplitude * progress;

        ctx.drawImage(
          img,
          (x / width) * srcW, 0,
          srcW / width, srcH,
          x, dy,
          1, height
        );
      }

      animRef.current = requestAnimationFrame(draw);
    }

    const start = () => {
      cancelAnimationFrame(animRef.current);
      if (!img.complete || !img.naturalWidth) return;
      if (inViewport && !reducedMotion) {
        startTime = 0;
        animRef.current = requestAnimationFrame(draw);
      } else {
        drawStatic();
      }
    };
    const observer = canvasRef.current && "IntersectionObserver" in window
      ? new IntersectionObserver(([entry]) => {
          inViewport = entry.isIntersecting;
          start();
        })
      : null;
    if (canvasRef.current) {
      if (observer) observer.observe(canvasRef.current);
      else inViewport = true;
    }
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMotionChange = (event: MediaQueryListEvent) => {
      reducedMotion = event.matches;
      start();
    };
    motionQuery.addEventListener("change", onMotionChange);
    img.onload = start;
    if (img.complete) start();

    return () => {
      observer?.disconnect();
      motionQuery.removeEventListener("change", onMotionChange);
      img.onload = null;
      cancelAnimationFrame(animRef.current);
    };
  }, [code, width, height, speed, amplitude]);

  return (
    <img
      src={localFlagSrc(code)}
      alt=""
      width={width}
      height={height}
      style={{
        display: "block",
        borderRadius: 6,
        boxShadow: "0 6px 24px rgba(0,0,0,.55)",
        objectFit: "cover",
        ...style,
      }}
    />
  );
}

/* ─── Balkan cycling data ─────────────────────────────────────────────── */
const BALKAN = [
  { code: "si", lang: "Slowenisch", welcome: "Willkommen in Slowenien", country: "Slowenien" },
  { code: "hr", lang: "Kroatisch", welcome: "Willkommen in Kroatien", country: "Kroatien" },
  { code: "rs", lang: "Serbisch", welcome: "Willkommen in Serbien", country: "Serbien" },
  { code: "ba", lang: "Bosnisch", welcome: "Willkommen in Bosnien und Herzegowina", country: "Bosnien und Herzegowina" },
  { code: "mk", lang: "Mazedonisch", welcome: "Willkommen in Nordmazedonien", country: "Nordmazedonien" },
  { code: "me", lang: "Montenegrinisch", welcome: "Willkommen in Montenegro", country: "Montenegro" },
];

/* ─── szakmester.hu panel ─────────────────────────────────────────────── */
function SzakmesterPanel() {
  return (
    <a
      href="https://www.szakmester.hu"
      target="_blank"
      rel="noopener noreferrer"
      className="group flex flex-col items-center gap-5 flex-1 min-w-[220px] max-w-xs px-7 py-8 rounded-2xl border border-white/10 hover:border-orange-400/40 hover:bg-white/5 transition-all duration-300 cursor-pointer no-underline"
    >
      <WavingFlag code="hu" width={180} height={110} speed={2.1} amplitude={10} />
      <div className="text-center space-y-1">
        <p className="text-white/80 text-base font-semibold tracking-wide group-hover:text-white transition-colors">
          Partnerplattform in Ungarn
        </p>
      </div>
      <span className="text-lg font-black tracking-wide text-orange-400 group-hover:text-orange-300 transition-colors">
        www.szakmester.hu
      </span>
      <span className="text-xs text-white/30">Partnerplattform</span>
    </a>
  );
}

/* ─── werkbijons.eu panel ─────────────────────────────────────────────── */
function WerkbijonsPanel() {
  return (
    <a
      href="https://www.werkbijons.eu"
      target="_blank"
      rel="noopener noreferrer"
      className="group flex flex-col items-center gap-5 flex-1 min-w-[220px] max-w-xs px-7 py-8 rounded-2xl border border-white/10 hover:border-orange-400/40 hover:bg-white/5 transition-all duration-300 cursor-pointer no-underline"
    >
      <WavingFlag code="nl" width={180} height={110} speed={2.1} amplitude={10} />
      <div className="text-center space-y-1">
        <p className="text-white/80 text-base font-semibold tracking-wide group-hover:text-white transition-colors">
        Partnerplattform in den Niederlanden
        </p>
      </div>
      <span className="text-lg font-black tracking-wide text-orange-400 group-hover:text-orange-300 transition-colors">
        www.werkbijons.eu
      </span>
      <span className="text-xs text-white/30">Partnerplattform — demnächst</span>
    </a>
  );
}

function PrelaunchPartnerPanels() {
  return <>
    {[
      { code: "ro", country: "Rumänien", domain: "masterbun.ro", href: "https://www.masterbun.ro/" },
      { code: "pl", country: "Polen", domain: "dobrymistrz.pl", href: "https://dobrymistrz.pl/" },
      { code: "it", country: "Italien", domain: "mastrolavoro.it", href: "https://mastrolavoro.it/" },
    ].map(site => <a key={site.code} href={site.href} target="_blank" rel="noopener noreferrer"
      className="group flex flex-col items-center gap-5 flex-1 min-w-[220px] max-w-xs px-7 py-8 rounded-2xl border border-white/10 hover:border-orange-400/40 hover:bg-white/5 transition-all duration-300 cursor-pointer no-underline">
      <WavingFlag code={site.code} width={180} height={110} speed={2.1} amplitude={10} />
      <p className="text-white/80 text-base font-semibold">Partnerplattform in {site.country}</p>
      <span className="text-lg font-black tracking-wide text-orange-400">{site.domain}</span>
      <span className="text-xs text-white/30">Partnerplattform — demnächst</span>
    </a>)}
  </>;
}

/* ─── mojmajstor.eu Balkan panel ──────────────────────────────────────── */
function BalkanPanel() {
  const [idx,     setIdx]     = useState(0);
  const [visible, setVisible] = useState(true);
  const [inViewport, setInViewport] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const panelRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    const observer = new IntersectionObserver(([entry]) => setInViewport(entry.isIntersecting));
    observer.observe(panel);
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotionPreference = () => setReducedMotion(motionQuery.matches);
    updateMotionPreference();
    motionQuery.addEventListener("change", updateMotionPreference);
    return () => {
      observer.disconnect();
      motionQuery.removeEventListener("change", updateMotionPreference);
    };
  }, []);

  useEffect(() => {
    if (!inViewport || reducedMotion) {
      setVisible(true);
      return;
    }
    let timeout: ReturnType<typeof setTimeout>;
    const iv = setInterval(() => {
      setVisible(false);
      timeout = setTimeout(() => {
        setIdx((i) => (i + 1) % BALKAN.length);
        setVisible(true);
      }, 400);
    }, 3200);
    return () => {
      clearInterval(iv);
      clearTimeout(timeout);
    };
  }, [inViewport, reducedMotion]);

  const cur = BALKAN[idx];

  return (
    <a
      ref={panelRef}
      href="https://www.mojmajstor.eu"
      target="_blank"
      rel="noopener noreferrer"
      className="group flex flex-col items-center gap-5 flex-1 min-w-[280px] max-w-sm px-8 py-8 rounded-2xl border border-white/10 hover:border-sky-500/40 hover:bg-white/5 transition-all duration-300 cursor-pointer no-underline"
    >
      <div
        className="transition-all duration-350"
        style={{ opacity: visible ? 1 : 0, transform: visible ? "scale(1)" : "scale(0.9)" }}
      >
        <WavingFlag key={cur.code} code={cur.code} width={220} height={132} speed={2.3} amplitude={12} />
      </div>

      <div
        className="text-center space-y-1 min-h-[3.5rem] flex flex-col justify-center transition-all duration-350"
        style={{ opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(6px)" }}
      >
        <p className="text-white/40 text-xs uppercase tracking-widest">{cur.lang} — {cur.country}</p>
        <p className="text-white/90 text-2xl font-black group-hover:text-white transition-colors">
          {cur.welcome}
        </p>
      </div>

      <div className="flex items-center gap-2.5 flex-wrap justify-center">
        {BALKAN.map((b, i) => (
          <span
            key={b.code}
            className="block select-none transition-all duration-300"
            style={{
              width: 30,
              height: 20,
              objectFit: "cover",
              opacity:   i === idx ? 1 : 0.3,
              transform: i === idx ? "scale(1.3)" : "scale(1)",
              filter:    i === idx ? "drop-shadow(0 2px 8px rgba(0,0,0,.6))" : "none",
            }}
          ><img src={localFlagSrc(b.code)} alt={b.country} width="30" height="20" /></span>
        ))}
      </div>

      <span className="text-lg font-black tracking-wide text-sky-400 group-hover:text-sky-300 transition-colors">
        www.mojmajstor.eu
      </span>
      <span className="text-xs text-white/30">Partnerplattform — demnächst</span>
    </a>
  );
}

/* ─── Main Footer ─────────────────────────────────────────────────────── */
export function Footer() {
  const siteConfig = useSiteConfig();
  const [location] = useLocation();
  const country = location.startsWith("/at") ? "at" : location.startsWith("/de") ? "de" : null;
  const countryInfoPath = country ? countryPath(country, "/info") : "/";
  return (
    <>
      {/* ── Schwesternplattformen-Bereich ── */}
      <div className="bg-[#060e1c] border-t border-white/5">
        <div className="container mx-auto px-4 py-10">
          <p className="text-center text-xs font-bold uppercase tracking-widest text-white/20 mb-8">
            Partnerplattformen
          </p>
          <div className="flex flex-wrap justify-center items-stretch gap-6">
            <SzakmesterPanel />
            <div className="w-px bg-white/10 self-stretch hidden sm:block" />
            <WerkbijonsPanel />
            <PrelaunchPartnerPanels />
            <div className="w-px bg-white/10 self-stretch hidden sm:block" />
            <BalkanPanel />
          </div>
        </div>
      </div>

      <ExpansionVote />

      <footer className="bg-[#0a1628] text-white pt-14 pb-6 mt-auto">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-10">
            {/* Column 1 */}
            <div className="md:col-span-1 flex flex-col gap-4">
              <Link href={country ? countryPath(country, "/") : "/"} className="inline-block">
                <span className="text-3xl font-black tracking-tight">
                  <span className="text-[#f97316]">FACH</span>
                  <span className="text-white">MEISTER</span>
                  <span className="text-white/40 text-lg">.eu</span>
                </span>
              </Link>
              <p className="text-gray-400 text-sm leading-relaxed">
                {country
                  ? country === "at"
                    ? "Informationen und geprüfte Gewerke für Österreich. Öffentliche Einträge und neue Einreichungen sind derzeit pausiert."
                    : "Informationen und geprüfte Gewerke für Deutschland. Öffentliche Einträge und neue Einreichungen sind derzeit pausiert."
                  : "Österreichs & Deutschlands zuverlässigstes Handwerker-Portal. Finden Sie den richtigen Fachmann oder registrieren Sie sich als Handwerker!"}
              </p>
              <div className="flex gap-2 text-gray-400">
                {siteConfig.facebook && <a href={siteConfig.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="flex min-h-11 min-w-11 items-center justify-center hover:text-[#f97316] transition-colors"><SiFacebook className="w-5 h-5" /></a>}
                {siteConfig.tiktok && <a href={siteConfig.tiktok} target="_blank" rel="noopener noreferrer" aria-label="TikTok" className="flex min-h-11 min-w-11 items-center justify-center hover:text-[#f97316] transition-colors"><SiTiktok className="w-5 h-5" /></a>}
                {siteConfig.youtube && <a href={siteConfig.youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="flex min-h-11 min-w-11 items-center justify-center hover:text-[#f97316] transition-colors"><SiYoutube className="w-5 h-5" /></a>}
                {siteConfig.instagram && <a href={siteConfig.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="flex min-h-11 min-w-11 items-center justify-center hover:text-[#f97316] transition-colors"><SiInstagram className="w-5 h-5" /></a>}
              </div>
            </div>

            {/* Column 2 */}
            <div className="flex flex-col gap-3">
              <h3 className="text-sm font-black uppercase tracking-widest text-white/50 mb-1">Navigation</h3>
              <ul className="flex flex-col gap-2 text-sm text-gray-400">
                <li><Link href={country ? countryPath(country, "/") : "/"} className="hover:text-white transition-colors">{country ? `Startseite ${country === "at" ? "Österreich" : "Deutschland"}` : "Startseite"}</Link></li>
                <li><Link href={country ? countryPath(country, "/masters-search") : "/meister"} className="hover:text-white transition-colors">{country ? "Fachbetriebssuche" : "Handwerker-Suche"}</Link></li>
                <li><Link href={country ? countryPath(country, "/jobs") : "/jobborse"} className="hover:text-white transition-colors">{country ? "Aufträge · Status" : "Jobbörse"}</Link></li>
                <li><Link href={country ? countryPath(country, "/worker-search") : "/arbeitssuchende"} className="hover:text-white transition-colors">{country ? "Arbeitssuchende" : "Arbeitssuchende"}</Link></li>
                <li><Link href={country ? countryPath(country, "/tips") : "/tipps-tricks"} className="hover:text-white transition-colors">Tipps &amp; Tricks</Link></li>
                <li><Link href={country ? countryPath(country, "/categories") : "/berufe"} className="hover:text-white transition-colors">{country ? "Gewerke" : "Berufsübersicht"}</Link></li>
                <li><Link href={country ? countryInfoPath : "/inserat-aufgeben"} className="hover:text-white transition-colors">{country ? "Einreichungen pausiert · Status" : "Inserat aufgeben"}</Link></li>
                <li><Link href={country ? countryPath(country, "/ads") : "/werbematerialien"} className="hover:text-white transition-colors">{country ? "Werbung & Preise" : "Werbematerialien"}</Link></li>
                <li><Link href={country ? countryPath(country, "/contact") : "/kontakt"} className="hover:text-white transition-colors">Kontakt</Link></li>
                {country && <li><Link href="/" className="hover:text-white transition-colors">Portalübersicht</Link></li>}
                {country && <li><Link href="/at" className="hover:text-white transition-colors">Österreich</Link></li>}
                {country && <li><Link href="/de" className="hover:text-white transition-colors">Deutschland</Link></li>}
              </ul>
            </div>

            {/* Column 3 */}
            <div className="flex flex-col gap-3">
              <h3 className="text-sm font-black uppercase tracking-widest text-white/50 mb-1">Rechtliches</h3>
              <ul className="flex flex-col gap-2 text-sm text-gray-400">
                <li><Link href={country ? countryPath(country, "/legal/terms") : "/agb"} className="hover:text-white transition-colors">AGB</Link></li>
                <li><Link href={country ? countryPath(country, "/legal/privacy") : "/datenschutz"} className="hover:text-white transition-colors">Datenschutz (DSGVO)</Link></li>
                <li><Link href={country ? countryPath(country, "/legal/cookies") : "/cookie-richtlinien"} className="hover:text-white transition-colors">Cookie-Richtlinien</Link></li>
                <li><Link href={country ? countryPath(country, "/preise") : "/preise"} className="hover:text-white transition-colors">Preise</Link></li>
                <li><Link href={country ? countryPath(country, "/legal/imprint") : "/impressum"} className="hover:text-white transition-colors">Impressum</Link></li>
                <li><Link href={country ? countryPath(country, "/about") : "/uber-uns"} className="hover:text-white transition-colors">Über uns</Link></li>
                <li><Link href={country ? countryPath(country, "/legal") : "/richtlinien"} className="hover:text-white transition-colors">Richtlinien</Link></li>
                {country && <li><Link href={`/${country}/meisteranzeigen`} className="hover:text-white transition-colors">Meisteranzeigen · Status</Link></li>}
                {country && <li><Link href={`/${country}/webshop`} className="hover:text-white transition-colors">{country === "de" || country === "at" ? "Online-Marktplatz und Vermietung · Status" : "Webshop · Status"}</Link></li>}
              </ul>
            </div>

            {/* Column 4 */}
            <div className="flex flex-col gap-3">
              <h3 className="text-sm font-black uppercase tracking-widest text-white/50 mb-1">Kontakt</h3>
              <ul className="flex flex-col gap-3 text-sm text-gray-400">
                {country ? (
                  <>
                    <li className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-[#f97316] shrink-0 mt-0.5" />
                      <span>Für diesen Markt sind keine öffentlichen Kontakt- oder Adressangaben bestätigt.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Mail className="w-4 h-4 text-[#f97316] shrink-0 mt-0.5" />
                      <Link href={countryPath(country, "/contact")} className="hover:text-white transition-colors">Kontakt- und Informationsstatus</Link>
                    </li>
                  </>
                ) : <>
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
                </>}
              </ul>
            </div>
          </div>

          <div className="pt-6 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-3 text-sm text-gray-500">
            <p>© {new Date().getFullYear()} FACHMEISTER.EU — Alle Rechte vorbehalten.</p>
            <p>{country ? `Fachmeister · ${country === "at" ? "Österreich" : "Deutschland"}` : "Österreichs & Deutschlands Handwerker-Plattform"}</p>
          </div>
        </div>
      </footer>
    </>
  );
}
