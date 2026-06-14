import { useState } from "react";
import { useSeo } from "@/hooks/useSeo";
import { CheckCircle, Star, Zap, Shield, Users, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

const PLANS = [
  {
    name: "Alap",
    price: "Ingyenes",
    period: "",
    color: "border-gray-200",
    headerColor: "bg-gray-50",
    features: ["Profil a listán", "5 fénykép", "Elérhetőség megadása", "Kategória szerinti megjelenés"],
    cta: "Ingyenes regisztráció",
    highlighted: false,
  },
  {
    name: "Prémium",
    price: "4 900 Ft",
    period: "/ hó",
    color: "border-[#f97316]",
    headerColor: "bg-gradient-to-br from-[#f97316] to-[#ea580c]",
    features: ["Kiemelés a keresőben", "Korlátlan fotók", "Videó bemutató", "Top 6 megjelenés lehetősége", "Értékelési rendszer", "Prioritás ügyfélszolgálat"],
    cta: "Prémium megrendelése",
    highlighted: true,
  },
  {
    name: "Business",
    price: "12 900 Ft",
    period: "/ hó",
    color: "border-[#1e3a8a]",
    headerColor: "bg-gradient-to-br from-[#1e3a8a] to-[#1e40af]",
    features: ["Minden Prémium előny", "Banner hirdetés", "Munkabörze prioritás", "Havi statisztikai riport", "Dedikált account manager", "Versenytárs elemzés"],
    cta: "Business megrendelése",
    highlighted: false,
  },
];

export function HirdetesFeladasa() {
  useSeo({
    title: "Hirdetés feladása – Adja fel munkahirdetését ingyenesen",
    description: "Adja fel munkahirdetését a Szakmester.hu munkabörze portálján. Több ezer szakember látja ajánlatát. Gyors, egyszerű, ingyenes hirdetésfeladás.",
    keywords: "munkahirdetés feladás, szakember hirdetés, felújítás hirdetés, munka feladás, szakmunkás keresés",
    canonical: "/hirdetes-feladasa",
  });
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({ name: "", company: "", phone: "", email: "", category: "", message: "" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.phone || !form.email) {
      toast.error("Kérjük töltse ki a kötelező mezőket!");
      return;
    }
    setSubmitted(true);
    toast.success("Sikeres küldés! 24 órán belül visszahívjuk.");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-br from-[#1e3a8a] to-[#1e40af] text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-black mb-4">Hirdetés feladása</h1>
          <p className="text-blue-200 text-lg max-w-2xl mx-auto">
            Regisztráljon szakmesterként vagy adja fel munkahirdetését – egyszerűen, gyorsan, hatékonyan!
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-12">
          {[
            { icon: Users, label: "Aktív felhasználó", value: "50 000+" },
            { icon: TrendingUp, label: "Havi megtekintés", value: "200 000+" },
            { icon: Star, label: "Értékelés átlag", value: "4.8 / 5" },
            { icon: Shield, label: "Ellenőrzött mester", value: "100%" },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="bg-white rounded-xl p-5 text-center shadow-sm border">
              <Icon className="w-8 h-8 text-[#f97316] mx-auto mb-2" />
              <div className="text-2xl font-black text-[#1e3a8a]">{value}</div>
              <div className="text-sm text-gray-500 mt-1">{label}</div>
            </div>
          ))}
        </div>

        <h2 className="text-2xl font-black text-center text-[#1e3a8a] mb-8">Válasszon csomagot</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-14">
          {PLANS.map((plan) => (
            <div
              key={plan.name}
              className={`rounded-2xl border-2 overflow-hidden shadow-sm hover:shadow-lg transition-all ${plan.color} ${plan.highlighted ? "scale-105 shadow-xl" : ""}`}
            >
              <div className={`${plan.headerColor} text-white p-6 ${!plan.highlighted ? "text-gray-800" : ""}`}>
                {plan.highlighted && (
                  <div className="flex items-center gap-1 text-xs font-bold uppercase tracking-widest mb-3">
                    <Zap className="w-3.5 h-3.5" /> Legnépszerűbb
                  </div>
                )}
                <h3 className={`text-2xl font-black mb-1 ${!plan.highlighted ? "text-gray-800" : ""}`}>{plan.name}</h3>
                <div className={`text-3xl font-black ${!plan.highlighted ? "text-[#1e3a8a]" : ""}`}>
                  {plan.price}
                  <span className="text-base font-normal opacity-80">{plan.period}</span>
                </div>
              </div>
              <div className="p-6 bg-white">
                <ul className="space-y-3 mb-6">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-gray-700">
                      <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Button
                  className={`w-full font-bold h-12 ${plan.highlighted ? "bg-[#f97316] hover:bg-[#ea580c] text-white" : "bg-[#1e3a8a] hover:bg-[#1e40af] text-white"}`}
                >
                  {plan.cta}
                </Button>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl shadow-sm border p-8 max-w-2xl mx-auto">
          <h2 className="text-2xl font-black text-[#1e3a8a] mb-2 text-center">Kapcsolatfelvétel</h2>
          <p className="text-gray-500 text-sm text-center mb-6">Töltse ki az alábbi űrlapot és 24 órán belül visszahívjuk!</p>

          {submitted ? (
            <div className="text-center py-8">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-800 mb-2">Köszönjük az érdeklődést!</h3>
              <p className="text-gray-500">Kollegánk hamarosan felveszi Önnel a kapcsolatot.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-1 block">Teljes név *</label>
                  <Input value={form.name} onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Kovács János" />
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-1 block">Cégnév</label>
                  <Input value={form.company} onChange={(e) => setForm(f => ({ ...f, company: e.target.value }))} placeholder="Kovács Kft." />
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-1 block">Telefonszám *</label>
                  <Input value={form.phone} onChange={(e) => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="0630 654 7123" />
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-1 block">Email *</label>
                  <Input type="email" value={form.email} onChange={(e) => setForm(f => ({ ...f, email: e.target.value }))} placeholder="kovacs@email.hu" />
                </div>
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-1 block">Szakma / kategória</label>
                <Input value={form.category} onChange={(e) => setForm(f => ({ ...f, category: e.target.value }))} placeholder="pl. Villanyszerelő" />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-1 block">Üzenet</label>
                <Textarea value={form.message} onChange={(e) => setForm(f => ({ ...f, message: e.target.value }))} placeholder="Kérdése, megjegyzése..." rows={3} />
              </div>
              <Button type="submit" className="w-full bg-[#f97316] hover:bg-[#ea580c] text-white font-bold h-12 text-base">
                Küldés – visszahívást kérek!
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
