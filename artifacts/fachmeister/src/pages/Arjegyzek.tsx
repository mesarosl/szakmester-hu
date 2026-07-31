import { useSeo } from "@/hooks/useSeo";
import { Link } from "wouter";
import { ChevronRight, Tag, Check } from "lucide-react";

export function Arjegyzek() {
  useSeo({
    title: "Árjegyzék – Hirdetési díjak | Szakmester.hu",
    description: "A Szakmester.hu platform hirdetési árjegyzéke. Alap, Prémium és Kiemelt csomagok szakembereknek.",
    canonical: "/arjegyzek",
  });
  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-[#0f1f4a] text-white py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2 text-sm text-blue-300 mb-3">
            <Link href="/" className="hover:text-white">Főoldal</Link>
            <ChevronRight className="w-4 h-4" />
            <span>Árjegyzék</span>
          </div>
          <div className="flex items-center gap-3">
            <Tag className="w-8 h-8 text-[#f97316]" />
            <h1 className="text-3xl md:text-4xl font-black">Hirdetési Árjegyzék</h1>
          </div>
          <p className="text-blue-200 mt-2">Átlátható árak — nincsenek rejtett költségek</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 max-w-5xl">

        <div className="text-center mb-12">
          <h2 className="text-2xl font-black text-[#0f1f4a] mb-3">Válassza ki az Önnek megfelelő csomagot</h2>
          <p className="text-gray-500 max-w-xl mx-auto">Minden csomag tartalmazza az alapvető hirdetési funkciókat. A prémium csomagokkal több ügyfelet érhet el.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {/* Alap csomag */}
          <div className="bg-white rounded-2xl border border-gray-200 p-8 flex flex-col">
            <div className="mb-6">
              <span className="text-sm font-bold text-gray-500 uppercase tracking-wider">Alap</span>
              <div className="mt-2 flex items-end gap-1">
                <span className="text-4xl font-black text-[#0f1f4a]">Ingyenes</span>
              </div>
              <p className="text-sm text-gray-500 mt-1">Örökre, minden funkcióval</p>
            </div>
            <ul className="space-y-3 flex-1 mb-8">
              {[
                "1 aktív hirdetés",
                "Alap profil oldal",
                "Megjelenés a keresőben",
                "Telefonszám megjelenítés",
                "E-mail megjelenítés",
                "Városnév + megye",
              ].map((f, i) => (
                <li key={i} className="flex items-center gap-2 text-sm">
                  <Check className="w-4 h-4 text-green-500 shrink-0" />{f}
                </li>
              ))}
            </ul>
            <a href="/hirdetes-feladasa"
              className="w-full text-center py-3 rounded-xl border-2 border-[#0f1f4a] text-[#0f1f4a] font-bold hover:bg-[#0f1f4a] hover:text-white transition-all">
              Regisztráció ingyen
            </a>
          </div>

          {/* Prémium csomag */}
          <div className="bg-[#0f1f4a] rounded-2xl p-8 flex flex-col relative overflow-hidden">
            <div className="absolute top-4 right-4 bg-[#f97316] text-white text-xs font-black px-3 py-1 rounded-full">NÉPSZERŰ</div>
            <div className="mb-6">
              <span className="text-sm font-bold text-blue-300 uppercase tracking-wider">Prémium</span>
              <div className="mt-2 flex items-end gap-1">
                <span className="text-4xl font-black text-white">4 990</span>
                <span className="text-white/70 mb-1">Ft/hó</span>
              </div>
              <p className="text-sm text-blue-300 mt-1">Éves előfizetéssel: 3 990 Ft/hó</p>
            </div>
            <ul className="space-y-3 flex-1 mb-8">
              {[
                "3 aktív hirdetés",
                "Kiemelt profil oldal",
                "Prioritás a keresőben",
                "5 referencia fotó",
                "Social media linkek",
                "Értékelések megjelenítése",
                "Statisztikák (megtekintések)",
                "Email értesítők",
              ].map((f, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-blue-100">
                  <Check className="w-4 h-4 text-[#f97316] shrink-0" />{f}
                </li>
              ))}
            </ul>
            <a href="/hirdetes-feladasa"
              className="w-full text-center py-3 rounded-xl bg-[#f97316] hover:bg-[#ea6c0a] text-white font-bold transition-all">
              Prémium megrendelése
            </a>
          </div>

          {/* Üzleti csomag */}
          <div className="bg-white rounded-2xl border border-gray-200 p-8 flex flex-col">
            <div className="mb-6">
              <span className="text-sm font-bold text-gray-500 uppercase tracking-wider">Üzleti</span>
              <div className="mt-2 flex items-end gap-1">
                <span className="text-4xl font-black text-[#0f1f4a]">12 990</span>
                <span className="text-gray-500 mb-1">Ft/hó</span>
              </div>
              <p className="text-sm text-gray-500 mt-1">Vállalkozásoknak, több szakemberrel</p>
            </div>
            <ul className="space-y-3 flex-1 mb-8">
              {[
                "Korlátlan hirdetés",
                "Vállalkozói profil oldal",
                "Legjobb pozíció a keresőben",
                "Korlátlan referencia fotó",
                "YouTube videó beágyazás",
                "Egyedi banner hirdetés",
                "Dedikált ügyfélszolgálat",
                "Havi teljesítmény riport",
                "API hozzáférés",
              ].map((f, i) => (
                <li key={i} className="flex items-center gap-2 text-sm">
                  <Check className="w-4 h-4 text-green-500 shrink-0" />{f}
                </li>
              ))}
            </ul>
            <a href="mailto:info@szakmester.hu"
              className="w-full text-center py-3 rounded-xl border-2 border-[#f97316] text-[#f97316] font-bold hover:bg-[#f97316] hover:text-white transition-all">
              Ajánlatkérés
            </a>
          </div>
        </div>

        {/* Hirdetési bannerek */}
        <div className="bg-white rounded-2xl border border-gray-100 p-8 mb-8">
          <h2 className="text-xl font-black text-[#0f1f4a] mb-6">Hirdetési banner árak</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50">
                  <th className="text-left p-4 font-black text-[#0f1f4a]">Banner típus</th>
                  <th className="text-left p-4 font-black text-[#0f1f4a]">Méret</th>
                  <th className="text-left p-4 font-black text-[#0f1f4a]">Elhelyezés</th>
                  <th className="text-right p-4 font-black text-[#0f1f4a]">Ár/hó</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["Leaderboard", "728×90 px", "Oldal teteje", "9 990 Ft"],
                  ["Billboard", "970×250 px", "Főoldal középső rész", "19 990 Ft"],
                  ["Sidebar", "300×600 px", "Oldalsáv", "7 990 Ft"],
                  ["Mobil banner", "320×50 px", "Mobil fejléc/lábléc", "4 990 Ft"],
                  ["Lebegő banner", "300×250 px", "Jobb sarok", "5 990 Ft"],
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
          <h3 className="text-xl font-black mb-2">Egyedi ajánlat vállalkozásoknak</h3>
          <p className="text-blue-200 mb-6">Több mint 5 szakembert foglalkoztat? Kérjen személyre szabott ajánlatot!</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="tel:+36306547123"
              className="inline-flex items-center justify-center gap-2 bg-[#f97316] hover:bg-[#ea6c0a] text-white font-bold px-8 py-3 rounded-xl transition-all">
              📞 +36 30 654 7123
            </a>
            <a href="mailto:info@szakmester.hu"
              className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold px-8 py-3 rounded-xl transition-all">
              ✉️ info@szakmester.hu
            </a>
          </div>
        </div>

        <p className="text-center text-xs text-gray-400 mt-6">Az árak az ÁFÁ-t nem tartalmazzák. Az árak 2024. január 1-től érvényesek. A Szolgáltató fenntartja az árváltoztatás jogát.</p>
      </div>
    </div>
  );
}
