import { Link } from "wouter";
import { Wrench } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#00224f] text-white py-12 mt-auto border-t-4 border-primary">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Column 1: Logo & Desc */}
          <div className="flex flex-col gap-4">
            <Link href="/" className="flex items-center gap-2">
              <div className="bg-white text-primary p-2 rounded-md">
                <Wrench className="w-5 h-5" />
              </div>
              <span className="text-xl font-bold tracking-tight">szakmester.hu</span>
            </Link>
            <p className="text-gray-300 text-sm leading-relaxed">
              Magyarország legmegbízhatóbb szakember keresője. Találja meg a megfelelő mestert, vagy jelentkezzen kivitelezőnek még ma.
            </p>
          </div>

          {/* Column 2: Quick Links */}
          <div className="flex flex-col gap-4">
            <h3 className="text-lg font-bold">Gyorslinkek</h3>
            <ul className="flex flex-col gap-2 text-sm text-gray-300">
              <li><Link href="/szakmesterek" className="hover:text-white transition-colors">Szakmesterek</Link></li>
              <li><Link href="/munkaborze" className="hover:text-white transition-colors">Munkabörze</Link></li>
              <li><Link href="/#biztositas" className="hover:text-white transition-colors">Biztosítás</Link></li>
              <li><Link href="/kontakt" className="hover:text-white transition-colors">Kontakt</Link></li>
            </ul>
          </div>

          {/* Column 3: Legal */}
          <div className="flex flex-col gap-4">
            <h3 className="text-lg font-bold">Jogi információk</h3>
            <ul className="flex flex-col gap-2 text-sm text-gray-300">
              <li><a href="#" className="hover:text-white transition-colors">ÁSZF</a></li>
              <li><a href="#" className="hover:text-white transition-colors">GDPR</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Adatkezelés</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Árjegyzék</a></li>
            </ul>
          </div>

          {/* Column 4: Contact */}
          <div className="flex flex-col gap-4">
            <h3 className="text-lg font-bold">Kapcsolat</h3>
            <ul className="flex flex-col gap-2 text-sm text-gray-300">
              <li>1111 Budapest, Példa utca 1.</li>
              <li>+36 1 234 5678</li>
              <li>info@szakmester.hu</li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-gray-400">
          <p>© {new Date().getFullYear()} szakmester.hu. Minden jog fenntartva.</p>
          <div className="flex items-center gap-4">
            <span className="font-medium text-gray-300">Megbízható Magyar Vállalkozás</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
