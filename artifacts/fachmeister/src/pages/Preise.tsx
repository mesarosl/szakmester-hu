import { useSeo } from "@/hooks/useSeo";
import { Link } from "wouter";
import { ChevronRight, Tag, Check } from "lucide-react";

export function Preise() {
  useSeo({
    title: "Preise – Inserat-Pakete | Fachmeister.eu",
    description: "Die Inserat-Preisliste der Fachmeister.eu Plattform. Basis-, Premium- und Business-Pakete für Handwerker.",
    canonical: "/preise",
  });
  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-[#0f1f4a] text-white py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2 text-sm text-blue-300 mb-3">
            <Link href="/" className="hover:text-white">Startseite</Link>
            <ChevronRight className="w-4 h-4" />
            <span>Preise</span>
          </div>
          <div className="flex items-center gap-3">
            <Tag className="w-8 h-8 text-[#f97316]" />
            <h1 className="text-3xl md:text-4xl font-black">Inserat-Preisliste</h1>
          </div>
          <p className="text-blue-200 mt-2">Transparente Preise — keine versteckten Kosten</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 max-w-5xl">

        <div className="text-center mb-12">
          <h2 className="text-2xl font-black text-[#0f1f4a] mb-3">Wählen Sie das passende Paket</h2>
          <p className="text-gray-500 max-w-xl mx-auto">Jedes Paket enthält die grundlegenden Inserat-Funktionen. Mit Premium-Paketen erreichen Sie mehr Kunden.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {/* Basis-Paket */}
          <div className="bg-white rounded-2xl border border-gray-200 p-8 flex flex-col">
            <div className="mb-6">
              <span className="text-sm font-bold text-gray-500 uppercase tracking-wider">Basis</span>
              <div className="mt-2 flex items-end gap-1">
                <span className="text-4xl font-black text-[#0f1f4a]">Kostenlos</span>
              </div>
              <p className="text-sm text-gray-500 mt-1">Für immer, mit allen Grundfunktionen</p>
            </div>
            <ul className="space-y-3 flex-1 mb-8">
              {[
                "1 aktives Inserat",
                "Basis-Profilseite",
                "Erscheint in der Suche",
                "Telefonnummer anzeigen",
                "E-Mail anzeigen",
                "Stadtname + Bundesland",
              ].map((f, i) => (
                <li key={i} className="flex items-center gap-2 text-sm">
                  <Check className="w-4 h-4 text-green-500 shrink-0" />{f}
                </li>
              ))}
            </ul>
            <a href="/inserat-aufgeben"
              className="w-full text-center py-3 rounded-xl border-2 border-[#0f1f4a] text-[#0f1f4a] font-bold hover:bg-[#0f1f4a] hover:text-white transition-all">
              Kostenlos registrieren
            </a>
          </div>

          {/* Premium-Paket */}
          <div className="bg-[#0f1f4a] rounded-2xl p-8 flex flex-col relative overflow-hidden">
            <div className="absolute top-4 right-4 bg-[#f97316] text-white text-xs font-black px-3 py-1 rounded-full">BELIEBT</div>
            <div className="mb-6">
              <span className="text-sm font-bold text-blue-300 uppercase tracking-wider">Premium</span>
              <div className="mt-2 flex items-end gap-1">
                <span className="text-4xl font-black text-white">9,90</span>
                <span className="text-white/70 mb-1">€/Mo.</span>
              </div>
              <p className="text-sm text-blue-300 mt-1">Jahresabo: 7,90 €/Mo.</p>
            </div>
            <ul className="space-y-3 flex-1 mb-8">
              {[
                "3 aktive Inserate",
                "Hervorgehobene Profilseite",
                "Priorität in der Suche",
                "5 Referenzfotos",
                "Social-Media-Links",
                "Bewertungsanzeige",
                "Statistiken (Aufrufe)",
                "E-Mail-Benachrichtigungen",
              ].map((f, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-blue-100">
                  <Check className="w-4 h-4 text-[#f97316] shrink-0" />{f}
                </li>
              ))}
            </ul>
            <a href="/inserat-aufgeben"
              className="w-full text-center py-3 rounded-xl bg-[#f97316] hover:bg-[#ea6c0a] text-white font-bold transition-all">
              Premium bestellen
            </a>
          </div>

          {/* Business-Paket */}
          <div className="bg-white rounded-2xl border border-gray-200 p-8 flex flex-col">
            <div className="mb-6">
              <span className="text-sm font-bold text-gray-500 uppercase tracking-wider">Business</span>
              <div className="mt-2 flex items-end gap-1">
                <span className="text-4xl font-black text-[#0f1f4a]">29,90</span>
                <span className="text-gray-500 mb-1">€/Mo.</span>
              </div>
              <p className="text-sm text-gray-500 mt-1">Für Betriebe mit mehreren Handwerkern</p>
            </div>
            <ul className="space-y-3 flex-1 mb-8">
              {[
                "Unbegrenzte Inserate",
                "Unternehmensprofilseite",
                "Beste Position in der Suche",
                "Unbegrenzte Referenzfotos",
                "YouTube-Video einbetten",
                "Individuelle Banner-Werbung",
                "Dedizierter Kundendienst",
                "Monatlicher Leistungsbericht",
                "API-Zugang",
              ].map((f, i) => (
                <li key={i} className="flex items-center gap-2 text-sm">
                  <Check className="w-4 h-4 text-green-500 shrink-0" />{f}
                </li>
              ))}
            </ul>
            <a href="mailto:info@fachmeister.eu"
              className="w-full text-center py-3 rounded-xl border-2 border-[#f97316] text-[#f97316] font-bold hover:bg-[#f97316] hover:text-white transition-all">
              Angebot anfragen
            </a>
          </div>
        </div>

        {/* Werbebanner-Preise */}
        <div className="bg-white rounded-2xl border border-gray-100 p-8 mb-8">
          <h2 className="text-xl font-black text-[#0f1f4a] mb-6">Werbebanner-Preise</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50">
                  <th className="text-left p-4 font-black text-[#0f1f4a]">Banner-Typ</th>
                  <th className="text-left p-4 font-black text-[#0f1f4a]">Größe</th>
                  <th className="text-left p-4 font-black text-[#0f1f4a]">Platzierung</th>
                  <th className="text-right p-4 font-black text-[#0f1f4a]">Preis/Mo.</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["Leaderboard", "728×90 px", "Seitenanfang", "29 €"],
                  ["Billboard", "970×250 px", "Startseite Mitte", "59 €"],
                  ["Sidebar", "300×600 px", "Seitenleiste", "24 €"],
                  ["Mobiler Banner", "320×50 px", "Mobiler Kopf/Fuß", "14 €"],
                  ["Schwebender Banner", "300×250 px", "Rechte Ecke", "19 €"],
                ].map(([t, m, e, a], i) => (
                  <tr key={i} className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                    <td className="p-4 font-semibold">{t}</td>
                    <td className="p-4 font-mono text-xs text-gray-500">{m}</td>
                    <td className="p-4 text-gray-600">{e}</td>
                    <td className="p-4 text-right font-black text-[#f97316]">{a}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-[#0f1f4a] rounded-2xl p-8 text-center text-white">
          <h3 className="text-xl font-black mb-2">Individuelles Angebot für Betriebe</h3>
          <p className="text-blue-200 mb-6">Beschäftigen Sie mehr als 5 Handwerker? Fordern Sie ein maßgeschneidertes Angebot an!</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="tel:+4312345678"
              className="inline-flex items-center justify-center gap-2 bg-[#f97316] hover:bg-[#ea6c0a] text-white font-bold px-8 py-3 rounded-xl transition-all">
              📞 +43 1 234 5678
            </a>
            <a href="mailto:info@fachmeister.eu"
              className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold px-8 py-3 rounded-xl transition-all">
              ✉️ info@fachmeister.eu
            </a>
          </div>
        </div>

        <p className="text-center text-xs text-gray-400 mt-6">Alle Preise verstehen sich zzgl. gesetzlicher Mehrwertsteuer. Preise gültig ab 1. Januar 2025. Preisänderungen vorbehalten.</p>
      </div>
    </div>
  );
}
