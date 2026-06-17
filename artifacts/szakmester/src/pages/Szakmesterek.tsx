import { useState, useRef, useEffect } from "react";
import { useSeo } from "@/hooks/useSeo";
import { SzakmesterBenefits } from "@/components/szakmester/SzakmesterBenefits";
import { useListMasters, useListCategories } from "@workspace/api-client-react";
import { MasterCard, MasterDetail } from "@/components/shared/MasterCard";
import type { Master } from "@workspace/api-client-react";
import { AdBanner } from "@/components/home/AdBanner";
import { Search, MapPin, UserCheck, Star, ChevronDown, X, ExternalLink } from "lucide-react";
import { Link } from "wouter";
import { SZAKMESTER_CATEGORY_GROUPS } from "@/lib/categories";

/* ── Sidebar rotating ad panel ───────────────────────────────── */
const SIDEBAR_ADS = [
  {
    emoji: "🏗️",
    tag: "Prémium hirdetés",
    title: "Az Ön vállalkozása ide kerülhetne!",
    body: "Napi 50 000+ látogató, célzott elérés. Prémium sidebar pozíció.",
    cta: "Ajánlatkérés →",
    link: "/reklamanyagok",
    grad: "from-[#0f1f4a] to-[#1e3a8a]",
    btn: "#f97316",
  },
  {
    emoji: "⚡",
    tag: "Szakmester hirdetés",
    title: "Hirdetés feladása egyszerűen",
    body: "Adja fel munkáját 2 perc alatt. Szakemberek azonnal látják.",
    cta: "Hirdetést feladok →",
    link: "/hirdetes-feladasa",
    grad: "from-[#c2410c] to-[#f97316]",
    btn: "#ffffff",
  },
  {
    emoji: "👷",
    tag: "Ingyenes regisztráció",
    title: "Mesterként regisztráljon ingyen!",
    body: "Lépjen be Magyarország legnagyobb szakember adatbázisába.",
    cta: "Regisztrálok →",
    link: "/regisztracio/mester",
    grad: "from-[#065f46] to-[#059669]",
    btn: "#ffffff",
  },
];

