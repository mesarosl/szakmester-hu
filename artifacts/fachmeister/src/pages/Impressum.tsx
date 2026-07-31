import { useSeo } from "@/hooks/useSeo";
import { Link } from "wouter";
import { ChevronRight, Building2 } from "lucide-react";

export function Impressum() {
  useSeo({
    title: "Impressum | Fachmeister.eu",
    description: "Das Impressum von Fachmeister.eu. Angaben zum Betreiber, Hosting-Anbieter und Urheberrecht.",
    canonical: "/impressum",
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
          <p className="text-blue-200 mt-2">Angaben zum Betreiber der Website</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-12 space-y-8 text-gray-700 leading-relaxed">

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">Angaben des Betreibers</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3 text-sm">
                <div className="flex gap-3"><span className="font-bold w-32 shrink-0 text-gray-500">Name:</span><span>Fachmeister.eu</span></div>
                <div className="flex gap-3"><span className="font-bold w-32 shrink-0 text-gray-500">Sitz:</span><span>1010 Wien,<br/>Fachmeister Straße 1.</span></div>
                <div className="flex gap-3"><span className="font-bold w-32 shrink-0 text-gray-500">Telefon:</span><a href="tel:+4312345678" className="text-[#f97316] hover:underline">+43 1 234 5678</a></div>
                <div className="flex gap-3"><span className="font-bold w-32 shrink-0 text-gray-500">E-Mail:</span><a href="mailto:info@fachmeister.eu" className="text-[#f97316] hover:underline">info@fachmeister.eu</a></div>
                <div className="flex gap-3"><span className="font-bold w-32 shrink-0 text-gray-500">Website:</span><a href="https://www.fachmeister.eu" target="_blank" rel="noopener noreferrer" className="text-[#f97316] hover:underline">www.fachmeister.eu</a></div>
              </div>
              <div className="space-y-3 text-sm">
                <div className="flex gap-3"><span className="font-bold w-32 shrink-0 text-gray-500">Land:</span><span>Österreich</span></div>
                <div className="flex gap-3"><span className="font-bold w-32 shrink-0 text-gray-500">Tätigkeit:</span><span>Online-Handwerker-Vermittlungsplattform</span></div>
                <div className="flex gap-3"><span className="font-bold w-32 shrink-0 text-gray-500">Gegründet:</span><span>2025</span></div>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">Hosting-Anbieter</h2>
            <div className="bg-gray-50 rounded-xl p-5 text-sm space-y-2">
              <p><strong>Anbieter:</strong> Replit, Inc.</p>
              <p><strong>Adresse:</strong> 155 Constitution Dr, Menlo Park, CA 94025, USA</p>
              <p><strong>Website:</strong> <a href="https://replit.com" target="_blank" rel="noopener noreferrer" className="text-[#f97316] hover:underline">www.replit.com</a></p>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">Urheberrechtshinweis</h2>
            <p className="mb-3">Der gesamte Inhalt der Website <strong>www.fachmeister.eu</strong> (Texte, Bilder, Grafiken, Logo, Design, Datenbankstruktur) ist urheberrechtlich geschützt.</p>
            <p className="mb-3">Die Vervielfältigung, Verbreitung oder Verwendung der Inhalte in jeglicher Form ist nur mit schriftlicher Genehmigung des Betreibers gestattet.</p>
            <p>© {new Date().getFullYear()} FACHMEISTER.EU — Alle Rechte vorbehalten.</p>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">Haftungsausschluss</h2>
            <p className="mb-3">Fachmeister.eu agiert als Vermittlungsplattform. Der Betreiber übernimmt keine Verantwortung für den Inhalt der Inserate, die Qualität der Arbeiten der Handwerker und die Rechtsverhältnisse zwischen den Nutzern.</p>
            <p>Die Plattform wird "wie besehen" ("as is") betrieben. Der Betreiber garantiert keine kontinuierliche, unterbrechungsfreie Verfügbarkeit.</p>
          </section>

          <section>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 pb-2 border-b border-gray-100">Anwendbares Recht und Gerichtsstand</h2>
            <p>Die Website und Dienstleistungen von Fachmeister.eu unterliegen österreichischem Recht. Bei etwaigen Streitigkeiten sind die Gerichte am Sitz des Betreibers in Wien zuständig.</p>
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
                <p className="font-bold mb-1">Verbraucherschutz (WKO)</p>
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
