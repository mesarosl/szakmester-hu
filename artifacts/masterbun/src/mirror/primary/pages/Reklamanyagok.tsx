import { useState } from "react";
import { useSeo } from "@/mirror/primary/hooks/useSeo";
import { useSiteConfig } from "@/mirror/primary/hooks/useSiteConfig";
import { Download, Eye, Monitor, Smartphone, BarChart3, Mail, CheckCircle, Phone, Send, Shirt, Package, Tag, Palette } from "lucide-react";
import { Input } from "@/mirror/primary/components/ui/input";
import { toast } from "sonner";

const FORMATS = [
  { name: "Leaderboard Banner", size: "728 × 90 px", placement: "Oldalak teteje és alja", icon: Monitor, w: 728, h: 90, ratio: 8.08 },
  { name: "Medium Rectangle", size: "300 × 250 px", placement: "Oldalsáv, tartalom közt", icon: Monitor, w: 300, h: 250, ratio: 1.2 },
  { name: "Half Page", size: "300 × 600 px", placement: "Jobb oldalsáv", icon: Monitor, w: 300, h: 600, ratio: 0.5 },
  { name: "Billboard", size: "970 × 250 px", placement: "Főoldal prémium pozíció", icon: Monitor, w: 970, h: 250, ratio: 3.88 },
  { name: "Mobil Banner", size: "320 × 50 px", placement: "Mobil oldalsáv", icon: Smartphone, w: 320, h: 50, ratio: 6.4 },
  { name: "Mobil Interstitial", size: "320 × 480 px", placement: "Mobil teljes képernyő", icon: Smartphone, w: 320, h: 480, ratio: 0.67 },
  { name: "Pop-up / Overlay", size: "400 × 300 px", placement: "Lebegő sétáló hirdetés", icon: Eye, w: 400, h: 300, ratio: 1.33 },
  { name: "Email Banner", size: "600 × 200 px", placement: "Hírlevél fejléc", icon: Mail, w: 600, h: 200, ratio: 3 },
];

const PACKAGES = [
  {
    name: "Starter",
    emoji: "🌱",
    impressions: "10 000",
    ctr: "0.8%",
    price: "9 900",
    features: ["1 banner pozíció", "Leaderboard + Rectangle", "Havi statisztika", "E-mail support"],
    color: "#64748b",
    bg: "from-slate-50 to-gray-50",
    ring: "#e2e8f0",
  },
  {
    name: "Business",
    emoji: "⭐",
    impressions: "50 000",
    ctr: "1.2%",
    price: "34 900",
    features: ["3 banner pozíció", "Minden formátum", "Heti statisztika", "Telefonos support", "Kreatív tanácsadás"],
    color: "#1e3a8a",
    bg: "from-blue-50 to-indigo-50",
    ring: "#bfdbfe",
    highlighted: true,
  },
  {
    name: "Enterprise",
    emoji: "👑",
    impressions: "200 000",
    ctr: "1.8%",
    price: "99 900",
    features: ["Korlátlan pozíció", "Minden formátum", "Valós idejű riport", "Dedikált account", "Kreatív kivitelezés", "Pop-up hirdetés"],
    color: "#f97316",
    bg: "from-orange-50 to-amber-50",
    ring: "#fed7aa",
  },
];

const POSITIONS = [
  { name: "Főoldal hero", visits: "50 000/nap", cpm: "1 200 Ft", hot: true },
  { name: "Főoldal közép", visits: "50 000/nap", cpm: "800 Ft", hot: false },
  { name: "Szakmakereső oldalsáv", visits: "12 000/nap", cpm: "600 Ft", hot: false },
  { name: "Munkabörze oldalsáv", visits: "8 000/nap", cpm: "500 Ft", hot: false },
  { name: "Tippek & Trükkök", visits: "5 000/nap", cpm: "400 Ft", hot: false },
  { name: "Lebegő pop-up", visits: "50 000/nap", cpm: "1 500 Ft", hot: true },
];

