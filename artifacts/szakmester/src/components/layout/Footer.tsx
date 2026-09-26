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
    img.crossOrigin = "anonymous";
    img.src = `https://flagcdn.com/w320/${code}.png`;

    let startTime = 0;
    const FREQ = 0.055; // wave frequency (cycles per pixel)

    function draw(now: number) {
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
        const progress = x / width;                           // 0 at pole → 1 at free end
        const dy       = Math.sin(x * FREQ - t * speed) * amplitude * progress;

        ctx.drawImage(
          img,
          (x / width) * srcW, 0,     // source x, y
          srcW / width, srcH,          // source w, h (1 column slice)
          x, dy,                       // dest x, y (shifted vertically)
          1, height                    // dest w, h
        );
      }

      animRef.current = requestAnimationFrame(draw);
    }

    const kick = () => { startTime = 0; animRef.current = requestAnimationFrame(draw); };
    img.onload = kick;
    if (img.complete) kick();

    return () => cancelAnimationFrame(animRef.current);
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
  { code: "si", emoji: "🇸🇮", lang: "Slovenščina",  welcome: "Dobrodošli",    country: "Slovenija"            },
  { code: "hr", emoji: "🇭🇷", lang: "Hrvatski",     welcome: "Dobrodošli",    country: "Hrvatska"             },
  { code: "rs", emoji: "🇷🇸", lang: "Српски",       welcome: "Добродошли",    country: "Srbija"               },
  { code: "ba", emoji: "🇧🇦", lang: "Bosanski",     welcome: "Dobrodošli",    country: "Bosna i Hercegovina"  },
  { code: "mk", emoji: "🇲🇰", lang: "Македонски",   welcome: "Добредојдовте", country: "Makedonija"           },
  { code: "me", emoji: "🇲🇪", lang: "Crnogorski",   welcome: "Dobrodošli",    country: "Crna Gora"            },
];

/* ─── DACH left panel ─────────────────────────────────────────────────── */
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
          🤝 Welkom, Nederland
        </p>
      </div>
      <span className="text-lg font-black tracking-wide text-orange-400 group-hover:text-orange-300 transition-colors">
        www.werkbijons.eu
      </span>
      <span className="text-xs text-white/30">Hamarosan — Binnenkort</span>
    </a>
  );
}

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
      <span className="text-xs text-white/30">Hamarosan — Demnächst</span>
    </a>
  );
}

/* ─── Balkan right panel ──────────────────────────────────────────────── */
function BalkanPanel() {
  const [idx,     setIdx]     = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const iv = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setIdx((i) => (i + 1) % BALKAN.length);
        setVisible(true);
      }, 400);
    }, 3200);
    return () => clearInterval(iv);
  }, []);

  const cur = BALKAN[idx];

  return (
    <a
      href="https://www.mojmajstor.eu"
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
          🤝 {cur.welcome}
        </p>
      </div>

      {/* all flags indicator row */}
      <div className="flex items-center gap-2.5 flex-wrap justify-center">
        {BALKAN.map((b, i) => (
          <span
            key={b.code}
            className="text-2xl select-none transition-all duration-300"
            style={{
              opacity:   i === idx ? 1 : 0.3,
              transform: i === idx ? "scale(1.3)" : "scale(1)",
              filter:    i === idx ? "drop-shadow(0 2px 8px rgba(0,0,0,.6))" : "none",
            }}
          >
            {b.emoji}
          </span>
        ))}
      </div>

      {/* domain */}
      <span className="text-lg font-black tracking-wide text-sky-400 group-hover:text-sky-300 transition-colors">
        www.mojmajstor.eu
      </span>
      <span className="text-xs text-white/30">Hamarosan — Uskoro</span>
    </a>
  );
}

