import { useSeo } from "@/hooks/useSeo";
import { SiteAddress } from "@/components/shared/SiteAddress";
import { Link } from "wouter";
import { ChevronRight, FileText } from "lucide-react";

export function Aszf() {
  useSeo({
    title: "ÁSZF – Általános Szerződési Feltételek | Szakmester.hu",
    description: "A Szakmester.hu platform Általános Szerződési Feltételei. Megrendelők és szakemberek jogai és kötelezettségei.",
    canonical: "/aszf",
  });
  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-[#0f1f4a] text-white py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2 text-sm text-blue-300 mb-3">
            <Link href="/" className="hover:text-white">Főoldal</Link>
            <ChevronRight className="w-4 h-4" />
            <span>ÁSZF</span>
          </div>
          <div className="flex items-center gap-3">
            <FileText className="w-8 h-8 text-[#f97316]" />
            <h1 className="text-3xl md:text-4xl font-black">Általános Szerződési Feltételek</h1>
          </div>
          <p className="text-blue-200 mt-2">Hatályos: 2024. január 1-től</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-12 space-y-8 text-gray-700 leading-relaxed">

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">1. Általános rendelkezések</h2>
            <p className="mb-3">Jelen Általános Szerződési Feltételek (továbbiakban: ÁSZF) a <strong>Szakmester.hu</strong> (továbbiakban: Szolgáltató) és a platformot igénybe vevő természetes és jogi személyek (továbbiakban: Felhasználó) között létrejövő szerződéses jogviszony feltételeit szabályozzák.</p>
            <p>A platform használatával a Felhasználó elfogadja jelen ÁSZF rendelkezéseit. Amennyiben a Felhasználó az ÁSZF-fel nem ért egyet, a platform szolgáltatásait nem veheti igénybe.</p>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">2. A Szolgáltató adatai</h2>
            <div className="bg-gray-50 rounded-xl p-5 space-y-2 text-sm">
              <p><strong>Cégnév:</strong> Szakmester.hu</p>
              <p><strong>Nyilvános postacím:</strong> <SiteAddress /></p>
              <p><strong>Telefonszám:</strong> +36 30 654 7123</p>
              <p><strong>E-mail:</strong> info@szakmester.hu</p>
              <p><strong>Weboldal:</strong> www.szakmester.hu</p>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">3. A szolgáltatás leírása</h2>
            <p className="mb-3">A Szakmester.hu egy online közvetítő platform, amely segítségével:</p>
            <ul className="list-disc list-inside space-y-2 pl-2">
              <li>Megrendelők megtalálhatják a számukra megfelelő szakembert</li>
              <li>Szakemberek hirdethetik szolgáltatásaikat</li>
              <li>Munkák és megbízások közzétehetők a Munkabörze felületen</li>
              <li>Regisztrált felhasználók ajánlatokat kérhetnek és küldhetnek</li>
            </ul>
            <p className="mt-3">A Szolgáltató közvetítőként jár el, és nem vállal felelősséget a szakemberek és megrendelők között létrejövő megállapodásokért.</p>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">4. Regisztráció és fiók</h2>
            <p className="mb-3">A platform egyes funkciói regisztráció nélkül is elérhetők. A teljes funkcionalitás igénybevételéhez regisztráció szükséges. A regisztráció során megadott adatokért a Felhasználó felelős.</p>
            <p>A Felhasználó köteles valós adatokat megadni. A hamis adatokkal történő regisztráció a fiók azonnali törlését vonhatja maga után.</p>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">5. Hirdetések feladása</h2>
            <p className="mb-3">Szakemberként való hirdetés feladásának feltételei:</p>
            <ul className="list-disc list-inside space-y-2 pl-2">
              <li>Valós, érvényes magyarországi telefonszám megadása</li>
              <li>A hirdetés tartalmának valóságnak megfelelőnek kell lennie</li>
              <li>Tilos félrevezető, hamis vagy sértő tartalom közzététele</li>
              <li>A Szolgáltató fenntartja a jogot a szabálysértő hirdetések eltávolítására</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">6. Díjak és fizetés</h2>
            <p className="mb-3">Az alapszintű hirdetés megjelenítése ingyenes. A prémium funkciókért (kiemelt megjelenés, több fotó stb.) díj kerülhet felszámításra, amelyről az aktuális Árjegyzék tájékoztat.</p>
            <p>A fizetési feltételekről bővebb információt az <Link href="/arjegyzek" className="text-[#f97316] hover:underline font-semibold">Árjegyzék</Link> oldalon talál.</p>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">7. Felelősségkorlátozás</h2>
            <p className="mb-3">A Szakmester.hu platform közvetítőként működik, és nem vállal felelősséget:</p>
            <ul className="list-disc list-inside space-y-2 pl-2">
              <li>A szakemberek által végzett munka minőségéért</li>
              <li>A megrendelők és szakemberek közötti vitákért</li>
              <li>A hirdetésekben szereplő adatok pontosságáért</li>
              <li>A platform esetleges üzemszünetéből eredő károkért</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">8. Szellemi tulajdon</h2>
            <p>A platform teljes tartalma (szöveg, képek, logó, design) a Szakmester.hu szellemi tulajdona. Ezen tartalmak engedély nélküli felhasználása tilos.</p>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">9. Módosítás és felmondás</h2>
            <p className="mb-3">A Szolgáltató fenntartja a jogot jelen ÁSZF módosítására. A módosításokról a regisztrált felhasználókat e-mailben értesíti. A módosított ÁSZF elfogadásának minősül a platform további használata.</p>
            <p>A Felhasználó bármikor törölheti fiókját az info@szakmester.hu e-mail címre küldött kérelemmel.</p>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">10. Irányadó jog</h2>
            <p>Jelen ÁSZF-re a magyar jog az irányadó. Az esetleges jogvitákat a Felek elsősorban tárgyalásos úton kísérlik meg rendezni. Ennek sikertelensége esetén a Szolgáltató székhelye szerint illetékes bíróság az irányadó.</p>
          </section>

          <div className="bg-orange-50 border border-orange-100 rounded-xl p-5 text-sm text-gray-600">
            <p><strong>Hatálybalépés:</strong> 2024. január 1.</p>
            <p className="mt-1"><strong>Kérdés?</strong> Írjon nekünk: <a href="mailto:info@szakmester.hu" className="text-[#f97316] font-semibold hover:underline">info@szakmester.hu</a> | <a href="tel:+36306547123" className="text-[#f97316] font-semibold hover:underline">+36 30 654 7123</a></p>
          </div>
        </div>
      </div>
    </div>
  );
}
