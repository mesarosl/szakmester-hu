import { Link, useLocation } from "wouter";
import { Logo } from "../shared/Logo";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "../ui/button";

export function Navbar() {
  const [location] = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isHome = location === '/';

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location]);

  const navClasses = `fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
    scrolled || !isHome || mobileMenuOpen
      ? 'bg-background/90 backdrop-blur-md shadow-sm py-4'
      : 'bg-transparent py-6'
  }`;

  const linkClasses = (path: string) => `
    font-medium text-sm tracking-wide uppercase transition-colors
    ${location === path ? 'text-primary' : (scrolled || !isHome || mobileMenuOpen ? 'text-foreground hover:text-primary' : 'text-white hover:text-primary-foreground')}
  `;

  return (
    <nav className={navClasses}>
      <div className="container mx-auto px-4 flex items-center justify-between">
        <Link href="/">
          <Logo className={!scrolled && isHome && !mobileMenuOpen ? 'drop-shadow-md' : ''} />
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8">
          <Link href="/receptek" className={linkClasses('/receptek')} data-testid="nav-recipes">
            Receptek
          </Link>
          <Link href="/uzletek" className={linkClasses('/uzletek')} data-testid="nav-stores">
            Üzletek
          </Link>
          <Link href="/kontakt" className={linkClasses('/kontakt')} data-testid="nav-contact">
            Kontakt
          </Link>
          <Button className="rounded-full font-bold shadow-md hover:shadow-lg transition-all" data-testid="btn-nav-cta">
            Hírlevél
          </Button>
        </div>

        {/* Mobile Toggle */}
        <button 
          className="md:hidden p-2"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          data-testid="btn-mobile-menu"
        >
          {mobileMenuOpen ? (
            <X className={scrolled || !isHome ? 'text-foreground' : 'text-white'} />
          ) : (
            <Menu className={scrolled || !isHome ? 'text-foreground' : 'text-white'} />
          )}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden absolute top-full left-0 right-0 bg-background border-t border-border p-4 flex flex-col gap-4 shadow-xl">
          <Link href="/receptek" className="block p-2 text-foreground font-medium" data-testid="nav-mobile-recipes">
            Receptek
          </Link>
          <Link href="/uzletek" className="block p-2 text-foreground font-medium" data-testid="nav-mobile-stores">
            Üzletek
          </Link>
          <Link href="/kontakt" className="block p-2 text-foreground font-medium" data-testid="nav-mobile-contact">
            Kontakt
          </Link>
        </div>
      )}
    </nav>
  );
}
