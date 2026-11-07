import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import {
  ArrowDown,
  ArrowRight,
  CalendarDays,
  Clock3,
  ChevronRight,
  CircleAlert,
  Hammer,
  Handshake,
  Mail,
  MapPin,
  Megaphone,
  Phone,
  RotateCcw,
  Search,
  ShieldCheck,
  UsersRound,
  X,
} from "lucide-react";
import { useSeo } from "@/hooks/useSeo";

type AdType = "team" | "accommodation" | "events" | "tools" | "premises" | "business";

type MasterAd = {
  id: number | string;
  type: AdType;
  title: string;
  description: string;
  name: string;
  city: string;
  email: string;
  phone: string;
  createdAt: string;
  expiresAt?: string;
  logoUrl?: string;
  imageUrl?: string;
  categoryKey?: string;
  categoryName?: string;
  categoryGroup?: string;
};

const CATEGORIES = [
  { value: "team", label: "Csapat & munka", short: "Csapat", Icon: UsersRound, description: "Munkatársat, alvállalkozót vagy szakmai partnert keres?" },
  { value: "accommodation", label: "Szállás", short: "Szállás", Icon: MapPin, description: "Szállást kínál vagy keres egy munkához?" },
  { value: "events", label: "Események", short: "Esemény", Icon: CalendarDays, description: "Szakmai találkozót, képzést vagy eseményt hirdetne?" },
  { value: "tools", label: "Eszközök", short: "Eszköz", Icon: Hammer, description: "Szerszámot, gépet adna el vagy keresne?" },
] as const;

// These are editorial entry points, not example advertisements or activity indicators.
const CATEGORY_ART: Record<AdType, {
  number: string; prompt: string; paper: string; ink: string; accent: string; wash: string;
}> = {
  team: { number: "01", prompt: "Találjon embert a következő munkához.", paper: "#e5e8dc", ink: "#244d45", accent: "#b6c7a5", wash: "#f2f4eb" },
  accommodation: { number: "02", prompt: "Legyen hol megpihenni munka után.", paper: "#e8e0d5", ink: "#8e503f", accent: "#d8a78a", wash: "#f7eee6" },
  events: { number: "03", prompt: "A jó beszélgetésekből új lehetőségek lesznek.", paper: "#dce6e6", ink: "#27666c", accent: "#91b9b8", wash: "#edf5f3" },
  tools: { number: "04", prompt: "A jó eszköz mindig megtalálja a helyét.", paper: "#eee5cc", ink: "#78562b", accent: "#d4bc78", wash: "#f8f2df" },
  premises: { number: "05", prompt: "Helyet keres szakmai munkájához.", paper: "#dce6e6", ink: "#27666c", accent: "#91b9b8", wash: "#edf5f3" },
  business: { number: "06", prompt: "Kapcsolatot keres a következő üzleti lépéshez.", paper: "#e5e8dc", ink: "#244d45", accent: "#b6c7a5", wash: "#f2f4eb" },
};
const B2B_TYPES = [
  { value: "premises" as const, label: "Üzlethelyiség / telephely", short: "Telephely", Icon: MapPin, description: "Üzlethelyiséget vagy telephelyet keres?" },
  { value: "business" as const, label: "Üzleti lehetőség", short: "Üzlet", Icon: Handshake, description: "Üzleti együttműködést vagy lehetőséget kínál?" },
];

const MASTER_ADS_URL = `${import.meta.env.BASE_URL}php/master-ads.php`;
const DEMO_IMAGE_URL = `${import.meta.env.BASE_URL}images/master-ads-community.jpg`;
const DEMO_CREATED_AT = new Date();
const DEMO_EXPIRES_AT = new Date(DEMO_CREATED_AT.getTime() + 30 * 24 * 60 * 60 * 1000);

function localAdImageUrl(value?: string) {
  if (!value || !/^\/images\/[a-zA-Z0-9/_-]+\.(png|jpe?g|webp)$/.test(value)) return null;
  return `${import.meta.env.BASE_URL}${value.slice(1)}`;
}

function isAdType(value: unknown): value is AdType {
  return CATEGORIES.some((category) => category.value === value) || B2B_TYPES.some((category) => category.value === value);
}

