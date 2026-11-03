import { useSeo } from "@/hooks/useSeo";
import { SiteAddress } from "@/components/shared/SiteAddress";
import { Link } from "wouter";
import { ChevronRight, Shield } from "lucide-react";

export function Adatvedelem() {
  useSeo({
    title: "Adatvédelem (GDPR) | Szakmester.hu",
    description: "A Szakmester.hu adatvédelmi tájékoztatója. GDPR megfelelőség, személyes adatok kezelése, jogok és jogorvoslat.",
    canonical: "/adatvedelem",
  });
  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-[#0f1f4a] text-white py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2 text-sm text-blue-300 mb-3">
            <Link href="/" className="hover:text-white">Főoldal</Link>
            <ChevronRight className="w-4 h-4" />
            <span>Adatvédelem</span>
          </div>
          <div className="flex items-center gap-3">
            <Shield className="w-8 h-8 text-[#f97316]" />
            <h1 className="text-3xl md:text-4xl font-black">Adatvédelmi Tájékoztató (GDPR)</h1>
          </div>
          <p className="text-blue-200 mt-2">Az EU 2016/679 rendelet (GDPR) alapján — Hatályos: 2024. január 1-től</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-12 space-y-8 text-gray-700 leading-relaxed">

          <div className="bg-blue-50 border border-blue-100 rounded-xl p-5 text-sm">
            <p className="font-bold text-[#0f1f4a] mb-1">Az Ön adatai biztonságban vannak nálunk.</p>
            <p>A Szakmester.hu elkötelezett a személyes adatok védelme iránt, és teljes mértékben megfelel az Európai Unió Általános Adatvédelmi Rendeletének (GDPR — 2016/679/EU rendelet).</p>
          </div>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">1. Adatkezelő adatai</h2>
            <div className="bg-gray-50 rounded-xl p-5 space-y-2 text-sm">
              <p><strong>Adatkezelő neve:</strong> Szakmester.hu</p>
              <p><strong>Nyilvános postacím:</strong> <SiteAddress /></p>
              <p><strong>Telefon:</strong> +36 30 654 7123</p>
              <p><strong>E-mail:</strong> info@szakmester.hu</p>
              <p><strong>Weboldal:</strong> www.szakmester.hu</p>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">2. Kezelt személyes adatok és céljuk</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-[#0f1f4a] text-white">
                    <th className="text-left p-3 rounded-tl-lg">Adat típusa</th>
                    <th className="text-left p-3">Kezelés célja</th>
                    <th className="text-left p-3 rounded-tr-lg">Jogalap</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["Név, e-mail, telefon", "Regisztráció, kapcsolattartás", "Szerződés teljesítése"],
                    ["Helyszín (város, megye)", "Szakember keresés", "Jogos érdek"],
                    ["Hirdetés tartalma", "Profil megjelenítés", "Szerződés teljesítése"],
                    ["IP-cím, böngésző adatok", "Biztonság, analitika", "Jogos érdek"],
                    ["Cookie adatok", "Platform működés", "Hozzájárulás"],
                  ].map(([a, b, c], i) => (
                    <tr key={i} className={i % 2 === 0 ? "bg-gray-50" : "bg-white"}>
                      <td className="p-3 font-semibold">{a}</td>
                      <td className="p-3">{b}</td>
                      <td className="p-3 text-[#1e3a8a] font-medium">{c}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">3. Az Ön jogai (GDPR alapján)</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { title: "Hozzáférési jog", desc: "Kérheti, hogy tájékoztassuk az Önről tárolt adatokról." },
                { title: "Helyesbítési jog", desc: "Kérheti pontatlan adatai kijavítását." },
                { title: "Törlési jog", desc: "Kérheti adatai törlését ('elfelejtéshez való jog')." },
                { title: "Korlátozási jog", desc: "Kérheti az adatkezelés korlátozását." },
                { title: "Hordozhatóság joga", desc: "Kérheti adatait géppel olvasható formátumban." },
                { title: "Tiltakozási jog", desc: "Tiltakozhat jogos érdeken alapuló adatkezelés ellen." },
              ].map((r, i) => (
                <div key={i} className="bg-blue-50 rounded-xl p-4">
                  <p className="font-bold text-[#0f1f4a] mb-1">✓ {r.title}</p>
                  <p className="text-sm text-gray-600">{r.desc}</p>
                </div>
              ))}
            </div>
            <p className="mt-4 text-sm">Jogait az <a href="mailto:info@szakmester.hu" className="text-[#f97316] font-semibold hover:underline">info@szakmester.hu</a> e-mail címen gyakorolhatja. Kérelmére 30 napon belül válaszolunk.</p>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">4. Adatmegőrzési idő</h2>
            <ul className="list-disc list-inside space-y-2 pl-2 text-sm">
              <li>Regisztrációs adatok: a fiók törlésétől számított 30 nap</li>
              <li>Hirdetések: a hirdetés lejártától számított 90 nap</li>
              <li>Kapcsolatfelvételi üzenetek: 2 év</li>
              <li>Számlázási adatok: 8 év (jogszabályi kötelezettség)</li>
              <li>Cookie adatok: a cookie lejáratáig (részletek a Cookie tájékoztatóban)</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">5. Adattovábbítás harmadik félnek</h2>
            <p className="mb-3">Személyes adatait harmadik félnek kizárólag az alábbi esetekben adjuk át:</p>
            <ul className="list-disc list-inside space-y-2 pl-2 text-sm">
              <li>Törvényi kötelezettség (hatóságok megkeresése)</li>
              <li>Fizetési szolgáltatók (fizetési tranzakciók lebonyolítása)</li>
              <li>Tárhelyszolgáltató (adattárolás céljából — EU-ban)</li>
            </ul>
            <p className="mt-3 text-sm">Adatait EU-n kívüli harmadik országba nem továbbítjuk.</p>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">6. Jogorvoslat</h2>
            <p className="mb-3">Ha úgy érzi, hogy adatkezelésünk megsérti a GDPR-t, panaszt tehet a Nemzeti Adatvédelmi és Információszabadság Hatóságnál (NAIH):</p>
            <div className="bg-gray-50 rounded-xl p-4 text-sm space-y-1">
              <p><strong>NAIH weboldala:</strong> <a href="https://www.naih.hu" target="_blank" rel="noopener noreferrer" className="text-[#f97316] hover:underline">www.naih.hu</a></p>
              <p><strong>Cím:</strong> 1055 Budapest, Falk Miksa utca 9-11.</p>
              <p><strong>Telefon:</strong> +36 1 391 1400</p>
              <p><strong>E-mail:</strong> ugyfelszolgalat@naih.hu</p>
            </div>
          </section>

          <div className="bg-orange-50 border border-orange-100 rounded-xl p-5 text-sm text-gray-600">
            <p><strong>Utolsó frissítés:</strong> 2024. január 1. | <strong>Kérdés?</strong> <a href="mailto:info@szakmester.hu" className="text-[#f97316] font-semibold hover:underline">info@szakmester.hu</a></p>
          </div>
        </div>
      </div>
    </div>
  );
}
