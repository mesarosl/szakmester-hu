import { Link, useLocation } from "wouter";
import { Logo } from "../shared/Logo";
import { useEffect, useState } from "react";
import { Menu, X, ChevronDown } from "lucide-react";
import { Button } from "../ui/button";

const navItems = [
  {
    label: "Receptek",
    href: "/receptek",
    children: [
      { label: "Összes recept", href: "/receptek" },
      { label: "Klasszikus Fagylalt", href: "/receptek?kategoria=Klasszikus Fagylalt" },
      { label: "Gelato", href: "/receptek?kategoria=Gelato" },
      { label: "Sorbet", href: "/receptek?kategoria=Sorbet" },
      { label: "Tölcséres fagyi", href: "/receptek?kategoria=Tölcséres" },
      { label: "Sundae receptek", href: "/receptek?kategoria=Sundae" },
      { label: "Diétás fagylalt", href: "/receptek?kategoria=Diétás" },
      { label: "Keto fagylalt", href: "/receptek?kategoria=Keto" },
      { label: "Cukorbeteg receptek", href: "/receptek?kategoria=Cukorbeteg" },
      { label: "Protein fagylalt", href: "/receptek?kategoria=Protein" },
      { label: "Gyerekeknek", href: "/receptek?kategoria=Gyerekeknek" },
      { label: "Alkoholos fagylalt", href: "/receptek?kategoria=Alkoholos" },
      { label: "Prémium & Gourmet", href: "/receptek?kategoria=Prémium" },
      { label: "Vegán receptek", href: "/receptek?kategoria=Vegán" },
      { label: "Különleges", href: "/receptek?kategoria=Különleges" },
    ],
  },
  { label: "Ízvilág", href: "/izek" },
  { label: "Enciklopédia", href: "/tortenet" },
  { label: "Tippek & Trükkök", href: "/tippek" },
  { label: "Üzletek", href: "/uzletek" },
  { label: "Kontakt", href: "/kontakt" },
];

export function Navbar() {
  const [location] = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  const isHome = location === "/";

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setOpenDropdown(null);
  }, [location]);

  const solid = scrolled || !isHome || mobileMenuOpen;
  const navClasses = `fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
    solid ? "bg-background/95 backdrop-blur-md shadow-sm py-3" : "bg-transparent py-5"
  }`;

  const linkColor = (href: string) =>
    location === href || location.startsWith(href + "/")
      ? "text-primary"
      : solid
      ? "text-foreground hover:text-primary"
      : "text-white hover:text-primary";

  return (
    <nav className={navClasses} role="navigation" aria-label="Főnavigáció">
      <div className="container mx-auto px-4 flex items-center justify-between">
        <Link href="/" aria-label="fagyi.com főoldal">
          <Logo className={!solid ? "drop-shadow-md" : ""} />
        </Link>

        {/* Desktop Nav */}
        <div className="hidden lg:flex items-center gap-6">
          {navItems.map((item) => (
            <div key={item.href} className="relative group">
              {item.children ? (
                <button
                  className={`flex items-center gap-1 font-medium text-sm tracking-wide uppercase transition-colors ${linkColor(item.href)}`}
                  onMouseEnter={() => setOpenDropdown(item.label)}
                  onMouseLeave={() => setOpenDropdown(null)}
                  data-testid={`nav-${item.label.toLowerCase()}`}
                >
                  {item.label}
                  <ChevronDown className="w-3 h-3" />
                </button>
              ) : (
                <Link
                  href={item.href}
                  className={`font-medium text-sm tracking-wide uppercase transition-colors ${linkColor(item.href)}`}
                  data-testid={`nav-${item.label.toLowerCase()}`}
                >
                  {item.label}
                </Link>
              )}

              {item.children && (
                <div
                  className="absolute top-full left-0 pt-2 hidden group-hover:block"
                  onMouseEnter={() => setOpenDropdown(item.label)}
                  onMouseLeave={() => setOpenDropdown(null)}
                >
                  <div className="bg-background border border-border rounded-2xl shadow-xl p-2 min-w-48">
                    {item.children.map((child) => (
                      <Link
                        key={child.href}
                        href={child.href}
                        className="block px-4 py-2 rounded-xl text-sm text-foreground hover:bg-primary/10 hover:text-primary transition-colors"
                        data-testid={`nav-sub-${child.label.toLowerCase().replace(/\s+/g, "-")}`}
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
          <Link href="/hirdetes">
            <Button
              className="rounded-full font-bold shadow-md hover:shadow-lg transition-all text-sm"
              data-testid="btn-nav-advertise"
            >
              Hirdessen nálunk!
            </Button>
          </Link>
        </div>

        {/* Mobile Toggle */}
        <button
          className="lg:hidden p-2"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          data-testid="btn-mobile-menu"
          aria-label="Menü megnyitása"
        >
          {mobileMenuOpen ? (
            <X className={solid ? "text-foreground" : "text-white"} />
          ) : (
            <Menu className={solid ? "text-foreground" : "text-white"} />
          )}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden absolute top-full left-0 right-0 bg-background border-t border-border p-4 flex flex-col gap-2 shadow-xl">
          {navItems.map((item) => (
            <div key={item.href}>
              <Link
                href={item.href}
                className="block p-3 rounded-xl text-foreground font-medium hover:bg-primary/10 hover:text-primary transition-colors"
                data-testid={`nav-mobile-${item.label.toLowerCase()}`}
              >
                {item.label}
              </Link>
              {item.children && (
                <div className="ml-4 flex flex-col gap-1">
                  {item.children.slice(1).map((child) => (
                    <Link
                      key={child.href}
                      href={child.href}
                      className="block p-2 rounded-lg text-sm text-muted-foreground hover:text-primary transition-colors"
                    >
                      {child.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
          <Link href="/hirdetes" className="mt-2">
            <Button className="w-full rounded-full font-bold" data-testid="btn-mobile-advertise">
              Hirdessen nálunk!
            </Button>
          </Link>
        </div>
      )}
    </nav>
  );
}
