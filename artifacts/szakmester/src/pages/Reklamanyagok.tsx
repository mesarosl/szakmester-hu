import { Download, Eye, Monitor, Smartphone, BarChart3, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";

const FORMATS = [
  { name: "Leaderboard Banner", size: "728 × 90 px", placement: "Oldalak teteje/alja", icon: Monitor },
  { name: "Medium Rectangle", size: "300 × 250 px", placement: "Oldalsáv, tartalom közt", icon: Monitor },
  { name: "Half Page", size: "300 × 600 px", placement: "Oldalsáv", icon: Monitor },
  { name: "Billboard", size: "970 × 250 px", placement: "Főoldal kiemelés", icon: Monitor },
  { name: "Mobil Banner", size: "320 × 50 px", placement: "Mobil oldalsáv", icon: Smartphone },
  { name: "Mobil Interstitial", size: "320 × 480 px", placement: "Mobil teljes képernyő", icon: Smartphone },
  { name: "Pop-up / Overlay", size: "400 × 300 px", placement: "Sétáló hirdetés", icon: Eye },
  { name: "Email Banner", size: "600 × 200 px", placement: "Hírlevél fejléc", icon: Mail },
];

const PACKAGES = [
  { name: "Starter", impressions: "10 000", ctr: "0.8%", price: "9 900", period: "hó", color: "bg-gray-50 border-gray-200" },
  { name: "Business", impressions: "50 000", ctr: "1.2%", price: "34 900", period: "hó", color: "bg-blue-50 border-[#1e3a8a]", highlighted: true },
  { name: "Enterprise", impressions: "200 000", ctr: "1.8%", price: "99 900", period: "hó", color: "bg-orange-50 border-[#f97316]" },
];

export function Reklamanyagok() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-br from-[#1e3a8a] to-[#1e40af] text-white py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-black mb-4">Reklámanyagok</h1>
            <p className="text-blue-200 text-lg mb-6">
              Hirdetőként szabályos formátumú bannert kell benyújtani. Az alábbi specifikációk szerint készítse el anyagait, vagy bízza ránk!
            </p>
            <div className="grid grid-cols-3 gap-4 max-w-md mx-auto">
              <div className="bg-white/15 rounded-xl p-4 text-center">
                <BarChart3 className="w-6 h-6 mx-auto mb-1" />
                <div className="font-black text-xl">50K+</div>
                <div className="text-xs text-blue-200">napi látogató</div>
              </div>
              <div className="bg-white/15 rounded-xl p-4 text-center">
                <Eye className="w-6 h-6 mx-auto mb-1" />
                <div className="font-black text-xl">1.4%</div>
                <div className="text-xs text-blue-200">átlag CTR</div>
              </div>
              <div className="bg-white/15 rounded-xl p-4 text-center">
                <Monitor className="w-6 h-6 mx-auto mb-1" />
                <div className="font-black text-xl">8 db</div>
                <div className="text-xs text-blue-200">pozíció</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <h2 className="text-2xl font-black text-[#1e3a8a] mb-6">Elfogadott formátumok</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-14">
          {FORMATS.map((fmt) => {
            const Icon = fmt.icon;
            return (
              <div key={fmt.name} className="bg-white rounded-xl border p-5 shadow-sm hover:shadow-md transition-all">
                <Icon className="w-6 h-6 text-[#f97316] mb-3" />
                <h3 className="font-bold text-gray-900 mb-1">{fmt.name}</h3>
                <div className="text-sm font-mono text-[#1e3a8a] bg-blue-50 px-2 py-1 rounded mb-2 inline-block">{fmt.size}</div>
                <p className="text-xs text-gray-500">{fmt.placement}</p>
              </div>
            );
          })}
        </div>

        <h2 className="text-2xl font-black text-[#1e3a8a] mb-2">Hirdetési csomagok</h2>
        <p className="text-gray-500 mb-6">Válasszon az igényeinek megfelelő csomag közül. Minden csomag tartalmaz kreatív tanácsadást!</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-14">
          {PACKAGES.map((pkg) => (
            <div key={pkg.name} className={`rounded-2xl border-2 p-6 ${pkg.color} ${(pkg as {highlighted?: boolean}).highlighted ? "shadow-xl" : "shadow-sm"}`}>
              {(pkg as {highlighted?: boolean}).highlighted && (
                <div className="text-xs font-bold uppercase tracking-widest text-[#1e3a8a] mb-2">⭐ Legnépszerűbb</div>
              )}
              <h3 className="text-xl font-black text-gray-900 mb-3">{pkg.name}</h3>
              <div className="space-y-2 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Megjelenítés</span>
                  <span className="font-bold">{pkg.impressions}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Várható CTR</span>
                  <span className="font-bold text-green-600">{pkg.ctr}</span>
                </div>
              </div>
              <div className="text-3xl font-black text-[#1e3a8a] mb-4">
                {pkg.price} Ft<span className="text-base font-normal text-gray-500">/{pkg.period}</span>
              </div>
              <Button className="w-full bg-[#1e3a8a] hover:bg-[#1e40af] text-white font-bold">
                Megrendelem
              </Button>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl border p-8 flex flex-col md:flex-row items-center gap-6">
          <div className="flex-1">
            <h3 className="text-xl font-black text-[#1e3a8a] mb-2">Töltse le a Médiakártyát!</h3>
            <p className="text-gray-500 text-sm">
              Részletes hirdetési specifikációk, targeting lehetőségek, teljes árjegyzék és kreatív irányelvek egy helyen.
            </p>
          </div>
          <Button size="lg" className="bg-[#f97316] hover:bg-[#ea580c] text-white font-bold flex items-center gap-2 shrink-0 h-14 px-8">
            <Download className="w-5 h-5" />
            Médiakártya letöltése (PDF)
          </Button>
        </div>
      </div>
    </div>
  );
}
