import { useSeo } from "@/hooks/useSeo";
import { Link } from "wouter";
import { ChevronRight, FileText } from "lucide-react";

export function Aszf() {
  useSeo({
    title: "AGB – Allgemeine Geschäftsbedingungen | Fachmeister.eu",
    description: "Die Allgemeinen Geschäftsbedingungen (AGB) der Fachmeister.eu-Plattform. Rechte und Pflichten von Auftraggebern und Fachkräften.",
    canonical: "/aszf",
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
            <h1 className="text-3xl md:text-4xl font-black">Allgemeine Geschäftsbedingungen (AGB)</h1>
          </div>
          <p className="text-blue-200 mt-2">Gültig ab: 1. Januar 2024</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-12 space-y-8 text-gray-700 leading-relaxed">

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">1. Allgemeine Bestimmungen</h2>
            <p className="mb-3">Diese Allgemeinen Geschäftsbedingungen (im Folgenden: AGB) regeln die vertraglichen Bedingungen zwischen <strong>Fachmeister.eu</strong> (im Folgenden: Anbieter) und den natürlichen sowie juristischen Personen, die die Plattform nutzen (im Folgenden: Nutzer).</p>
            <p>Durch die Nutzung der Plattform akzeptiert der Nutzer diese AGB. Stimmt der Nutzer den AGB nicht zu, ist die Nutzung der Plattformdienste nicht möglich.</p>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">2. Angaben zum Anbieter</h2>
            <div className="bg-gray-50 rounded-xl p-5 space-y-2 text-sm">
              <p><strong>Unternehmensname:</strong> Fachmeister.eu</p>
              <p><strong>Anschrift:</strong> Österreich</p>
              <p><strong>Telefon:</strong> +43 650 963 6300</p>
              <p><strong>E-Mail:</strong> info@fachmeister.eu</p>
              <p><strong>Website:</strong> www.fachmeister.eu</p>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">3. Beschreibung der Dienstleistung</h2>
            <p className="mb-3">Fachmeister.eu ist eine Online-Vermittlungsplattform, mit der:</p>
            <ul className="list-disc list-inside space-y-2 pl-2">
              <li>Auftraggeber die für sie geeignete Fachkraft finden können</li>
              <li>Fachkräfte ihre Leistungen inserieren können</li>
              <li>Aufträge und Aufgaben auf der Jobbörse veröffentlicht werden können</li>
              <li>Registrierte Nutzer Angebote anfordern und abgeben können</li>
            </ul>
            <p className="mt-3">Der Anbieter handelt als Vermittler und übernimmt keine Haftung für zwischen Fachkräften und Auftraggebern getroffene Vereinbarungen.</p>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">4. Registrierung und Konto</h2>
            <p className="mb-3">Einige Funktionen der Plattform sind ohne Registrierung zugänglich. Für den vollen Funktionsumfang ist eine Registrierung erforderlich. Der Nutzer ist für die bei der Registrierung angegebenen Daten verantwortlich.</p>
            <p>Der Nutzer ist verpflichtet, wahrheitsgemäße Angaben zu machen. Eine Registrierung mit falschen Daten kann zur sofortigen Kontolöschung führen.</p>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">5. Aufgabe von Inseraten</h2>
            <p className="mb-3">Voraussetzungen für das Aufgeben eines Inserats als Fachkraft:</p>
            <ul className="list-disc list-inside space-y-2 pl-2">
              <li>Angabe einer echten, gültigen österreichischen Telefonnummer</li>
              <li>Der Inhalt des Inserats muss der Wahrheit entsprechen</li>
              <li>Es ist verboten, irreführende, falsche oder beleidigende Inhalte zu veröffentlichen</li>
              <li>Der Anbieter behält sich das Recht vor, regelwidrige Inserate zu entfernen</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">6. Entgelte und Zahlung</h2>
            <p className="mb-3">Die Basisanzeige ist kostenlos. Für Premium-Funktionen (hervorgehobene Platzierung, mehr Fotos etc.) können Gebühren anfallen, über die der aktuelle Preiskatalog informiert.</p>
            <p>Weitere Informationen zu den Zahlungsbedingungen finden Sie auf der <Link href="/arjegyzek" className="text-[#f97316] hover:underline font-semibold">Preisübersicht</Link>-Seite.</p>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">7. Haftungsbeschränkung</h2>
            <p className="mb-3">Die Fachmeister.eu-Plattform fungiert als Vermittler und übernimmt keine Haftung für:</p>
            <ul className="list-disc list-inside space-y-2 pl-2">
              <li>Die Qualität der von Fachkräften erbrachten Arbeiten</li>
              <li>Streitigkeiten zwischen Auftraggebern und Fachkräften</li>
              <li>Die Richtigkeit der in Inseraten angegebenen Daten</li>
              <li>Schäden, die durch eventuelle Betriebsunterbrechungen der Plattform entstehen</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">8. Geistiges Eigentum</h2>
            <p>Der gesamte Inhalt der Plattform (Texte, Bilder, Logo, Design) ist geistiges Eigentum von Fachmeister.eu. Die unbefugte Nutzung dieser Inhalte ist verboten.</p>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">9. Änderungen und Kündigung</h2>
            <p className="mb-3">Der Anbieter behält sich das Recht vor, diese AGB zu ändern. Registrierte Nutzer werden über Änderungen per E-Mail informiert. Die weitere Nutzung der Plattform gilt als Zustimmung zu den geänderten AGB.</p>
            <p>Der Nutzer kann sein Konto jederzeit durch eine Anfrage an info@fachmeister.eu löschen lassen.</p>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">10. Anwendbares Recht</h2>
            <p>Diese AGB unterliegen österreichischem Recht. Etwaige Streitigkeiten werden von den Parteien vorrangig durch Verhandlung zu lösen versucht. Scheitert dies, ist das für den Sitz des Anbieters zuständige Gericht maßgeblich.</p>
          </section>

          <div className="bg-orange-50 border border-orange-100 rounded-xl p-5 text-sm text-gray-600">
            <p><strong>Inkrafttreten:</strong> 1. Januar 2024</p>
            <p className="mt-1"><strong>Fragen?</strong> Schreiben Sie uns: <a href="mailto:info@fachmeister.eu" className="text-[#f97316] font-semibold hover:underline">info@fachmeister.eu</a> | <a href="tel:+4365096363000" className="text-[#f97316] font-semibold hover:underline">+43 650 963 6300</a></p>
          </div>
        </div>
      </div>
    </div>
  );
}
