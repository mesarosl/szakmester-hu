import { useSeo } from "@/hooks/useSeo";
import { Link } from "wouter";
import { ChevronRight, Scale, AlertTriangle, CheckCircle2, XCircle } from "lucide-react";

export function Richtlinien() {
  useSeo({
    title: "Richtlinien – Plattform-Regeln | Fachmeister.eu",
    description: "Die Nutzungsrichtlinien von Fachmeister.eu. Erlaubte und nicht erlaubte Inhalte, Verhaltensregeln für Handwerker und Auftraggeber.",
    canonical: "/richtlinien",
  });
  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-[#0f1f4a] text-white py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2 text-sm text-blue-300 mb-3">
            <Link href="/" className="hover:text-white">Startseite</Link>
            <ChevronRight className="w-4 h-4" />
            <span>Richtlinien</span>
          </div>
          <div className="flex items-center gap-3">
            <Scale className="w-8 h-8 text-[#f97316]" />
            <h1 className="text-3xl md:text-4xl font-black">Plattform-Richtlinien</h1>
          </div>
          <p className="text-blue-200 mt-2">Verhaltensregeln für eine sichere, vertrauenswürdige Gemeinschaft</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-12 space-y-8 text-gray-700 leading-relaxed">

          <div className="bg-blue-50 border border-blue-100 rounded-xl p-5">
            <p className="font-bold text-[#0f1f4a] mb-1">Unser Ziel</p>
            <p className="text-sm">Diese Richtlinien sollen eine sichere und vertrauenswürdige Umgebung für Handwerker und Auftraggeber auf der Fachmeister.eu-Plattform gewährleisten. Alle Nutzer sind verpflichtet, diese Richtlinien einzuhalten.</p>
          </div>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">1. Regeln für Handwerker</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="border border-green-200 rounded-xl p-5">
                <div className="flex items-center gap-2 mb-3">
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                  <h3 className="font-bold text-green-700">Das ist erlaubt</h3>
                </div>
                <ul className="space-y-2 text-sm">
                  {[
                    "Eigene Dienstleistungen bewerben",
                    "Referenzfotos der eigenen Arbeit hochladen",
                    "Ehrliche Preisangaben",
                    "Auf Anfragen von Auftraggebern antworten",
                    "Bewertungen anzeigen lassen",
                    "Jobbörse-Inserate ansehen und anbieten",
                  ].map((i, k) => <li key={k} className="flex items-center gap-2"><span className="text-green-500">✓</span>{i}</li>)}
                </ul>
              </div>
              <div className="border border-red-200 rounded-xl p-5">
                <div className="flex items-center gap-2 mb-3">
                  <XCircle className="w-5 h-5 text-red-500" />
                  <h3 className="font-bold text-red-700">Das ist nicht erlaubt</h3>
                </div>
                <ul className="space-y-2 text-sm">
                  {[
                    "Falsche oder irreführende Angaben",
                    "Unter fremdem Namen registrieren",
                    "Fake-Bewertungen generieren",
                    "Belästigung anderer Nutzer",
                    "Konkurrenten anschwärzen",
                    "Mehrfach-Accounts erstellen",
                  ].map((i, k) => <li key={k} className="flex items-center gap-2"><span className="text-red-500">✗</span>{i}</li>)}
                </ul>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">2. Regeln für Auftraggeber</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="border border-green-200 rounded-xl p-5">
                <div className="flex items-center gap-2 mb-3">
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                  <h3 className="font-bold text-green-700">Das ist erlaubt</h3>
                </div>
                <ul className="space-y-2 text-sm">
                  {[
                    "Handwerker kontaktieren und anfragen",
                    "Ehrliche Bewertungen abgeben",
                    "Inserate in der Jobbörse aufgeben",
                    "Kostenlose Angebote anfordern",
                    "Mehrere Handwerker anfragen",
                  ].map((i, k) => <li key={k} className="flex items-center gap-2"><span className="text-green-500">✓</span>{i}</li>)}
                </ul>
              </div>
              <div className="border border-red-200 rounded-xl p-5">
                <div className="flex items-center gap-2 mb-3">
                  <XCircle className="w-5 h-5 text-red-500" />
                  <h3 className="font-bold text-red-700">Das ist nicht erlaubt</h3>
                </div>
                <ul className="space-y-2 text-sm">
                  {[
                    "Falsche Bewertungen schreiben",
                    "Handwerker belästigen oder beleidigen",
                    "Persönliche Daten von Handwerkern missbrauchen",
                    "Fake-Aufträge aufgeben",
                    "Handwerker um erbrachte Leistungen betrügen",
                  ].map((i, k) => <li key={k} className="flex items-center gap-2"><span className="text-red-500">✗</span>{i}</li>)}
                </ul>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">3. Inhaltsbeschränkungen für Inserate</h2>
            <p className="mb-4">In Inseraten ist es verboten, folgende Inhalte zu veröffentlichen:</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {[
                { icon: "🔞", label: "Pornografische oder anstößige Inhalte" },
                { icon: "🏴‍☠️", label: "Illegale Dienstleistungen" },
                { icon: "💊", label: "Angebote für Drogen oder kontrollierte Substanzen" },
                { icon: "🔫", label: "Waffenangebote" },
                { icon: "💲", label: "Pyramidenspiele oder Finanzpyramiden" },
                { icon: "📧", label: "Spam oder Massen-E-Mails" },
                { icon: "⚠️", label: "Diskriminierende, rassistische Inhalte" },
                { icon: "🎭", label: "Angebote unter fremder Identität" },
              ].map(({ icon, label }, i) => (
                <div key={i} className="flex items-center gap-3 bg-red-50 rounded-xl p-3 text-sm">
                  <span className="text-lg">{icon}</span>
                  <span className="text-red-800">{label}</span>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">4. Bewertungsregeln</h2>
            <p className="mb-4">Das Bewertungssystem soll eine echte, faire Rückmeldung ermöglichen.</p>
            <div className="space-y-3 text-sm">
              {[
                "Bewertungen können nur Nutzer abgeben, die mit dem jeweiligen Handwerker zusammengearbeitet haben.",
                "Es ist verboten, eigene Bewertungen zu manipulieren oder zu kaufen.",
                "Schroffe, beleidigende Bewertungen werden entfernt.",
                "Handwerker können auf Bewertungen antworten.",
                "Fake-Bewertungen können zur Kontoschließung führen.",
              ].map((r, i) => (
                <div key={i} className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <p>{r}</p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">5. Konsequenzen bei Richtlinienverstößen</h2>
            <div className="space-y-3">
              {[
                { level: "1. Verstoß", action: "Schriftliche Verwarnung", color: "bg-yellow-50 border-yellow-200" },
                { level: "2. Verstoß", action: "Vorübergehende Sperrung des Inserats (1-7 Tage)", color: "bg-orange-50 border-orange-200" },
                { level: "3. Verstoß", action: "Kontosperrung (30 Tage)", color: "bg-red-50 border-red-200" },
                { level: "Schwerwiegender Verstoß", action: "Sofortige, dauerhafte Kontosperrung ohne Vorwarnung", color: "bg-red-100 border-red-300" },
              ].map(({ level, action, color }) => (
                <div key={level} className={`${color} border rounded-xl p-4 flex items-center justify-between text-sm`}>
                  <span className="font-bold">{level}</span>
                  <span className="text-gray-600">{action}</span>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">6. Meldungen und Beschwerden</h2>
            <p className="mb-4">Wenn Sie einen Verstoß gegen die Richtlinien beobachten, melden Sie dies bitte:</p>
            <div className="flex flex-col sm:flex-row gap-4">
              <a href="mailto:info@fachmeister.eu"
                className="flex-1 bg-[#0f1f4a] text-white text-center py-3 rounded-xl font-bold hover:bg-[#1e3a8a] transition-all text-sm">
                📧 info@fachmeister.eu
              </a>
              <a href="tel:+4312345678"
                className="flex-1 bg-[#f97316] text-white text-center py-3 rounded-xl font-bold hover:bg-[#ea6c0a] transition-all text-sm">
                📞 +43 1 234 5678
              </a>
            </div>
          </section>

          <div className="bg-orange-50 border border-orange-100 rounded-xl p-5 text-sm text-gray-600">
            <p><strong>Letzte Aktualisierung:</strong> 1. Januar 2025 | Diese Richtlinien können jederzeit geändert werden. Registrierte Nutzer werden per E-Mail informiert.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
