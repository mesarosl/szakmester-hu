import { useSeo } from "@/hooks/useSeo";
import { Link } from "wouter";
import { ChevronRight, Cookie } from "lucide-react";

export function CookieKezeles() {
  useSeo({
    title: "Cookie-Richtlinien | Fachmeister.eu",
    description: "Die Cookie-Richtlinien von Fachmeister.eu. Welche Cookies wir verwenden und wie wir damit umgehen.",
    canonical: "/cookie-kezeles",
  });
  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-[#0f1f4a] text-white py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2 text-sm text-blue-300 mb-3">
            <Link href="/" className="hover:text-white">Startseite</Link>
            <ChevronRight className="w-4 h-4" />
            <span>Cookie-Richtlinien</span>
          </div>
          <div className="flex items-center gap-3">
            <Cookie className="w-8 h-8 text-[#f97316]" />
            <h1 className="text-3xl md:text-4xl font-black">Cookie-Richtlinien</h1>
          </div>
          <p className="text-blue-200 mt-2">Gültig ab: 1. Januar 2024</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-12 space-y-8 text-gray-700 leading-relaxed">

          <div className="bg-amber-50 border border-amber-100 rounded-xl p-5">
            <p className="font-bold text-[#0f1f4a] mb-1">🍪 Was ist ein Cookie?</p>
            <p className="text-sm">Ein Cookie ist eine kleine Datendatei, die unsere Website in Ihrem Browser ablegt. Mit ihrer Hilfe kann sich die Website an Ihre Einstellungen erinnern und Ihnen ein personalisierteres Erlebnis bieten.</p>
          </div>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">1. Von uns verwendete Cookie-Typen</h2>

            <div className="space-y-4">
              <div className="border border-green-200 rounded-xl p-5">
                <div className="flex items-center gap-2 mb-2">
                  <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-0.5 rounded-full">NOTWENDIG</span>
                  <h3 className="font-bold text-[#0f1f4a]">Notwendige Cookies</h3>
                </div>
                <p className="text-sm text-gray-600 mb-2">Diese Cookies sind für den Grundbetrieb der Website erforderlich und können nicht deaktiviert werden.</p>
                <table className="w-full text-xs border-collapse">
                  <thead><tr className="bg-gray-50"><th className="text-left p-2">Cookie-Name</th><th className="text-left p-2">Ablauf</th><th className="text-left p-2">Zweck</th></tr></thead>
                  <tbody>
                    <tr className="border-t border-gray-100"><td className="p-2 font-mono">session_id</td><td className="p-2">Sitzung</td><td className="p-2">Anmeldestatus</td></tr>
                    <tr className="border-t border-gray-100"><td className="p-2 font-mono">csrf_token</td><td className="p-2">Sitzung</td><td className="p-2">Sicherheitsschutz</td></tr>
                    <tr className="border-t border-gray-100"><td className="p-2 font-mono">cookie_consent</td><td className="p-2">1 Jahr</td><td className="p-2">Cookie-Einwilligung speichern</td></tr>
                  </tbody>
                </table>
              </div>

              <div className="border border-blue-200 rounded-xl p-5">
                <div className="flex items-center gap-2 mb-2">
                  <span className="bg-blue-100 text-blue-700 text-xs font-bold px-2 py-0.5 rounded-full">ANALYTIK</span>
                  <h3 className="font-bold text-[#0f1f4a]">Analytische Cookies</h3>
                </div>
                <p className="text-sm text-gray-600 mb-2">Sie helfen uns zu verstehen, wie Besucher unsere Website nutzen. Die Daten werden in anonymisierter Form verarbeitet.</p>
                <table className="w-full text-xs border-collapse">
                  <thead><tr className="bg-gray-50"><th className="text-left p-2">Cookie-Name</th><th className="text-left p-2">Ablauf</th><th className="text-left p-2">Zweck</th></tr></thead>
                  <tbody>
                    <tr className="border-t border-gray-100"><td className="p-2 font-mono">_ga</td><td className="p-2">2 Jahre</td><td className="p-2">Google Analytics eindeutige ID</td></tr>
                    <tr className="border-t border-gray-100"><td className="p-2 font-mono">_ga_*</td><td className="p-2">2 Jahre</td><td className="p-2">Google Analytics Sitzung</td></tr>
                    <tr className="border-t border-gray-100"><td className="p-2 font-mono">_gid</td><td className="p-2">24 Stunden</td><td className="p-2">Google Analytics Tages-ID</td></tr>
                  </tbody>
                </table>
              </div>

              <div className="border border-purple-200 rounded-xl p-5">
                <div className="flex items-center gap-2 mb-2">
                  <span className="bg-purple-100 text-purple-700 text-xs font-bold px-2 py-0.5 rounded-full">FUNKTIONAL</span>
                  <h3 className="font-bold text-[#0f1f4a]">Funktionale Cookies</h3>
                </div>
                <p className="text-sm text-gray-600 mb-2">Sie speichern Ihre Einstellungen (z. B. Suchfilter, Standort), damit Sie diese nicht bei jedem Besuch neu eingeben müssen.</p>
                <table className="w-full text-xs border-collapse">
                  <thead><tr className="bg-gray-50"><th className="text-left p-2">Cookie-Name</th><th className="text-left p-2">Ablauf</th><th className="text-left p-2">Zweck</th></tr></thead>
                  <tbody>
                    <tr className="border-t border-gray-100"><td className="p-2 font-mono">search_prefs</td><td className="p-2">30 Tage</td><td className="p-2">Suchpräferenzen</td></tr>
                    <tr className="border-t border-gray-100"><td className="p-2 font-mono">location_pref</td><td className="p-2">30 Tage</td><td className="p-2">Gespeicherter Standort</td></tr>
                  </tbody>
                </table>
              </div>

              <div className="border border-orange-200 rounded-xl p-5">
                <div className="flex items-center gap-2 mb-2">
                  <span className="bg-orange-100 text-orange-700 text-xs font-bold px-2 py-0.5 rounded-full">MARKETING</span>
                  <h3 className="font-bold text-[#0f1f4a]">Marketing-Cookies</h3>
                </div>
                <p className="text-sm text-gray-600 mb-2">Werden zur Anzeige relevanter Werbung verwendet. Werden nur mit Ihrer Einwilligung platziert.</p>
                <table className="w-full text-xs border-collapse">
                  <thead><tr className="bg-gray-50"><th className="text-left p-2">Cookie-Name</th><th className="text-left p-2">Ablauf</th><th className="text-left p-2">Zweck</th></tr></thead>
                  <tbody>
                    <tr className="border-t border-gray-100"><td className="p-2 font-mono">_fbp</td><td className="p-2">3 Monate</td><td className="p-2">Facebook Pixel</td></tr>
                    <tr className="border-t border-gray-100"><td className="p-2 font-mono">ads_pref</td><td className="p-2">6 Monate</td><td className="p-2">Werbepräferenzen</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">2. Cookie-Verwaltung und -Löschung</h2>
            <p className="mb-4">Sie können Cookies jederzeit in Ihrem Browser verwalten und löschen. Bitte beachten Sie, dass das Löschen bestimmter Cookies die Funktionsweise der Website beeinträchtigen kann.</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { name: "Chrome", url: "https://support.google.com/chrome/answer/95647" },
                { name: "Firefox", url: "https://support.mozilla.org/de/kb/cookies-informationen-websites-auf-ihrem-computer" },
                { name: "Safari", url: "https://support.apple.com/de-de/guide/safari/sfri11471/mac" },
                { name: "Edge", url: "https://support.microsoft.com/de-de/microsoft-edge" },
              ].map((b) => (
                <a key={b.name} href={b.url} target="_blank" rel="noopener noreferrer"
                  className="bg-gray-50 hover:bg-[#0f1f4a] hover:text-white rounded-xl p-3 text-center text-sm font-bold transition-all">
                  {b.name}
                </a>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">3. Widerruf der Einwilligung</h2>
            <p>Sie können Ihre Einwilligung für analytische und Marketing-Cookies jederzeit über das Cookie-Einstellungspanel auf der Website oder per E-Mail an <a href="mailto:info@fachmeister.eu" className="text-[#f97316] font-semibold hover:underline">info@fachmeister.eu</a> widerrufen.</p>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">4. Cookies von Dritten</h2>
            <p>Unsere Website kann auch Cookies von folgenden Drittanbietern verwenden:</p>
            <ul className="list-disc list-inside space-y-1 pl-2 text-sm mt-2">
              <li><strong>Google Analytics</strong> — Besuchsmessung (<a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="text-[#f97316] hover:underline">Datenschutzrichtlinien</a>)</li>
              <li><strong>Facebook Pixel</strong> — Werbemessung (<a href="https://www.facebook.com/privacy/explanation" target="_blank" rel="noopener noreferrer" className="text-[#f97316] hover:underline">Datenschutzrichtlinien</a>)</li>
              <li><strong>YouTube</strong> — Videoanzeige (<a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="text-[#f97316] hover:underline">Datenschutzrichtlinien</a>)</li>
            </ul>
          </section>

          <div className="bg-orange-50 border border-orange-100 rounded-xl p-5 text-sm text-gray-600">
            <p><strong>Letzte Aktualisierung:</strong> 1. Januar 2024 | <strong>Fragen?</strong> <a href="mailto:info@fachmeister.eu" className="text-[#f97316] font-semibold hover:underline">info@fachmeister.eu</a> | <a href="tel:+4365096363000" className="text-[#f97316] font-semibold hover:underline">+43 650 963 6300</a></p>
          </div>
        </div>
      </div>
    </div>
  );
}