function SidebarRotatingAd() {
  const [idx, setIdx] = useState(0);
  const [fade, setFade] = useState(true);

  useEffect(() => {
    const t = setInterval(() => {
      setFade(false);
      setTimeout(() => {
        setIdx((i) => (i + 1) % SIDEBAR_ADS.length);
        setFade(true);
      }, 300);
    }, 5000);
    return () => clearInterval(t);
  }, []);

  const ad = SIDEBAR_ADS[idx];
  return (
    <div
      className="rounded-2xl overflow-hidden shadow-md transition-opacity duration-300"
      style={{ opacity: fade ? 1 : 0 }}
    >
      <div className={`bg-gradient-to-br ${ad.grad} p-5 text-white`}>
        <div className="flex items-center gap-2 mb-3">
          <span className="text-[10px] font-black uppercase tracking-widest bg-white/20 px-2 py-0.5 rounded-full">
            {ad.tag}
          </span>
        </div>
        <div className="text-3xl mb-2">{ad.emoji}</div>
        <h4 className="font-black text-base leading-snug mb-2">{ad.title}</h4>
        <p className="text-white/80 text-xs leading-relaxed mb-4">{ad.body}</p>
        <Link href={ad.link}>
          <button
            className="w-full py-2.5 rounded-xl font-black text-sm transition-all hover:opacity-90 flex items-center justify-center gap-1.5"
            style={{ background: ad.btn, color: ad.grad.includes("0f1f4a") ? "#0f1f4a" : "#fff" }}
          >
            {ad.cta} <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </Link>
      </div>
      {/* Ad dots indicator */}
      <div className="bg-white border-t border-gray-100 px-4 py-2 flex items-center justify-between">
        <span className="text-[10px] text-gray-400 uppercase tracking-widest">Hirdetés</span>
        <div className="flex gap-1">
          {SIDEBAR_ADS.map((_, i) => (
            <button
              key={i}
              onClick={() => { setFade(false); setTimeout(() => { setIdx(i); setFade(true); }, 300); }}
              className={`w-1.5 h-1.5 rounded-full transition-all ${i === idx ? "bg-[#f97316] w-3" : "bg-gray-300"}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── Mobile sticky bottom ad bar ─────────────────────────────── */
function MobileStickyAd() {
  const [visible, setVisible] = useState(true);
  const [adIdx, setAdIdx] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setAdIdx((i) => (i + 1) % SIDEBAR_ADS.length), 6000);
    return () => clearInterval(t);
  }, []);

  if (!visible) return null;
  const ad = SIDEBAR_ADS[adIdx];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 lg:hidden">
      <div className={`bg-gradient-to-r ${ad.grad} flex items-center gap-3 px-4 py-2.5 shadow-[0_-2px_12px_rgba(0,0,0,0.2)]`}>
        <span className="text-lg shrink-0">{ad.emoji}</span>
        <div className="flex-1 min-w-0">
          <p className="text-white font-black text-xs leading-tight truncate">{ad.title}</p>
          <p className="text-white/70 text-[10px] truncate">{ad.body}</p>
        </div>
        <Link href={ad.link} className="shrink-0">
          <button className="bg-white/20 hover:bg-white/30 text-white font-black text-[11px] px-3 py-1.5 rounded-lg transition-all whitespace-nowrap">
            Részletek
          </button>
        </Link>
        <button
          onClick={() => setVisible(false)}
          className="shrink-0 text-white/60 hover:text-white p-1"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

/* ── Hungarian cities + postal codes ────────────────── */
const LOCATIONS = [
  // Budapest kerületek
  { label: "Budapest I. kerület (Várnegyed)", zip: "1011", city: "Budapest" },
  { label: "Budapest II. kerület (Pesthidegkút)", zip: "1021", city: "Budapest" },
  { label: "Budapest III. kerület (Óbuda)", zip: "1031", city: "Budapest" },
  { label: "Budapest IV. kerület (Újpest)", zip: "1041", city: "Budapest" },
  { label: "Budapest V. kerület (Belváros)", zip: "1051", city: "Budapest" },
  { label: "Budapest VI. kerület (Terézváros)", zip: "1061", city: "Budapest" },
  { label: "Budapest VII. kerület (Erzsébetváros)", zip: "1071", city: "Budapest" },
  { label: "Budapest VIII. kerület (Józsefváros)", zip: "1081", city: "Budapest" },
  { label: "Budapest IX. kerület (Ferencváros)", zip: "1091", city: "Budapest" },
  { label: "Budapest X. kerület (Kőbánya)", zip: "1101", city: "Budapest" },
  { label: "Budapest XI. kerület (Újbuda)", zip: "1111", city: "Budapest" },
  { label: "Budapest XII. kerület (Hegyvidék)", zip: "1121", city: "Budapest" },
  { label: "Budapest XIII. kerület (Angyalföld)", zip: "1131", city: "Budapest" },
  { label: "Budapest XIV. kerület (Zugló)", zip: "1141", city: "Budapest" },
  { label: "Budapest XV. kerület (Rákospalota)", zip: "1151", city: "Budapest" },
  { label: "Budapest XVI. kerület (Mátyásföld)", zip: "1161", city: "Budapest" },
  { label: "Budapest XVII. kerület (Rákosmente)", zip: "1171", city: "Budapest" },
  { label: "Budapest XVIII. kerület (Pestszentlőrinc)", zip: "1181", city: "Budapest" },
  { label: "Budapest XIX. kerület (Kispest)", zip: "1191", city: "Budapest" },
  { label: "Budapest XX. kerület (Pesterzsébet)", zip: "1201", city: "Budapest" },
  { label: "Budapest XXI. kerület (Csepel)", zip: "1211", city: "Budapest" },
  { label: "Budapest XXII. kerület (Budafok)", zip: "1221", city: "Budapest" },
  { label: "Budapest XXIII. kerület (Soroksár)", zip: "1239", city: "Budapest" },
  // Nagyvárosok
  { label: "Debrecen", zip: "4024", city: "Debrecen" },
  { label: "Miskolc", zip: "3525", city: "Miskolc" },
  { label: "Pécs", zip: "7621", city: "Pécs" },
  { label: "Győr", zip: "9021", city: "Győr" },
  { label: "Nyíregyháza", zip: "4400", city: "Nyíregyháza" },
  { label: "Kecskemét", zip: "6000", city: "Kecskemét" },
  { label: "Székesfehérvár", zip: "8000", city: "Székesfehérvár" },
  { label: "Szombathely", zip: "9700", city: "Szombathely" },
  { label: "Szolnok", zip: "5000", city: "Szolnok" },
  { label: "Tatabánya", zip: "2800", city: "Tatabánya" },
  { label: "Kaposvár", zip: "7400", city: "Kaposvár" },
  { label: "Érd", zip: "2030", city: "Érd" },
  { label: "Veszprém", zip: "8200", city: "Veszprém" },
  { label: "Zalaegerszeg", zip: "8900", city: "Zalaegerszeg" },
  { label: "Eger", zip: "3300", city: "Eger" },
  { label: "Sopron", zip: "9400", city: "Sopron" },
  { label: "Baja", zip: "6500", city: "Baja" },
  { label: "Békéscsaba", zip: "5600", city: "Békéscsaba" },
  { label: "Salgótarján", zip: "3100", city: "Salgótarján" },
  { label: "Szekszárd", zip: "7100", city: "Szekszárd" },
  { label: "Hódmezővásárhely", zip: "6800", city: "Hódmezővásárhely" },
  { label: "Dunaújváros", zip: "2400", city: "Dunaújváros" },
  { label: "Gödöllő", zip: "2100", city: "Gödöllő" },
  { label: "Budaörs", zip: "2040", city: "Budaörs" },
  { label: "Szentendre", zip: "2000", city: "Szentendre" },
  { label: "Vác", zip: "2600", city: "Vác" },
  { label: "Esztergom", zip: "2500", city: "Esztergom" },
  { label: "Komárom", zip: "2900", city: "Komárom" },
  { label: "Mosonmagyaróvár", zip: "9200", city: "Mosonmagyaróvár" },
  { label: "Pápa", zip: "8500", city: "Pápa" },
  { label: "Siófok", zip: "8600", city: "Siófok" },
  { label: "Szeged", zip: "6720", city: "Szeged" },
  // Pest megye
  { label: "Cegléd", zip: "2700", city: "Cegléd" },
  { label: "Nagykőrös", zip: "2750", city: "Nagykőrös" },
  { label: "Vecsés", zip: "2220", city: "Vecsés" },
  { label: "Monor", zip: "2200", city: "Monor" },
  { label: "Szigetszentmiklós", zip: "2310", city: "Szigetszentmiklós" },
  { label: "Ráckeve", zip: "2300", city: "Ráckeve" },
  { label: "Gyál", zip: "2360", city: "Gyál" },
  { label: "Fót", zip: "2151", city: "Fót" },
  { label: "Pomáz", zip: "2013", city: "Pomáz" },
  { label: "Göd", zip: "2131", city: "Göd" },
  { label: "Csömör", zip: "2141", city: "Csömör" },
  { label: "Pécel", zip: "2119", city: "Pécel" },
  { label: "Dunaharaszti", zip: "2330", city: "Dunaharaszti" },
  { label: "Taksony", zip: "2335", city: "Taksony" },
  { label: "Dunavarsány", zip: "2336", city: "Dunavarsány" },
  { label: "Szigethalom", zip: "2315", city: "Szigethalom" },
  { label: "Abony", zip: "2740", city: "Abony" },
  { label: "Albertirsa", zip: "2730", city: "Albertirsa" },
  { label: "Aszód", zip: "2170", city: "Aszód" },
  { label: "Maglód", zip: "2234", city: "Maglód" },
  { label: "Gyömrő", zip: "2230", city: "Gyömrő" },
  { label: "Dabas", zip: "2370", city: "Dabas" },
  { label: "Nagykáta", zip: "2760", city: "Nagykáta" },
  { label: "Tura", zip: "2194", city: "Tura" },
  { label: "Szob", zip: "2628", city: "Szob" },
  // Baranya
  { label: "Komló", zip: "7300", city: "Komló" },
  { label: "Mohács", zip: "7700", city: "Mohács" },
  { label: "Szigetvár", zip: "7900", city: "Szigetvár" },
  { label: "Sellye", zip: "7960", city: "Sellye" },
  { label: "Pécsvárad", zip: "7720", city: "Pécsvárad" },
  { label: "Sásd", zip: "7370", city: "Sásd" },
  { label: "Szentlőrinc", zip: "7940", city: "Szentlőrinc" },
  { label: "Villány", zip: "7773", city: "Villány" },
  { label: "Harkány", zip: "7815", city: "Harkány" },
  { label: "Boly", zip: "7754", city: "Boly" },
  { label: "Kozármisleny", zip: "7761", city: "Kozármisleny" },
  // Bács-Kiskun
  { label: "Kiskunfélegyháza", zip: "6100", city: "Kiskunfélegyháza" },
  { label: "Kiskunhalas", zip: "6400", city: "Kiskunhalas" },
  { label: "Kalocsa", zip: "6300", city: "Kalocsa" },
  { label: "Kiskunmajsa", zip: "6120", city: "Kiskunmajsa" },
  { label: "Lajosmizse", zip: "6050", city: "Lajosmizse" },
  { label: "Soltvadkert", zip: "6230", city: "Soltvadkert" },
  { label: "Tiszakécske", zip: "6060", city: "Tiszakécske" },
  { label: "Izsák", zip: "6070", city: "Izsák" },
  { label: "Szabadszállás", zip: "6080", city: "Szabadszállás" },
  { label: "Kunszentmiklós", zip: "6090", city: "Kunszentmiklós" },
  { label: "Kerekegyháza", zip: "6041", city: "Kerekegyháza" },
  // Békés
  { label: "Orosháza", zip: "5900", city: "Orosháza" },
  { label: "Gyula", zip: "5700", city: "Gyula" },
  { label: "Szarvas", zip: "5540", city: "Szarvas" },
  { label: "Mezőberény", zip: "5650", city: "Mezőberény" },
  { label: "Békés", zip: "5630", city: "Békés" },
  { label: "Gyomaendrőd", zip: "5500", city: "Gyomaendrőd" },
  { label: "Dévaványa", zip: "5510", city: "Dévaványa" },
  { label: "Tótkomlós", zip: "5940", city: "Tótkomlós" },
  { label: "Szeghalom", zip: "5520", city: "Szeghalom" },
  { label: "Kondoros", zip: "5553", city: "Kondoros" },
  { label: "Battonya", zip: "5830", city: "Battonya" },
  // Borsod-Abaúj-Zemplén
  { label: "Kazincbarcika", zip: "3700", city: "Kazincbarcika" },
  { label: "Ózd", zip: "3600", city: "Ózd" },
  { label: "Tiszaújváros", zip: "3580", city: "Tiszaújváros" },
  { label: "Sátoraljaújhely", zip: "3980", city: "Sátoraljaújhely" },
  { label: "Sárospatak", zip: "3950", city: "Sárospatak" },
  { label: "Szerencs", zip: "3900", city: "Szerencs" },
  { label: "Tokaj", zip: "3910", city: "Tokaj" },
  { label: "Encs", zip: "3860", city: "Encs" },
  { label: "Mezőkövesd", zip: "3400", city: "Mezőkövesd" },
  { label: "Putnok", zip: "3630", city: "Putnok" },
  { label: "Edelény", zip: "3780", city: "Edelény" },
  { label: "Szikszó", zip: "3800", city: "Szikszó" },
  // Csongrád-Csanád
  { label: "Szentes", zip: "6600", city: "Szentes" },
  { label: "Csongrád", zip: "6640", city: "Csongrád" },
  { label: "Makó", zip: "6900", city: "Makó" },
  { label: "Mórahalom", zip: "6782", city: "Mórahalom" },
  { label: "Kistelek", zip: "6760", city: "Kistelek" },
  { label: "Mindszent", zip: "6630", city: "Mindszent" },
  { label: "Algyő", zip: "6750", city: "Algyő" },
  // Fejér
  { label: "Dunaújváros", zip: "2400", city: "Dunaújváros" },
  { label: "Bicske", zip: "2060", city: "Bicske" },
  { label: "Gárdony", zip: "2483", city: "Gárdony" },
  { label: "Mór", zip: "8060", city: "Mór" },
  { label: "Ercsi", zip: "2451", city: "Ercsi" },
  { label: "Adony", zip: "2457", city: "Adony" },
  { label: "Polgárdi", zip: "8154", city: "Polgárdi" },
  { label: "Bodajk", zip: "8053", city: "Bodajk" },
  { label: "Enying", zip: "8130", city: "Enying" },
  { label: "Martonvásár", zip: "2462", city: "Martonvásár" },
  { label: "Sárbogárd", zip: "7000", city: "Sárbogárd" },
  // Győr-Moson-Sopron
  { label: "Kapuvár", zip: "9330", city: "Kapuvár" },
  { label: "Csorna", zip: "9300", city: "Csorna" },
  { label: "Fertőd", zip: "9431", city: "Fertőd" },
  { label: "Győrújbarát", zip: "9081", city: "Győrújbarát" },
  { label: "Bábolna", zip: "2943", city: "Bábolna" },
  { label: "Fertőszentmiklós", zip: "9444", city: "Fertőszentmiklós" },
  // Hajdú-Bihar
  { label: "Hajdúböszörmény", zip: "4220", city: "Hajdúböszörmény" },
  { label: "Hajdúszoboszló", zip: "4200", city: "Hajdúszoboszló" },
  { label: "Hajdúnánás", zip: "4080", city: "Hajdúnánás" },
  { label: "Hajdúdorog", zip: "4087", city: "Hajdúdorog" },
  { label: "Berettyóújfalu", zip: "4100", city: "Berettyóújfalu" },
  { label: "Püspökladány", zip: "4150", city: "Püspökladány" },
  { label: "Derecske", zip: "4130", city: "Derecske" },
  { label: "Balmazújváros", zip: "4060", city: "Balmazújváros" },
  { label: "Téglás", zip: "4243", city: "Téglás" },
  { label: "Hajdúhadház", zip: "4242", city: "Hajdúhadház" },
  // Heves
  { label: "Gyöngyös", zip: "3200", city: "Gyöngyös" },
  { label: "Hatvan", zip: "3000", city: "Hatvan" },
  { label: "Füzesabony", zip: "3390", city: "Füzesabony" },
  { label: "Bélapátfalva", zip: "3346", city: "Bélapátfalva" },
  { label: "Pétervására", zip: "3250", city: "Pétervására" },
  { label: "Recsk", zip: "3275", city: "Recsk" },
  { label: "Lőrinci", zip: "3024", city: "Lőrinci" },
  // Jász-Nagykun-Szolnok
  { label: "Jászberény", zip: "5100", city: "Jászberény" },
  { label: "Karcag", zip: "5300", city: "Karcag" },
  { label: "Törökszentmiklós", zip: "5200", city: "Törökszentmiklós" },
  { label: "Jászapáti", zip: "5130", city: "Jászapáti" },
  { label: "Kunszentmárton", zip: "5440", city: "Kunszentmárton" },
  { label: "Mezőtúr", zip: "5400", city: "Mezőtúr" },
  { label: "Tiszafüred", zip: "5350", city: "Tiszafüred" },
  { label: "Kisújszállás", zip: "5310", city: "Kisújszállás" },
  { label: "Túrkeve", zip: "5420", city: "Túrkeve" },
  { label: "Kunhegyes", zip: "5340", city: "Kunhegyes" },
  // Komárom-Esztergom
  { label: "Oroszlány", zip: "2840", city: "Oroszlány" },
  { label: "Dorog", zip: "2510", city: "Dorog" },
  { label: "Kisbér", zip: "2870", city: "Kisbér" },
  { label: "Nyergesújfalu", zip: "2536", city: "Nyergesújfalu" },
  { label: "Tata", zip: "2890", city: "Tata" },
  { label: "Tokod", zip: "2530", city: "Tokod" },
  { label: "Lábatlan", zip: "2541", city: "Lábatlan" },
  // Nógrád
  { label: "Balassagyarmat", zip: "2660", city: "Balassagyarmat" },
  { label: "Pásztó", zip: "3060", city: "Pásztó" },
  { label: "Szécsény", zip: "3170", city: "Szécsény" },
  { label: "Bátonyterenye", zip: "3070", city: "Bátonyterenye" },
  { label: "Rétság", zip: "2651", city: "Rétság" },
  { label: "Romhány", zip: "2655", city: "Romhány" },
  { label: "Érsekvadkert", zip: "2659", city: "Érsekvadkert" },
  // Somogy
  { label: "Marcali", zip: "8700", city: "Marcali" },
  { label: "Fonyód", zip: "8640", city: "Fonyód" },
  { label: "Balatonboglár", zip: "8630", city: "Balatonboglár" },
  { label: "Balatonföldvár", zip: "8623", city: "Balatonföldvár" },
  { label: "Tab", zip: "8660", city: "Tab" },
  { label: "Csurgó", zip: "8840", city: "Csurgó" },
  { label: "Barcs", zip: "7570", city: "Barcs" },
  { label: "Zamárdi", zip: "8621", city: "Zamárdi" },
  { label: "Lengyeltóti", zip: "8693", city: "Lengyeltóti" },
  { label: "Nagyatád", zip: "7500", city: "Nagyatád" },
  { label: "Balatonlelle", zip: "8638", city: "Balatonlelle" },
  // Szabolcs-Szatmár-Bereg
  { label: "Kisvárda", zip: "4600", city: "Kisvárda" },
  { label: "Nyírbátor", zip: "4300", city: "Nyírbátor" },
  { label: "Mátészalka", zip: "4700", city: "Mátészalka" },
  { label: "Fehérgyarmat", zip: "4900", city: "Fehérgyarmat" },
  { label: "Záhony", zip: "4625", city: "Záhony" },
  { label: "Tiszavasvári", zip: "4440", city: "Tiszavasvári" },
  { label: "Nyíradony", zip: "4254", city: "Nyíradony" },
  { label: "Balkány", zip: "4233", city: "Balkány" },
  { label: "Demecser", zip: "4516", city: "Demecser" },
  { label: "Kemecse", zip: "4501", city: "Kemecse" },
  { label: "Ibrány", zip: "4484", city: "Ibrány" },
  // Tolna
  { label: "Dombóvár", zip: "7200", city: "Dombóvár" },
  { label: "Bonyhád", zip: "7150", city: "Bonyhád" },
  { label: "Paks", zip: "7030", city: "Paks" },
  { label: "Tamási", zip: "7090", city: "Tamási" },
  { label: "Bátaszék", zip: "7140", city: "Bátaszék" },
  { label: "Fadd", zip: "7132", city: "Fadd" },
  { label: "Dunaföldvár", zip: "7020", city: "Dunaföldvár" },
  { label: "Tolna", zip: "7130", city: "Tolna" },
  // Vas
  { label: "Körmend", zip: "9900", city: "Körmend" },
  { label: "Sárvár", zip: "9600", city: "Sárvár" },
  { label: "Celldömölk", zip: "9500", city: "Celldömölk" },
  { label: "Kőszeg", zip: "9730", city: "Kőszeg" },
  { label: "Vasvár", zip: "9800", city: "Vasvár" },
  { label: "Bük", zip: "9737", city: "Bük" },
  { label: "Szentgotthárd", zip: "9970", city: "Szentgotthárd" },
  { label: "Répcelak", zip: "9653", city: "Répcelak" },
  { label: "Jánosháza", zip: "9544", city: "Jánosháza" },
  // Veszprém
  { label: "Ajka", zip: "8400", city: "Ajka" },
  { label: "Tapolca", zip: "8300", city: "Tapolca" },
  { label: "Balatonfüred", zip: "8230", city: "Balatonfüred" },
  { label: "Várpalota", zip: "8100", city: "Várpalota" },
  { label: "Zirc", zip: "8420", city: "Zirc" },
  { label: "Devecser", zip: "8460", city: "Devecser" },
  { label: "Sümeg", zip: "8330", city: "Sümeg" },
  { label: "Balatonalmádi", zip: "8220", city: "Balatonalmádi" },
  { label: "Csopak", zip: "8229", city: "Csopak" },
  { label: "Tihany", zip: "8237", city: "Tihany" },
  { label: "Herend", zip: "8440", city: "Herend" },
  { label: "Balatonkenese", zip: "8174", city: "Balatonkenese" },
  // Zala
  { label: "Nagykanizsa", zip: "8800", city: "Nagykanizsa" },
  { label: "Keszthely", zip: "8360", city: "Keszthely" },
  { label: "Lenti", zip: "8960", city: "Lenti" },
  { label: "Letenye", zip: "8868", city: "Letenye" },
  { label: "Zalakaros", zip: "8749", city: "Zalakaros" },
  { label: "Hévíz", zip: "8380", city: "Hévíz" },
  { label: "Zalaszentgrót", zip: "8790", city: "Zalaszentgrót" },
  { label: "Pacsa", zip: "8761", city: "Pacsa" },
  { label: "Balatonmáriafürdő", zip: "8647", city: "Balatonmáriafürdő" },
  { label: "Cserszegtomaj", zip: "8372", city: "Cserszegtomaj" },
];

/* ── Category groups ─────────────────────────────────── */
const CATEGORY_GROUPS = SZAKMESTER_CATEGORY_GROUPS;

/* ── Location search dropdown ────────────────────────── */
function LocationPicker({ value, onChange }: {
  value: string;
  onChange: (city: string, display: string) => void;
}) {
  const [query, setQuery] = useState(value);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const filtered = query.length >= 2
    ? LOCATIONS.filter(
        (l) =>
          l.label.toLowerCase().includes(query.toLowerCase()) ||
          l.zip.includes(query)
      ).slice(0, 10)
    : [];

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
      <input
        type="text"
        placeholder="Helység vagy irányítószám..."
        value={query}
        onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        className="w-full pl-9 pr-8 h-11 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]/30"
      />
      {query && (
        <button
          onClick={() => { setQuery(""); onChange("", ""); }}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
      {open && filtered.length > 0 && (
        <div className="absolute z-50 top-full mt-1 left-0 right-0 bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden max-h-64 overflow-y-auto">
          {filtered.map((loc) => (
            <button
              key={loc.zip + loc.label}
              onClick={() => {
                setQuery(loc.label);
                onChange(loc.city, loc.label);
                setOpen(false);
              }}
              className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-blue-50 text-left transition-colors"
            >
              <MapPin className="w-3.5 h-3.5 text-[#f97316] shrink-0" />
              <div>
                <span className="text-sm font-semibold text-gray-800">{loc.label}</span>
                <span className="ml-2 text-xs text-gray-400">{loc.zip}</span>
              </div>
            </button>
          ))}
        </div>
      )}
      {open && query.length >= 2 && filtered.length === 0 && (
        <div className="absolute z-50 top-full mt-1 left-0 right-0 bg-white border border-gray-200 rounded-xl shadow-xl px-4 py-3 text-sm text-gray-400">
          Nincs találat — próbáljon más helységet
        </div>
      )}
    </div>
  );
}

/* ── Category group selector ─────────────────────────── */
function CategorySelector({ selectedGroup, selectedCategory, onGroupChange, onCategoryChange }: {
  selectedGroup: string | null;
  selectedCategory: string | null;
  onGroupChange: (g: string | null) => void;
  onCategoryChange: (c: string | null) => void;
}) {
  const activeGroup = CATEGORY_GROUPS.find((g) => g.id === selectedGroup);

  return (
    <div className="flex flex-col gap-3">
      {/* Group buttons */}
      <div className="flex gap-2 flex-wrap">
        {CATEGORY_GROUPS.map((g) => (
          <button
            key={g.id}
            onClick={() => {
              if (selectedGroup === g.id) {
                onGroupChange(null);
                onCategoryChange(null);
              } else {
                onGroupChange(g.id);
                onCategoryChange(null);
              }
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-sm transition-all border-2"
            style={
              selectedGroup === g.id
                ? { background: g.color, color: "white", borderColor: g.color }
                : { background: g.bg, color: g.color, borderColor: g.color + "50" }
            }
          >
            <span className="text-lg">{g.emoji}</span>
            {g.label}
            <ChevronDown
              className="w-3.5 h-3.5 transition-transform"
              style={{ transform: selectedGroup === g.id ? "rotate(180deg)" : "rotate(0deg)" }}
            />
          </button>
        ))}
        {(selectedGroup || selectedCategory) && (
          <button
            onClick={() => { onGroupChange(null); onCategoryChange(null); }}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-gray-500 border border-gray-200 hover:bg-gray-50 transition-all"
          >
            <X className="w-3 h-3" /> Törlés
          </button>
        )}
      </div>

      {/* Sub-categories */}
      {activeGroup && (
        <div
          className="rounded-2xl border-2 p-4"
          style={{ borderColor: activeGroup.color + "30", background: activeGroup.bg }}
        >
          <p className="text-xs font-black uppercase tracking-widest mb-3" style={{ color: activeGroup.color }}>
            {activeGroup.emoji} {activeGroup.label} — válasszon kategóriát
          </p>
          <div className="flex flex-wrap gap-2">
            {activeGroup.categories.map((cat) => (
              <button
                key={cat.slug}
                onClick={() => onCategoryChange(selectedCategory === cat.slug ? null : cat.slug)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-bold transition-all border"
                style={
                  selectedCategory === cat.slug
                    ? { background: activeGroup.color, color: "white", borderColor: activeGroup.color }
                    : { background: "white", color: activeGroup.color, borderColor: activeGroup.color + "40" }
                }
              >
                <span>{cat.emoji}</span> {cat.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Main page ───────────────────────────────────────── */
export function Szakmesterek() {
  const [search, setSearch] = useState("");
  const [city, setCity] = useState("");
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedMaster, setSelectedMaster] = useState<Master | null>(null);

  /* ── Dinamikus SEO — szűrő alapján ── */
  const activeGroupData = CATEGORY_GROUPS.find((g) => g.id === selectedGroup);
  const activeCategoryData = activeGroupData?.categories.find((c) => c.slug === selectedCategory);
  const activeCategoryLabel = activeCategoryData?.name ?? selectedCategory ?? null;

  const seoTitle = activeCategoryLabel
    ? `${activeCategoryLabel} szakember keresés${city ? ` – ${city}` : ""} | SZAKMESTER.HU`
    : city
      ? `Szakember keresés – ${city} | SZAKMESTER.HU`
      : "Szakmester kereső – Találjon megbízható szakembert közelében | SZAKMESTER.HU";

  const seoDesc = activeCategoryLabel
    ? `Keressen megbízható ${activeCategoryLabel} szakembert${city ? ` ${city}ban/ben` : " Magyarország bármely városában"}! Ellenőrzött mesterek, ingyenes ajánlatkérés. Szakmester.hu`
    : city
      ? `Megbízható szakemberek ${city}ban és környékén – villanyszerelő, kőműves, festő, vízszerelő és más szakma. Szakmester.hu`
      : "Keressen villanyszerelőt, vízszerelőt, kőművest, festőt, asztalost, kertészt és más szakembert Magyarország bármely városában! Szűrjön helység és szakma szerint. Ingyenes regisztráció szakmestereknek.";

  const seoKeywords = [
    ...(activeCategoryLabel ? [
      `${activeCategoryLabel} kereső`,
      `${activeCategoryLabel} szakember`,
      `megbízható ${activeCategoryLabel}`,
      `${activeCategoryLabel} árajánlat`,
      `${activeCategoryLabel} munkák`,
      ...(city ? [`${activeCategoryLabel} ${city}`, `${activeCategoryLabel} ${city}ban`] : []),
    ] : []),
    ...(city ? [`szakember ${city}`, `mester ${city}`, `${city} felújítás`] : []),
    "jó mesterek", "top mesterek", "ügyes mesterek", "olcsó mesterek", "jó szaki", "jószaki",
    "Magyarország top mesterei", "Magyarország legjobb mesterei", "megbízható mesterek",
    "profi mesterek", "minőségi szakemberek", "ellenőrzött mesterek", "tapasztalt mesteremberek",
    "mesterember kereső", "mesteremberkereső", "szakikereső", "szakikeresés",
    "legolcsóbb szakember", "olcsó mesterember", "olcsó szaki", "kedvező áron szakember",
    "gyors szakember", "helyi mesterember", "közeli szakember",
    "szakmester kereső", "villanyszerelő Budapest", "vízszerelő Debrecen", "festő Győr", "kőműves Pécs",
    "asztalos Miskolc", "kertész Szeged", "burkoló Veszprém", "gipszkartonos Nyíregyháza",
    "autószerelő Szombathely", "gázszerelő Kecskemét", "tetőfedő Eger", "klímaszerelő Győr",
    "mester Budapest", "szaki Budapest", "mester Debrecen", "szaki Pécs", "mester Győr",
    "szakember keresés Magyarország", "megbízható mester", "helyi szakember",
    "ingyenes szakember keresés", "felújítás mester", "lakásfelújítás szakember",
    "mesteremberportál", "szakiportál", "szakmester.hu",
  ].join(", ");

  useSeo({
    title: seoTitle,
    description: seoDesc,
    keywords: seoKeywords,
    canonical: "/szakmesterek",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": activeCategoryLabel ? `${activeCategoryLabel} kereső – szakmester.hu` : "Szakmester kereső – szakmester.hu",
      "description": "Magyarország legnagyobb szakember-kereső portálja. Villanyszerelőtől az ácsmesterig minden szakma, minden városban.",
      "url": "https://www.szakmester.hu/szakmesterek",
      "publisher": {
        "@type": "Organization",
        "name": "szakmester.hu",
        "telephone": "+36306547123",
        "email": "info@szakmester.hu",
        "url": "https://www.szakmester.hu",
        "logo": "https://www.szakmester.hu/favicon.svg",
      },
      "mainEntity": {
        "@type": "ItemList",
        "name": activeCategoryLabel ? `${activeCategoryLabel} szakemberek Magyarországon` : "Szakemberek Magyarországon",
        "description": "Regisztrált szakmesterek listája: villanyszerelők, kőművesek, festők, vízszerelők és más szakemberek Magyarország minden városából",
      },
    },
  });

  const { data: masters = [], isLoading } = useListMasters({
    search: search || undefined,
    city: city || undefined,
    category: selectedCategory || undefined,
  });

  const resetFilters = () => {
    setSearch("");
    setCity("");
    setSelectedGroup(null);
    setSelectedCategory(null);
  };

  const hasFilter = search || city || selectedGroup || selectedCategory;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ── Master detail overlay ── */}
      {selectedMaster && (
        <MasterDetail master={selectedMaster} onClose={() => setSelectedMaster(null)} />
      )}

      {/* ── Hero header ── */}
      <div
        className="relative overflow-hidden py-14 px-4"
        style={{
          backgroundImage: "url('/images/hero-collage.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0" style={{ background: "linear-gradient(135deg,rgba(15,31,74,0.88) 0%,rgba(30,58,138,0.82) 60%,rgba(30,64,175,0.80) 100%)" }} />
        <div className="container mx-auto relative z-10">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 mb-3">
              <UserCheck className="w-4 h-4 text-[#f97316]" />
              <span className="text-[#f97316] text-xs font-black uppercase tracking-widest">Szakmester Kereső</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-black text-white mb-2">
              Találja meg a tökéletes szakembert!
            </h1>
            <p className="text-blue-200 text-base max-w-xl mx-auto">
              Több ezer ellenőrzött mester — villanyszerelőtől az ácsmesterig, az Ön közelében
            </p>
          </div>

          {/* Search form */}
          <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-2xl p-5 flex flex-col gap-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {/* Name / keyword search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Szakma, mester neve..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-9 h-11 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]/30"
                />
              </div>
              {/* Location picker */}
              <LocationPicker value="" onChange={(c) => setCity(c)} />
            </div>

            {/* Category selector */}
            <CategorySelector
              selectedGroup={selectedGroup}
              selectedCategory={selectedCategory}
              onGroupChange={setSelectedGroup}
              onCategoryChange={setSelectedCategory}
            />

            {/* Search button */}
            <button
              className="w-full h-11 rounded-xl font-black text-sm text-white transition-all hover:brightness-110 shadow-lg flex items-center justify-center gap-2"
              style={{ background: "linear-gradient(90deg,#f97316,#ea6c0a)" }}
            >
              <Search className="w-4 h-4" /> Keresés
            </button>
          </div>

          {/* Stats row */}
          <div className="flex justify-center gap-8 mt-6 text-center">
            {[
              { val: masters.length > 0 ? `${masters.length}+` : "282+", label: "regisztrált mester" },
              { val: "270+", label: "település" },
              { val: "74+", label: "szakterület" },
            ].map((s) => (
              <div key={s.label}>
                <div className="text-2xl font-black text-white">{s.val}</div>
                <div className="text-blue-300 text-xs">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Main content ── */}
      <div className="container mx-auto px-4 py-8 flex flex-col lg:flex-row gap-8">
        {/* Results */}
        <div className="flex-1 min-w-0">
          {/* Active filters bar */}
          {hasFilter && (
            <div className="flex flex-wrap items-center gap-2 mb-5 p-3 bg-white rounded-xl border">
              <span className="text-xs text-gray-400 font-bold">Szűrők:</span>
              {city && (
                <span className="flex items-center gap-1 bg-blue-50 text-[#1e3a8a] text-xs font-bold px-2 py-1 rounded-full border border-blue-200">
                  <MapPin className="w-3 h-3" /> {city}
                </span>
              )}
              {activeGroupData && (
                <span
                  className="flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full"
                  style={{ background: activeGroupData.bg, color: activeGroupData.color }}
                >
                  {activeGroupData.emoji} {activeGroupData.label}
                </span>
              )}
              {activeCategoryData && (
                <span
                  className="flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full"
                  style={{ background: activeGroupData?.color, color: "white" }}
                >
                  {activeCategoryData.emoji} {activeCategoryData.name}
                </span>
              )}
              <button
                onClick={resetFilters}
                className="ml-auto text-xs text-gray-400 hover:text-red-500 transition-colors flex items-center gap-1"
              >
                <X className="w-3 h-3" /> Összes törlése
              </button>
            </div>
          )}

          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl font-black text-[#0f1f4a]">
              {isLoading ? "Betöltés..." : `${masters.length} szakembert találtunk`}
              {city && <span className="text-[#f97316]"> — {city}</span>}
            </h2>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-56 bg-gray-200 animate-pulse rounded-2xl" />
              ))}
            </div>
          ) : masters.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {masters.map((master) => (
                <MasterCard key={master.id} master={master} onClick={() => setSelectedMaster(master)} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-gray-300">
              <div className="text-5xl mb-4">🔍</div>
              <h3 className="text-xl font-bold text-gray-700 mb-2">Nincs találat</h3>
              <p className="text-gray-400 text-sm mb-4">Próbáljon más helységet vagy kategóriát!</p>
              <button
                onClick={resetFilters}
                className="px-6 py-2.5 bg-[#f97316] text-white font-bold rounded-xl text-sm hover:bg-[#ea6c0a] transition-all"
              >
                Szűrők törlése
              </button>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="w-full lg:w-80 shrink-0" id="sidebar-col">
          <div className="sticky top-24 flex flex-col gap-5">
            {/* Registration CTA */}
            <div
              className="rounded-2xl p-6 text-white text-center"
              style={{ background: "linear-gradient(135deg,#0f1f4a,#1e3a8a)" }}
            >
              <div className="text-4xl mb-3">👷</div>
              <h3 className="font-black text-lg mb-1">Ön is szakmester?</h3>
              <p className="text-blue-200 text-xs mb-4 leading-relaxed">
                Regisztráljon ingyen! Csak a nevét és 1-2 szakmáját teszi nyilvánossá.
              </p>
              <Link href="/hirdetesfeladasa">
                <button className="w-full py-3 rounded-xl bg-[#f97316] hover:bg-[#ea6c0a] font-black text-sm text-[#0f1f4a] transition-all">
                  Profil létrehozása →
                </button>
              </Link>
              <div className="mt-3 flex justify-center gap-4 text-xs text-blue-300">
                <span>✓ Ingyenes</span>
                <span>✓ Privát</span>
                <span>✓ Törölhető</span>
              </div>
            </div>

            {/* Rotating ad panel — replaces reviews */}
            <SidebarRotatingAd />

            {/* Ad banner */}
            <AdBanner variant="skyscraper" />
          </div>
        </div>
      </div>

      <SzakmesterBenefits />
      <MobileStickyAd />
    </div>
  );
}
