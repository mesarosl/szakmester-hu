import { useState } from "react";
import { useSeo } from "@/hooks/useSeo";
import { CheckCircle, Star, Zap, Shield, Users, TrendingUp, Search, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { CATEGORY_GROUPS } from "@/lib/categories";
import { getTopAdKeywords, getAllAdKeywords } from "@/lib/seoKeywords";

const PLANS = [
  {
    name: "Basis",
    price: "Kostenlos",
    period: "",
    color: "border-gray-200",
    headerColor: "bg-gray-50",
    features: ["Profil in der Liste", "5 Fotos", "Kontaktangaben", "Erscheinen nach Kategorie"],
    cta: "Kostenlos registrieren",
    highlighted: false,
  },
  {
    name: "Premium",
    price: "€ 4,90",
    period: "/ Monat",
    color: "border-[#f97316]",
    headerColor: "bg-gradient-to-br from-[#f97316] to-[#ea580c]",
    features: ["Hervorhebung in der Suche", "Unbegrenzte Fotos", "Video-Vorstellung", "Top-6-Platzierung möglich", "Bewertungssystem", "Prioritäts-Support"],
    cta: "Premium bestellen",
    highlighted: true,
  },
  {
    name: "Business",
    price: "€ 12,90",
    period: "/ Monat",
    color: "border-[#1e3a8a]",
    headerColor: "bg-gradient-to-br from-[#1e3a8a] to-[#1e40af]",
    features: ["Alle Premium-Vorteile", "Banner-Werbung", "Stellenbörse Priorität", "Monatlicher Statistikbericht", "Dedizierter Account Manager", "Wettbewerbsanalyse"],
    cta: "Business bestellen",
    highlighted: false,
  },
];

export function HirdetesFeladasa() {
  useSeo({
    title: "Inserat aufgeben – Stelleninserat kostenlos aufgeben | fachmeister.eu",
    description: "Geben Sie Ihr Stelleninserat auf dem fachmeister.eu Jobbörsenportal auf. Tausende Fachkräfte sehen Ihr Angebot. Schnell, einfach, kostenlos inserieren.",
    keywords: "Inserat aufgeben, Fachkraft inserieren, Renovierung Inserat, Auftrag aufgeben, Fachkraft suchen, 74 Berufs-Kategorien",
    canonical: "/hirdetes-feladasa",
  });

  const [submitted, setSubmitted] = useState(false);
  const [showAllKw, setShowAllKw] = useState(false);
  const [form, setForm] = useState({
    name: "",
    company: "",
    phone: "",
    email: "",
    categorySlug: "",
    categoryLabel: "",
    message: "",
  });

  const topKeywords = form.categorySlug ? getTopAdKeywords(form.categorySlug) : [];
  const allKeywords = form.categorySlug ? getAllAdKeywords(form.categorySlug) : [];
  const displayedKeywords = showAllKw ? allKeywords : topKeywords;

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const slug = e.target.value;
    const label = e.target.options[e.target.selectedIndex].text;
    setForm((f) => ({ ...f, categorySlug: slug, categoryLabel: label }));
    setShowAllKw(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.phone || !form.email) {
      toast.error("Bitte füllen Sie alle Pflichtfelder aus!");
      return;
    }
    setSubmitted(true);
    toast.success("Erfolgreich gesendet! Wir rufen Sie innerhalb von 24 Stunden zurück.");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-br from-[#1e3a8a] to-[#1e40af] text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-black mb-4">Inserat aufgeben</h1>
          <p className="text-blue-200 text-lg max-w-2xl mx-auto">
            Als Fachmeister registrieren oder Ihr Stelleninserat aufgeben – einfach, schnell und effektiv!
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        {/* Statistiken */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
          {[
            { icon: Users, label: "Aktive Nutzer", value: "50.000+" },
            { icon: TrendingUp, label: "Aufrufe pro Monat", value: "200.000+" },
            { icon: Star, label: "Bewertungs-Durchschnitt", value: "4,8 / 5" },
            { icon: Shield, label: "Geprüfte Meister", value: "100%" },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="bg-white rounded-xl p-5 text-center shadow-sm border">
              <Icon className="w-8 h-8 text-[#f97316] mx-auto mb-2" />
              <div className="text-2xl font-black text-[#1e3a8a]">{value}</div>
              <div className="text-sm text-gray-500 mt-1">{label}</div>
            </div>
          ))}
        </div>

        {/* Pakete */}
        <h2 className="text-2xl font-black text-center text-[#1e3a8a] mb-8">Paket wählen</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-14">
          {PLANS.map((plan) => (
            <div
              key={plan.name}
              className={`rounded-2xl border-2 overflow-hidden shadow-sm hover:shadow-lg transition-all ${plan.color} ${plan.highlighted ? "scale-105 shadow-xl" : ""}`}
            >
              <div className={`${plan.headerColor} text-white p-6 ${!plan.highlighted ? "text-gray-800" : ""}`}>
                {plan.highlighted && (
                  <div className="flex items-center gap-1 text-xs font-bold uppercase tracking-widest mb-3">
                    <Zap className="w-3.5 h-3.5" /> Beliebtestes Paket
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

        {/* Kontaktformular + SEO-Keyword-Vorschau */}
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border p-8">
            <h2 className="text-2xl font-black text-[#1e3a8a] mb-2 text-center">Kontaktaufnahme</h2>
            <p className="text-gray-500 text-sm text-center mb-6">Füllen Sie das Formular aus und wir rufen Sie innerhalb von 24 Stunden zurück!</p>

            {submitted ? (
              <div className="text-center py-8">
                <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-800 mb-2">Vielen Dank für Ihr Interesse!</h3>
                <p className="text-gray-500">Unser Team wird sich in Kürze bei Ihnen melden.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-1 block">Vollständiger Name *</label>
                    <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Johann Kovacs" />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-1 block">Firmenname</label>
                    <Input value={form.company} onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))} placeholder="Kovacs GmbH" />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-1 block">Telefonnummer *</label>
                    <Input value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} placeholder="0660 654 7123" />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-1 block">E-Mail *</label>
                    <Input type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} placeholder="kovacs@email.at" />
                  </div>
                </div>

                {/* Kategorie-Dropdown — gruppiert */}
                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-1 block">Beruf / Kategorie</label>
                  <select
                    value={form.categorySlug}
                    onChange={handleCategoryChange}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:border-transparent"
                  >
                    <option value="">— Beruf wählen —</option>
                    {CATEGORY_GROUPS.map((group) => (
                      <optgroup key={group.id} label={`${group.emoji} ${group.label}`}>
                        {group.items.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.emoji} {cat.label}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-1 block">Nachricht</label>
                  <Textarea
                    value={form.message}
                    onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                    placeholder="Ihre Fragen oder Anmerkungen..."
                    rows={3}
                  />
                </div>
                <Button type="submit" className="w-full bg-[#f97316] hover:bg-[#ea580c] text-white font-bold h-12 text-base">
                  Absenden – Rückruf anfordern!
                </Button>
              </form>
            )}
          </div>

          {/* Google Ads Keyword-Vorschau-Panel */}
          {form.categorySlug && topKeywords.length > 0 && (
            <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
              <div className="bg-gradient-to-r from-[#0f1f4a] to-[#1e3a8a] px-6 py-4 flex items-center gap-3">
                <div className="bg-white/20 rounded-lg p-2">
                  <Search className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="text-white font-black text-base">Google Ads Keyword-Vorschau</div>
                  <div className="text-blue-200 text-xs">
                    Bei diesen Suchanfragen wird Ihr Inserat angezeigt · {form.categoryLabel}
                  </div>
                </div>
                <div className="ml-auto bg-[#f97316] text-white text-xs font-bold px-3 py-1 rounded-full">
                  {allKeywords.length} Keywords
                </div>
              </div>

              <div className="p-6">
                <div className="flex flex-wrap gap-2 mb-4">
                  {displayedKeywords.map((kw) => (
                    <span
                      key={kw}
                      className="inline-flex items-center gap-1 bg-blue-50 border border-blue-200 text-[#1e3a8a] text-xs font-semibold px-3 py-1.5 rounded-full"
                    >
                      <Tag className="w-3 h-3 shrink-0" />
                      {kw}
                    </span>
                  ))}
                </div>

                {allKeywords.length > topKeywords.length && (
                  <button
                    type="button"
                    onClick={() => setShowAllKw((v) => !v)}
                    className="text-sm text-[#1e3a8a] font-semibold hover:underline"
                  >
                    {showAllKw
                      ? "▲ Weniger anzeigen"
                      : `▼ Alle ${allKeywords.length} Keywords anzeigen`}
                  </button>
                )}

                <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { label: "Anzahl Keywords", value: `${allKeywords.length} Stk.`, color: "text-[#1e3a8a]" },
                    { label: "Abgedeckte Suchanfragen", value: "Monatl. 1.000–50.000", color: "text-green-600" },
                    { label: "SEO-Aktualisierung", value: "Automatisch", color: "text-[#f97316]" },
                  ].map(({ label, value, color }) => (
                    <div key={label} className="bg-gray-50 rounded-xl p-3 text-center">
                      <div className={`text-lg font-black ${color}`}>{value}</div>
                      <div className="text-xs text-gray-500 mt-0.5">{label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Noch keine Kategorie gewählt — Teaser */}
          {!form.categorySlug && (
            <div className="bg-gradient-to-r from-blue-50 to-orange-50 border border-blue-100 rounded-2xl p-6 flex items-start gap-4">
              <div className="bg-[#f97316] rounded-xl p-3 shrink-0">
                <Search className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="font-black text-[#1e3a8a] text-base mb-1">Google Ads Keyword-Vorschau</div>
                <p className="text-sm text-gray-600">
                  Wählen Sie oben einen Beruf aus dem Dropdown, und wir zeigen Ihnen sofort, bei welchen Google-Suchanfragen
                  Ihr Inserat erscheinen wird — mit <strong>20–25 gezielten Keywords</strong> pro Beruf.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {["Installateur Rohrverstopfung Reparatur", "Rohrverstopfung sofort", "Elektrofehler beheben", "Maler Angebot Wien"].map((ex) => (
                    <span key={ex} className="text-xs bg-white border border-blue-200 text-[#1e3a8a] px-2.5 py-1 rounded-full font-medium">
                      🔍 {ex}
                    </span>
                  ))}
                  <span className="text-xs text-gray-400 px-2 py-1">… und viele mehr</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
