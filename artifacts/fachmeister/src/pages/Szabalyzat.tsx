import { useSeo } from "@/hooks/useSeo";
import { Link } from "wouter";
import { ChevronRight, ScrollText } from "lucide-react";

export function Szabalyzat() {
  useSeo({
    title: "Nutzungsbedingungen | Fachmeister.eu",
    description: "Die Nutzungsbedingungen von Fachmeister.eu. Bedingungen für die korrekte und ethische Nutzung der Plattform.",
    canonical: "/szabalyzat",
  });
  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-[#0f1f4a] text-white py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2 text-sm text-blue-300 mb-3">
            <Link href="/" className="hover:text-white">Startseite</Link>
            <ChevronRight className="w-4 h-4" />
            <span>Nutzungsbedingungen</span>
          </div>
          <div className="flex items-center gap-3">
            <ScrollText className="w-8 h-8 text-[#f97316]" />
            <h1 className="text-3xl md:text-4xl font-black">Nutzungsbedingungen</h1>
          </div>
          <p className="text-blue-200 mt-2">Für eine faire und sichere Plattform — Gültig ab: 1. Januar 2024</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-12 space-y-8 text-gray-700 leading-relaxed">

          <div className="bg-blue-50 border border-blue-100 rounded-xl p-5">
            <p className="font-bold text-[#0f1f4a] mb-1">Respekt, Vertrauen, Transparenz</p>
            <p className="text-sm">Die Gemeinschaft von Fachmeister.eu besteht aus Auftraggebern und Fachkräften. Die Plattform funktioniert nur dann gut, wenn sich alle an die folgenden Regeln halten.</p>
          </div>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">1. Regeln für Inserate</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h3 className="font-bold text-green-700 mb-2">✓ Erlaubt</h3>
                <ul className="text-sm space-y-1.5 text-gray-600">
                  <li>• Inserate über tatsächliche Berufstätigkeit</li>
                  <li>• Fotos der eigenen Arbeit</li>
                  <li>• Realistische Preise und Bedingungen</li>
                  <li>• Deutschsprachige Inhalte</li>
                  <li>• Echte Telefonnummer und Kontaktdaten</li>
                </ul>
              </div>
              <div>
                <h3 className="font-bold text-red-700 mb-2">✗ Verboten</h3>
                <ul className="text-sm space-y-1.5 text-gray-600">
                  <li>• Falsche oder irreführende Angaben</li>
                  <li>• Inserate im Namen anderer Fachkräfte</li>
                  <li>• Fremde Bilder als eigene Arbeiten ausgeben</li>
                  <li>• Nicht existierende Betriebsstandorte angeben</li>
                  <li>• Doppelte Inserate aufgeben</li>
                </ul>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">2. Kommunikationsregeln</h2>
            <p className="mb-3">Bei jeglicher Kommunikation auf der Plattform (Nachrichten, Bewertungen, Kommentare) ist Folgendes verboten:</p>
            <ul className="list-disc list-inside space-y-2 pl-2 text-sm">
              <li>Veröffentlichung von beleidigenden, diskriminierenden oder hetzerischen Inhalten</li>
              <li>Versenden von Spam-Nachrichten</li>
              <li>Teilen von personenbezogenen Daten (Adresse, Kreditkartennummer etc.)</li>
              <li>Belästigung oder Bedrohung anderer Nutzer</li>
              <li>Verfassen von unwahren Bewertungen (weder positiv noch negativ)</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">3. Bewertungsregeln</h2>
            <p className="mb-3">Die Glaubwürdigkeit des Bewertungssystems ist von grundlegender Bedeutung. Bitte beachten Sie:</p>
            <ul className="list-disc list-inside space-y-2 pl-2 text-sm">
              <li>Bewerten Sie nur Fachkräfte, mit denen Sie tatsächlich zusammengearbeitet haben</li>
              <li>Die Bewertung soll sachlich und auf Tatsachen basierend sein</li>
              <li>Persönliche Unstimmigkeiten sollen die berufliche Bewertung nicht beeinflussen</li>
              <li>Es ist verboten, Bewertungen gegen Geld oder Geschenke zu kaufen oder zu verkaufen</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">4. Besondere Regeln für Fachkräfte</h2>
            <ul className="list-disc list-inside space-y-2 pl-2 text-sm">
              <li>Übernehmen Sie nur Aufträge, für die Sie die erforderliche Qualifikation besitzen</li>
              <li>Geben Sie realistische Fristen an und halten Sie diese ein</li>
              <li>Für genehmigungspflichtige Arbeiten müssen Sie über eine gültige Genehmigung verfügen</li>
              <li>Halten Sie die mit dem Auftraggeber getroffenen Vereinbarungen ein</li>
              <li>Zeigen Sie bei Zahlungsstreitigkeiten Kooperationsbereitschaft</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">5. Besondere Regeln für Auftraggeber</h2>
            <ul className="list-disc list-inside space-y-2 pl-2 text-sm">
              <li>Beschreiben Sie die auszuführende Arbeit präzise</li>
              <li>Seien Sie zu den vereinbarten Zeiten erreichbar</li>
              <li>Bezahlen Sie das vereinbarte Honorar fristgerecht</li>
              <li>Stellen Sie keine unbegründeten Beschwerden</li>
              <li>Ermöglichen Sie den Zugang zur Arbeitsstätte zum vereinbarten Zeitpunkt</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">6. Verbotene Aktivitäten</h2>
            <div className="bg-red-50 border border-red-100 rounded-xl p-5 space-y-2 text-sm">
              <p className="font-bold text-red-700 mb-2">Folgende Verhaltensweisen führen zur sofortigen Kontolöschung:</p>
              <ul className="list-disc list-inside space-y-1.5 text-red-600 pl-2">
                <li>Inserieren illegaler Tätigkeiten</li>
                <li>Unbefugtes Sammeln personenbezogener Daten anderer Nutzer</li>
                <li>Automatisiertes Auslesen der Plattform (Scraping)</li>
                <li>Angabe falscher beruflicher Qualifikationen</li>
                <li>Erpressung oder Bestechung anderer Nutzer</li>
                <li>Zahlungsbetrug</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">7. Meldung von Verstößen und Konsequenzen</h2>
            <p className="mb-3">Wenn Sie einen Verstoß bemerken, teilen Sie uns dies bitte unter <a href="mailto:info@fachmeister.eu" className="text-[#f97316] font-semibold hover:underline">info@fachmeister.eu</a> mit.</p>
            <p className="mb-3">Die Konsequenzen von Verstößen richten sich nach deren Schwere:</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm text-center">
              {[
                { level: "1. Verwarnung", color: "bg-yellow-50 border-yellow-200 text-yellow-700" },
                { level: "2. Inseratssperrung", color: "bg-orange-50 border-orange-200 text-orange-700" },
                { level: "3. Dauerhafte Kontolöschung", color: "bg-red-50 border-red-200 text-red-700" },
              ].map(({ level, color }) => (
                <div key={level} className={`border rounded-xl p-3 font-bold ${color}`}>{level}</div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">8. Streitbeilegung</h2>
            <p>Bei Streitigkeiten zwischen Auftraggebern und Fachkräften bietet Fachmeister.eu eine Vermittlung an, übernimmt jedoch keine verbindliche Schiedsrichterrolle. Finanzielle Vereinbarungen außerhalb der Plattform liegen in der Verantwortung der beteiligten Parteien.</p>
          </section>

          <div className="bg-orange-50 border border-orange-100 rounded-xl p-5 text-sm text-gray-600">
            <p><strong>Inkrafttreten:</strong> 1. Januar 2024 | <strong>Fragen, Beschwerden:</strong> <a href="mailto:info@fachmeister.eu" className="text-[#f97316] font-semibold hover:underline">info@fachmeister.eu</a> | <a href="tel:+4365096363000" className="text-[#f97316] font-semibold hover:underline">+43 650 963 6300</a></p>
          </div>
        </div>
      </div>
    </div>
  );
}
