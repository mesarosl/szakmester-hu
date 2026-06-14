import { Link, useLocation } from "wouter";
import { Wrench, Phone, Menu } from "lucide-react";
import { SiFacebook, SiInstagram, SiYoutube, SiTiktok } from "react-icons/si";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export function Navbar() {
  const [location] = useLocation();

  const navItems = [
    { label: "Szakmesterek", path: "/szakmesterek" },
    { label: "Munkabörze", path: "/munkaborze" },
    { label: "Biztosítás", path: "/#biztositas" },
    { label: "Kontakt", path: "/kontakt" },
  ];

  return (
    <header className="w-full flex flex-col z-50 sticky top-0 bg-primary text-primary-foreground shadow-md">
      {/* Top Info Bar */}
      <div className="bg-background text-foreground py-2 border-b">
        <div className="container mx-auto px-4 flex justify-between items-center text-sm">
          <div className="flex items-center gap-2 text-muted-foreground font-medium">
            <Phone className="w-4 h-4" />
            <span>+36 1 234 5678</span>
          </div>
          <div className="flex items-center gap-4 text-muted-foreground">
            <a href="#" className="hover:text-primary transition-colors"><SiFacebook className="w-4 h-4" /></a>
            <a href="#" className="hover:text-primary transition-colors"><SiInstagram className="w-4 h-4" /></a>
            <a href="#" className="hover:text-primary transition-colors"><SiYoutube className="w-4 h-4" /></a>
            <a href="#" className="hover:text-primary transition-colors"><SiTiktok className="w-4 h-4" /></a>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="bg-white text-primary p-2 rounded-md group-hover:bg-gray-100 transition-colors">
            <Wrench className="w-6 h-6" />
          </div>
          <span className="text-2xl font-bold tracking-tight">szakmester.hu</span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8 font-medium">
          {navItems.map((item) => (
            <Link 
              key={item.path} 
              href={item.path}
              className={`hover:text-white/80 transition-colors ${location === item.path ? 'border-b-2 border-white pb-1' : ''}`}
            >
              {item.label}
            </Link>
          ))}
          <Button variant="secondary" className="font-bold text-primary px-6">
            Regisztrálj mestert!
          </Button>
        </nav>

        {/* Mobile Nav */}
        <div className="md:hidden">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="text-white hover:bg-white/20">
                <Menu className="w-6 h-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] bg-primary text-white border-none flex flex-col pt-12">
              <nav className="flex flex-col gap-6 text-lg font-medium">
                {navItems.map((item) => (
                  <Link 
                    key={item.path} 
                    href={item.path}
                    className="hover:text-white/80 transition-colors"
                  >
                    {item.label}
                  </Link>
                ))}
                <Button variant="secondary" className="w-full mt-4 font-bold text-primary">
                  Regisztrálj mestert!
                </Button>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
