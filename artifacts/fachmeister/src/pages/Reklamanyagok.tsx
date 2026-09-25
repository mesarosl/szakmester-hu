import { useState } from "react";
import { useSeo } from "@/hooks/useSeo";
import { useSiteConfig } from "@/hooks/useSiteConfig";
import { Download, Eye, Monitor, Smartphone, BarChart3, Mail, CheckCircle, Phone, Send, Shirt, Package, Tag, Palette } from "lucide-react";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

const FORMATS = [
  { name: "Querformatbanner", size: "728 × 90 px", placement: "Seitenanfang und -ende", icon: Monitor, w: 728, h: 90, ratio: 8.08 },
  { name: "Mittleres Rechteck", size: "300 × 250 px", placement: "Seitenleiste, zwischen Inhalten", icon: Monitor, w: 300, h: 250, ratio: 1.2 },
  { name: "Halbseitenformat", size: "300 × 600 px", placement: "Rechte Seitenleiste", icon: Monitor, w: 300, h: 600, ratio: 0.5 },
  { name: "Großflächenbanner", size: "970 × 250 px", placement: "Premium-Platzierung auf der Startseite", icon: Monitor, w: 970, h: 250, ratio: 3.88 },
  { name: "Mobilbanner", size: "320 × 50 px", placement: "Seitenleiste auf Mobilgeräten", icon: Smartphone, w: 320, h: 50, ratio: 6.4 },
  { name: "Vollbildanzeige auf Mobilgeräten", size: "320 × 480 px", placement: "Vollbildanzeige auf Mobilgeräten", icon: Smartphone, w: 320, h: 480, ratio: 0.67 },
  { name: "Pop-up / Einblendung", size: "400 × 300 px", placement: "Schwebende Einblendung", icon: Eye, w: 400, h: 300, ratio: 1.33 },
  { name: "E-Mail-Banner", size: "600 × 200 px", placement: "Newsletter-Kopfzeile", icon: Mail, w: 600, h: 200, ratio: 3 },
];

const PACKAGES = [
  {
    name: "Starter",
    emoji: "🌱",
    impressions: "10.000",
    ctr: "0,8 %",
    price: "99",
    features: ["1 Banner-Position", "Querformat- und Rechteckbanner", "Monatliche Statistik", "E-Mail-Betreuung"],
    color: "#64748b",
    bg: "from-slate-50 to-gray-50",
    ring: "#e2e8f0",
  },
  {
    name: "Business",
    emoji: "⭐",
    impressions: "50.000",
    ctr: "1,2 %",
    price: "349",
    features: ["3 Banner-Positionen", "Alle Formate", "Wöchentliche Statistik", "Telefonische Betreuung", "Kreativberatung"],
    color: "#1e3a8a",
    bg: "from-blue-50 to-indigo-50",
    ring: "#bfdbfe",
    highlighted: true,
  },
  {
    name: "Enterprise",
    emoji: "👑",
    impressions: "200.000",
    ctr: "1,8 %",
    price: "999",
    features: ["Unbegrenzte Positionen", "Alle Formate", "Echtzeitbericht", "Persönlicher Ansprechpartner", "Kreative Umsetzung", "Pop-up-Anzeige"],
    color: "#f97316",
    bg: "from-orange-50 to-amber-50",
    ring: "#fed7aa",
  },
];

const POSITIONS = [
  { name: "Titelbereich der Startseite", visits: "50.000/Tag", cpm: "12,00 €", hot: true },
  { name: "Startseite Mitte", visits: "50.000/Tag", cpm: "8,00 €", hot: false },
  { name: "Seitenleiste der Berufssuche", visits: "12.000/Tag", cpm: "6,00 €", hot: false },
  { name: "Seitenleiste der Jobbörse", visits: "8.000/Tag", cpm: "5,00 €", hot: false },
  { name: "Tipps & Tricks", visits: "5.000/Tag", cpm: "4,00 €", hot: false },
  { name: "Schwebender Pop-up", visits: "50.000/Tag", cpm: "15,00 €", hot: true },
];

