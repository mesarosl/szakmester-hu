import { useSeo } from "@/mirror/primary/hooks/useSeo";
import { Link } from "wouter";
import { ChevronRight, ScrollText } from "lucide-react";

export function Szabalyzat() {
  useSeo({
    title: "Közösségi Szabályzat | Szakmester.hu",
    description: "A Szakmester.hu közösségi szabályzata. A platform helyes és etikus használatának feltételei.",
    canonical: "/szabalyzat",
  });
  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-[#0f1f4a] text-white py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2 text-sm text-blue-300 mb-3">
            <Link href="/" className="hover:text-white">Főoldal</Link>
            <ChevronRight className="w-4 h-4" />
            <span>Közösségi Szabályzat</span>
          </div>
          <div className="flex items-center gap-3">
            <ScrollText className="w-8 h-8 text-[#f97316]" />
            <h1 className="text-3xl md:text-4xl font-black">Közösségi Szabályzat</h1>
          </div>
          <p className="text-blue-200 mt-2">A fair és biztonságos platform érdekében — Hatályos: 2024. január 1-től</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-12 space-y-8 text-gray-700 leading-relaxed">

          <div className="bg-blue-50 border border-blue-100 rounded-xl p-5">
            <p className="font-bold text-[#0f1f4a] mb-1">Tisztelet, bizalom, átláthatóság</p>
            <p className="text-sm">A Szakmester.hu közössége megrendelőkből és szakemberekből áll. A platform kizárólag akkor működik jól, ha mindenki tartja magát az alábbi szabályokhoz.</p>
          </div>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">1. Hirdetésekre vonatkozó szabályok</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h3 className="font-bold text-green-700 mb-2">✓ Megengedett</h3>
                <ul className="text-sm space-y-1.5 text-gray-600">
                  <li>• Valós szakmai tevékenység hirdetése</li>
                  <li>• Saját munkáról készített fotók</li>
                  <li>• Reális árak és feltételek megadása</li>
                  <li>• Magyar nyelvű tartalom</li>
                  <li>• Valós telefonszám és elérhetőség</li>
                </ul>
              </div>
              <div>
                <h3 className="font-bold text-red-700 mb-2">✗ Tilos</h3>
                <ul className="text-sm space-y-1.5 text-gray-600">
                  <li>• Hamis, félrevezető adatok megadása</li>
                  <li>• Más szakember nevében való hirdetés</li>
                  <li>• Internetes képek saját munkákként feltüntetése</li>
                  <li>• Nem létező telephely megadása</li>
                  <li>• Duplikált hirdetések feladása</li>
                </ul>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">2. Kommunikációs szabályok</h2>
            <p className="mb-3">A platformon belüli minden kommunikáció (üzenetek, értékelések, kommentek) során tilos:</p>
            <ul className="list-disc list-inside space-y-2 pl-2 text-sm">
              <li>Sértő, diszkriminatív vagy gyűlöletre uszító tartalom közzététele</li>
              <li>Spam üzenetek küldése</li>
              <li>Személyes adatok (lakcím, bankkártya szám stb.) megosztása</li>
              <li>Más felhasználók zaklatása vagy fenyegetése</li>
              <li>Valótlan értékelések írása (sem pozitív, sem negatív)</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">3. Értékelési szabályok</h2>
            <p className="mb-3">Az értékelési rendszer hitelessége alapvető fontosságú. Kérjük:</p>
            <ul className="list-disc list-inside space-y-2 pl-2 text-sm">
              <li>Csak olyan szakembert értékeljen, akivel ténylegesen dolgozott együtt</li>
              <li>Az értékelés legyen tárgyilagos és valóságon alapuló</li>
              <li>Személyes sérelmek ne befolyásolják a szakmai értékelést</li>
              <li>Tilos pénzért, ajándékért cserébe értékelést vásárolni vagy eladni</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">4. Szakemberekre vonatkozó különleges szabályok</h2>
            <ul className="list-disc list-inside space-y-2 pl-2 text-sm">
              <li>Kizárólag olyan munkákat vállaljon, amelyekhez rendelkezik a szükséges képesítéssel</li>
              <li>Adjon meg reális határidőket és tartsa be azokat</li>
              <li>Vállalkozási engedélyhez kötött munkák esetén rendelkezzen érvényes engedéllyel</li>
              <li>A megrendelővel kötött megállapodást tartsa be</li>
              <li>Fizetési vitákban legyen együttműködő</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">5. Megrendelőkre vonatkozó különleges szabályok</h2>
            <ul className="list-disc list-inside space-y-2 pl-2 text-sm">
              <li>Pontosan írja le az elvégzendő munkát</li>
              <li>Legyen elérhető a megbeszélt időpontokban</li>
              <li>A megállapodott díjazást fizesse ki időben</li>
              <li>Megalapozatlan panaszokat ne tegyen</li>
              <li>A munkaterületet tegye hozzáférhetővé a megbeszélt időpontban</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">6. Tiltott tevékenységek</h2>
            <div className="bg-red-50 border border-red-100 rounded-xl p-5 space-y-2 text-sm">
              <p className="font-bold text-red-700 mb-2">A következő magatartások azonnali fióktörlést vonnak maguk után:</p>
              <ul className="list-disc list-inside space-y-1.5 text-red-600 pl-2">
                <li>Illegális tevékenységek hirdetése</li>
                <li>Más felhasználók személyes adatainak jogosulatlan gyűjtése</li>
                <li>A platform automatizált eszközökkel való kisajátítása (scraping)</li>
                <li>Valótlan szakmai képesítések feltüntetése</li>
                <li>Zsarolás, megvesztegetés más felhasználók irányában</li>
                <li>Fizetési csalás elkövetése</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">7. Szabálysértések bejelentése és következményei</h2>
            <p className="mb-3">Ha szabálysértést észlel, kérjük, jelezze nekünk az <a href="mailto:info@szakmester.hu" className="text-[#f97316] font-semibold hover:underline">info@szakmester.hu</a> e-mail címen.</p>
            <p className="mb-3">A szabálysértések következményei súlyosságtól függően:</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm text-center">
              {[
                { level: "1. Figyelmeztetés", color: "bg-yellow-50 border-yellow-200 text-yellow-700" },
                { level: "2. Hirdetés felfüggesztése", color: "bg-orange-50 border-orange-200 text-orange-700" },
                { level: "3. Fiók végleges törlése", color: "bg-red-50 border-red-200 text-red-700" },
              ].map(({ level, color }) => (
                <div key={level} className={`border rounded-xl p-3 font-bold ${color}`}>{level}</div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">8. Vitarendezés</h2>
            <p>Megrendelők és szakemberek közötti viták esetén a Szakmester.hu közvetítést ajánl fel, de nem vállal kötelező döntőbírói szerepet. A platformon kívüli pénzügyi megállapodások az érintett felek felelőssége.</p>
          </section>

          <div className="bg-orange-50 border border-orange-100 rounded-xl p-5 text-sm text-gray-600">
            <p><strong>Hatálybalépés:</strong> 2024. január 1. | <strong>Kérdés, panasz:</strong> <a href="mailto:info@szakmester.hu" className="text-[#f97316] font-semibold hover:underline">info@szakmester.hu</a> | <a href="tel:+36306547123" className="text-[#f97316] font-semibold hover:underline">+36 30 654 7123</a></p>
          </div>
        </div>
      </div>
    </div>
  );
}
