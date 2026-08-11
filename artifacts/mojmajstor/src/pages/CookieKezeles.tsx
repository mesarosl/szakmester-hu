import { useSeo } from "@/hooks/useSeo";
import { Link } from "wouter";
import { ChevronRight, Cookie } from "lucide-react";

export function CookieKezeles() {
  useSeo({
    title: "Pravila o kolačićima | Mojmajstor.eu",
    description: "Pravila o kolačićima platforme Mojmajstor.eu. Koje kolačiće koristimo i kako njima upravljamo.",
    canonical: "/kolacici",
  });
  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-[#0f1f4a] text-white py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2 text-sm text-blue-300 mb-3">
            <Link href="/" className="hover:text-white">Početna</Link>
            <ChevronRight className="w-4 h-4" />
            <span>Pravila o kolačićima</span>
          </div>
          <div className="flex items-center gap-3">
            <Cookie className="w-8 h-8 text-[#f97316]" />
            <h1 className="text-3xl md:text-4xl font-black">Pravila o kolačićima</h1>
          </div>
          <p className="text-blue-200 mt-2">Na snazi od: 1. siječnja 2024.</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-12 space-y-8 text-gray-700 leading-relaxed">

          <div className="bg-amber-50 border border-amber-100 rounded-xl p-5">
            <p className="font-bold text-[#0f1f4a] mb-1">🍪 Što je kolačić?</p>
            <p className="text-sm">Kolačić (cookie) je mala datoteka s podacima koju naša web-stranica pohranjuje u Vaš preglednik. Pomoću kolačića web-stranica može zapamtiti Vaše postavke i pružiti Vam personaliziraniji doživljaj.</p>
          </div>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">1. Vrste kolačića koje koristimo</h2>

            <div className="space-y-4">
              <div className="border border-green-200 rounded-xl p-5">
                <div className="flex items-center gap-2 mb-2">
                  <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-0.5 rounded-full">NUŽNI</span>
                  <h3 className="font-bold text-[#0f1f4a]">Nužni kolačići</h3>
                </div>
                <p className="text-sm text-gray-600 mb-2">Ovi kolačići neophodni su za osnovno funkcioniranje web-stranice i ne mogu se isključiti.</p>
                <table className="w-full text-xs border-collapse">
                  <thead><tr className="bg-gray-50"><th className="text-left p-2">Naziv kolačića</th><th className="text-left p-2">Rok isteka</th><th className="text-left p-2">Svrha</th></tr></thead>
                  <tbody>
                    <tr className="border-t border-gray-100"><td className="p-2 font-mono">session_id</td><td className="p-2">Sesija</td><td className="p-2">Status prijave</td></tr>
                    <tr className="border-t border-gray-100"><td className="p-2 font-mono">csrf_token</td><td className="p-2">Sesija</td><td className="p-2">Sigurnosna zaštita</td></tr>
                    <tr className="border-t border-gray-100"><td className="p-2 font-mono">cookie_consent</td><td className="p-2">1 godina</td><td className="p-2">Pohrana privole za kolačiće</td></tr>
                  </tbody>
                </table>
              </div>

              <div className="border border-blue-200 rounded-xl p-5">
                <div className="flex items-center gap-2 mb-2">
                  <span className="bg-blue-100 text-blue-700 text-xs font-bold px-2 py-0.5 rounded-full">ANALITIKA</span>
                  <h3 className="font-bold text-[#0f1f4a]">Analitički kolačići</h3>
                </div>
                <p className="text-sm text-gray-600 mb-2">Pomažu nam razumjeti kako posjetitelji koriste našu web-stranicu. Podaci se obrađuju u anonimnom obliku.</p>
                <table className="w-full text-xs border-collapse">
                  <thead><tr className="bg-gray-50"><th className="text-left p-2">Naziv kolačića</th><th className="text-left p-2">Rok isteka</th><th className="text-left p-2">Svrha</th></tr></thead>
                  <tbody>
                    <tr className="border-t border-gray-100"><td className="p-2 font-mono">_ga</td><td className="p-2">2 godine</td><td className="p-2">Google Analytics jedinstveni identifikator</td></tr>
                    <tr className="border-t border-gray-100"><td className="p-2 font-mono">_ga_*</td><td className="p-2">2 godine</td><td className="p-2">Google Analytics sesija</td></tr>
                    <tr className="border-t border-gray-100"><td className="p-2 font-mono">_gid</td><td className="p-2">24 sata</td><td className="p-2">Google Analytics dnevni identifikator</td></tr>
                  </tbody>
                </table>
              </div>

              <div className="border border-purple-200 rounded-xl p-5">
                <div className="flex items-center gap-2 mb-2">
                  <span className="bg-purple-100 text-purple-700 text-xs font-bold px-2 py-0.5 rounded-full">FUNKCIONALNI</span>
                  <h3 className="font-bold text-[#0f1f4a]">Funkcionalni kolačići</h3>
                </div>
                <p className="text-sm text-gray-600 mb-2">Pohranjuju Vaše postavke (npr. filtere pretrage, lokaciju) kako ih ne biste morali ponovo postavljati pri svakom posjetu.</p>
                <table className="w-full text-xs border-collapse">
                  <thead><tr className="bg-gray-50"><th className="text-left p-2">Naziv kolačića</th><th className="text-left p-2">Rok isteka</th><th className="text-left p-2">Svrha</th></tr></thead>
                  <tbody>
                    <tr className="border-t border-gray-100"><td className="p-2 font-mono">search_prefs</td><td className="p-2">30 dana</td><td className="p-2">Preferencije pretrage</td></tr>
                    <tr className="border-t border-gray-100"><td className="p-2 font-mono">location_pref</td><td className="p-2">30 dana</td><td className="p-2">Pohranjena lokacija</td></tr>
                  </tbody>
                </table>
              </div>

              <div className="border border-orange-200 rounded-xl p-5">
                <div className="flex items-center gap-2 mb-2">
                  <span className="bg-orange-100 text-orange-700 text-xs font-bold px-2 py-0.5 rounded-full">MARKETING</span>
                  <h3 className="font-bold text-[#0f1f4a]">Marketinški kolačići</h3>
                </div>
                <p className="text-sm text-gray-600 mb-2">Koristimo ih za prikazivanje relevantnih oglasa. Postavljaju se isključivo uz Vašu privolu.</p>
                <table className="w-full text-xs border-collapse">
                  <thead><tr className="bg-gray-50"><th className="text-left p-2">Naziv kolačića</th><th className="text-left p-2">Rok isteka</th><th className="text-left p-2">Svrha</th></tr></thead>
                  <tbody>
                    <tr className="border-t border-gray-100"><td className="p-2 font-mono">_fbp</td><td className="p-2">3 mjeseca</td><td className="p-2">Facebook Pixel</td></tr>
                    <tr className="border-t border-gray-100"><td className="p-2 font-mono">ads_pref</td><td className="p-2">6 mjeseci</td><td className="p-2">Preferencije oglasa</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">2. Upravljanje kolačićima i brisanje</h2>
            <p className="mb-4">Kolačićima možete upravljati i brisati ih u svom pregledniku u bilo kojem trenutku. Napominjemo da brisanje određenih kolačića može utjecati na funkcioniranje web-stranice.</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { name: "Chrome", url: "https://support.google.com/chrome/answer/95647" },
                { name: "Firefox", url: "https://support.mozilla.org/hr/kb/kolacici-informacije-koje-web-stranice-pohranjuju" },
                { name: "Safari", url: "https://support.apple.com/hr-hr/guide/safari/sfri11471/mac" },
                { name: "Edge", url: "https://support.microsoft.com/hr-hr/microsoft-edge" },
              ].map((b) => (
                <a key={b.name} href={b.url} target="_blank" rel="noopener noreferrer"
                  className="bg-gray-50 hover:bg-[#0f1f4a] hover:text-white rounded-xl p-3 text-center text-sm font-bold transition-all">
                  {b.name}
                </a>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">3. Povlačenje privole</h2>
            <p>Privolu za analitičke i marketinške kolačiće možete povući u bilo kojem trenutku putem panela za postavke kolačića na stranici ili e-poštom na adresu <a href="mailto:info@mojmajstor.eu" className="text-[#f97316] font-semibold hover:underline">info@mojmajstor.eu</a>.</p>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">4. Kolačići trećih strana</h2>
            <p>Naša web-stranica može koristiti i kolačiće sljedećih trećih strana:</p>
            <ul className="list-disc list-inside space-y-1 pl-2 text-sm mt-2">
              <li><strong>Google Analytics</strong> — mjerenje posjećenosti (<a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="text-[#f97316] hover:underline">pravila privatnosti</a>)</li>
              <li><strong>Facebook Pixel</strong> — mjerenje oglasa (<a href="https://www.facebook.com/privacy/explanation" target="_blank" rel="noopener noreferrer" className="text-[#f97316] hover:underline">pravila privatnosti</a>)</li>
              <li><strong>YouTube</strong> — prikazivanje videozapisa (<a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="text-[#f97316] hover:underline">pravila privatnosti</a>)</li>
            </ul>
          </section>

          <div className="bg-orange-50 border border-orange-100 rounded-xl p-5 text-sm text-gray-600">
            <p><strong>Posljednje ažuriranje:</strong> 1. siječnja 2024. | <strong>Imate pitanje?</strong> <a href="mailto:info@mojmajstor.eu" className="text-[#f97316] font-semibold hover:underline">info@mojmajstor.eu</a> | <a href="tel:+38512345678" className="text-[#f97316] font-semibold hover:underline">+385 1 234 5678</a></p>
          </div>
        </div>
      </div>
    </div>
  );
}
