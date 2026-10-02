import { Link } from "wouter";
import { Phone, Mail, MapPin } from "lucide-react";
import { SiFacebook, SiInstagram, SiYoutube, SiTiktok } from "react-icons/si";
import { useSiteConfig } from "@/hooks/useSiteConfig";
import { useEffect, useRef, useState } from "react";
import { ExpansionVote } from "@/components/layout/ExpansionVote";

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
    img.src = `${import.meta.env.BASE_URL}flags/${code}.svg`;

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
    <canvas
      ref={canvasRef}
      width={width}
      height={height + amplitude * 2}
      style={{
        display: "block",
        borderRadius: 6,
        boxShadow: "0 6px 24px rgba(0,0,0,.55)",
        ...style,
      }}
    />
  );
}

/* ─── Balkan cycling data ─────────────────────────────────────────────── */
const BALKAN = [
  { code: "si", lang: "Slovenščina",  welcome: "Dobrodošli",    country: "Slovenija"            },
  { code: "hr", lang: "Hrvatski",     welcome: "Dobrodošli",    country: "Hrvatska"             },
  { code: "rs", lang: "Српски",       welcome: "Добродошли",    country: "Srbija"               },
  { code: "ba", lang: "Bosanski",     welcome: "Dobrodošli",    country: "Bosna i Hercegovina"  },
  { code: "mk", lang: "Македонски",   welcome: "Добредојдовте", country: "Makedonija"           },
  { code: "me", lang: "Crnogorski",   welcome: "Dobrodošli",    country: "Crna Gora"            },
];

/* ─── NL panel — werkbijons.eu ──────────────────── */
function NLPanel() {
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
          Welkom, Nederland
        </p>
      </div>
      <span className="text-lg font-black tracking-wide text-orange-400 group-hover:text-orange-300 transition-colors">
        www.werkbijons.eu
      </span>
      <span className="text-xs text-white/30">Uskoro — Binnenkort</span>
    </a>
  );
}

/* ─── DACH panel — fachmeister.eu ──────────────────── */
function DACHPanel() {
  return (
    <a
      href="https://www.fachmeister.eu"
      target="_blank"
      rel="noopener noreferrer"
      className="group flex flex-col items-center gap-5 flex-1 min-w-[280px] max-w-sm px-8 py-8 rounded-2xl border border-white/10 hover:border-orange-500/40 hover:bg-white/5 transition-all duration-300 cursor-pointer no-underline"
    >
      {/* waving flags side by side */}
      <div className="flex items-end gap-4">
        <WavingFlag code="de" width={180} height={110} speed={2.0} amplitude={11} />
        <WavingFlag code="at" width={180} height={110} speed={2.5} amplitude={9}  />
      </div>

      {/* welcome */}
      <div className="text-center space-y-1.5">
        <p className="text-white/80 text-base font-semibold tracking-wide group-hover:text-white transition-colors">
          Willkommen, Deutschland
        </p>
        <p className="text-white/80 text-base font-semibold tracking-wide group-hover:text-white transition-colors">
          Willkommen, Österreich
        </p>
      </div>

      {/* domain */}
      <span className="text-lg font-black tracking-wide text-orange-400 group-hover:text-orange-300 transition-colors">
        www.fachmeister.eu
      </span>
      <span className="text-xs text-white/30">Uskoro — Demnächst</span>
    </a>
  );
}

/* ─── Hungarian sibling platform ───────────────────────────────────────── */
function HUPanel() {
  return (
    <a
      href="https://www.szakmester.hu/"
      target="_blank"
      rel="noopener noreferrer"
      className="group flex flex-col items-center gap-5 flex-1 min-w-[220px] max-w-xs px-7 py-8 rounded-2xl border border-white/10 hover:border-orange-400/40 hover:bg-white/5 transition-all duration-300 cursor-pointer no-underline"
    >
      <WavingFlag code="hu" width={180} height={110} speed={2.3} amplitude={10} />
      <div className="text-center space-y-1">
        <p className="text-white/80 text-base font-semibold tracking-wide group-hover:text-white transition-colors">
          Dobrodošli!
        </p>
      </div>
      <span className="text-lg font-black tracking-wide text-orange-400 group-hover:text-orange-300 transition-colors">
          www.szakmester.hu
      </span>
      <span className="text-xs text-white/30">Aktivna platforma</span>
    </a>
  );
}

