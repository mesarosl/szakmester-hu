import { useSeo } from "@/hooks/useSeo";
import { Link } from "wouter";
import { ChevronRight, Shield } from "lucide-react";

export function Datenschutz() {
  useSeo({
    title: "Datenschutzerklärung (DSGVO) | Fachmeister.eu",
    description: "Die Datenschutzerklärung von Fachmeister.eu. DSGVO-Konformität, Verarbeitung personenbezogener Daten, Rechte und Rechtsbehelf.",
    canonical: "/datenschutz",
  });
  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-[#0f1f4a] text-white py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2 text-sm text-blue-300 mb-3">
            <Link href="/" className="hover:text-white">Startseite</Link>
            <ChevronRight className="w-4 h-4" />
            <span>Datenschutz</span>
          </div>
          <div className="flex items-center gap-3">
            <Shield className="w-8 h-8 text-[#f97316]" />
            <h1 className="text-3xl md:text-4xl font-black">Datenschutzerklärung (DSGVO)</h1>
          </div>
          <p className="text-blue-200 mt-2">Gemäß EU-Verordnung 2016/679 (DSGVO) — Gültig ab: 1. Januar 2025</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-12 space-y-8 text-gray-700 leading-relaxed">

          <div className="bg-blue-50 border border-blue-100 rounded-xl p-5 text-sm">
            <p className="font-bold text-[#0f1f4a] mb-1">Ihre Daten sind bei uns sicher.</p>
            <p>Fachmeister.eu verpflichtet sich zum Schutz personenbezogener Daten und entspricht vollständig der Datenschutz-Grundverordnung der Europäischen Union (DSGVO — 2016/679/EU).</p>
          </div>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">1. Angaben des Verantwortlichen</h2>
            <div className="bg-gray-50 rounded-xl p-5 space-y-2 text-sm">
              <p><strong>Name des Verantwortlichen:</strong> Fachmeister.eu</p>
              <p><strong>Sitz:</strong> 1010 Wien, Fachmeister Straße 1.</p>
              <p><strong>Telefon:</strong> +43 1 234 5678</p>
              <p><strong>E-Mail:</strong> info@fachmeister.eu</p>
              <p><strong>Website:</strong> www.fachmeister.eu</p>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">2. Verarbeitete personenbezogene Daten und deren Zweck</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-[#0f1f4a] text-white">
                    <th className="text-left p-3 rounded-tl-lg">Datenart</th>
                    <th className="text-left p-3">Zweck</th>
                    <th className="text-left p-3 rounded-tr-lg">Rechtsgrundlage</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["Name, E-Mail, Telefon", "Registrierung, Kontakt", "Vertragserfüllung"],
                    ["Standort (Stadt, Bundesland)", "Handwerkersuche", "Berechtigtes Interesse"],
                    ["Inseratinhalt", "Profilanzeige", "Vertragserfüllung"],
                    ["IP-Adresse, Browserdaten", "Sicherheit, Analyse", "Berechtigtes Interesse"],
                    ["Cookie-Daten", "Plattformbetrieb", "Einwilligung"],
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
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">3. Ihre Rechte (gemäß DSGVO)</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { title: "Auskunftsrecht", desc: "Sie können verlangen, dass wir Sie über die zu Ihrer Person gespeicherten Daten informieren." },
                { title: "Berichtigungsrecht", desc: "Sie können die Berichtigung unrichtiger Daten verlangen." },
                { title: "Löschungsrecht", desc: "Sie können die Löschung Ihrer Daten verlangen ('Recht auf Vergessenwerden')." },
                { title: "Einschränkungsrecht", desc: "Sie können die Einschränkung der Verarbeitung verlangen." },
                { title: "Recht auf Datenübertragbarkeit", desc: "Sie können Ihre Daten in maschinenlesbarem Format anfordern." },
                { title: "Widerspruchsrecht", desc: "Sie können der auf berechtigtem Interesse basierenden Verarbeitung widersprechen." },
              ].map((r, i) => (
                <div key={i} className="bg-blue-50 rounded-xl p-4">
                  <p className="font-bold text-[#0f1f4a] mb-1">✓ {r.title}</p>
                  <p className="text-sm text-gray-600">{r.desc}</p>
                </div>
              ))}
            </div>
            <p className="mt-4 text-sm">Ihre Rechte können Sie unter <a href="mailto:info@fachmeister.eu" className="text-[#f97316] font-semibold hover:underline">info@fachmeister.eu</a> geltend machen. Wir antworten auf Ihren Antrag innerhalb von 30 Tagen.</p>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">4. Speicherdauer</h2>
            <ul className="list-disc list-inside space-y-2 pl-2 text-sm">
              <li>Registrierungsdaten: 30 Tage nach Kontolöschung</li>
              <li>Inserate: 90 Tage nach Ablauf des Inserats</li>
              <li>Kontaktanfragen: 2 Jahre</li>
              <li>Rechnungsdaten: 7 Jahre (gesetzliche Pflicht)</li>
              <li>Cookie-Daten: bis zum Ablauf des Cookies (Details in der Cookie-Richtlinie)</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">5. Weitergabe an Dritte</h2>
            <p className="mb-3">Ihre personenbezogenen Daten werden nur in folgenden Fällen an Dritte weitergegeben:</p>
            <ul className="list-disc list-inside space-y-2 pl-2 text-sm">
              <li>Gesetzliche Verpflichtung (Anfragen von Behörden)</li>
              <li>Zahlungsdienstleister (Abwicklung von Zahlungstransaktionen)</li>
              <li>Hosting-Anbieter (Datenspeicherung — innerhalb der EU)</li>
            </ul>
            <p className="mt-3 text-sm">Ihre Daten werden nicht in Drittländer außerhalb der EU übermittelt.</p>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">6. Beschwerderecht</h2>
            <p className="mb-3">Wenn Sie der Meinung sind, dass unsere Datenverarbeitung gegen die DSGVO verstößt, können Sie eine Beschwerde bei der österreichischen Datenschutzbehörde (DSB) einreichen:</p>
            <div className="bg-gray-50 rounded-xl p-4 text-sm space-y-1">
              <p><strong>Website:</strong> <a href="https://www.dsb.gv.at" target="_blank" rel="noopener noreferrer" className="text-[#f97316] hover:underline">www.dsb.gv.at</a></p>
              <p><strong>Adresse:</strong> Barichgasse 40-42, 1030 Wien</p>
              <p><strong>Telefon:</strong> +43 1 52 152-0</p>
              <p><strong>E-Mail:</strong> dsb@dsb.gv.at</p>
            </div>
          </section>

          <div className="bg-orange-50 border border-orange-100 rounded-xl p-5 text-sm text-gray-600">
            <p><strong>Letzte Aktualisierung:</strong> 1. Januar 2025 | <strong>Fragen?</strong> <a href="mailto:info@fachmeister.eu" className="text-[#f97316] font-semibold hover:underline">info@fachmeister.eu</a></p>
          </div>
        </div>
      </div>
    </div>
  );
}