function isMasterAd(value: unknown): value is MasterAd {
  if (!value || typeof value !== "object") return false;
  const ad = value as Record<string, unknown>;
  return (
    (typeof ad.id === "string" || typeof ad.id === "number") &&
    isAdType(ad.type) &&
    ["title", "description", "name", "city", "email", "phone", "createdAt"].every(
      (field) => typeof ad[field] === "string"
    ) &&
    ["expiresAt", "logoUrl", "imageUrl"].every((field) => ad[field] == null || typeof ad[field] === "string")
  );
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ""
    : new Intl.DateTimeFormat("hu-HU", { year: "numeric", month: "long", day: "numeric" }).format(date);
}

export function MesterekHirdetesei() {
  useEffect(() => {
    if (document.querySelector('script[data-master-b2b="true"]')) return;
    const script = document.createElement("script");
    script.src = `${import.meta.env.BASE_URL}js/master-b2b.js`;
    script.dataset.masterB2b = "true";
    script.dataset.base = import.meta.env.BASE_URL.replace(/\/+$/, "");
    script.async = true;
    document.head.append(script);
  }, []);

  useSeo({
    title: "Szakember hirdetések – Munkák és szakmai lehetőségek",
    description: "Böngésszen a szakember hirdetések között: csapatok, szállás, események, eszközök és üzleti lehetőségek. Profi csomaggal legfeljebb 3, Maximalista csomaggal legfeljebb 15 aktív hirdetés adható fel.",
    keywords: "szakember hirdetések, szakmai apróhirdetés, szerszám, szakember, szállás, szakmai esemény",
    canonical: "/szakember-hirdetesek",
  });

  const [ads, setAds] = useState<MasterAd[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [activeType, setActiveType] = useState<AdType | "all">("all");
  const [search, setSearch] = useState("");

  const loadAds = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setLoadError(false);
    try {
      const response = await fetch(MASTER_ADS_URL, { credentials: "include", signal });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data: unknown = await response.json();
      if (!data || typeof data !== "object" || !Array.isArray((data as { ads?: unknown }).ads)) {
        throw new Error("Invalid response");
      }
      setAds((data as { ads: unknown[] }).ads.filter(isMasterAd));
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      setLoadError(true);
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadAds(controller.signal);
    return () => controller.abort();
  }, [loadAds]);

  const filteredAds = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("hu-HU");
    return ads.filter((ad) => {
      if (activeType !== "all" && ad.type !== activeType) return false;
      return !query || [ad.title, ad.description, ad.name, ad.city]
        .some((text) => text.toLocaleLowerCase("hu-HU").includes(query));
    });
  }, [ads, activeType, search]);

  return (
    <main className="min-h-[100dvh] bg-[#f4f1e9] text-[#223632]">
      <section className="relative overflow-hidden border-b border-[#d9d4c8] bg-[#e9e8dd]">
        <div className="pointer-events-none absolute inset-0 opacity-30" aria-hidden="true" style={{ backgroundImage: "radial-gradient(#7f8b7c 0.7px, transparent 0.7px)", backgroundSize: "22px 22px" }} />
        <div className="relative mx-auto grid max-w-6xl gap-12 px-5 pb-11 pt-8 sm:pb-16 sm:pt-16 lg:grid-cols-[minmax(0,1fr)_390px] lg:items-center lg:gap-12 lg:pb-16 lg:pt-16">
          <div>
            <div className="mb-6 flex items-center gap-3 text-[11px] font-black uppercase tracking-[0.22em] text-[#8c543d]">
              <span className="h-px w-9 bg-[#ad6a4d]" /> A szakma közös hirdetőtáblája
            </div>
            <h1 className="max-w-[710px] text-[clamp(3.1rem,6.2vw,5.2rem)] font-black leading-[0.98] tracking-[-0.065em] text-[#1c3835]">
              Egy jó munka <span className="font-serif font-normal italic text-[#aa624a]">kapcsolatokkal</span> kezdődik.
            </h1>
            <p className="mt-6 max-w-lg text-base leading-8 text-[#53625b] sm:mt-8 sm:text-lg">
              Böngésszen a szakember hirdetések között: jelentkezzen munkára, csatlakozzon egy csapathoz, vagy találjon segítséget és új szakmai lehetőségeket. Érdeklődjön közvetlenül a hirdetőnél.
            </p>
            <div className="mt-7 flex flex-wrap gap-2 sm:mt-9 sm:gap-3">
              <button data-testid="button-browse-ads" type="button" onClick={() => document.getElementById("temak")?.scrollIntoView({ behavior: "smooth" })}
                className="inline-flex min-h-12 items-center gap-2 rounded-sm bg-[#1c3835] px-4 py-3 text-sm font-extrabold text-[#faf7ee] transition-colors hover:bg-[#315b52] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1c3835] sm:gap-3 sm:px-6">
                Nézzen körül <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </button>
              <Link data-testid="link-maximalista-plan" href="/arjegyzek"
                className="inline-flex min-h-12 items-center gap-2 rounded-sm border border-[#1c3835] px-4 py-3 text-sm font-extrabold text-[#1c3835] transition-colors hover:bg-[#dcded0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1c3835] sm:gap-3 sm:px-6">
                Maximalista csomag <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <p className="mt-5 flex items-start gap-2 text-xs leading-5 text-[#65736a] sm:mt-7"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> Profi csomaggal legfeljebb 3, Maximalista csomaggal legfeljebb 15 hirdetés adható fel. A függőben lévő és a jóváhagyott, még le nem járt hirdetések is beleszámítanak; megjelenés adminisztrátori jóváhagyás után.</p>
            <p className="mt-3 max-w-lg text-xs leading-5 text-[#65736a]">Ez a mesterek saját hirdetési felülete. A megrendelői feladatok külön, a jelenleg szünetelő <Link href="/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok" data-testid="link-job-board-hero" className="font-bold underline underline-offset-2 hover:text-[#1c3835]">Munkabörzében</Link> kaptak helyet.</p>
          </div>
          <div className="relative mx-auto hidden h-[390px] w-full max-w-[390px] lg:block" aria-hidden="true">
            <div className="absolute inset-4 rotate-[5deg] border border-[#708173]/50 bg-[#cfdbcf] shadow-[14px_18px_0_#b6bcae]" />
            <div className="absolute left-0 top-7 flex h-[262px] w-[260px] -rotate-[8deg] flex-col bg-[#f9f2e0] p-7 shadow-[4px_12px_28px_rgba(35,45,35,0.16)]">
              <span className="absolute left-1/2 top-3 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-[#b5654f] shadow-[0_2px_2px_rgba(0,0,0,.2)]" />
              <span className="mt-5 text-[10px] font-black uppercase tracking-[0.23em] text-[#a65f49]">Szakember hirdetések</span>
              <span className="mt-7 font-serif text-[37px] italic leading-[1.08] text-[#244d45]">Van helye<br />a jó hírnek.</span>
              <span className="mt-auto h-px w-full bg-[#bbb7a6]" />
              <span className="mt-3 text-[10px] font-bold uppercase tracking-widest text-[#726f5d]">Szakmabeliektől · szakmabelieknek</span>
            </div>
            <div className="absolute bottom-0 right-0 flex h-[232px] w-[231px] rotate-[7deg] flex-col justify-between bg-[#b7664d] p-6 text-[#fff4e6] shadow-[4px_12px_28px_rgba(35,45,35,0.18)]">
              <span className="absolute left-1/2 top-3 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-[#eac87d] shadow-[0_2px_2px_rgba(0,0,0,.2)]" />
              <Handshake className="mt-5 h-12 w-12 stroke-[1.2]" />
              <span className="font-serif text-3xl italic leading-none">Egymás között.</span>
              <span className="border-t border-white/40 pt-3 text-[10px] font-bold uppercase tracking-[0.17em]">A közös tábla</span>
            </div>
          </div>
        </div>
      </section>

      {import.meta.env.DEV && (
        <section className="mx-auto max-w-6xl px-5 pt-12 sm:pt-16" aria-labelledby="demo-ad-title">
          <div className="mb-4 flex items-center gap-3">
            <span className="rounded-sm bg-[#aa624a] px-3 py-1 text-xs font-black uppercase tracking-widest text-white">Próbahirdetés</span>
            <span className="text-sm text-[#66746b]">Bemutató tartalom – nem valódi álláshirdetés</span>
          </div>
          <article data-testid="card-demo-ad" className="overflow-hidden border border-[#d3d0c1] bg-[#faf8f1] shadow-[4px_5px_0_#e0ded2]">
            <div className="flex flex-wrap items-center justify-between gap-4 bg-[#e5e8dc] px-6 py-4">
              <div className="inline-flex items-center gap-3">
                <div aria-label="Szakmester.hu logó" role="img" className="rounded-sm bg-[#0f1f4a] px-3 py-2 font-black tracking-tight shadow-sm">
                  <span className="text-[#f97316]">SZAK</span><span className="text-white">MESTER</span><span className="text-[10px] text-white/80">.HU</span>
                </div>
                <span className="text-sm font-bold text-[#244d45]">Szakmester.hu</span>
              </div>
              <span className="text-[11px] font-black uppercase tracking-[0.17em] text-[#244d45]">Csapat & munka / 01</span>
            </div>
            <div className="grid md:grid-cols-[0.88fr_1.12fr]">
              <img src={DEMO_IMAGE_URL} alt="Három szakember közösen tervez egy műhelyben – a próbahirdetés illusztrációja" className="h-64 w-full object-cover md:h-full" />
              <div className="flex flex-col px-6 pb-7 pt-6 sm:px-8">
                <h2 id="demo-ad-title" className="text-2xl font-black leading-snug tracking-[-0.025em] text-[#1c3835] sm:text-3xl">Csatlakozzon a Szakmester.hu közösségéhez!</h2>
                <p className="mt-4 text-sm leading-7 text-[#55645c]">Szeretné, hogy többen megismerjék a munkáját, és új szakmai kapcsolatokat építene? A Szakmester.hu közösségében a mesterek bemutathatják szakértelmüket és egymásra találhatnak a következő feladathoz.</p>
                <p className="mt-3 text-xs leading-5 text-[#7a6357]">Bemutató hirdetés: ezen a kártyán jelenleg nem fogadunk jelentkezést.</p>
                <div className="mt-6 grid gap-3 border-y border-[#deddd1] py-4 text-sm text-[#405a50] sm:grid-cols-2">
                  <p className="inline-flex items-start gap-2"><CalendarDays className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /><span>Feladva (minta):<br /><strong>{formatDate(DEMO_CREATED_AT.toISOString())}</strong></span></p>
                  <p className="inline-flex items-start gap-2"><Clock3 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /><span>Lejárat (minta):<br /><strong>{formatDate(DEMO_EXPIRES_AT.toISOString())}</strong></span></p>
                </div>
                <p className="mt-4 inline-flex items-center gap-2 text-sm text-[#617067]"><MapPin className="h-4 w-4" aria-hidden="true" />Országos / online</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <a href="mailto:info@szakmester.hu" className="inline-flex min-h-10 items-center gap-2 rounded-sm bg-[#244d45] px-4 text-sm font-bold text-white hover:bg-[#326659]"><Mail className="h-4 w-4" aria-hidden="true" />info@szakmester.hu</a>
                  <a href="tel:+36306547123" className="inline-flex min-h-10 items-center gap-2 rounded-sm border border-[#aeb8a9] px-4 text-sm font-bold text-[#244d45] hover:bg-[#e5e8dc]"><Phone className="h-4 w-4" aria-hidden="true" />+36 30 654 7123</a>
                </div>
                <p className="mt-3 text-xs text-[#7a6357]">Az oldal általános elérhetőségei; a minta nem jelentkezési felhívás.</p>
              </div>
            </div>
          </article>
          <details className="mt-6 rounded-sm border border-[#c9c9ba] bg-white p-5 text-[#223632]">
            <summary className="cursor-pointer font-bold">Adminisztrációs nézet: a próbahirdetés részletei</summary>
            <p className="mt-3 text-sm text-[#66746b]">Ez a nézet az adminfelületre készített előnézetet szemlélteti. Nincs elmentve, nem lehet jóváhagyni.</p>
            <div className="mt-5 space-y-3 border-t border-[#deddd1] pt-5 text-sm">
              <p><strong>Állapot:</strong> Próba – nem valódi hirdetés</p>
              <p><strong>Téma:</strong> Csapat & munka</p>
              <p><strong>Cím:</strong> Csatlakozzon a Szakmester.hu közösségéhez!</p>
              <p><strong>Hirdető:</strong> Szakmester.hu</p>
              <p><strong>Helyszín:</strong> Országos / online</p>
              <p><strong>Logó:</strong> Szakmester.hu</p>
              <p><strong>Kép:</strong> Szakemberek közösen dolgoznak egy műhelyben</p>
              <p><strong>Feladva (minta):</strong> {formatDate(DEMO_CREATED_AT.toISOString())}</p>
              <p><strong>Lejárat (minta):</strong> {formatDate(DEMO_EXPIRES_AT.toISOString())}</p>
              <p><strong>E-mail:</strong> info@szakmester.hu</p>
              <p><strong>Telefon:</strong> +36 30 654 7123</p>
            </div>
          </details>
        </section>
      )}

      <section id="temak" aria-labelledby="topics-heading" className="scroll-mt-6 mx-auto max-w-6xl px-5 pb-5 pt-14 sm:pt-20">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-[11px] font-black uppercase tracking-[0.2em] text-[#a45b43]">A táblán ezeknek van helye</span>
            <h2 id="topics-heading" className="mt-3 max-w-xl text-3xl font-black leading-tight tracking-[-0.04em] text-[#1c3835] sm:text-4xl">Merre nézne körül?</h2>
          </div>
          <p className="max-w-xs text-sm leading-6 text-[#66746b]">Válasszon egy témát: a kártyák a hozzá tartozó jóváhagyott hirdetésekhez vezetnek.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2" aria-label="Hirdetési témák">
          {CATEGORIES.map(({ value, label, Icon, description }) => {
            const art = CATEGORY_ART[value];
            return (
              <button key={value} data-testid={`button-category-jump-${value}`} type="button" onClick={() => {
                setActiveType(value);
                setSearch("");
                document.getElementById("hirdetesek")?.scrollIntoView({ behavior: "smooth" });
              }} className="group relative flex min-h-[244px] overflow-hidden rounded-[3px] border border-[#c9c9ba] p-6 text-left shadow-[4px_5px_0_#d7d5c8] transition-transform duration-200 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1c3835] sm:min-h-[280px] sm:p-8"
                style={{ backgroundColor: art.paper, color: art.ink }}>
                <span className="pointer-events-none absolute -right-8 -top-9 h-48 w-48 rounded-full border-[25px] opacity-30 sm:h-56 sm:w-56" style={{ borderColor: art.accent }} aria-hidden="true" />
                <span className="pointer-events-none absolute bottom-8 right-10 h-28 w-28 rotate-[-15deg] border-[12px] opacity-30 sm:h-36 sm:w-36" style={{ borderColor: art.accent }} aria-hidden="true" />
                <Icon className="pointer-events-none absolute bottom-6 right-5 h-28 w-28 stroke-[0.8] opacity-25 sm:bottom-7 sm:right-8 sm:h-40 sm:w-40" aria-hidden="true" />
                <span className="relative flex w-full flex-col">
                  <span className="flex items-start justify-between gap-4 border-b pb-4 text-[11px] font-black uppercase tracking-[0.17em]" style={{ borderColor: art.accent }}>
                    <span>Téma / {art.number}</span><ArrowRight className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                  <span className="mt-8 font-serif text-[clamp(2.1rem,3.5vw,3.3rem)] italic leading-none tracking-[-0.04em]">{label}</span>
                  <span className="mt-3 max-w-[270px] text-sm font-medium leading-6">{art.prompt}</span>
                  <span className="mt-3 max-w-[270px] text-xs leading-5 opacity-70">{description}</span>
                  <span className="mt-5 inline-flex w-fit items-center gap-2 border-b border-current pb-1 text-xs font-black uppercase tracking-[0.12em]">Hirdetések megtekintése <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section id="hirdetesek" className="scroll-mt-6 mx-auto max-w-6xl px-5 pb-16 pt-16 sm:pb-24 sm:pt-24" aria-labelledby="ads-heading">
        <div className="flex flex-col gap-6 border-b border-[#cccbbd] pb-8 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="text-[11px] font-black uppercase tracking-[0.2em] text-[#a45b43]">A hirdetőtábla</span>
            <h2 id="ads-heading" className="mt-3 text-3xl font-black tracking-[-0.04em] text-[#1c3835] sm:text-4xl">Szakember hirdetések</h2>
             <p className="mt-3 text-sm leading-6 text-[#66746b]">Itt az adminisztrátor által jóváhagyott hirdetések jelennek meg. A hirdető elérhetőségeinél közvetlenül érdeklődhet.</p>
          </div>
          {!loading && !loadError && <p data-testid="text-results-count" className="shrink-0 border-l-2 border-[#b5654f] pl-3 text-sm font-bold text-[#405a50]" aria-live="polite">{filteredAds.length} hirdetés</p>}
        </div>

        <div className="mt-7 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Szűrés kategória szerint">
            <button data-testid="button-filter-all" type="button" aria-pressed={activeType === "all"} onClick={() => setActiveType("all")}
              className={`min-h-11 shrink-0 rounded-sm border px-5 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1c3835] ${activeType === "all" ? "border-[#1c3835] bg-[#1c3835] text-[#faf7ee]" : "border-[#cccbbd] bg-[#faf8f1] text-[#26433a] hover:border-[#1c3835]"}`}>Összes</button>
            {CATEGORIES.map(({ value, short }) => (
              <button key={value} data-testid={`button-filter-${value}`} type="button" aria-pressed={activeType === value} onClick={() => setActiveType(value)}
                className={`min-h-11 shrink-0 rounded-sm border px-5 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1c3835] ${activeType === value ? "border-[#1c3835] bg-[#1c3835] text-[#faf7ee]" : "border-[#cccbbd] bg-[#faf8f1] text-[#26433a] hover:border-[#1c3835]"}`}>{short}</button>
            ))}
          </div>
          <label className="relative block w-full lg:max-w-[270px]">
            <span className="sr-only">Keresés a hirdetések között</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#66746b]" aria-hidden="true" />
            <input data-testid="input-search-ads" value={search} onChange={(event) => setSearch(event.target.value)}
              type="search" placeholder="Keressen a hirdetésekben" className="min-h-11 w-full rounded-sm border border-[#cccbbd] bg-[#faf8f1] py-2 pl-11 pr-4 text-sm text-[#1c3835] outline-none placeholder:text-[#66746b] focus:border-[#1c3835] focus:ring-2 focus:ring-[#1c3835]/15" />
          </label>
        </div>

        <div className="mt-8" aria-live="polite">
          {loading ? (
            <div data-testid="status-ads-loading" role="status" className="grid gap-4 md:grid-cols-2">
              <span className="sr-only">Hirdetések betöltése folyamatban</span>
              {[0, 1].map((item) => <div key={item} className="animate-pulse border border-[#d2d0c3] bg-[#faf8f1] p-7" aria-hidden="true"><div className="h-5 w-24 rounded bg-[#e6e5d9]" /><div className="mt-6 h-6 w-3/4 rounded bg-[#e6e5d9]" /><div className="mt-4 h-4 w-full rounded bg-[#e6e5d9]" /><div className="mt-2 h-4 w-2/3 rounded bg-[#e6e5d9]" /><div className="mt-9 h-4 w-1/3 rounded bg-[#e6e5d9]" /></div>)}
            </div>
          ) : loadError ? (
            <div data-testid="status-ads-error" role="alert" className="border-l-4 border-[#ad644a] bg-[#f7e9df] px-6 py-9">
              <CircleAlert className="h-7 w-7 text-[#99543d]" aria-hidden="true" />
              <h3 className="mt-3 text-xl font-black">Nem sikerült betölteni a hirdetéseket</h3>
              <p className="mt-2 text-sm text-[#5b675f]">Lehet, hogy átmeneti hiba történt. Próbálja újra.</p>
              <button data-testid="button-retry-ads" type="button" onClick={() => void loadAds()} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-sm bg-[#1c3835] px-5 font-bold text-[#faf7ee] hover:bg-[#315b52] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1c3835]"><RotateCcw className="h-4 w-4" aria-hidden="true" /> Újrapróbálom</button>
            </div>
          ) : filteredAds.length === 0 ? (
            <div data-testid="status-ads-empty" className="relative overflow-hidden border border-[#d3d0c1] bg-[#faf8f1] px-6 py-10 sm:px-10">
              <div className="pointer-events-none absolute -bottom-16 -right-10 h-44 w-44 rounded-full border-[24px] border-[#e7e7d9]" aria-hidden="true" />
              <span className="relative flex h-12 w-12 items-center justify-center rounded-full bg-[#dfe7dc] text-[#285247]"><Megaphone className="h-5 w-5" aria-hidden="true" /></span>
              <h3 className="relative mt-5 font-serif text-2xl italic text-[#1c3835] sm:text-3xl">{ads.length === 0 ? "Itt még várja helyét az első hirdetés." : "Most nincs találat."}</h3>
              <p className="relative mt-3 max-w-xl text-sm leading-7 text-[#5b675f]">{ads.length === 0 ? "Itt hamarosan a Profi és Maximalista mesterek jóváhagyott hirdetéseit böngészheti. A próbahirdetés az oldal tetején mutatja a tervezett megjelenést." : "Próbáljon másik kifejezést vagy kategóriát. A fenti témák bármikor újra böngészhetők."}</p>
               {ads.length === 0 ? (
                <Link href="/arjegyzek" className="relative mt-6 inline-flex min-h-11 items-center gap-2 rounded-sm bg-[#1c3835] px-5 font-bold text-[#faf7ee] hover:bg-[#315b52] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1c3835]">Profi és Maximalista csomagok <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
              ) : (
                <button data-testid="button-clear-filters" type="button" onClick={() => { setSearch(""); setActiveType("all"); }} className="relative mt-6 inline-flex min-h-11 items-center gap-2 rounded-sm bg-[#1c3835] px-5 font-bold text-[#faf7ee] hover:bg-[#315b52] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1c3835]"><X className="h-4 w-4" aria-hidden="true" /> Szűrők törlése</button>
              )}
            </div>
          ) : (
            <div className="space-y-12">
              {[...CATEGORIES, ...B2B_TYPES].filter((category) => activeType === "all" || category.value === activeType).map((category) => {
                const categoryAds = filteredAds.filter((ad) => ad.type === category.value);
                if (!categoryAds.length) return null;
                const art = CATEGORY_ART[category.value];
                const Icon = category.Icon;
                return (
                  <div key={category.value}>
                    <div className="mb-5 flex items-center gap-4">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm" style={{ backgroundColor: art.paper, color: art.ink }}><Icon className="h-5 w-5" aria-hidden="true" /></span>
                      <h3 className="font-serif text-2xl italic text-[#1c3835] sm:text-3xl">{category.label}</h3>
                      <span className="h-px flex-1 bg-[#cfcec0]" aria-hidden="true" />
                      <span className="text-xs font-bold text-[#66746b]">{categoryAds.length}</span>
                    </div>
                    <div className="grid gap-4 md:grid-cols-2">
                      {categoryAds.map((ad) => {
                        const date = formatDate(ad.createdAt);
                        return (
                          <article data-testid={`card-ad-${ad.id}`} key={ad.id} className="flex min-w-0 flex-col overflow-hidden border border-[#d3d0c1] bg-[#faf8f1] shadow-[3px_4px_0_#e0ded2]">
                            <div className="relative flex min-h-20 items-center justify-between overflow-hidden px-6 py-4" style={{ backgroundColor: art.paper, color: art.ink }}>
                              <span className="relative z-10 text-[11px] font-black uppercase tracking-[0.17em]">{ad.categoryName || category.label} / {art.number}</span>
                              <Icon className="absolute -right-3 -top-6 h-28 w-28 stroke-[0.8] opacity-20" aria-hidden="true" />
                              {date && <time dateTime={ad.createdAt} className="relative z-10 text-xs font-medium">Feladva: {date}</time>}
                            </div>
                            {localAdImageUrl(ad.imageUrl) && <img src={localAdImageUrl(ad.imageUrl)!} alt={`${ad.name} hirdetéséhez feltöltött kép`} className="h-48 w-full object-cover" loading="lazy" />}
                            <div className="flex flex-1 flex-col px-6 pb-6 pt-6 sm:px-7">
                              <div className="mb-5 flex items-center gap-3">
                                {localAdImageUrl(ad.logoUrl) ? <img src={localAdImageUrl(ad.logoUrl)!} alt={`${ad.name} logója`} className="h-11 w-11 rounded-sm border border-[#d3d0c1] bg-white object-contain p-1" loading="lazy" /> : <span className="flex h-11 w-11 items-center justify-center rounded-sm bg-[#e5e8dc] text-lg font-black text-[#244d45]" aria-label="Nincs feltöltött hirdetői logó">{ad.name.slice(0, 1).toLocaleUpperCase("hu-HU")}</span>}
                                <div><span className="selectable-contact block text-sm font-bold text-[#1c3835]" data-contact-field="name">{ad.name}</span><span className="text-xs text-[#66746b]">{ad.logoUrl ? "Hirdető" : "Logó nincs feltöltve"}</span></div>
                              </div>
                              <h4 data-testid={`text-ad-title-${ad.id}`} className="break-words text-xl font-black leading-snug tracking-[-0.025em] text-[#1c3835] sm:text-2xl">{ad.title}</h4>
                              <p data-testid={`text-ad-description-${ad.id}`} className="mt-4 flex-1 whitespace-pre-wrap break-words text-sm leading-7 text-[#55645c]">{ad.description}</p>
                              {ad.expiresAt && formatDate(ad.expiresAt) && <p className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#78562b]"><Clock3 className="h-4 w-4" aria-hidden="true" />Lejárat: <time dateTime={ad.expiresAt}>{formatDate(ad.expiresAt)}</time></p>}
                              <div className="mt-7 border-t border-[#deddd1] pt-5">
                                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
                                  <span className="font-bold text-[#1c3835]">{ad.name}</span>
                                  {ad.city && <span className="inline-flex items-center gap-1.5 text-[#617067]"><MapPin className="h-4 w-4" aria-hidden="true" />{ad.city}</span>}
                                </div>
                                <div className="mt-4 flex flex-wrap gap-2">
                                  {ad.email && <a data-testid={`link-email-ad-${ad.id}`} href={`mailto:${ad.email}`} className="inline-flex min-h-10 max-w-full items-center gap-2 break-all rounded-sm px-4 py-2 text-xs font-bold transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1c3835]" style={{ backgroundColor: art.ink, color: "#faf8f1" }}><Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> {ad.email}</a>}
                                  {ad.phone && <a data-testid={`link-phone-ad-${ad.id}`} href={`tel:${ad.phone.replace(/[^\d+]/g, "")}`} className="inline-flex min-h-10 items-center gap-2 rounded-sm border border-[#c7c9bb] px-4 text-xs font-bold text-[#1c3835] transition-colors hover:bg-[#e8e9dd] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1c3835]"><Phone className="h-3.5 w-3.5" aria-hidden="true" /> {ad.phone}</a>}
                                </div>
                              </div>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

       <section className="border-y border-[#c5cfc2] bg-[#dfe8db] px-5 py-14 sm:py-20" aria-labelledby="submit-heading">
         <div className="mx-auto flex max-w-6xl flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
           <div>
             <span className="text-[11px] font-black uppercase tracking-[0.2em] text-[#99543d]">Mestereknek</span>
             <h2 id="submit-heading" className="mt-3 font-serif text-3xl italic text-[#1c3835] sm:text-4xl">Szeretne ezen a táblán hirdetni?</h2>
             <p className="mt-3 max-w-2xl leading-7 text-[#52675c]">Profi csomaggal legfeljebb 3, Maximalista csomaggal legfeljebb 15 hirdetést adhat fel. A függőben lévő és jóváhagyott, még le nem járt hirdetések is beleszámítanak; a megjelenés adminisztrátori jóváhagyáshoz kötött.</p>
           </div>
           <Link href="/arjegyzek" className="inline-flex min-h-12 shrink-0 items-center gap-2 self-start rounded-sm bg-[#1c3835] px-5 py-3 text-sm font-bold text-white hover:bg-[#315b52]">Csomagok megtekintése <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
         </div>
       </section>

       <section className="mx-auto max-w-6xl px-5 py-12 sm:py-16" aria-labelledby="more-heading">
        <div className="flex flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div><h2 id="more-heading" className="text-xl font-black text-[#0f1f4a]">Megrendelőként keres mestert?</h2><p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">Ez a felület a mesterek saját hirdetéseié. A megrendelői feladatoknak külön helye van a Munkabörzében, amely jelenleg szünetel.</p></div>
          <Link href="/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok" data-testid="link-job-board-bottom" className="inline-flex min-h-11 shrink-0 items-center gap-2 self-start rounded-xl border border-[#0f1f4a] px-5 text-sm font-bold text-[#0f1f4a] transition-colors hover:bg-[#eef2fb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e3a8a]">A Munkabörzéről <ChevronRight className="h-4 w-4" aria-hidden="true" /></Link>
        </div>
      </section>
    </main>
  );
}