/* ─── Balkan right panel ──────────────────────────────────────────────── */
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
      href={`${import.meta.env.BASE_URL}slovenija`}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex flex-col items-center gap-5 flex-1 min-w-[280px] max-w-sm px-8 py-8 rounded-2xl border border-white/10 hover:border-sky-500/40 hover:bg-white/5 transition-all duration-300 cursor-pointer no-underline"
    >
      {/* cycling waving flag */}
      <div
        className="transition-all duration-350"
        style={{ opacity: visible ? 1 : 0, transform: visible ? "scale(1)" : "scale(0.9)" }}
      >
        <WavingFlag key={cur.code} code={cur.code} width={220} height={132} speed={2.3} amplitude={12} />
      </div>

      {/* cycling text */}
      <div
        className="text-center space-y-1 min-h-[3.5rem] flex flex-col justify-center transition-all duration-350"
        style={{ opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(6px)" }}
      >
        <p className="text-white/40 text-xs uppercase tracking-widest">{cur.lang} — {cur.country}</p>
        <p className="text-white/90 text-2xl font-black group-hover:text-white transition-colors">
          {cur.welcome}
        </p>
      </div>

      {/* all flags indicator row */}
      <div className="flex items-center gap-2.5 flex-wrap justify-center">
        {BALKAN.map((b, i) => (
          <span
            key={b.code}
            className="select-none transition-all duration-300"
            style={{
              opacity:   i === idx ? 1 : 0.3,
              transform: i === idx ? "scale(1.3)" : "scale(1)",
              filter:    i === idx ? "drop-shadow(0 2px 8px rgba(0,0,0,.6))" : "none",
            }}
          >
            <img src={`${import.meta.env.BASE_URL}flags/${b.code}.svg`} alt="" aria-hidden="true" loading="lazy" className="h-5 w-8 rounded-sm object-cover" />
          </span>
        ))}
      </div>

      {/* domain */}
      <span className="text-lg font-black tracking-wide text-sky-400 group-hover:text-sky-300 transition-colors">
        www.mojmajstor.eu
      </span>
      <span className="text-xs text-white/30">Uskoro — Coming soon</span>
    </a>
  );
}

