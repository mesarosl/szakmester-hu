import { useSeo } from "@/mirror/primary/hooks/useSeo";
import { Link } from "wouter";
import { ChevronRight, Cookie } from "lucide-react";

export function CookieKezeles() {
  useSeo({
    title: "Cookie kezelés | Szakmester.hu",
    description: "A Szakmester.hu cookie (süti) kezelési tájékoztatója. Milyen sütiket használunk és hogyan kezeljük azokat.",
    canonical: "/cookie-kezeles",
  });
  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-[#0f1f4a] text-white py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2 text-sm text-blue-300 mb-3">
            <Link href="/" className="hover:text-white">Főoldal</Link>
            <ChevronRight className="w-4 h-4" />
            <span>Cookie kezelés</span>
          </div>
          <div className="flex items-center gap-3">
            <Cookie className="w-8 h-8 text-[#f97316]" />
            <h1 className="text-3xl md:text-4xl font-black">Cookie (Süti) Kezelési Tájékoztató</h1>
          </div>
          <p className="text-blue-200 mt-2">Hatályos: 2024. január 1-től</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-12 space-y-8 text-gray-700 leading-relaxed">

          <div className="bg-amber-50 border border-amber-100 rounded-xl p-5">
            <p className="font-bold text-[#0f1f4a] mb-1">🍪 Mi az a cookie (süti)?</p>
            <p className="text-sm">A cookie (süti) egy kis adatfájl, amelyet weboldalunk az Ön böngészőjében helyez el. Segítségükkel a weboldal emlékezhet az Ön beállításaira, és személyre szabottabb élményt nyújthat.</p>
          </div>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">1. Általunk használt cookie-k típusai</h2>

            <div className="space-y-4">
              <div className="border border-green-200 rounded-xl p-5">
                <div className="flex items-center gap-2 mb-2">
                  <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-0.5 rounded-full">SZÜKSÉGES</span>
                  <h3 className="font-bold text-[#0f1f4a]">Elengedhetetlen sütik</h3>
                </div>
                <p className="text-sm text-gray-600 mb-2">Ezek a sütik a weboldal alapvető működéséhez szükségesek, kikapcsolni nem lehet őket.</p>
                <table className="w-full text-xs border-collapse">
                  <thead><tr className="bg-gray-50"><th className="text-left p-2">Süti neve</th><th className="text-left p-2">Lejárat</th><th className="text-left p-2">Cél</th></tr></thead>
                  <tbody>
                    <tr className="border-t border-gray-100"><td className="p-2 font-mono">session_id</td><td className="p-2">Munkamenet</td><td className="p-2">Bejelentkezési állapot</td></tr>
                    <tr className="border-t border-gray-100"><td className="p-2 font-mono">csrf_token</td><td className="p-2">Munkamenet</td><td className="p-2">Biztonsági védelem</td></tr>
                    <tr className="border-t border-gray-100"><td className="p-2 font-mono">cookie_consent</td><td className="p-2">1 év</td><td className="p-2">Cookie hozzájárulás mentése</td></tr>
                  </tbody>
                </table>
              </div>

              <div className="border border-blue-200 rounded-xl p-5">
                <div className="flex items-center gap-2 mb-2">
                  <span className="bg-blue-100 text-blue-700 text-xs font-bold px-2 py-0.5 rounded-full">ANALITIKA</span>
                  <h3 className="font-bold text-[#0f1f4a]">Analitikai sütik</h3>
                </div>
                <p className="text-sm text-gray-600 mb-2">Segítenek megérteni, hogyan használják a látogatók weboldalunkat. Az adatok anonim formában kerülnek feldolgozásra.</p>
                <table className="w-full text-xs border-collapse">
                  <thead><tr className="bg-gray-50"><th className="text-left p-2">Süti neve</th><th className="text-left p-2">Lejárat</th><th className="text-left p-2">Cél</th></tr></thead>
                  <tbody>
                    <tr className="border-t border-gray-100"><td className="p-2 font-mono">_ga</td><td className="p-2">2 év</td><td className="p-2">Google Analytics egyedi azonosító</td></tr>
                    <tr className="border-t border-gray-100"><td className="p-2 font-mono">_ga_*</td><td className="p-2">2 év</td><td className="p-2">Google Analytics munkamenet</td></tr>
                    <tr className="border-t border-gray-100"><td className="p-2 font-mono">_gid</td><td className="p-2">24 óra</td><td className="p-2">Google Analytics napi azonosító</td></tr>
                  </tbody>
                </table>
              </div>

              <div className="border border-purple-200 rounded-xl p-5">
                <div className="flex items-center gap-2 mb-2">
                  <span className="bg-purple-100 text-purple-700 text-xs font-bold px-2 py-0.5 rounded-full">FUNKCIONÁLIS</span>
                  <h3 className="font-bold text-[#0f1f4a]">Funkcionális sütik</h3>
                </div>
                <p className="text-sm text-gray-600 mb-2">Az Ön beállításait (pl. keresési szűrők, helyszín) mentik el, hogy ne kelljen minden látogatáskor újra beállítani.</p>
                <table className="w-full text-xs border-collapse">
                  <thead><tr className="bg-gray-50"><th className="text-left p-2">Süti neve</th><th className="text-left p-2">Lejárat</th><th className="text-left p-2">Cél</th></tr></thead>
                  <tbody>
                    <tr className="border-t border-gray-100"><td className="p-2 font-mono">search_prefs</td><td className="p-2">30 nap</td><td className="p-2">Keresési preferenciák</td></tr>
                    <tr className="border-t border-gray-100"><td className="p-2 font-mono">location_pref</td><td className="p-2">30 nap</td><td className="p-2">Mentett helyszín</td></tr>
                  </tbody>
                </table>
              </div>

              <div className="border border-orange-200 rounded-xl p-5">
                <div className="flex items-center gap-2 mb-2">
                  <span className="bg-orange-100 text-orange-700 text-xs font-bold px-2 py-0.5 rounded-full">MARKETING</span>
                  <h3 className="font-bold text-[#0f1f4a]">Marketing sütik</h3>
                </div>
                <p className="text-sm text-gray-600 mb-2">Releváns hirdetések megjelenítéséhez használjuk. Csak az Ön hozzájárulásával kerülnek elhelyezésre.</p>
                <table className="w-full text-xs border-collapse">
                  <thead><tr className="bg-gray-50"><th className="text-left p-2">Süti neve</th><th className="text-left p-2">Lejárat</th><th className="text-left p-2">Cél</th></tr></thead>
                  <tbody>
                    <tr className="border-t border-gray-100"><td className="p-2 font-mono">_fbp</td><td className="p-2">3 hónap</td><td className="p-2">Facebook Pixel</td></tr>
                    <tr className="border-t border-gray-100"><td className="p-2 font-mono">ads_pref</td><td className="p-2">6 hónap</td><td className="p-2">Hirdetési preferenciák</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">2. Cookie-k kezelése és törlése</h2>
            <p className="mb-4">Böngészőjében bármikor kezelheti és törölheti a sütiket. Kérjük, vegye figyelembe, hogy bizonyos sütik törlése befolyásolhatja a weboldal működését.</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { name: "Chrome", url: "https://support.google.com/chrome/answer/95647" },
                { name: "Firefox", url: "https://support.mozilla.org/hu/kb/sutik-informacio-amelyet-weboldalak-tarolnak" },
                { name: "Safari", url: "https://support.apple.com/hu-hu/guide/safari/sfri11471/mac" },
                { name: "Edge", url: "https://support.microsoft.com/hu-hu/microsoft-edge" },
              ].map((b) => (
                <a key={b.name} href={b.url} target="_blank" rel="noopener noreferrer"
                  className="bg-gray-50 hover:bg-[#0f1f4a] hover:text-white rounded-xl p-3 text-center text-sm font-bold transition-all">
                  {b.name}
                </a>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">3. Hozzájárulás visszavonása</h2>
            <p>Az analitikai és marketing sütikhez adott hozzájárulását bármikor visszavonhatja az oldalon megjelenő cookie beállítások panelen, vagy e-mailben a <a href="mailto:info@szakmester.hu" className="text-[#f97316] font-semibold hover:underline">info@szakmester.hu</a> címen.</p>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">4. Harmadik féltől származó sütik</h2>
            <p>Weboldalunk az alábbi harmadik felek sütiit is felhasználhatja:</p>
            <ul className="list-disc list-inside space-y-1 pl-2 text-sm mt-2">
              <li><strong>Google Analytics</strong> — látogatottság mérése (<a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="text-[#f97316] hover:underline">adatvédelmi irányelvek</a>)</li>
              <li><strong>Facebook Pixel</strong> — hirdetések mérése (<a href="https://www.facebook.com/privacy/explanation" target="_blank" rel="noopener noreferrer" className="text-[#f97316] hover:underline">adatvédelmi irányelvek</a>)</li>
              <li><strong>YouTube</strong> — videók megjelenítése (<a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="text-[#f97316] hover:underline">adatvédelmi irányelvek</a>)</li>
            </ul>
          </section>

          <div className="bg-orange-50 border border-orange-100 rounded-xl p-5 text-sm text-gray-600">
            <p><strong>Utolsó frissítés:</strong> 2024. január 1. | <strong>Kérdés?</strong> <a href="mailto:info@szakmester.hu" className="text-[#f97316] font-semibold hover:underline">info@szakmester.hu</a> | <a href="tel:+36306547123" className="text-[#f97316] font-semibold hover:underline">+36 30 654 7123</a></p>
          </div>
        </div>
      </div>
    </div>
  );
}