export function Reklamanyagok() {
  useSeo({
    title: "Reklámanyagok & Hirdetési felületek – Hirdessen a Szakmester.hu-n",
    description: "Hirdessen Magyarország vezető szakember-kereső portálján! Leaderboard, billboard, sidebar hirdetési felületek. Napi 50.000+ látogató. Logós munkaruha és promóciós termékek.",
    keywords: "hirdetési felület, banner hirdetés, szakmester reklám, online hirdetés, munkaruha, logós póló, promóciós termék",
    canonical: "/reklamanyagok",
  });
  const siteConfig = useSiteConfig();
  const [form, setForm] = useState({ name: "", company: "", phone: "", email: "", message: "" });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    toast.success("Ajánlatkérés elküldve! 24 órán belül visszahívjuk.");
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
              <span className="text-[#fbbf24] text-xs font-black uppercase tracking-widest">Hirdetőknek</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-black text-white mb-3">Reklámanyagok</h1>
            <p className="text-blue-200 text-base max-w-2xl mx-auto">
              Érje el Magyarország legaktívabb szakember-kereső közönségét. Napi 50 000+ látogató, magas célzottsággal.
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
            {[
              { icon: <BarChart3 className="w-5 h-5" />, val: "50 000+", label: "napi látogató" },
              { icon: <Eye className="w-5 h-5" />, val: "1.4%", label: "átlag CTR" },
              { icon: <Monitor className="w-5 h-5" />, val: "8 db", label: "banner pozíció" },
              { icon: <CheckCircle className="w-5 h-5" />, val: "98%", label: "ügyfél elégedettség" },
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
          <h2 className="text-2xl font-black text-[#0f1f4a] mb-2">Elfogadott formátumok</h2>
          <p className="text-gray-500 text-sm mb-6">Kattintson egy formátumra a méretarányos előnézet megtekintéséhez</p>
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
          <h2 className="text-2xl font-black text-[#0f1f4a] mb-2">Szabad hirdetési pozíciók</h2>
          <p className="text-gray-500 text-sm mb-6">Árak CPM alapon (1 000 megjelenítés)</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {POSITIONS.map((pos) => (
              <div
                key={pos.name}
                className={`bg-white rounded-2xl border p-5 shadow-sm relative ${pos.hot ? "ring-2 ring-[#f97316]" : ""}`}
              >
                {pos.hot && (
                  <div className="absolute -top-3 left-4 bg-[#f97316] text-white text-[10px] font-black px-3 py-0.5 rounded-full uppercase">
                    🔥 Legnépszerűbb
                  </div>
                )}
                <h3 className="font-black text-gray-900 mb-2">{pos.name}</h3>
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Látogatók</span>
                    <span className="font-bold text-[#1e3a8a]">{pos.visits}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">CPM ár</span>
                    <span className="font-black text-[#f97316]">{pos.cpm}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Pricing packages ── */}
        <div>
          <h2 className="text-2xl font-black text-[#0f1f4a] mb-2">Hirdetési csomagok</h2>
          <p className="text-gray-500 text-sm mb-6">Minden csomag tartalmaz kreatív tanácsadást és havi riportot!</p>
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
                    ⭐ Legnépszerűbb
                  </div>
                )}
                <div
                  className={`bg-gradient-to-br ${pkg.bg} px-6 py-5`}
                >
                  <div className="text-3xl mb-2">{pkg.emoji}</div>
                  <h3 className="text-xl font-black mb-0.5" style={{ color: pkg.color }}>{pkg.name}</h3>
                  <div className="flex items-end gap-1 mt-2">
                    <span className="text-3xl font-black text-gray-900">{pkg.price}</span>
                    <span className="text-gray-500 text-sm mb-1">Ft/hó</span>
                  </div>
                  <div className="text-sm font-bold text-gray-600 mt-1">{pkg.impressions} megjelenítés</div>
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
                    Ajánlatot kérek →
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
            <h2 className="text-2xl font-black text-[#0f1f4a]">Logós munkaruha & promóciós termékek</h2>
          </div>
          <p className="text-gray-500 text-sm mb-6">
            Szakmester.hu logóval ellátott vagy saját céges brandingű munkaruha és reklámtermék — megbízható partnereinken keresztül, kedvező nagykereskedelmi áron.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                icon: Shirt,
                name: "Galléros póló (Polo)",
                desc: "100% pamut vagy piqué anyag, hímzett vagy szitanyomott logóval. Minimálrendelés: 10 db. Elérhető: fehér, navy, fekete, szürke — céges színek egyedi mixelése 50 db felett.",
                price: "3 900 Ft/db",
                from: "10 db-tól",
                badge: "Legnépszerűbb",
                badgeColor: "#f97316",
              },
              {
                icon: Package,
                name: "Softshell kabát",
                desc: "Kültéri munkákhoz ideális 3-rétegű softshell dzseki, mellkas- és vállelőnyomással. Vízlepergető bevonat, zipzáros belső zseb. Neve és telefonszáma is felkerülhet.",
                price: "8 900 Ft/db",
                from: "5 db-tól",
                badge: null,
                badgeColor: "#1e3a8a",
              },
              {
                icon: Tag,
                name: "Önragasztó matrica",
                desc: "UV-álló kültéri matrica cégnévvel, telefonszámmal és QR-kóddal, amely egyenesen a Szakmester.hu profiljára mutat. Furgonra, szerszámosládára vagy bejárati ajtóra.",
                price: "290 Ft/db",
                from: "50 db-tól",
                badge: null,
                badgeColor: "#059669",
              },
              {
                icon: Palette,
                name: "Szóróanyag csomag",
                desc: "Névjegykártya + A5 szórólap + tollak kombinált csomagja. Mindhárom darab egységes arculattal, Szakmester.hu QR-kóddal. Gyors átfutás: 5–7 munkanap.",
                price: "12 900 Ft",
                from: "1 csomag / 100 db",
                badge: "Akció",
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
                      Ajánlatot kérek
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
              <strong>Saját arculattal is rendelhető!</strong> Ha már van logója és céges brandingje, küldje el e-mailben — partnerünk 48 órán belül egyedi árajánlatot küld.
            </span>
          </div>
        </div>

        {/* ── Contact + Media card ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="contact-form">
          {/* Contact form */}
          <div className="bg-white rounded-3xl border p-7 shadow-sm">
            <h3 className="text-xl font-black text-[#0f1f4a] mb-1">Ajánlatot kérek</h3>
            <p className="text-gray-500 text-sm mb-5">Töltse ki az adatokat — 24 órán belül visszahívjuk!</p>
            {sent ? (
              <div className="text-center py-8">
                <div className="text-5xl mb-3">✅</div>
                <h4 className="font-black text-green-700 text-lg">Ajánlatkérés elküldve!</h4>
                <p className="text-gray-500 text-sm mt-1">24 órán belül visszahívjuk.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-gray-700 mb-1 block">Neve</label>
                    <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Kovács Péter" required />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-700 mb-1 block">Cég neve</label>
                    <Input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="Péter Kft." />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700 mb-1 block">Telefonszám <span className="text-red-400">*</span></label>
                  <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+36 30 123 4567" required />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700 mb-1 block">E-mail</label>
                  <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="pelda@ceg.hu" />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700 mb-1 block">Üzenet / Csomag érdeklődés</label>
                  <textarea
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Pl. Business csomag, főoldal banner érdekel..."
                    className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring min-h-[80px]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3 bg-[#f97316] hover:bg-[#ea6c0a] text-white font-black rounded-xl transition-all flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" /> Ajánlatot kérek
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
              <h3 className="text-xl font-black mb-2">Töltse le a Médiakártyát!</h3>
              <p className="text-blue-200 text-sm leading-relaxed mb-5">
                Részletes hirdetési specifikációk, targeting lehetőségek, teljes árjegyzék és kreatív irányelvek egy helyen. PDF formátumban.
              </p>
              <button className="flex items-center gap-2 bg-[#f97316] hover:bg-[#ea6c0a] text-white font-black px-6 py-3 rounded-xl transition-all">
                <Download className="w-4 h-4" /> Médiakártya letöltése (PDF)
              </button>
            </div>
            <div className="bg-white rounded-2xl border p-5 shadow-sm">
              <h4 className="font-black text-[#0f1f4a] mb-3 text-sm">Közvetlen kapcsolat</h4>
              {[
                { icon: <Phone className="w-4 h-4" />, label: "Telefon", val: siteConfig.phone },
                { icon: <Mail className="w-4 h-4" />, label: "E-mail (hirdetés)", val: siteConfig.insuranceEmail },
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
