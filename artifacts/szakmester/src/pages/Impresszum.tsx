import { useSeo } from "@/hooks/useSeo";
import { SiteAddress } from "@/components/shared/SiteAddress";
import { Link } from "wouter";
import { ChevronRight, Building2 } from "lucide-react";

export function Impresszum() {
  useSeo({
    title: "Impresszum | Szakmester.hu",
    description: "A Szakmester.hu impresszum adatai. Üzemeltető adatai, tárhelyszolgáltató és szerzői jogi információk.",
    canonical: "/impresszum",
  });
  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-[#0f1f4a] text-white py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2 text-sm text-blue-300 mb-3">
            <Link href="/" className="hover:text-white">Főoldal</Link>
            <ChevronRight className="w-4 h-4" />
            <span>Impresszum</span>
          </div>
          <div className="flex items-center gap-3">
            <Building2 className="w-8 h-8 text-[#f97316]" />
            <h1 className="text-3xl md:text-4xl font-black">Impresszum</h1>
          </div>
          <p className="text-blue-200 mt-2">A weboldal üzemeltetőjének adatai</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-12 space-y-8 text-gray-700 leading-relaxed">

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">Üzemeltető adatai</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3 text-sm">
                <div className="flex gap-3"><span className="font-bold w-32 shrink-0 text-gray-500">Cégnév:</span><span>Szakmester.hu</span></div>
                <div className="flex gap-3"><span className="font-bold w-32 shrink-0 text-gray-500">Nyilvános postacím:</span><SiteAddress /></div>
                <div className="flex gap-3"><span className="font-bold w-32 shrink-0 text-gray-500">Telefon:</span><a href="tel:+36306547123" className="text-[#f97316] hover:underline">+36 30 654 7123</a></div>
                <div className="flex gap-3"><span className="font-bold w-32 shrink-0 text-gray-500">E-mail:</span><a href="mailto:info@szakmester.hu" className="text-[#f97316] hover:underline">info@szakmester.hu</a></div>
                <div className="flex gap-3"><span className="font-bold w-32 shrink-0 text-gray-500">Weboldal:</span><a href="https://www.szakmester.hu" target="_blank" rel="noopener noreferrer" className="text-[#f97316] hover:underline">www.szakmester.hu</a></div>
              </div>
              <div className="space-y-3 text-sm">
                <div className="flex gap-3"><span className="font-bold w-32 shrink-0 text-gray-500">Ország:</span><span>Magyarország</span></div>
                <div className="flex gap-3"><span className="font-bold w-32 shrink-0 text-gray-500">Tevékenység:</span><span>Online szakember-közvetítő platform</span></div>
                <div className="flex gap-3"><span className="font-bold w-32 shrink-0 text-gray-500">Alapítva:</span><span>2024</span></div>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">Tárhelyszolgáltató</h2>
            <div className="bg-gray-50 rounded-xl p-5 text-sm space-y-2">
              <p><strong>Szolgáltató neve:</strong> Replit, Inc.</p>
              <p><strong>Cím:</strong> 155 Constitution Dr, Menlo Park, CA 94025, USA</p>
              <p><strong>Weboldal:</strong> <a href="https://replit.com" target="_blank" rel="noopener noreferrer" className="text-[#f97316] hover:underline">www.replit.com</a></p>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">Szerzői jogi tájékoztató</h2>
            <p className="mb-3">A <strong>www.szakmester.hu</strong> weboldal teljes tartalma (szöveg, képek, grafika, logó, design, adatbázis-struktúra) szerzői jogi védelem alatt áll.</p>
            <p className="mb-3">A tartalmak bármilyen formában való másolása, terjesztése vagy felhasználása kizárólag az üzemeltető írásos engedélyével lehetséges.</p>
            <p>© {new Date().getFullYear()} SZAKMESTER.HU — Minden jog fenntartva.</p>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">Felelősségkizárás</h2>
            <p className="mb-3">A Szakmester.hu közvetítő platformként működik. A megjelenített hirdetések tartalmáért, a szakemberek munkájának minőségéért és a felhasználók közötti jogviszonyokért az üzemeltető nem vállal felelősséget.</p>
            <p>A platform "ahogy van" ("as is") alapon üzemel. Az üzemeltető nem garantálja a folyamatos, megszakítás nélküli elérhetőséget.</p>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">Irányadó jog és joghatóság</h2>
            <p>A Szakmester.hu weboldal és szolgáltatásai magyarországi jog szerint működnek. Az esetleges jogvitákban a Budapest székhelyű bíróságok illetékesek.</p>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">Felügyeleti hatóságok</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="font-bold mb-1">Adatvédelem (NAIH)</p>
                <p className="text-gray-600">Nemzeti Adatvédelmi és Információszabadság Hatóság</p>
                <a href="https://www.naih.hu" target="_blank" rel="noopener noreferrer" className="text-[#f97316] hover:underline text-xs">www.naih.hu</a>
              </div>
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="font-bold mb-1">Fogyasztóvédelem (GVH)</p>
                <p className="text-gray-600">Gazdasági Versenyhivatal</p>
                <a href="https://www.gvh.hu" target="_blank" rel="noopener noreferrer" className="text-[#f97316] hover:underline text-xs">www.gvh.hu</a>
              </div>
            </div>
          </section>

          <div className="bg-orange-50 border border-orange-100 rounded-xl p-5 text-sm text-gray-600">
            <p><strong>Utolsó frissítés:</strong> {new Date().toLocaleDateString("hu-HU", { year: "numeric", month: "long", day: "numeric" })}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
