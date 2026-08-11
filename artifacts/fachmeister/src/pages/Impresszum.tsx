import { useSeo } from "@/hooks/useSeo";
import { Link } from "wouter";
import { ChevronRight, Building2 } from "lucide-react";

export function Impresszum() {
  useSeo({
    title: "Impressum | Fachmeister.eu",
    description: "Das Impressum von Fachmeister.eu. Angaben zum Betreiber, Hosting-Anbieter und urheberrechtliche Hinweise.",
    canonical: "/impresszum",
  });
  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-[#0f1f4a] text-white py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2 text-sm text-blue-300 mb-3">
            <Link href="/" className="hover:text-white">Startseite</Link>
            <ChevronRight className="w-4 h-4" />
            <span>Impressum</span>
          </div>
          <div className="flex items-center gap-3">
            <Building2 className="w-8 h-8 text-[#f97316]" />
            <h1 className="text-3xl md:text-4xl font-black">Impressum</h1>
          </div>
          <p className="text-blue-200 mt-2">Angaben zum Betreiber dieser Website</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-12 space-y-8 text-gray-700 leading-relaxed">

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">Angaben zum Betreiber</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3 text-sm">
                <div className="flex gap-3"><span className="font-bold w-32 shrink-0 text-gray-500">Unternehmensname:</span><span>Fachmeister.eu</span></div>
                <div className="flex gap-3"><span className="font-bold w-32 shrink-0 text-gray-500">Anschrift:</span><span>Österreich</span></div>
                <div className="flex gap-3"><span className="font-bold w-32 shrink-0 text-gray-500">Telefon:</span><a href="tel:+4365096363000" className="text-[#f97316] hover:underline">+43 650 963 6300</a></div>
                <div className="flex gap-3"><span className="font-bold w-32 shrink-0 text-gray-500">E-Mail:</span><a href="mailto:info@fachmeister.eu" className="text-[#f97316] hover:underline">info@fachmeister.eu</a></div>
                <div className="flex gap-3"><span className="font-bold w-32 shrink-0 text-gray-500">Website:</span><a href="https://www.fachmeister.eu" target="_blank" rel="noopener noreferrer" className="text-[#f97316] hover:underline">www.fachmeister.eu</a></div>
              </div>
              <div className="space-y-3 text-sm">
                <div className="flex gap-3"><span className="font-bold w-32 shrink-0 text-gray-500">Land:</span><span>Österreich</span></div>
                <div className="flex gap-3"><span className="font-bold w-32 shrink-0 text-gray-500">Tätigkeit:</span><span>Online-Plattform zur Vermittlung von Fachkräften</span></div>
                <div className="flex gap-3"><span className="font-bold w-32 shrink-0 text-gray-500">Gegründet:</span><span>2024</span></div>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">Hosting-Anbieter</h2>
            <div className="bg-gray-50 rounded-xl p-5 text-sm space-y-2">
              <p><strong>Name des Anbieters:</strong> Loopia AB</p>
              <p><strong>Anschrift:</strong> Kungsgatan 63, 753 18 Uppsala, Schweden</p>
              <p><strong>Website:</strong> <a href="https://www.loopia.com" target="_blank" rel="noopener noreferrer" className="text-[#f97316] hover:underline">www.loopia.com</a></p>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">Urheberrechtshinweis</h2>
            <p className="mb-3">Der gesamte Inhalt der Website <strong>www.fachmeister.eu</strong> (Texte, Bilder, Grafiken, Logos, Design, Datenbankstruktur) ist urheberrechtlich geschützt.</p>
            <p className="mb-3">Das Kopieren, Verbreiten oder Verwenden der Inhalte in jeglicher Form ist nur mit ausdrücklicher schriftlicher Genehmigung des Betreibers gestattet.</p>
            <p>© {new Date().getFullYear()} FACHMEISTER.EU — Alle Rechte vorbehalten.</p>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">Haftungsausschluss</h2>
            <p className="mb-3">Fachmeister.eu betreibt eine Vermittlungsplattform. Der Betreiber übernimmt keine Haftung für den Inhalt der veröffentlichten Anzeigen, die Qualität der Arbeiten der Fachkräfte oder die Rechtsverhältnisse zwischen den Nutzern.</p>
            <p>Die Plattform wird auf Basis von "wie besehen" ("as is") betrieben. Der Betreiber garantiert keine ununterbrochene und dauerhafte Erreichbarkeit.</p>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">Anwendbares Recht und Gerichtsstand</h2>
            <p>Die Website Fachmeister.eu und ihre Dienste unterliegen österreichischem Recht. Für etwaige Rechtsstreitigkeiten sind die zuständigen Gerichte in Wien zuständig.</p>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">Aufsichtsbehörden</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="font-bold mb-1">Datenschutz (DSB)</p>
                <p className="text-gray-600">Österreichische Datenschutzbehörde</p>
                <a href="https://www.dsb.gv.at" target="_blank" rel="noopener noreferrer" className="text-[#f97316] hover:underline text-xs">www.dsb.gv.at</a>
              </div>
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="font-bold mb-1">Konsumentenschutz (WKO)</p>
                <p className="text-gray-600">Wirtschaftskammer Österreich</p>
                <a href="https://www.wko.at" target="_blank" rel="noopener noreferrer" className="text-[#f97316] hover:underline text-xs">www.wko.at</a>
              </div>
            </div>
          </section>

          <div className="bg-orange-50 border border-orange-100 rounded-xl p-5 text-sm text-gray-600">
            <p><strong>Letzte Aktualisierung:</strong> {new Date().toLocaleDateString("de-AT", { year: "numeric", month: "long", day: "numeric" })}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
