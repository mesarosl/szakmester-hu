import { useSeo } from "@/hooks/useSeo";
import { Link } from "wouter";
import { ChevronRight, ScrollText } from "lucide-react";

export function Szabalyzat() {
  useSeo({
    title: "Pravila zajednice | Mojmajstor.eu",
    description: "Pravila zajednice platforme Mojmajstor.eu. Uvjeti ispravnog i etičnog korištenja platforme.",
    canonical: "/pravila",
  });
  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-[#0f1f4a] text-white py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2 text-sm text-blue-300 mb-3">
            <Link href="/" className="hover:text-white">Početna</Link>
            <ChevronRight className="w-4 h-4" />
            <span>Pravila zajednice</span>
          </div>
          <div className="flex items-center gap-3">
            <ScrollText className="w-8 h-8 text-[#f97316]" />
            <h1 className="text-3xl md:text-4xl font-black">Pravila zajednice</h1>
          </div>
          <p className="text-blue-200 mt-2">U interesu fer i sigurne platforme — Na snazi od: 1. siječnja 2024.</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-12 space-y-8 text-gray-700 leading-relaxed">

          <div className="bg-blue-50 border border-blue-100 rounded-xl p-5">
            <p className="font-bold text-[#0f1f4a] mb-1">Poštovanje, povjerenje, transparentnost</p>
            <p className="text-sm">Zajednicu platforme Mojmajstor.eu čine naručitelji i majstori. Platforma funkcionira dobro samo ako se svaki korisnik pridržava sljedećih pravila.</p>
          </div>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">1. Pravila za oglase</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h3 className="font-bold text-green-700 mb-2">✓ Dopušteno</h3>
                <ul className="text-sm space-y-1.5 text-gray-600">
                  <li>• Oglašavanje stvarne stručne djelatnosti</li>
                  <li>• Fotografije vlastitih radova</li>
                  <li>• Navođenje realnih cijena i uvjeta</li>
                  <li>• Sadržaj na hrvatskom jeziku</li>
                  <li>• Stvaran broj telefona i kontakt podaci</li>
                </ul>
              </div>
              <div>
                <h3 className="font-bold text-red-700 mb-2">✗ Zabranjeno</h3>
                <ul className="text-sm space-y-1.5 text-gray-600">
                  <li>• Navođenje lažnih ili obmanjujućih podataka</li>
                  <li>• Oglašavanje u ime drugog majstora</li>
                  <li>• Prikazivanje internetskih fotografija kao vlastitih radova</li>
                  <li>• Navođenje nepostojećeg poslovnog mjesta</li>
                  <li>• Objava dupliciranih oglasa</li>
                </ul>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">2. Pravila komunikacije</h2>
            <p className="mb-3">Tijekom svake komunikacije na platformi (poruke, ocjene, komentari) zabranjeno je:</p>
            <ul className="list-disc list-inside space-y-2 pl-2 text-sm">
              <li>Objavljivanje uvredljivog, diskriminatornog ili mržnjom motiviranog sadržaja</li>
              <li>Slanje neželjenih poruka (spam)</li>
              <li>Dijeljenje osobnih podataka (adresa stanovanja, broj bankovne kartice itd.)</li>
              <li>Uznemiravanje ili prijetnje drugim korisnicima</li>
              <li>Pisanje lažnih ocjena (ni pozitivnih, ni negativnih)</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">3. Pravila ocjenjivanja</h2>
            <p className="mb-3">Vjerodostojnost sustava ocjenjivanja od temeljne je važnosti. Molimo Vas:</p>
            <ul className="list-disc list-inside space-y-2 pl-2 text-sm">
              <li>Ocjenjujte samo majstora s kojim ste stvarno surađivali</li>
              <li>Ocjena treba biti objektivna i utemeljena na stvarnim činjenicama</li>
              <li>Osobni razlozi ne smiju utjecati na stručnu ocjenu</li>
              <li>Zabranjeno je kupovati ili prodavati ocjene za novac ili darove</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">4. Posebna pravila za majstore</h2>
            <ul className="list-disc list-inside space-y-2 pl-2 text-sm">
              <li>Prihvaćajte samo one poslove za koje posjedujete potrebne kvalifikacije</li>
              <li>Navodite realne rokove i pridržavajte ih se</li>
              <li>Za radove koji zahtijevaju dozvolu posjedujte važeću dozvolu za obavljanje djelatnosti</li>
              <li>Pridržavajte se sporazuma sklopljenog s naručiteljem</li>
              <li>Budite suradljivi u slučaju platnih sporova</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">5. Posebna pravila za naručitelje</h2>
            <ul className="list-disc list-inside space-y-2 pl-2 text-sm">
              <li>Točno opišite posao koji treba obaviti</li>
              <li>Budite dostupni u dogovorenim terminima</li>
              <li>Dogovorenu naknadu platite na vrijeme</li>
              <li>Ne podnosite neosnovane žalbe</li>
              <li>Omogućite pristup radnom prostoru u dogovorenom terminu</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">6. Zabranjene aktivnosti</h2>
            <div className="bg-red-50 border border-red-100 rounded-xl p-5 space-y-2 text-sm">
              <p className="font-bold text-red-700 mb-2">Sljedeća ponašanja rezultiraju trenutnim brisanjem računa:</p>
              <ul className="list-disc list-inside space-y-1.5 text-red-600 pl-2">
                <li>Oglašavanje nezakonitih aktivnosti</li>
                <li>Neovlašteno prikupljanje osobnih podataka drugih korisnika</li>
                <li>Automatizirana eksploatacija platforme (scraping)</li>
                <li>Navođenje lažnih stručnih kvalifikacija</li>
                <li>Iznuda ili podmićivanje prema drugim korisnicima</li>
                <li>Počinjenje platnih prijevara</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">7. Prijava kršenja pravila i posljedice</h2>
            <p className="mb-3">Ako primijetite kršenje pravila, molimo obavijestite nas na e-adresi <a href="mailto:info@mojmajstor.eu" className="text-[#f97316] font-semibold hover:underline">info@mojmajstor.eu</a>.</p>
            <p className="mb-3">Posljedice kršenja pravila, ovisno o težini prekršaja:</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm text-center">
              {[
                { level: "1. Upozorenje", color: "bg-yellow-50 border-yellow-200 text-yellow-700" },
                { level: "2. Privremena obustava oglasa", color: "bg-orange-50 border-orange-200 text-orange-700" },
                { level: "3. Trajno brisanje računa", color: "bg-red-50 border-red-200 text-red-700" },
              ].map(({ level, color }) => (
                <div key={level} className={`border rounded-xl p-3 font-bold ${color}`}>{level}</div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">8. Rješavanje sporova</h2>
            <p>U slučaju sporova između naručitelja i majstora, Mojmajstor.eu nudi posredovanje, ali ne preuzima ulogu obveznog arbitra. Financijski sporazumi sklopljeni izvan platforme isključiva su odgovornost zainteresiranih stranaka.</p>
          </section>

          <div className="bg-orange-50 border border-orange-100 rounded-xl p-5 text-sm text-gray-600">
            <p><strong>Stupanje na snagu:</strong> 1. siječnja 2024. | <strong>Pitanje, žalba:</strong> <a href="mailto:info@mojmajstor.eu" className="text-[#f97316] font-semibold hover:underline">info@mojmajstor.eu</a> | <a href="tel:+38512345678" className="text-[#f97316] font-semibold hover:underline">+385 1 234 5678</a></p>
          </div>
        </div>
      </div>
    </div>
  );
}
