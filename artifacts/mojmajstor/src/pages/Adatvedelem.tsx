import { useSeo } from "@/hooks/useSeo";
import { Link } from "wouter";
import { ChevronRight, Shield } from "lucide-react";

export function Adatvedelem() {
  useSeo({
    title: "Politika privatnosti (GDPR) | Mojmajstor.eu",
    description: "Politika privatnosti platforme Mojmajstor.eu. Usklađenost s GDPR-om, obrada osobnih podataka, prava i pravna zaštita.",
    canonical: "/privatnost",
  });
  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-[#0f1f4a] text-white py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2 text-sm text-blue-300 mb-3">
            <Link href="/" className="hover:text-white">Početna</Link>
            <ChevronRight className="w-4 h-4" />
            <span>Politika privatnosti</span>
          </div>
          <div className="flex items-center gap-3">
            <Shield className="w-8 h-8 text-[#f97316]" />
            <h1 className="text-3xl md:text-4xl font-black">Politika privatnosti (GDPR)</h1>
          </div>
          <p className="text-blue-200 mt-2">Na temelju Uredbe EU 2016/679 (GDPR) — Na snazi od: 1. siječnja 2024.</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-12 space-y-8 text-gray-700 leading-relaxed">

          <div className="bg-blue-50 border border-blue-100 rounded-xl p-5 text-sm">
            <p className="font-bold text-[#0f1f4a] mb-1">Vaši podaci su sigurni kod nas.</p>
            <p>Mojmajstor.eu posvećen je zaštiti osobnih podataka i u potpunosti je usklađen s Općom uredbom o zaštiti podataka Europske unije (GDPR — Uredba 2016/679/EU).</p>
          </div>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">1. Podaci o voditelju obrade</h2>
            <div className="bg-gray-50 rounded-xl p-5 space-y-2 text-sm">
              <p><strong>Naziv voditelja obrade:</strong> Mojmajstor.eu</p>
              <p><strong>Sjedište:</strong> Zagreb, Hrvatska</p>
              <p><strong>Telefon:</strong> +385 1 234 5678</p>
              <p><strong>E-pošta:</strong> info@mojmajstor.eu</p>
              <p><strong>Web-stranica:</strong> www.mojmajstor.eu</p>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">2. Osobni podaci koji se obrađuju i svrha obrade</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-[#0f1f4a] text-white">
                    <th className="text-left p-3 rounded-tl-lg">Vrsta podatka</th>
                    <th className="text-left p-3">Svrha obrade</th>
                    <th className="text-left p-3 rounded-tr-lg">Pravna osnova</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["Ime, e-pošta, telefon", "Registracija, komunikacija", "Izvršenje ugovora"],
                    ["Lokacija (grad, županija)", "Pretraga majstora", "Legitimni interes"],
                    ["Sadržaj oglasa", "Prikaz profila", "Izvršenje ugovora"],
                    ["IP adresa, podaci preglednika", "Sigurnost, analitika", "Legitimni interes"],
                    ["Podaci kolačića", "Funkcioniranje platforme", "Privola"],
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
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">3. Vaša prava (prema GDPR-u)</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { title: "Pravo pristupa", desc: "Možete zatražiti da Vas obavijestimo o podacima koje čuvamo o Vama." },
                { title: "Pravo ispravka", desc: "Možete zatražiti ispravak netočnih podataka." },
                { title: "Pravo brisanja", desc: "Možete zatražiti brisanje Vaših podataka ('pravo na zaborav')." },
                { title: "Pravo ograničenja", desc: "Možete zatražiti ograničenje obrade podataka." },
                { title: "Pravo prenosivosti", desc: "Možete zatražiti Vaše podatke u strojno čitljivom formatu." },
                { title: "Pravo prigovora", desc: "Možete uložiti prigovor na obradu temeljenu na legitimnom interesu." },
              ].map((r, i) => (
                <div key={i} className="bg-blue-50 rounded-xl p-4">
                  <p className="font-bold text-[#0f1f4a] mb-1">✓ {r.title}</p>
                  <p className="text-sm text-gray-600">{r.desc}</p>
                </div>
              ))}
            </div>
            <p className="mt-4 text-sm">Svoja prava možete ostvariti na e-adresi <a href="mailto:info@mojmajstor.eu" className="text-[#f97316] font-semibold hover:underline">info@mojmajstor.eu</a>. Na Vaš zahtjev odgovorit ćemo u roku od 30 dana.</p>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">4. Rok čuvanja podataka</h2>
            <ul className="list-disc list-inside space-y-2 pl-2 text-sm">
              <li>Registracijski podaci: 30 dana od brisanja računa</li>
              <li>Oglasi: 90 dana od isteka oglasa</li>
              <li>Poruke za kontakt: 2 godine</li>
              <li>Podaci za fakturiranje: 8 godina (zakonska obveza)</li>
              <li>Podaci kolačića: do isteka kolačića (pojedinosti u Pravilima o kolačićima)</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">5. Prijenos podataka trećim stranama</h2>
            <p className="mb-3">Vaše osobne podatke prenosimo trećim stranama isključivo u sljedećim slučajevima:</p>
            <ul className="list-disc list-inside space-y-2 pl-2 text-sm">
              <li>Zakonska obveza (zahtjev nadležnih tijela)</li>
              <li>Pružatelji platnih usluga (provedba platnih transakcija)</li>
              <li>Pružatelj usluge pohrane (pohrana podataka — unutar EU-a)</li>
            </ul>
            <p className="mt-3 text-sm">Vaše podatke ne prenosimo u treće zemlje izvan EU-a.</p>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">6. Pravna zaštita</h2>
            <p className="mb-3">Ako smatrate da naša obrada podataka krši GDPR, možete podnijeti žalbu Agenciji za zaštitu osobnih podataka (AZOP):</p>
            <div className="bg-gray-50 rounded-xl p-4 text-sm space-y-1">
              <p><strong>Web-stranica AZOP-a:</strong> <a href="https://azop.hr" target="_blank" rel="noopener noreferrer" className="text-[#f97316] hover:underline">azop.hr</a></p>
              <p><strong>Adresa:</strong> Selska cesta 136, 10 000 Zagreb</p>
              <p><strong>Telefon:</strong> +385 1 4609 000</p>
              <p><strong>E-pošta:</strong> azop@azop.hr</p>
            </div>
          </section>

          <div className="bg-orange-50 border border-orange-100 rounded-xl p-5 text-sm text-gray-600">
            <p><strong>Posljednje ažuriranje:</strong> 1. siječnja 2024. | <strong>Imate pitanje?</strong> <a href="mailto:info@mojmajstor.eu" className="text-[#f97316] font-semibold hover:underline">info@mojmajstor.eu</a></p>
          </div>
        </div>
      </div>
    </div>
  );
}
