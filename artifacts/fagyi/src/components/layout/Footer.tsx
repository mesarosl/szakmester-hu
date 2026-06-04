import { Logo } from "../shared/Logo";
import { Link } from "wouter";

export function Footer() {
  return (
    <footer className="bg-foreground text-background py-16 mt-auto">
      <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-12">
        <div className="col-span-1 md:col-span-2">
          <Link href="/">
            <div className="inline-block grayscale brightness-200 contrast-200">
              <Logo />
            </div>
          </Link>
          <p className="mt-6 text-muted max-w-sm">
            A fagyi.com Magyarország legnagyobb fagylalt-felfedező portálja. Receptek, tesztek, és a legjobb hazai fagyizók egy helyen. Mert fagyizni jó!
          </p>
        </div>
        
        <div>
          <h4 className="font-serif text-xl font-bold mb-6 text-primary-foreground">Navigáció</h4>
          <ul className="space-y-4">
            <li><Link href="/" className="text-muted hover:text-white transition-colors" data-testid="footer-link-home">Főoldal</Link></li>
            <li><Link href="/receptek" className="text-muted hover:text-white transition-colors" data-testid="footer-link-recipes">Legjobb Receptek</Link></li>
            <li><Link href="/uzletek" className="text-muted hover:text-white transition-colors" data-testid="footer-link-stores">Fagyizók Térképe</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-serif text-xl font-bold mb-6 text-primary-foreground">Partnereknek</h4>
          <ul className="space-y-4">
            <li><Link href="/kontakt" className="text-muted hover:text-white transition-colors" data-testid="footer-link-ads">Hirdetési lehetőségek</Link></li>
            <li><Link href="/kontakt" className="text-muted hover:text-white transition-colors" data-testid="footer-link-contact">Kapcsolat</Link></li>
            <li><a href="#" className="text-muted hover:text-white transition-colors" data-testid="footer-link-privacy">Adatvédelem</a></li>
          </ul>
        </div>
      </div>
      
      <div className="container mx-auto px-4 mt-16 pt-8 border-t border-muted-foreground/20 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} fagyi.com. Minden jog fenntartva. Ez egy bemutató alkalmazás.
      </div>
    </footer>
  );
}