/* ─── Main Footer ─────────────────────────────────────────────────────── */
export function Footer() {
  const siteConfig = useSiteConfig();
  return (
    <>
      {/* ── Glasanje za proširenje ── */}
      <ExpansionVote />

      {/* ── Sestrinske platforme ── */}
      <div className="bg-[#060e1c] border-t border-white/5">
        <div className="container mx-auto px-4 py-10">
          <p className="text-center text-xs font-bold uppercase tracking-widest text-white/20 mb-8">
            Sestrinske platforme — Sister platforms
          </p>
          <div className="flex flex-wrap justify-center items-stretch gap-6">
            <HUPanel />
            <div className="w-px bg-white/10 self-stretch hidden sm:block" />
            <DACHPanel />
            <div className="w-px bg-white/10 self-stretch hidden sm:block" />
            <NLPanel />
            <div className="w-px bg-white/10 self-stretch hidden sm:block" />
            <BalkanPanel />
          </div>
        </div>
      </div>

      <footer className="bg-[#0a1628] text-white pt-14 pb-6 mt-auto">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-10">
            {/* Column 1 */}
            <div className="md:col-span-1 flex flex-col gap-4">
              <Link href="/" className="inline-block">
                <span className="text-3xl font-black tracking-tight">
                  <span className="text-[#f97316]">MOJ</span>
                  <span className="text-white">MAJSTOR</span>
                  <span className="text-white/40 text-lg">.eu</span>
                </span>
              </Link>
              <p className="text-gray-400 text-sm leading-relaxed">
                Najpouzdaniji portal za traženje majstora na Balkanu. Pronađite pravog majstora ili se prijavite kao izvođač!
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
              <h3 className="text-sm font-black uppercase tracking-widest text-white/50 mb-1">Navigacija</h3>
              <ul className="flex flex-col gap-2 text-sm text-gray-400">
                <li><Link href="/"                    className="hover:text-white transition-colors">Početna</Link></li>
                <li><Link href="/majstori"            className="hover:text-white transition-colors">Traženje majstora</Link></li>
                <li><Link href="/burza-rada"          className="hover:text-white transition-colors">Burza rada</Link></li>
                <li><Link href="/savjeti"             className="hover:text-white transition-colors">Savjeti i trikovi</Link></li>
                <li><Link href="/zanati"              className="hover:text-white transition-colors">Zanati – opis</Link></li>
                <li><Link href="/objavi-oglas"        className="hover:text-white transition-colors">Objavi oglas</Link></li>
                <li><Link href="/reklamni-materijali" className="hover:text-white transition-colors">Reklamni materijali</Link></li>
                <li><Link href="/kontakt"             className="hover:text-white transition-colors">Kontakt</Link></li>
              </ul>
            </div>

            {/* Column 3 */}
            <div className="flex flex-col gap-3">
              <h3 className="text-sm font-black uppercase tracking-widest text-white/50 mb-1">Pravne informacije</h3>
              <ul className="flex flex-col gap-2 text-sm text-gray-400">
                <li><Link href="/uvjeti-koristenja" className="hover:text-white transition-colors">Uvjeti korištenja</Link></li>
                <li><Link href="/privatnost"        className="hover:text-white transition-colors">Privatnost (GDPR)</Link></li>
                <li><Link href="/kolacici"          className="hover:text-white transition-colors">Kolačići</Link></li>
                <li><Link href="/cjenik"            className="hover:text-white transition-colors">Cjenik</Link></li>
                <li><Link href="/impresum"          className="hover:text-white transition-colors">Impresum</Link></li>
                <li><Link href="/o-nama"            className="hover:text-white transition-colors">O nama</Link></li>
                <li><Link href="/pravila"           className="hover:text-white transition-colors">Pravila korištenja</Link></li>
              </ul>
            </div>

            {/* Column 4 */}
            <div className="flex flex-col gap-3">
              <h3 className="text-sm font-black uppercase tracking-widest text-white/50 mb-1">Kontakt</h3>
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
              {/* Sister platforms */}
              <div className="mt-4">
                <p className="text-xs font-bold uppercase tracking-widest text-white/30 mb-2">Sestrinske platforme</p>
                <ul className="flex flex-col gap-1.5 text-xs text-gray-500">
                  <li><a href="https://www.szakmester.hu/" target="_blank" rel="noopener noreferrer" className="hover:text-orange-400 transition-colors"><img src={`${import.meta.env.BASE_URL}flags/hu.svg`} alt="" aria-hidden="true" className="mr-1 inline-block h-3 w-5 object-cover"/> szakmester.hu (Mađarska)</a></li>
                  <li><a href="https://www.fachmeister.eu" target="_blank" rel="noopener noreferrer" className="hover:text-orange-400 transition-colors"><img src={`${import.meta.env.BASE_URL}flags/de.svg`} alt="" aria-hidden="true" className="mr-1 inline-block h-3 w-5 object-cover"/><img src={`${import.meta.env.BASE_URL}flags/at.svg`} alt="" aria-hidden="true" className="mr-1 inline-block h-3 w-5 object-cover"/> fachmeister.eu (AT+DE)</a></li>
                  <li><a href="https://www.werkbijons.eu" target="_blank" rel="noopener noreferrer" className="hover:text-orange-400 transition-colors"><img src={`${import.meta.env.BASE_URL}flags/nl.svg`} alt="" aria-hidden="true" className="mr-1 inline-block h-3 w-5 object-cover"/> werkbijons.eu (Nizozemska)</a></li>
                </ul>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-3 text-sm text-gray-500">
            <p>© {new Date().getFullYear()} MOJMAJSTOR.EU — Sva prava pridržana.</p>
            <p>Pouzdana balkanska platforma za majstore i usluge</p>
          </div>
        </div>
      </footer>
    </>
  );
}