const PACKAGE_LABELS: Record<string, string> = {
  Starter: "Einsteiger",
  Business: "Geschäftskunden",
  Enterprise: "Unternehmen",
};

export function Reklamanyagok() {
  useSeo({
    title: "Werbematerialien & Werbeflächen – Werben Sie auf Fachmeister.eu",
    description: "Werben Sie auf Österreichs führendem Fachkräfteportal! Querformat-Banner, Großflächenbanner und Werbeflächen in der Seitenleiste. Täglich 50.000+ Besucher. Firmenkleidung und Werbeartikel.",
    keywords: "Werbefläche, Banner-Werbung, Fachmeister Werbung, Online-Werbung, Arbeitskleidung, Firmenpolo, Werbeartikel",
    canonical: "/reklamanyagok",
  });
  const siteConfig = useSiteConfig();
  const [form, setForm] = useState({ name: "", company: "", phone: "", email: "", message: "" });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    toast.success("Angebotsanfrage gesendet! Wir rufen Sie innerhalb von 24 Stunden zurück.");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ── Hero ── */}
      <div
        className="relative overflow-hidden py-14 px-4"
        style={{ background: "linear-gradient(135deg,#0f1f4a 0%,#1e3a8a 100%)" }}
      >
        <div className="absolute inset-0 opacity-[0.04]"
          style={{ backgroundImage: "radial-gradient(circle, white 1.5px, transparent 1.5px)", backgroundSize: "28px 28px" }} />
        <div className="container mx-auto relative z-10">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 mb-3">
              <BarChart3 className="w-4 h-4 text-[#fbbf24]" />
              <span className="text-[#fbbf24] text-xs font-black uppercase tracking-widest">Für Werbetreibende</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-black text-white mb-3">Werbematerialien</h1>
            <p className="text-blue-200 text-base max-w-2xl mx-auto">
              Erreichen Sie Österreichs aktivstes Fachkräfte-Publikum. Täglich 50.000+ Besucher mit hoher Zielgenauigkeit.
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
            {[
              { icon: <BarChart3 className="w-5 h-5" />, val: "50.000+", label: "Besucher täglich" },
              { icon: <Eye className="w-5 h-5" />, val: "1,4 %", label: "Ø Klickrate (CTR)" },
              { icon: <Monitor className="w-5 h-5" />, val: "8", label: "Banner-Positionen" },
              { icon: <CheckCircle className="w-5 h-5" />, val: "98 %", label: "Kundenzufriedenheit" },
            ].map((s) => (
              <div key={s.label} className="bg-white/10 border border-white/20 rounded-2xl p-4 text-center">
                <div className="flex justify-center mb-1 text-[#fbbf24]">{s.icon}</div>
                <div className="font-black text-2xl text-white">{s.val}</div>
                <div className="text-xs text-blue-300">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 flex flex-col gap-14">

        {/* ── Banner formats with visual preview ── */}
        <div>
          <h2 className="text-2xl font-black text-[#0f1f4a] mb-2">Akzeptierte Formate</h2>
          <p className="text-gray-500 text-sm mb-6">Klicken Sie auf ein Format, um eine maßstabsgetreue Vorschau zu sehen</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {FORMATS.map((fmt) => {
              const Icon = fmt.icon;
              const previewW = Math.min(160, Math.max(40, fmt.w / 5));
              const previewH = Math.min(80, Math.max(20, fmt.h / 5));
              return (
                <div key={fmt.name} className="bg-white rounded-2xl border p-5 shadow-sm hover:shadow-md transition-all group">
                  <div className="flex justify-center mb-4">
                    {/* Visual size preview */}
                    <div
                      className="border-2 border-dashed border-[#1e3a8a]/30 bg-blue-50 rounded-lg flex items-center justify-center text-[10px] font-bold text-[#1e3a8a]/60 transition-colors group-hover:border-[#f97316]/40 group-hover:bg-orange-50 group-hover:text-[#f97316]/60"
                      style={{ width: previewW, height: previewH, minWidth: 40, minHeight: 20 }}
                    >
                      {fmt.size}
                    </div>
                  </div>
                  <Icon className="w-5 h-5 text-[#f97316] mb-2" />
                  <h3 className="font-black text-gray-900 mb-1 text-sm">{fmt.name}</h3>
                  <div className="text-xs font-mono text-[#1e3a8a] bg-blue-50 px-2 py-1 rounded mb-1.5 inline-block">{fmt.size}</div>
                  <p className="text-xs text-gray-500">{fmt.placement}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── Available positions ── */}
        <div>
          <h2 className="text-2xl font-black text-[#0f1f4a] mb-2">Verfügbare Werbepositionen</h2>
          <p className="text-gray-500 text-sm mb-6">Preise auf CPM-Basis (1.000 Einblendungen)</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {POSITIONS.map((pos) => (
              <div
                key={pos.name}
                className={`bg-white rounded-2xl border p-5 shadow-sm relative ${pos.hot ? "ring-2 ring-[#f97316]" : ""}`}
              >
                {pos.hot && (
                  <div className="absolute -top-3 left-4 bg-[#f97316] text-white text-[10px] font-black px-3 py-0.5 rounded-full uppercase">
                    🔥 Beliebteste
                  </div>
                )}
                <h3 className="font-black text-gray-900 mb-2">{pos.name}</h3>
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Besucher</span>
                    <span className="font-bold text-[#1e3a8a]">{pos.visits}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">CPM-Preis</span>
                    <span className="font-black text-[#f97316]">{pos.cpm}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Pricing packages ── */}
        <div>
          <h2 className="text-2xl font-black text-[#0f1f4a] mb-2">Werbepakete</h2>
          <p className="text-gray-500 text-sm mb-6">Jedes Paket enthält Kreativberatung und einen monatlichen Bericht!</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PACKAGES.map((pkg) => (
              <div
                key={pkg.name}
                className={`rounded-3xl overflow-hidden flex flex-col transition-transform hover:-translate-y-1 duration-300 ${
                  pkg.highlighted ? "shadow-2xl" : "shadow-md"
                }`}
                style={{ border: `2px solid ${pkg.ring}` }}
              >
                {pkg.highlighted && (
                  <div className="bg-[#1e3a8a] text-white text-center text-[11px] font-black py-1.5 uppercase tracking-widest">
                    ⭐ Beliebteste
                  </div>
                )}
                <div
                  className={`bg-gradient-to-br ${pkg.bg} px-6 py-5`}
                >
                  <div className="text-3xl mb-2">{pkg.emoji}</div>
                  <h3 className="text-xl font-black mb-0.5" style={{ color: pkg.color }}>{PACKAGE_LABELS[pkg.name]}</h3>
                  <div className="flex items-end gap-1 mt-2">
                    <span className="text-3xl font-black text-gray-900">{pkg.price}</span>
                    <span className="text-gray-500 text-sm mb-1">€/Monat</span>
                  </div>
                  <div className="text-sm font-bold text-gray-600 mt-1">{pkg.impressions} Einblendungen</div>
                </div>
                <div className="bg-white flex-1 px-6 py-5">
                  <ul className="space-y-2.5 mb-5">
                    {pkg.features.map((f) => (
                      <li key={f} className="flex items-center gap-2 text-sm">
                        <CheckCircle className="w-4 h-4 shrink-0" style={{ color: pkg.color }} />
                        <span className="text-gray-700">{f}</span>
                      </li>
                    ))}
                  </ul>
                  <button
                    onClick={() => document.getElementById("contact-form")?.scrollIntoView({ behavior: "smooth" })}
                    className="w-full py-3 rounded-xl font-black text-sm transition-all text-white hover:brightness-110"
                    style={{ background: pkg.color }}
                  >
                    Angebot anfordern →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Branded workwear & promo items ── */}
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Shirt className="w-6 h-6 text-[#f97316]" />
            <h2 className="text-2xl font-black text-[#0f1f4a]">Firmenkleidung & Werbeartikel</h2>
          </div>
          <p className="text-gray-500 text-sm mb-6">
            Arbeitskleidung und Werbeartikel mit Fachmeister.eu-Logo oder eigenem Firmenbranding — über unsere zuverlässigen Partner zu günstigen Großhandelspreisen.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                icon: Shirt,
                name: "Poloshirt",
                desc: "100 % Baumwolle oder Piqué-Stoff, mit besticktem oder bedrucktem Logo. Mindestbestellung: 10 Stück. Verfügbar in Weiß, Marineblau, Schwarz und Grau — individuelle Firmenfarben ab 50 Stück.",
                price: "ab 29,90 €/Stk.",
                from: "ab 10 Stück",
                badge: "Beliebteste",
                badgeColor: "#f97316",
              },
              {
                icon: Package,
                name: "Softshell-Jacke",
                desc: "Ideal für Außenarbeiten: 3-lagige Softshell-Jacke mit Brust- und Schulterdruck. Wasserabweisende Beschichtung, Reißverschluss-Innentasche. Name und Telefonnummer möglich.",
                price: "ab 69,90 €/Stk.",
                from: "ab 5 Stück",
                badge: null,
                badgeColor: "#1e3a8a",
              },
              {
                icon: Tag,
                name: "Selbstklebende Aufkleber",
                desc: "UV-beständige Außenaufkleber mit Firmenname, Telefonnummer und QR-Code, der direkt zum Fachmeister.eu-Profil führt. Für Transporter, Werkzeugkiste oder Eingangstür.",
                price: "ab 2,90 €/Stk.",
                from: "ab 50 Stück",
                badge: null,
                badgeColor: "#059669",
              },
              {
                icon: Palette,
                name: "Streuartikel-Paket",
                desc: "Kombinationspaket aus Visitenkarte + A5-Flyer + Kugelschreiber. Alle drei im einheitlichen Design mit Fachmeister.eu-QR-Code. Schnelle Lieferzeit: 5–7 Werktage.",
                price: "ab 129,00 €",
                from: "1 Paket / 100 Stück",
                badge: "Aktion",
                badgeColor: "#7c3aed",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.name} className="bg-white rounded-2xl border shadow-sm hover:shadow-md transition-all flex flex-col relative overflow-hidden">
                  {item.badge && (
                    <div
                      className="absolute top-3 right-3 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase"
                      style={{ background: item.badgeColor }}
                    >
                      {item.badge}
                    </div>
                  )}
                  <div className="p-5 flex-1">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center mb-3"
                      style={{ background: `${item.badgeColor}15` }}
                    >
                      <Icon className="w-5 h-5" style={{ color: item.badgeColor }} strokeWidth={1.8} />
                    </div>
                    <h3 className="font-black text-gray-900 mb-2 text-sm leading-snug">{item.name}</h3>
                    <p className="text-gray-500 text-xs leading-relaxed">{item.desc}</p>
                  </div>
                  <div className="border-t px-5 py-3 flex items-center justify-between bg-gray-50">
                    <div>
                      <div className="font-black text-base" style={{ color: item.badgeColor }}>{item.price}</div>
                      <div className="text-[10px] text-gray-400">{item.from}</div>
                    </div>
                    <button
                      onClick={() => document.getElementById("contact-form")?.scrollIntoView({ behavior: "smooth" })}
                      className="text-xs font-black px-3 py-1.5 rounded-lg text-white transition-all hover:brightness-110"
                      style={{ background: item.badgeColor }}
                    >
                      Angebot anfordern
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Note */}
          <div className="mt-4 flex items-start gap-2 bg-blue-50 border border-blue-100 rounded-xl px-4 py-3 text-sm text-[#1e3a8a]">
            <CheckCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#1e3a8a]" />
            <span>
              <strong>Auch mit eigenem Branding bestellbar!</strong> Wenn Sie bereits ein Logo und ein Firmendesign haben, senden Sie es per E-Mail — unser Partner erstellt Ihnen innerhalb von 48 Stunden ein individuelles Angebot.
            </span>
          </div>
        </div>

        {/* ── Contact + Media card ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="contact-form">
          {/* Contact form */}
          <div className="bg-white rounded-3xl border p-7 shadow-sm">
            <h3 className="text-xl font-black text-[#0f1f4a] mb-1">Angebot anfordern</h3>
            <p className="text-gray-500 text-sm mb-5">Füllen Sie das Formular aus — wir rufen Sie innerhalb von 24 Stunden zurück!</p>
            {sent ? (
              <div className="text-center py-8">
                <div className="text-5xl mb-3">✅</div>
                <h4 className="font-black text-green-700 text-lg">Angebotsanfrage gesendet!</h4>
                <p className="text-gray-500 text-sm mt-1">Wir rufen Sie innerhalb von 24 Stunden zurück.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-gray-700 mb-1 block">Ihr Name</label>
                    <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Max Mustermann" required />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-700 mb-1 block">Firmenname</label>
                    <Input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="Musterfirma GmbH" />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700 mb-1 block">Telefonnummer <span className="text-red-400">*</span></label>
                  <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+43 650 123 4567" required />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700 mb-1 block">E-Mail</label>
                  <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="anfrage@firma.at" />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700 mb-1 block">Nachricht / Paket-Interesse</label>
                  <textarea
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="z. B. Ich interessiere mich für das Geschäftskundenpaket oder ein Banner auf der Startseite ..."
                    className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring min-h-[80px]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3 bg-[#f97316] hover:bg-[#ea6c0a] text-white font-black rounded-xl transition-all flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" /> Angebot anfordern
                </button>
              </form>
            )}
          </div>

          {/* Media card + direct contact */}
          <div className="flex flex-col gap-4">
            <div
              className="rounded-3xl p-7 text-white flex-1"
              style={{ background: "linear-gradient(135deg,#0f1f4a,#1e3a8a)" }}
            >
              <div className="text-4xl mb-4">📄</div>
              <h3 className="text-xl font-black mb-2">Mediadaten herunterladen!</h3>
              <p className="text-blue-200 text-sm leading-relaxed mb-5">
                Detaillierte Werbespezifikationen, Ausrichtungsmöglichkeiten, vollständige Preisliste und kreative Richtlinien an einem Ort. Im PDF-Format.
              </p>
              <button className="flex items-center gap-2 bg-[#f97316] hover:bg-[#ea6c0a] text-white font-black px-6 py-3 rounded-xl transition-all">
                <Download className="w-4 h-4" /> Mediadaten herunterladen (PDF)
              </button>
            </div>
            <div className="bg-white rounded-2xl border p-5 shadow-sm">
              <h4 className="font-black text-[#0f1f4a] mb-3 text-sm">Direkter Kontakt</h4>
              {[
                { icon: <Phone className="w-4 h-4" />, label: "Telefon", val: siteConfig.phone },
                { icon: <Mail className="w-4 h-4" />, label: "E-Mail (Werbung)", val: siteConfig.insuranceEmail },
              ].map((c) => (
                <div key={c.label} className="flex items-center gap-3 py-2 border-b last:border-b-0">
                  <div className="w-8 h-8 rounded-lg bg-[#f97316]/10 text-[#f97316] flex items-center justify-center">{c.icon}</div>
                  <div>
                    <div className="text-xs text-gray-400">{c.label}</div>
                    <div className="font-bold text-sm text-gray-800">{c.val}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
