import { useState } from "react";
import { Logo } from "../shared/Logo";
import { Link } from "wouter";
import { IceCream, Mail, Phone, ExternalLink, Send, Smartphone } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const PARTNERS: { name: string; href: string; img: string; tagline: string }[] = [
  {
    name: "Magyar Fagylalt Szövetség",
    href: "https://fagylaltszovetseg.hu",
    img: "/images/fagylalt_receptek_jegkrem_fagyi/gelato_olaszfagylalt_jegkrem_hazikeszitesu_hideg_desszert_fagyi.com.webp",
    tagline: "Szakmai szövetség",
  },
  {
    name: "Édes Magyarország",
    href: "https://edesmagyarorszag.hu",
    img: "/images/fagylalt_receptek_jegkrem_fagyi/vanilia_fagylalt_hazikeszitesu_kremfagylalt_klasszikus_fagyi.com.webp",
    tagline: "Édesipar portál",
  },
  {
    name: "Gasztro Magazin",
    href: "https://gaztronomag.hu",
    img: "/images/fagylalt_receptek_jegkrem_fagyi/csokolade_fagylalt_fekete_csoki_intenziv_krem_fagyi.com.webp",
    tagline: "Gasztronómia & recept",
  },
  {
    name: "Cukrász Céh",
    href: "https://cukraszceh.hu",
    img: "/images/fagylalt_receptek_jegkrem_fagyi/mango_sorbet_tropic_gyumolcs_hideg_desszert_fagyi.com.webp",
    tagline: "Magyar cukrász hagyomány",
  },
];

function NewsletterForm() {
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json() as { ok?: boolean; error?: string };
      if (res.ok && data.ok) {
        toast({ title: "Sikeres feliratkozás! 🍦", description: "Hamarosan megkapod az első hírlevelünket.", duration: 5000 });
        setEmail("");
      } else {
        toast({ title: "Hiba", description: data.error ?? "Kérjük próbáld újra.", variant: "destructive", duration: 4000 });
      }
    } catch {
      toast({ title: "Hálózati hiba", description: "Ellenőrizd az internetkapcsolatod.", variant: "destructive", duration: 4000 });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 flex gap-2">
      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="email@cimed.hu"
        disabled={loading}
        className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-white/10 border border-muted-foreground/20 text-white placeholder:text-muted-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
        data-testid="input-newsletter-email"
      />
      <button
        type="submit"
        disabled={loading || !email.trim()}
        className="px-4 py-2 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-primary/90 transition-colors disabled:opacity-50 flex items-center gap-1"
        data-testid="btn-newsletter-submit"
      >
        <Send className="w-3.5 h-3.5" />
      </button>
    </form>
  );
}

