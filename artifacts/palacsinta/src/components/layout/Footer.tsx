import { Link } from "wouter";

export function Footer() {
  return (
    <footer className="bg-foreground text-white py-12">
      <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-2">
          <Link href="/" className="font-serif text-2xl font-bold text-primary mb-4 block">
            palacsinta.com
          </Link>
          <p className="text-muted/80 max-w-sm">
            Magyarország palacsinta portálja. Receptek, tippek, trükkök és a legjobb palacsintázók egy helyen.
          </p>
        </div>
        
        <div>
          <h3 className="font-bold text-lg mb-4 font-serif">Felfedezés</h3>
          <ul className="space-y-2">
            <li><Link href="/receptek" className="text-muted/80 hover:text-white transition-colors">Receptek</Link></li>
            <li><Link href="/izek" className="text-muted/80 hover:text-white transition-colors">Ízvilág</Link></li>
            <li><Link href="/uzletek" className="text-muted/80 hover:text-white transition-colors">Palacsintázók</Link></li>
            <li><Link href="/tippek" className="text-muted/80 hover:text-white transition-colors">Tippek</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-bold text-lg mb-4 font-serif">Információk</h3>
          <ul className="space-y-2">
            <li><Link href="/kapcsolat" className="text-muted/80 hover:text-white transition-colors">Kapcsolat</Link></li>
            <li><Link href="/hirdetes" className="text-muted/80 hover:text-white transition-colors">Hirdetés</Link></li>
            <li><Link href="/adatvedelem" className="text-muted/80 hover:text-white transition-colors">Adatvédelem</Link></li>
            <li><Link href="/felhasznalasi-feltetelek" className="text-muted/80 hover:text-white transition-colors">Feltételek</Link></li>
          </ul>
        </div>
      </div>
      <div className="container mx-auto px-4 mt-12 pt-8 border-t border-white/10 text-center text-sm text-muted/60">
        &copy; {new Date().getFullYear()} palacsinta.com. Minden jog fenntartva.
      </div>
    </footer>
  );
}
