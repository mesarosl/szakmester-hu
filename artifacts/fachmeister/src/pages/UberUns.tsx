import { useSeo } from "@/hooks/useSeo";
import { Link } from "wouter";
import { ChevronRight, Users, Target, Heart, Award } from "lucide-react";

export function UberUns() {
  useSeo({
    title: "Über uns | Fachmeister.eu",
    description: "Lernen Sie das Team und die Mission von Fachmeister.eu kennen. Österreichs & Deutschlands zuverlässige Handwerker-Suchplattform.",
    canonical: "/uber-uns",
  });
  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-[#0f1f4a] text-white py-16">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2 text-sm text-blue-300 mb-3">
            <Link href="/" className="hover:text-white">Startseite</Link>
            <ChevronRight className="w-4 h-4" />
            <span>Über uns</span>
          </div>
          <div className="flex items-center gap-3 mb-4">
            <Users className="w-8 h-8 text-[#f97316]" />
            <h1 className="text-3xl md:text-4xl font-black">Über uns</h1>
          </div>
          <p className="text-blue-200 text-lg max-w-2xl">Österreichs & Deutschlands beste Handwerker-Suchplattform — vom Elektriker bis zum Maurer, alle Berufe an einem Ort.</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 max-w-5xl space-y-12">

        {/* Mission */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-12">
          <h2 className="text-2xl font-black text-[#0f1f4a] mb-6">Unsere Mission</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <p className="text-gray-700 leading-relaxed mb-4">
                <strong>Fachmeister.eu</strong> wurde gegründet, um die Begegnung von Auftraggebern und lokalen Handwerkern in Österreich und Deutschland zu erleichtern. Wir glauben, dass jeder das Recht auf Zugang zu zuverlässigen, qualitativ hochwertigen Handwerkern hat.
              </p>
              <p className="text-gray-700 leading-relaxed">
                Auf unserer Plattform begrüßen wir Handwerker, die stolz auf ihre Arbeit sind und die Zufriedenheit ihrer Kunden in den Vordergrund stellen. Unser Ziel ist es, dass die besten Handwerker die meisten Kunden finden.
              </p>
            </div>
            <div className="space-y-4">
              {[
                { icon: Target, title: "Unser Ziel", desc: "Jedem Auftraggeber innerhalb von 24 Stunden einen zuverlässigen Handwerker zu finden." },
                { icon: Heart, title: "Unsere Werte", desc: "Transparenz, Zuverlässigkeit und Engagement für das österreichische und deutsche Handwerk." },
                { icon: Award, title: "Qualität", desc: "Nur echte, geprüfte Handwerker erscheinen auf der Plattform." },
              ].map(({ icon: Icon, title, desc }) => (
                <div key={title} className="flex gap-4">
                  <div className="w-10 h-10 rounded-xl bg-[#f97316]/10 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5 text-[#f97316]" />
                  </div>
                  <div>
                    <p className="font-black text-[#0f1f4a]">{title}</p>
                    <p className="text-sm text-gray-500">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Zahlen */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { num: "500+", label: "Registrierte Handwerker" },
            { num: "25+", label: "Bundesländer abgedeckt" },
            { num: "70+", label: "Berufskategorien" },
            { num: "2", label: "Länder: AT & DE" },
          ].map(({ num, label }) => (
            <div key={label} className="bg-white rounded-2xl border border-gray-100 p-6 text-center">
              <div className="text-3xl font-black text-[#f97316] mb-1">{num}</div>
              <div className="text-sm text-gray-500 font-semibold">{label}</div>
            </div>
          ))}
        </div>

        {/* Wie funktioniert es */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-12">
          <h2 className="text-2xl font-black text-[#0f1f4a] mb-8">Wie funktioniert es?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { step: "1", title: "Suchen", desc: "Wählen Sie einen Beruf und Standort, dann durchsuchen Sie die verfügbaren Handwerker.", color: "#f97316" },
              { step: "2", title: "Kontakt aufnehmen", desc: "Kontaktieren Sie den ausgewählten Handwerker direkt per Telefon oder E-Mail.", color: "#1e3a8a" },
              { step: "3", title: "Arbeit erledigen", desc: "Nach der Vereinbarung erledigt der Handwerker die Arbeit. Sie können eine Bewertung auf seinem Profil hinterlassen.", color: "#15803d" },
            ].map(({ step, title, desc, color }) => (
              <div key={step} className="relative">
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-black text-xl mb-4" style={{ background: color }}>
                  {step}
                </div>
                <h3 className="font-black text-[#0f1f4a] text-lg mb-2">{title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="bg-[#0f1f4a] rounded-2xl p-8 md:p-12 text-center text-white">
          <h2 className="text-2xl font-black mb-3">Sind Sie Handwerker?</h2>
          <p className="text-blue-200 mb-8 max-w-xl mx-auto">Registrieren Sie sich jetzt und erreichen Sie mehr Kunden! Das Basis-Inserat ist völlig kostenlos.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/inserat-aufgeben"
              className="inline-block bg-[#f97316] hover:bg-[#ea6c0a] text-white font-black px-8 py-3 rounded-xl transition-all">
              Inserat aufgeben →
            </Link>
            <Link href="/kontakt"
              className="inline-block bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold px-8 py-3 rounded-xl transition-all">
              Kontakt aufnehmen
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