export function Footer() {
  return (
    <footer className="bg-foreground text-background mt-auto" role="contentinfo">

      {/* ── Partners strip ──────────────────────────────────────────── */}
      {PARTNERS.length > 0 && (
        <div className="border-b border-muted-foreground/20 py-10">
          <div className="container mx-auto px-4">
            <p className="text-center text-xs uppercase tracking-widest text-muted-foreground mb-8 font-semibold">
              Partnereink &amp; Baráti oldalak
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-4xl mx-auto">
              {PARTNERS.map((p) => (
                <a
                  key={p.name}
                  href={p.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col items-center gap-3 p-4 rounded-2xl border border-muted-foreground/10 hover:border-primary/40 hover:bg-white/5 transition-all duration-300"
                >
                  <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 bg-muted-foreground/10">
                    <img
                      src={p.img}
                      alt={p.name}
                      loading="lazy"
                      width={64}
                      height={64}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="text-center">
                    <p className="text-white text-xs font-semibold leading-tight group-hover:text-primary transition-colors">
                      {p.name}
                    </p>
                    <p className="text-muted-foreground text-xs mt-0.5">{p.tagline}</p>
                  </div>
                  <ExternalLink className="w-3 h-3 text-muted-foreground group-hover:text-primary transition-colors" />
                </a>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Main footer grid ────────────────────────────────────────── */}
      <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-12 py-16">
        <div className="col-span-1 md:col-span-2">
          <Link href="/" aria-label="fagyi.com főoldal">
            <div className="inline-block grayscale brightness-200 contrast-200">
              <Logo />
            </div>
          </Link>
          <p className="mt-6 text-muted max-w-sm leading-relaxed">
            A fagyi.com Magyarország legnagyobb fagylalt-felfedező portálja. 999 recept, fagyizók térképe és profi tippek — mert fagyizni jó!
          </p>
          <div className="mt-6 space-y-2">
            <a href="mailto:info@fagyi.com" className="flex items-center gap-2 text-muted hover:text-white transition-colors text-sm" data-testid="footer-email">
              <Mail className="w-4 h-4" /> info@fagyi.com
            </a>
            <a href="tel:+36306547123" className="flex items-center gap-2 text-muted hover:text-white transition-colors text-sm" data-testid="footer-phone">
              <Phone className="w-4 h-4" /> +36 30 6547123
            </a>
          </div>

          {/* Newsletter */}
          <div className="mt-8">
            <p className="text-sm font-semibold text-white mb-1">🍦 Hírlevél</p>
            <p className="text-xs text-muted-foreground mb-1">Új receptek és fagyizós tippek közvetlenül az e-mail-edbe.</p>
            <NewsletterForm />
          </div>
        </div>

        <div>
          <h4 className="font-serif text-xl font-bold mb-6 text-primary-foreground">Tartalom</h4>
          <ul className="space-y-3">
            <li><Link href="/" className="text-muted hover:text-white transition-colors flex items-center gap-1" data-testid="footer-link-home"><IceCream className="w-3 h-3" /> Főoldal</Link></li>
            <li><Link href="/receptek" className="text-muted hover:text-white transition-colors" data-testid="footer-link-recipes">Fagylalt Receptek</Link></li>
            <li><Link href="/receptek?kategoria=Gelato" className="text-muted hover:text-white transition-colors" data-testid="footer-link-gelato">Gelato receptek</Link></li>
            <li><Link href="/receptek?kategoria=Sorbet" className="text-muted hover:text-white transition-colors" data-testid="footer-link-sorbet">Sorbet receptek</Link></li>
            <li><Link href="/receptek?kategoria=Vegán" className="text-muted hover:text-white transition-colors" data-testid="footer-link-vegan">Vegán receptek</Link></li>
            <li><Link href="/izek" className="text-muted hover:text-white transition-colors" data-testid="footer-link-flavors">Ízvilág kalauz</Link></li>
            <li><Link href="/tippek" className="text-muted hover:text-white transition-colors" data-testid="footer-link-tips">Tippek &amp; Trükkök</Link></li>
            <li><Link href="/uzletek" className="text-muted hover:text-white transition-colors" data-testid="footer-link-stores">Fagyizók Térképe</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-serif text-xl font-bold mb-6 text-primary-foreground">Partnereknek</h4>
          <ul className="space-y-3">
            <li><Link href="/hirdetes" className="text-muted hover:text-white transition-colors" data-testid="footer-link-ads">Hirdetési lehetőségek</Link></li>
            <li><Link href="/kontakt" className="text-muted hover:text-white transition-colors" data-testid="footer-link-contact">Kapcsolat</Link></li>
            <li><Link href="/adatvedelem" className="text-muted hover:text-white transition-colors" data-testid="footer-link-privacy">Adatvédelem</Link></li>
            <li><Link href="/felhasznalasi-feltetelek" className="text-muted hover:text-white transition-colors" data-testid="footer-link-terms">Felhasználási feltételek</Link></li>
          </ul>
          <div className="mt-8 p-4 border border-primary/30 rounded-2xl">
            <p className="text-xs text-muted-foreground mb-2">Hirdessen nálunk:</p>
            <p className="text-sm text-white font-bold">kontakt@fagyi.com</p>
            <p className="text-xs text-muted mt-1">50.000+ havi látogató</p>
          </div>
        </div>
      </div>

      {/* ── App download strip ──────────────────────────────────────── */}
      <div className="border-t border-muted-foreground/20 py-10">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8 max-w-4xl mx-auto">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-primary/20 flex items-center justify-center flex-shrink-0">
                <Smartphone className="w-7 h-7 text-primary" />
              </div>
              <div>
                <p className="text-white font-bold text-lg font-serif">fagyi.com az appban</p>
                <p className="text-muted-foreground text-sm mt-0.5 max-w-xs">
                  999 recept, fagyizók térképe és személyre szabott ajánlások — mindig a zsebedben, internet nélkül is.
                </p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 flex-shrink-0">
              {/* Android / PWA */}
              <a
                href="https://play.google.com/store/apps/details?id=com.fagyi"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 px-5 py-3 bg-white/10 hover:bg-white/20 border border-white/15 rounded-2xl transition-all duration-200 group"
                aria-label="Letöltés Google Play áruházból"
              >
                <svg viewBox="0 0 24 24" className="w-6 h-6 flex-shrink-0" fill="currentColor" aria-hidden="true">
                  <path d="M3.18 23.76c.3.17.65.2.98.09l13.09-7.56-2.76-2.76L3.18 23.76z" className="text-[#ea4335]" fill="#ea4335"/>
                  <path d="M22.27 9.86L19.4 8.22 16.3 11.3l3.1 3.1 2.88-1.65c.82-.47.82-1.64-.01-2.09z" fill="#fbbc04"/>
                  <path d="M3.18.24C2.84.1 2.47.15 2.17.36L13.5 11.7l2.8-2.8L3.18.24z" fill="#4285f4"/>
                  <path d="M2.17.36C1.82.6 1.6 1 1.6 1.5v21c0 .5.22.9.57 1.14L13.5 12.3 2.17.36z" fill="#34a853"/>
                </svg>
                <div className="text-left">
                  <p className="text-white/60 text-[10px] leading-none">Letöltés</p>
                  <p className="text-white font-semibold text-sm">Google Play</p>
                </div>
              </a>
              {/* iOS / PWA */}
              <a
                href="https://apps.apple.com/hu/app/fagyi/id0000000000"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 px-5 py-3 bg-white/10 hover:bg-white/20 border border-white/15 rounded-2xl transition-all duration-200 group"
                aria-label="Letöltés App Store-ból"
              >
                <svg viewBox="0 0 24 24" className="w-6 h-6 flex-shrink-0 text-white" fill="currentColor" aria-hidden="true">
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
                </svg>
                <div className="text-left">
                  <p className="text-white/60 text-[10px] leading-none">Letöltés</p>
                  <p className="text-white font-semibold text-sm">App Store</p>
                </div>
              </a>
              {/* PWA install hint */}
              <div className="flex items-center gap-3 px-5 py-3 bg-primary/15 border border-primary/30 rounded-2xl">
                <div className="w-6 h-6 flex-shrink-0 flex items-center justify-center">
                  <span className="text-lg">🌐</span>
                </div>
                <div className="text-left">
                  <p className="text-white/60 text-[10px] leading-none">Böngészőből</p>
                  <p className="text-primary font-semibold text-sm">PWA telepítés</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Bottom bar ──────────────────────────────────────────────── */}
      <div className="container mx-auto px-4 pb-8 border-t border-muted-foreground/20 pt-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} fagyi.com — Magyarország fagylalt portálja</p>
          <nav aria-label="Láblécnavigáció" className="flex gap-4">
            <Link href="/felhasznalasi-feltetelek" className="hover:text-white transition-colors">ÁSZF</Link>
            <Link href="/adatvedelem" className="hover:text-white transition-colors">Adatvédelem</Link>
            <Link href="/adatvedelem" className="hover:text-white transition-colors">Cookie</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
