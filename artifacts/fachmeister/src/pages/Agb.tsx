import { useSeo } from "@/hooks/useSeo";
import { Link } from "wouter";
import { ChevronRight, FileText } from "lucide-react";

export function Agb() {
  useSeo({
    title: "AGB – Allgemeine Geschäftsbedingungen | Fachmeister.eu",
    description: "Die Allgemeinen Geschäftsbedingungen der Fachmeister.eu Plattform. Rechte und Pflichten von Auftraggebern und Handwerkern.",
    canonical: "/agb",
  });
  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-[#0f1f4a] text-white py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2 text-sm text-blue-300 mb-3">
            <Link href="/" className="hover:text-white">Startseite</Link>
            <ChevronRight className="w-4 h-4" />
            <span>AGB</span>
          </div>
          <div className="flex items-center gap-3">
            <FileText className="w-8 h-8 text-[#f97316]" />
            <h1 className="text-3xl md:text-4xl font-black">Allgemeine Geschäftsbedingungen</h1>
          </div>
          <p className="text-blue-200 mt-2">Gültig ab: 1. Januar 2025</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-12 space-y-8 text-gray-700 leading-relaxed">

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">1. Allgemeine Bestimmungen</h2>
            <p className="mb-3">Diese Allgemeinen Geschäftsbedingungen (nachfolgend: AGB) regeln die vertraglichen Beziehungen zwischen <strong>Fachmeister.eu</strong> (nachfolgend: Anbieter) und den natürlichen oder juristischen Personen, die die Plattform nutzen (nachfolgend: Nutzer).</p>
            <p>Mit der Nutzung der Plattform akzeptiert der Nutzer diese AGB. Wenn der Nutzer mit den AGB nicht einverstanden ist, darf er die Dienste der Plattform nicht in Anspruch nehmen.</p>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">2. Angaben des Anbieters</h2>
            <div className="bg-gray-50 rounded-xl p-5 space-y-2 text-sm">
              <p><strong>Name:</strong> Fachmeister.eu</p>
              <p><strong>Sitz:</strong> 1010 Wien, Fachmeister Straße 1.</p>
              <p><strong>Telefon:</strong> +43 1 234 5678</p>
              <p><strong>E-Mail:</strong> info@fachmeister.eu</p>
              <p><strong>Website:</strong> www.fachmeister.eu</p>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">3. Beschreibung der Dienstleistung</h2>
            <p className="mb-3">Fachmeister.eu ist eine Online-Vermittlungsplattform, mit der:</p>
            <ul className="list-disc list-inside space-y-2 pl-2">
              <li>Auftraggeber den passenden Handwerker finden können</li>
              <li>Handwerker ihre Dienstleistungen bewerben können</li>
              <li>Aufträge auf der Jobbörse veröffentlicht werden können</li>
              <li>Registrierte Nutzer Angebote anfragen und senden können</li>
            </ul>
            <p className="mt-3">Der Anbieter agiert als Vermittler und übernimmt keine Verantwortung für Vereinbarungen zwischen Handwerkern und Auftraggebern.</p>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">4. Registrierung und Konto</h2>
            <p className="mb-3">Einige Funktionen der Plattform sind ohne Registrierung zugänglich. Für die vollständige Nutzung ist eine Registrierung erforderlich. Der Nutzer ist für die bei der Registrierung angegebenen Daten verantwortlich.</p>
            <p>Der Nutzer ist verpflichtet, wahrheitsgemäße Daten anzugeben. Eine Registrierung mit falschen Daten kann zur sofortigen Löschung des Kontos führen.</p>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">5. Inserat aufgeben</h2>
            <p className="mb-3">Voraussetzungen für die Aufgabe eines Inserats als Handwerker:</p>
            <ul className="list-disc list-inside space-y-2 pl-2">
              <li>Angabe einer gültigen österreichischen oder deutschen Telefonnummer</li>
              <li>Der Inhalt des Inserats muss der Wahrheit entsprechen</li>
              <li>Es ist verboten, irreführende, falsche oder beleidigende Inhalte zu veröffentlichen</li>
              <li>Der Anbieter behält sich das Recht vor, regelwidrige Inserate zu entfernen</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">6. Preise und Zahlung</h2>
            <p className="mb-3">Die Grundanzeige ist kostenlos. Für Premium-Funktionen (hervorgehobene Anzeige, mehr Fotos usw.) kann eine Gebühr anfallen, worüber die aktuelle Preisliste informiert.</p>
            <p>Weitere Informationen zu Zahlungsbedingungen finden Sie auf der <Link href="/preise" className="text-[#f97316] hover:underline font-semibold">Preisseite</Link>.</p>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">7. Haftungsbeschränkung</h2>
            <p className="mb-3">Fachmeister.eu agiert als Vermittlungsplattform und übernimmt keine Verantwortung für:</p>
            <ul className="list-disc list-inside space-y-2 pl-2">
              <li>Die Qualität der von Handwerkern geleisteten Arbeit</li>
              <li>Streitigkeiten zwischen Auftraggebern und Handwerkern</li>
              <li>Die Richtigkeit der in den Inseraten enthaltenen Daten</li>
              <li>Schäden, die durch etwaige Betriebsunterbrechungen der Plattform entstehen</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">8. Geistiges Eigentum</h2>
            <p>Der gesamte Inhalt der Plattform (Text, Bilder, Logo, Design) ist geistiges Eigentum von Fachmeister.eu. Die unbefugte Nutzung dieser Inhalte ist untersagt.</p>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">9. Änderung und Kündigung</h2>
            <p className="mb-3">Der Anbieter behält sich das Recht vor, diese AGB zu ändern. Registrierte Nutzer werden über Änderungen per E-Mail informiert. Die weitere Nutzung der Plattform gilt als Zustimmung zu den geänderten AGB.</p>
            <p>Der Nutzer kann sein Konto jederzeit durch eine Anfrage an info@fachmeister.eu löschen lassen.</p>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">10. Anwendbares Recht</h2>
            <p>Diese AGB unterliegen dem österreichischen Recht. Etwaige Rechtsstreitigkeiten werden von den Parteien zunächst auf dem Verhandlungsweg beigelegt. Bei Scheitern ist das für den Sitz des Anbieters zuständige Gericht maßgeblich.</p>
          </section>

          <div className="bg-orange-50 border border-orange-100 rounded-xl p-5 text-sm text-gray-600">
            <p><strong>Inkrafttreten:</strong> 1. Januar 2025</p>
            <p className="mt-1"><strong>Fragen?</strong> Schreiben Sie uns: <a href="mailto:info@fachmeister.eu" className="text-[#f97316] font-semibold hover:underline">info@fachmeister.eu</a> | <a href="tel:+4312345678" className="text-[#f97316] font-semibold hover:underline">+43 1 234 5678</a></p>
          </div>
        </div>
      </div>
    </div>
  );
}
