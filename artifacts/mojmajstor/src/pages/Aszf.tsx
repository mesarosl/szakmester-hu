import { useSeo } from "@/hooks/useSeo";
import { Link } from "wouter";
import { ChevronRight, FileText } from "lucide-react";

export function Aszf() {
  useSeo({
    title: "OUK – Opći uvjeti korištenja | Mojmajstor.eu",
    description: "Opći uvjeti korištenja platforme Mojmajstor.eu. Prava i obveze naručitelja i majstora.",
    canonical: "/uvjeti-koristenja",
  });
  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-[#0f1f4a] text-white py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2 text-sm text-blue-300 mb-3">
            <Link href="/" className="hover:text-white">Početna</Link>
            <ChevronRight className="w-4 h-4" />
            <span>OUK</span>
          </div>
          <div className="flex items-center gap-3">
            <FileText className="w-8 h-8 text-[#f97316]" />
            <h1 className="text-3xl md:text-4xl font-black">Opći uvjeti korištenja</h1>
          </div>
          <p className="text-blue-200 mt-2">Na snazi od: 1. siječnja 2024.</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-12 space-y-8 text-gray-700 leading-relaxed">

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">1. Opće odredbe</h2>
            <p className="mb-3">Ovi Opći uvjeti korištenja (u daljnjem tekstu: OUK) uređuju uvjete ugovornog odnosa između platforme <strong>Mojmajstor.eu</strong> (u daljnjem tekstu: Pružatelj usluge) i fizičkih i pravnih osoba koje koriste platformu (u daljnjem tekstu: Korisnik).</p>
            <p>Korištenjem platforme Korisnik prihvaća odredbe ovih OUK-a. Ukoliko se Korisnik ne slaže s OUK-om, nije ovlašten koristiti usluge platforme.</p>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">2. Podaci o Pružatelju usluge</h2>
            <div className="bg-gray-50 rounded-xl p-5 space-y-2 text-sm">
              <p><strong>Naziv tvrtke:</strong> Mojmajstor.eu</p>
              <p><strong>Sjedište:</strong> Zagreb, Hrvatska</p>
              <p><strong>Telefon:</strong> +385 1 234 5678</p>
              <p><strong>E-pošta:</strong> info@mojmajstor.eu</p>
              <p><strong>Web-stranica:</strong> www.mojmajstor.eu</p>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">3. Opis usluge</h2>
            <p className="mb-3">Mojmajstor.eu je online posrednička platforma putem koje:</p>
            <ul className="list-disc list-inside space-y-2 pl-2">
              <li>Naručitelji mogu pronaći odgovarajućeg majstora</li>
              <li>Majstori mogu oglašavati svoje usluge</li>
              <li>Poslovi i narudžbe mogu se objavljivati na Burzi rada</li>
              <li>Registrirani korisnici mogu tražiti i slati ponude</li>
            </ul>
            <p className="mt-3">Pružatelj usluge djeluje kao posrednik i ne preuzima odgovornost za sporazume sklopljene između majstora i naručitelja.</p>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">4. Registracija i račun</h2>
            <p className="mb-3">Određene funkcije platforme dostupne su i bez registracije. Za korištenje cjelokupne funkcionalnosti potrebna je registracija. Korisnik je odgovoran za podatke koje unese pri registraciji.</p>
            <p>Korisnik je obvezan navesti točne podatke. Registracija s lažnim podacima može rezultirati trenutnim brisanjem računa.</p>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">5. Objava oglasa</h2>
            <p className="mb-3">Uvjeti za objavu oglasa kao majstor:</p>
            <ul className="list-disc list-inside space-y-2 pl-2">
              <li>Navođenje stvarnog i važećeg hrvatskog broja telefona</li>
              <li>Sadržaj oglasa mora odgovarati stvarnom stanju</li>
              <li>Zabranjeno je objavljivanje obmanjujućeg, lažnog ili uvredljivog sadržaja</li>
              <li>Pružatelj usluge zadržava pravo uklanjanja oglasa koji krše pravila</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">6. Naknade i plaćanje</h2>
            <p className="mb-3">Osnovno prikazivanje oglasa je besplatno. Za premium funkcije (istaknuto prikazivanje, više fotografija itd.) može se naplatiti naknada, o čemu obavještava važeći Cjenik.</p>
            <p>Više informacija o uvjetima plaćanja možete pronaći na stranici <Link href="/cjenik" className="text-[#f97316] hover:underline font-semibold">Cjenik</Link>.</p>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">7. Ograničenje odgovornosti</h2>
            <p className="mb-3">Platforma Mojmajstor.eu djeluje kao posrednik i ne preuzima odgovornost za:</p>
            <ul className="list-disc list-inside space-y-2 pl-2">
              <li>Kvalitetu rada koje obavljaju majstori</li>
              <li>Sporove između naručitelja i majstora</li>
              <li>Točnost podataka navedenih u oglasima</li>
              <li>Štetu nastalu eventualnim prekidom rada platforme</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">8. Intelektualno vlasništvo</h2>
            <p>Cjelokupan sadržaj platforme (tekstovi, slike, logotip, dizajn) intelektualno je vlasništvo platforme Mojmajstor.eu. Neovlaštena upotreba tih sadržaja je zabranjena.</p>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">9. Izmjena i raskid</h2>
            <p className="mb-3">Pružatelj usluge zadržava pravo izmjene ovih OUK-a. O izmjenama će registrirane korisnike obavijestiti e-poštom. Nastavak korištenja platforme smatra se prihvaćanjem izmijenjenih OUK-a.</p>
            <p>Korisnik može u bilo kojem trenutku zatražiti brisanje svog računa slanjem zahtjeva na e-adresu info@mojmajstor.eu.</p>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">10. Mjerodavno pravo</h2>
            <p>Na ove OUK primjenjuje se hrvatsko pravo. Eventualne sporove stranke će u prvom redu nastojati riješiti pregovorima. U slučaju neuspjeha, nadležan je sud prema sjedištu Pružatelja usluge.</p>
          </section>

          <div className="bg-orange-50 border border-orange-100 rounded-xl p-5 text-sm text-gray-600">
            <p><strong>Stupanje na snagu:</strong> 1. siječnja 2024.</p>
            <p className="mt-1"><strong>Imate pitanje?</strong> Pišite nam: <a href="mailto:info@mojmajstor.eu" className="text-[#f97316] font-semibold hover:underline">info@mojmajstor.eu</a> | <a href="tel:+38512345678" className="text-[#f97316] font-semibold hover:underline">+385 1 234 5678</a></p>
          </div>
        </div>
      </div>
    </div>
  );
}
