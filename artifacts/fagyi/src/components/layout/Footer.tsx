import { Logo } from "../shared/Logo";
import { Link } from "wouter";
import { IceCream, Mail, Phone } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-foreground text-background py-16 mt-auto" role="contentinfo">
      <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-12">
        <div className="col-span-1 md:col-span-2">
          <Link href="/" aria-label="fagyi.com főoldal">
            <div className="inline-block grayscale brightness-200 contrast-200">
              <Logo />
            </div>
          </Link>
          <p className="mt-6 text-muted max-w-sm leading-relaxed">
            A fagyi.com Magyarország legnagyobb fagylalt-felfedező portálja. 111 recept, fagyizók térképe és profi tippek — mert fagyizni jó!
          </p>
          <div className="mt-6 space-y-2">
            <a href="mailto:info@fagyi.com" className="flex items-center gap-2 text-muted hover:text-white transition-colors text-sm" data-testid="footer-email">
              <Mail className="w-4 h-4" /> info@fagyi.com
            </a>
            <a href="tel:+36201234567" className="flex items-center gap-2 text-muted hover:text-white transition-colors text-sm" data-testid="footer-phone">
              <Phone className="w-4 h-4" /> +36 20 123 4567
            </a>
          </div>
        </div>

        <div>
          <h4 className="font-serif text-xl font-bold mb-6 text-primary-foreground">Tartalom</h4>
          <ul className="space-y-3">
            <li><Link href="/" className="text-muted hover:text-white transition-colors flex items-center gap-1" data-testid="footer-link-home"><IceCream className="w-3 h-3" /> Főoldal</Link></li>
            <li><Link href="/receptek" className="text-muted hover:text-white transition-colors" data-testid="footer-link-recipes">111 Fagylalt Recept</Link></li>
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
            <li><Link href="/kontakt" className="text-muted hover:text-white transition-colors" data-testid="footer-link-ads">Hirdetési lehetőségek</Link></li>
            <li><Link href="/kontakt" className="text-muted hover:text-white transition-colors" data-testid="footer-link-contact">Kapcsolat</Link></li>
            <li><a href="#" className="text-muted hover:text-white transition-colors" data-testid="footer-link-privacy">Adatvédelem</a></li>
            <li><a href="#" className="text-muted hover:text-white transition-colors" data-testid="footer-link-terms">Felhasználási feltételek</a></li>
          </ul>
          <div className="mt-8 p-4 border border-primary/30 rounded-2xl">
            <p className="text-xs text-muted-foreground mb-2">Hirdessen nálunk:</p>
            <p className="text-sm text-white font-bold">kontakt@fagyi.com</p>
            <p className="text-xs text-muted mt-1">50.000+ havi látogató</p>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 mt-16 pt-8 border-t border-muted-foreground/20">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} fagyi.com — Magyarország fagylalt portálja</p>
          <nav aria-label="Láblécnavigáció" className="flex gap-4">
            <a href="#" className="hover:text-white transition-colors">ÁSZF</a>
            <a href="#" className="hover:text-white transition-colors">Adatvédelem</a>
            <a href="#" className="hover:text-white transition-colors">Cookie</a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
