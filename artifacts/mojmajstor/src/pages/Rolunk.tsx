import { useSeo } from "@/hooks/useSeo";
import { Link } from "wouter";
import { ChevronRight, Users, Target, Heart, Award } from "lucide-react";

export function Rolunk() {
  useSeo({
    title: "O nama | MojMajstor.eu",
    description: "Upoznajte tim i misiju MojMajstor.eu. #1 balkanski portal za traženje majstora.",
    canonical: "/o-nama",
  });
  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-[#0f1f4a] text-white py-16">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2 text-sm text-blue-300 mb-3">
            <Link href="/" className="hover:text-white">Početna</Link>
            <ChevronRight className="w-4 h-4" />
            <span>O nama</span>
          </div>
          <div className="flex items-center gap-3 mb-4">
            <Users className="w-8 h-8 text-[#f97316]" />
            <h1 className="text-3xl md:text-4xl font-black">O nama</h1>
          </div>
          <p className="text-blue-200 text-lg max-w-2xl">#1 balkanski portal za traženje majstora — od električara do zidara, sve struke na jednom mjestu.</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 max-w-5xl space-y-12">

        {/* Misija */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-12">
          <h2 className="text-2xl font-black text-[#0f1f4a] mb-6">Naša misija</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <p className="text-gray-700 leading-relaxed mb-4">
                <strong>MojMajstor.eu</strong> nastao je da olakša susret naručitelja i lokalnih majstora na Balkanu. Vjerujemo da svaki naručitelj zaslužuje pristup pouzdanom, kvalitetnom majstoru.
              </p>
              <p className="text-gray-700 leading-relaxed">
                Na platformu pozivamo majstore koji su ponosni na svoj rad i stavljaju zadovoljstvo klijenata na prvo mjesto. Cilj nam je da se najbolji majstori nađu s najviše klijenata.
              </p>
            </div>
            <div className="space-y-4">
              {[
                { icon: Target, title: "Naš cilj", desc: "Svakom naručitelju pronaći pouzdanog majstora u roku od 24 sata." },
                { icon: Heart, title: "Naše vrijednosti", desc: "Transparentnost, pouzdanost i predanost balkanskim majstorima." },
                { icon: Award, title: "Kvaliteta", desc: "Samo stvarni, provjereni majstori pojavljuju se na platformi." },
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

        {/* Brojke */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { num: "282+", label: "Registriranih majstora" },
            { num: "270+", label: "Pokrivenih gradova" },
            { num: "74+", label: "Struka" },
            { num: "21", label: "Hrvatskih županija" },
          ].map(({ num, label }) => (
            <div key={label} className="bg-white rounded-2xl border border-gray-100 p-6 text-center">
              <div className="text-3xl font-black text-[#f97316] mb-1">{num}</div>
              <div className="text-sm text-gray-500 font-semibold">{label}</div>
            </div>
          ))}
        </div>

        {/* Kako funkcionira */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-12">
          <h2 className="text-2xl font-black text-[#0f1f4a] mb-8">Kako funkcionira?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { step: "1", title: "Pretraživanje", desc: "Odaberite struku i grad, zatim pregledajte dostupne majstore.", color: "#f97316" },
              { step: "2", title: "Kontaktiranje", desc: "Direktno nazovite odabranog majstora ili mu pošaljite email.", color: "#1e3a8a" },
              { step: "3", title: "Obavljanje posla", desc: "Nakon dogovora majstor obavlja posao. Možete ostaviti ocjenu na profilu.", color: "#15803d" },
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
          <h2 className="text-2xl font-black mb-3">I vi ste majstor?</h2>
          <p className="text-blue-200 mb-8 max-w-xl mx-auto">Registrirajte se sada i dosegnite više klijenata! Osnovni oglas je potpuno besplatan.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/objavi-oglas"
              className="inline-block bg-[#f97316] hover:bg-[#ea6c0a] text-white font-black px-8 py-3 rounded-xl transition-all">
              Objavi oglas →
            </Link>
            <Link href="/kontakt"
              className="inline-block bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold px-8 py-3 rounded-xl transition-all">
              Kontaktirajte nas
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
