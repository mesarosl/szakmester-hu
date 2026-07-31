import { useSeo } from "@/hooks/useSeo";
import { Link } from "wouter";
import { ChevronRight, Tag, Check } from "lucide-react";

export function Arjegyzek() {
  useSeo({
    title: "Cjenik – Oglasne naknade | MojMajstor.eu",
    description: "Cjenik platforme MojMajstor.eu. Osnovni, Premium i Poslovni paketi za majstore.",
    canonical: "/cjenik",
  });
  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-[#0f1f4a] text-white py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2 text-sm text-blue-300 mb-3">
            <Link href="/" className="hover:text-white">Početna</Link>
            <ChevronRight className="w-4 h-4" />
            <span>Cjenik</span>
          </div>
          <div className="flex items-center gap-3">
            <Tag className="w-8 h-8 text-[#f97316]" />
            <h1 className="text-3xl md:text-4xl font-black">Oglasni Cjenik</h1>
          </div>
          <p className="text-blue-200 mt-2">Transparentne cijene — nema skrivenih troškova</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 max-w-5xl">

        <div className="text-center mb-12">
          <h2 className="text-2xl font-black text-[#0f1f4a] mb-3">Odaberite paket koji vam odgovara</h2>
          <p className="text-gray-500 max-w-xl mx-auto">Svaki paket uključuje osnovne oglasne funkcije. Premium paketima dosegnite više klijenata.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {/* Osnovni paket */}
          <div className="bg-white rounded-2xl border border-gray-200 p-8 flex flex-col">
            <div className="mb-6">
              <span className="text-sm font-bold text-gray-500 uppercase tracking-wider">Osnovni</span>
              <div className="mt-2 flex items-end gap-1">
                <span className="text-4xl font-black text-[#0f1f4a]">Besplatno</span>
              </div>
              <p className="text-sm text-gray-500 mt-1">Zauvijek, sa svim osnovnim funkcijama</p>
            </div>
            <ul className="space-y-3 flex-1 mb-8">
              {[
                "1 aktivni oglas",
                "Osnovna profilna stranica",
                "Prikaz u tražilici",
                "Prikaz broja telefona",
                "Prikaz email adrese",
                "Grad + županija",
              ].map((f, i) => (
                <li key={i} className="flex items-center gap-2 text-sm">
                  <Check className="w-4 h-4 text-green-500 shrink-0" />{f}
                </li>
              ))}
            </ul>
            <a href="/objavi-oglas"
              className="w-full text-center py-3 rounded-xl border-2 border-[#0f1f4a] text-[#0f1f4a] font-bold hover:bg-[#0f1f4a] hover:text-white transition-all">
              Registriraj se besplatno
            </a>
          </div>

          {/* Premium paket */}
          <div className="bg-[#0f1f4a] rounded-2xl p-8 flex flex-col relative overflow-hidden">
            <div className="absolute top-4 right-4 bg-[#f97316] text-white text-xs font-black px-3 py-1 rounded-full">POPULARNO</div>
            <div className="mb-6">
              <span className="text-sm font-bold text-blue-300 uppercase tracking-wider">Premium</span>
              <div className="mt-2 flex items-end gap-1">
                <span className="text-4xl font-black text-white">9,90</span>
                <span className="text-white/70 mb-1">€/mj.</span>
              </div>
              <p className="text-sm text-blue-300 mt-1">Godišnja pretplata: 7,90 €/mj.</p>
            </div>
            <ul className="space-y-3 flex-1 mb-8">
              {[
                "3 aktivna oglasa",
                "Istaknuta profilna stranica",
                "Prioritet u tražilici",
                "5 referentnih fotografija",
                "Linkovi na društvene mreže",
                "Prikaz ocjena",
                "Statistike (pregledi)",
                "Email obavijesti",
              ].map((f, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-blue-100">
                  <Check className="w-4 h-4 text-[#f97316] shrink-0" />{f}
                </li>
              ))}
            </ul>
            <a href="/objavi-oglas"
              className="w-full text-center py-3 rounded-xl bg-[#f97316] hover:bg-[#ea6c0a] text-white font-bold transition-all">
              Naruči Premium
            </a>
          </div>

          {/* Poslovni paket */}
          <div className="bg-white rounded-2xl border border-gray-200 p-8 flex flex-col">
            <div className="mb-6">
              <span className="text-sm font-bold text-gray-500 uppercase tracking-wider">Poslovni</span>
              <div className="mt-2 flex items-end gap-1">
                <span className="text-4xl font-black text-[#0f1f4a]">29,90</span>
                <span className="text-gray-500 mb-1">€/mj.</span>
              </div>
              <p className="text-sm text-gray-500 mt-1">Za tvrtke s više majstora</p>
            </div>
            <ul className="space-y-3 flex-1 mb-8">
              {[
                "Neograničeni oglasi",
                "Poslovni profil",
                "Najbolja pozicija u tražilici",
                "Neograničene referentne fotografije",
                "Ugrađivanje YouTube videa",
                "Prilagođeni banner oglas",
                "Namjenski korisnički servis",
                "Mjesečni izvještaj o učinku",
                "API pristup",
              ].map((f, i) => (
                <li key={i} className="flex items-center gap-2 text-sm">
                  <Check className="w-4 h-4 text-green-500 shrink-0" />{f}
                </li>
              ))}
            </ul>
            <a href="mailto:info@mojmajstor.eu"
              className="w-full text-center py-3 rounded-xl border-2 border-[#f97316] text-[#f97316] font-bold hover:bg-[#f97316] hover:text-white transition-all">
              Zatraži ponudu
            </a>
          </div>
        </div>

        {/* Banner oglasi */}
        <div className="bg-white rounded-2xl border border-gray-100 p-8 mb-8">
          <h2 className="text-xl font-black text-[#0f1f4a] mb-6">Cijene banner oglasa</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50">
                  <th className="text-left p-4 font-black text-[#0f1f4a]">Vrsta bannera</th>
                  <th className="text-left p-4 font-black text-[#0f1f4a]">Veličina</th>
                  <th className="text-left p-4 font-black text-[#0f1f4a]">Pozicija</th>
                  <th className="text-right p-4 font-black text-[#0f1f4a]">Cijena/mj.</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["Leaderboard", "728×90 px", "Vrh stranice", "19,90 €"],
                  ["Billboard", "970×250 px", "Sredina početne", "39,90 €"],
                  ["Sidebar", "300×600 px", "Bočna traka", "14,90 €"],
                  ["Mobilni banner", "320×50 px", "Mobilna glava/noga", "9,90 €"],
                  ["Plutajući banner", "300×250 px", "Desni kut", "11,90 €"],
                ].map(([t, m, e, a], i) => (
                  <tr key={i} className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                    <td className="p-4 font-semibold">{t}</td>
                    <td className="p-4 font-mono text-xs text-gray-500">{m}</td>
                    <td className="p-4 text-gray-600">{e}</td>
                    <td className="p-4 text-right font-black text-[#f97316]">{a}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-[#0f1f4a] rounded-2xl p-8 text-center text-white">
          <h3 className="text-xl font-black mb-2">Prilagođena ponuda za tvrtke</h3>
          <p className="text-blue-200 mb-6">Zapošljavate više od 5 majstora? Zatražite personaliziranu ponudu!</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="tel:+38512345678"
              className="inline-flex items-center justify-center gap-2 bg-[#f97316] hover:bg-[#ea6c0a] text-white font-bold px-8 py-3 rounded-xl transition-all">
              📞 +385 1 234 5678
            </a>
            <a href="mailto:info@mojmajstor.eu"
              className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold px-8 py-3 rounded-xl transition-all">
              ✉️ info@mojmajstor.eu
            </a>
          </div>
        </div>

        <p className="text-center text-xs text-gray-400 mt-6">Cijene ne uključuju PDV. Cijene vrijede od 1. siječnja 2024. Pružatelj zadržava pravo na promjenu cijena.</p>
      </div>
    </div>
  );
}