/* ─── Main Footer ─────────────────────────────────────────────────────── */
export function Footer({ paused = false }: { paused?: boolean }) {
  const siteConfig = useSiteConfig();
  return (
    <>
      {/* ── Globális bővítés szavazás ── */}
      <ExpansionVote />

      {/* ── Testvérplatformok sáv ── */}
      <div className="bg-[#060e1c] border-t border-white/5">
        <div className="container mx-auto px-4 py-10">
          <p className="text-center text-xs font-bold uppercase tracking-widest text-white/20 mb-8">
            Testvérplatformok — Sister platforms
          </p>
          <div className="flex flex-wrap justify-center items-stretch gap-6">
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
                  <span className="text-[#f97316]">SZAK</span>
                  <span className="text-white">MESTER</span>
                  <span className="text-white/40 text-lg">.hu</span>
                </span>
              </Link>
              <p className="text-gray-400 text-sm leading-relaxed">
                {paused
                  ? "A szakmakategóriák és tájékoztató oldalak elérhetők. A nyilvános hirdetések és regisztrációk átmenetileg szünetelnek."
                  : "Magyarország legmegbízhatóbb szakember keresője. Találja meg a megfelelő mestert, vagy jelentkezzen kivitelezőnek!"}
              </p>
              <div className="flex gap-4 text-gray-400">
                <a href="#" className="hover:text-[#f97316] transition-colors"><SiFacebook className="w-5 h-5" /></a>
                <a href="#" className="hover:text-[#f97316] transition-colors"><SiTiktok   className="w-5 h-5" /></a>
                <a href="#" className="hover:text-[#f97316] transition-colors"><SiYoutube  className="w-5 h-5" /></a>
                <a href="#" className="hover:text-[#f97316] transition-colors"><SiInstagram className="w-5 h-5" /></a>
              </div>
            </div>

            {/* Column 2 */}
            <div className="flex flex-col gap-3">
              <h3 className="text-sm font-black uppercase tracking-widest text-white/50 mb-1">Navigáció</h3>
              <ul className="flex flex-col gap-2 text-sm text-gray-400">
                <li><Link href="/"                 className="hover:text-white transition-colors">Főoldal</Link></li>
                <li><Link href="/szakmesterek"     className="hover:text-white transition-colors">Szakmester kereső</Link></li>
                <li><Link href="/munkaborze"        className="hover:text-white transition-colors">Munkabörze</Link></li>
                <li><Link href="/tippek-trukkok"   className="hover:text-white transition-colors">Tippek és trükkök</Link></li>
                <li><Link href="/mesterségek"      className="hover:text-white transition-colors">Mesterségek leírása</Link></li>
                <li><Link href="/hirdetes-feladasa" className="hover:text-white transition-colors">Hirdetés feladása</Link></li>
                <li><Link href="/reklamanyagok"    className="hover:text-white transition-colors">Reklámanyagok</Link></li>
                <li><Link href="/kontakt"          className="hover:text-white transition-colors">Kontakt</Link></li>
              </ul>
            </div>

            {/* Column 3 */}
            <div className="flex flex-col gap-3">
              <h3 className="text-sm font-black uppercase tracking-widest text-white/50 mb-1">Jogi</h3>
              <ul className="flex flex-col gap-2 text-sm text-gray-400">
                <li><Link href="/aszf"           className="hover:text-white transition-colors">ÁSZF</Link></li>
                <li><Link href="/adatvedelem"    className="hover:text-white transition-colors">Adatvédelem (GDPR)</Link></li>
                <li><Link href="/cookie-kezeles" className="hover:text-white transition-colors">Cookie kezelés</Link></li>
                <li><Link href="/arjegyzek"      className="hover:text-white transition-colors">Árjegyzék</Link></li>
                <li><Link href="/impresszum"     className="hover:text-white transition-colors">Impresszum</Link></li>
                <li><Link href="/rolunk"         className="hover:text-white transition-colors">Rólunk</Link></li>
                <li><Link href="/szabalyzat"     className="hover:text-white transition-colors">Szabályzat</Link></li>
              </ul>
            </div>

            {/* Column 4 */}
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
            <p>Megbízható Magyar Szolgáltatói Platform</p>
          </div>
        </div>
      </footer>
    </>
  );
}
