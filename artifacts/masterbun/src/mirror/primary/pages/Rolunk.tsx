import { useSeo } from "@/mirror/primary/hooks/useSeo";
import { useGetSzakmesterStats } from "@workspace/api-client-react";
import { Link } from "wouter";
import { ChevronRight, Users, Target, Heart, Award } from "lucide-react";

export function Rolunk({ paused = false }: { paused?: boolean } = {}) {
  const { data: stats } = useGetSzakmesterStats();

  useSeo({
    title: "Rólunk | Szakmester.hu",
    description: "Ismerje meg a Szakmester.hu csapatát és küldetését. Magyarország megbízható szakember-kereső platformja.",
    canonical: "/rolunk",
  });
  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-[#0f1f4a] text-white py-16">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2 text-sm text-blue-300 mb-3">
            <Link href="/" className="hover:text-white">Főoldal</Link>
            <ChevronRight className="w-4 h-4" />
            <span>Rólunk</span>
          </div>
          <div className="flex items-center gap-3 mb-4">
            <Users className="w-8 h-8 text-[#f97316]" />
            <h1 className="text-3xl md:text-4xl font-black">Rólunk</h1>
          </div>
          <p className="text-blue-200 text-lg max-w-2xl">Magyarország legjobb szakember-kereső platformja — villanyszerelőtől a kőművestig, minden szakma egy helyen.</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 max-w-5xl space-y-12">
        {paused && <p role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-900">
          A nyilvános regisztráció és hirdetésfeladás átmenetileg szünetel. A bemutató és a működés leírása továbbra is elérhető.
        </p>}

        {/* Küldetés */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-12">
          <h2 className="text-2xl font-black text-[#0f1f4a] mb-6">Küldetésünk</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <p className="text-gray-700 leading-relaxed mb-4">
                A <strong>Szakmester.hu</strong> azért jött létre, hogy megkönnyítse a megrendelők és helyi szakemberek találkozását Magyarországon. Hisszük, hogy mindenki megérdemli a megbízható, minőségi szakember elérhetőségét.
              </p>
              <p className="text-gray-700 leading-relaxed">
                Platformunkra olyan szakembereket várunk, akik büszkék a munkájukra, és ügyfeleik elégedettségét szem előtt tartják. Célunk, hogy a legjobb szakemberek megtalálják a legtöbb ügyfelet.
              </p>
            </div>
            <div className="space-y-4">
              {[
                { icon: Target, title: "Célunk", desc: "Minden megrendelőnek megbízható szakembert találni 24 órán belül." },
                { icon: Heart, title: "Értékeink", desc: "Átláthatóság, megbízhatóság és a magyar szakma iránti elkötelezettség." },
                { icon: Award, title: "Minőség", desc: "Csak valódi, ellenőrzött szakemberek jelennek meg a platformon." },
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

        {/* Valós, API-ból érkező platformadatok */}
        {stats ? (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[
              { num: stats.totalMasters, label: "Regisztrált szakmester" },
              { num: stats.totalJobs, label: "Kiadott munka" },
              { num: stats.totalViews, label: "Profilmegtekintés" },
              { num: stats.totalCategories, label: "Szakmakategória" },
              { num: stats.totalCities, label: "Lefedett település" },
            ].map(({ num, label }) => (
              <div key={label} className="bg-white rounded-2xl border border-gray-100 p-6 text-center">
                <div className="text-3xl font-black text-[#f97316] mb-1">
                  {num?.toLocaleString("hu-HU") ?? "—"}
                </div>
                <div className="text-sm text-gray-500 font-semibold">{label}</div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-sm text-gray-500" role="status">
            A platform statisztikái jelenleg nem érhetők el.
          </p>
        )}

        {/* Hogyan működik */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-12">
          <h2 className="text-2xl font-black text-[#0f1f4a] mb-8">Hogyan működik?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { step: "1", title: "Keresés", desc: "Válasszon szakmát és helyszínt, majd böngésszen az elérhető szakemberek között.", color: "#f97316" },
              { step: "2", title: "Kapcsolatfelvétel", desc: "Közvetlenül hívja fel a kiválasztott szakembert telefonon vagy írjon emailt.", color: "#1e3a8a" },
              { step: "3", title: "Munka elvégzése", desc: "A megállapodás után a szakember elvégzi a munkát. Értékelést hagyhat a profiljukon.", color: "#15803d" },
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
          <h2 className="text-2xl font-black mb-3">Ön is szakmester?</h2>
          <p className="text-blue-200 mb-8 max-w-xl mx-auto">{paused
            ? "Ismerje meg a hirdetési és regisztrációs lehetőségeket. A tájékoztatók megnyithatók, az adatküldés jelenleg szünetel."
            : "Regisztráljon most és érjen el több ügyfelet! Az alap hirdetés teljesen ingyenes."}</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/hirdetes-feladasa"
              className="inline-block bg-[#f97316] hover:bg-[#ea6c0a] text-white font-black px-8 py-3 rounded-xl transition-all">
              Hirdetés feladása →
            </Link>
            <Link href="/kontakt"
              className="inline-block bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold px-8 py-3 rounded-xl transition-all">
              Kapcsolatfelvétel
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
