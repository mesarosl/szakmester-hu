import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Link } from "wouter";
import {
  ArrowDown,
  ArrowRight,
  CalendarDays,
  Check,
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
  Send,
  ShieldCheck,
  UsersRound,
  X,
} from "lucide-react";
import { useSeo } from "@/hooks/useSeo";

type AdType = "team" | "accommodation" | "events" | "tools";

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
};

type FormValues = {
  type: AdType | "";
  title: string;
  description: string;
  name: string;
  city: string;
  email: string;
  phone: string;
  consent: boolean;
  website: string;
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
};

const EMPTY_FORM: FormValues = {
  type: "",
  title: "",
  description: "",
  name: "",
  city: "",
  email: "",
  phone: "",
  consent: false,
  website: "",
};

const INPUT_CLASS =
  "w-full min-h-12 rounded-sm border border-[#c9ccbf] bg-[#fffdf7] px-4 py-3 text-[15px] text-[#1c3835] placeholder:text-[#899087] outline-none transition-colors focus:border-[#285a4d] focus:ring-2 focus:ring-[#285a4d]/15";
const LABEL_CLASS = "mb-2 block text-sm font-bold text-[#1c3835]";
const MASTER_ADS_URL = `${import.meta.env.BASE_URL}php/master-ads.php`;

function isAdType(value: unknown): value is AdType {
  return CATEGORIES.some((category) => category.value === value);
}

function isMasterAd(value: unknown): value is MasterAd {
  if (!value || typeof value !== "object") return false;
  const ad = value as Record<string, unknown>;
  return (
    (typeof ad.id === "string" || typeof ad.id === "number") &&
    isAdType(ad.type) &&
    ["title", "description", "name", "city", "email", "phone", "createdAt"].every(
      (field) => typeof ad[field] === "string"
    )
  );
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ""
    : new Intl.DateTimeFormat("hu-HU", { year: "numeric", month: "long", day: "numeric" }).format(date);
}

function getErrorMessage(status: number) {
  if (status === 429) return "Túl sok kérés érkezett. Kérjük, próbálja meg később.";
  if (status >= 500) return "A szerver jelenleg nem elérhető. Kérjük, próbálja meg később.";
  return "A hirdetést most nem sikerült elküldeni. Ellenőrizze az adatokat, majd próbálja újra.";
}

export function MesterekHirdetesei() {
  useSeo({
    title: "Mesterek hirdetései – Szakmai apróhirdetések",
    description: "Szakmesterek saját hirdetései: csapat, szállás, szakmai események és eszközök. Böngésszen a jóváhagyott hirdetések között, vagy küldje be sajátját regisztráció nélkül.",
    keywords: "mesterek hirdetései, szakmai apróhirdetés, szerszám, szakember, szállás, szakmai esemény",
    canonical: "/mesterek-hirdetesei",
  });

  const [ads, setAds] = useState<MasterAd[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [activeType, setActiveType] = useState<AdType | "all">("all");
  const [search, setSearch] = useState("");
  const [form, setForm] = useState<FormValues>(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof FormValues, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const formRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const errorRef = useRef<HTMLDivElement>(null);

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

  function setField<K extends keyof FormValues>(key: K, value: FormValues[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setFieldErrors((current) => ({ ...current, [key]: undefined }));
    if (submitError) setSubmitError("");
  }

  function scrollToForm(type?: AdType) {
    if (type) setField("type", type);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    window.setTimeout(() => document.getElementById("master-ad-type")?.focus({ preventScroll: true }), 450);
  }

  function validate(values: FormValues) {
    const errors: Partial<Record<keyof FormValues, string>> = {};
    if (!isAdType(values.type)) errors.type = "Válasszon egy kategóriát.";
    if (values.title.trim().length < 5) errors.title = "A cím legalább 5 karakter legyen.";
    if (values.title.trim().length > 120) errors.title = "A cím legfeljebb 120 karakter lehet.";
    if (values.description.trim().length < 20) errors.description = "A leírás legalább 20 karakter legyen.";
    if (values.description.trim().length > 3000) errors.description = "A leírás legfeljebb 3000 karakter lehet.";
    if (values.name.trim().length < 2) errors.name = "Adja meg a nevét.";
    if (values.city.trim().length < 2) errors.city = "Adja meg a települést.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) errors.email = "Adjon meg egy érvényes e-mail-címet.";
    if (values.phone.trim() && !/^[+\d ()/.-]{6,30}$/.test(values.phone.trim())) errors.phone = "Ellenőrizze a telefonszámot.";
    if (!values.consent) errors.consent = "A beküldéshez szükséges a hozzájárulás.";
    return errors;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    const errors = validate(form);
    setFieldErrors(errors);
    if (Object.keys(errors).length) {
      const firstField = Object.keys(errors)[0];
      document.getElementById(`master-ad-${firstField}`)?.focus();
      return;
    }
    setSubmitting(true);
    setSubmitError("");
    try {
      const response = await fetch(MASTER_ADS_URL, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: form.type,
          title: form.title.trim(),
          description: form.description.trim(),
          name: form.name.trim(),
          city: form.city.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          consent: form.consent,
          website: form.website,
        }),
      });
      let data: unknown;
      try { data = await response.json(); } catch { /* A server error may not have a JSON body. */ }
      if (!response.ok || !data || typeof data !== "object" || (data as { ok?: unknown }).ok !== true) {
        const serverMessage = data && typeof data === "object" && typeof (data as { error?: unknown }).error === "string"
          ? (data as { error: string }).error
          : getErrorMessage(response.status);
        throw new Error(serverMessage);
      }
      setForm(EMPTY_FORM);
      setFieldErrors({});
      setSuccessMessage(typeof (data as { message?: unknown }).message === "string"
        ? (data as { message: string }).message
        : "Hirdetését megkaptuk. Az adminisztrátori jóváhagyás után jelenhet meg az oldalon.");
      window.setTimeout(() => successRef.current?.focus(), 0);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Nem sikerült elküldeni a hirdetést. Próbálja újra.");
      window.setTimeout(() => errorRef.current?.focus(), 0);
    } finally {
      setSubmitting(false);
    }
  }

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
              Emberek, helyek, események és eszközök. Böngésszen a mesterek saját hirdetései között, vagy tegye ki a sajátját a táblára.
            </p>
            <div className="mt-7 flex flex-wrap gap-2 sm:mt-9 sm:gap-3">
              <button data-testid="button-browse-ads" type="button" onClick={() => document.getElementById("temak")?.scrollIntoView({ behavior: "smooth" })}
                className="inline-flex min-h-12 items-center gap-2 rounded-sm bg-[#1c3835] px-4 py-3 text-sm font-extrabold text-[#faf7ee] transition-colors hover:bg-[#315b52] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1c3835] sm:gap-3 sm:px-6">
                Nézzen körül <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </button>
              <button data-testid="button-open-submission" type="button" onClick={() => scrollToForm()}
                className="inline-flex min-h-12 items-center gap-2 rounded-sm border border-[#1c3835] px-4 py-3 text-sm font-extrabold text-[#1c3835] transition-colors hover:bg-[#dcded0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1c3835] sm:gap-3 sm:px-6">
                Hirdetést adok fel <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-5 flex items-start gap-2 text-xs leading-5 text-[#65736a] sm:mt-7"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> Beküldés regisztráció nélkül; közzététel adminisztrátori jóváhagyás után.</p>
            <p className="mt-3 max-w-lg text-xs leading-5 text-[#65736a]">Ez a mesterek saját hirdetési felülete. A megrendelői feladatok külön, a jelenleg szünetelő <Link href="/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok" data-testid="link-job-board-hero" className="font-bold underline underline-offset-2 hover:text-[#1c3835]">Munkabörzében</Link> kaptak helyet.</p>
          </div>
          <div className="relative mx-auto hidden h-[390px] w-full max-w-[390px] lg:block" aria-hidden="true">
            <div className="absolute inset-4 rotate-[5deg] border border-[#708173]/50 bg-[#cfdbcf] shadow-[14px_18px_0_#b6bcae]" />
            <div className="absolute left-0 top-7 flex h-[262px] w-[260px] -rotate-[8deg] flex-col bg-[#f9f2e0] p-7 shadow-[4px_12px_28px_rgba(35,45,35,0.16)]">
              <span className="absolute left-1/2 top-3 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-[#b5654f] shadow-[0_2px_2px_rgba(0,0,0,.2)]" />
              <span className="mt-5 text-[10px] font-black uppercase tracking-[0.23em] text-[#a65f49]">Mesterek hirdetései</span>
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
            <h2 id="ads-heading" className="mt-3 text-3xl font-black tracking-[-0.04em] text-[#1c3835] sm:text-4xl">A mesterek hirdetései</h2>
            <p className="mt-3 text-sm leading-6 text-[#66746b]">Itt kizárólag adminisztrátor által jóváhagyott bejegyzések jelennek meg.</p>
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
              <p className="relative mt-3 max-w-xl text-sm leading-7 text-[#5b675f]">{ads.length === 0 ? "A témákat már felfedezheti fentebb. Ha van mit megosztania a szakmával, küldje be hirdetését; jóváhagyás után jelenik meg ezen a táblán." : "Próbáljon másik kifejezést vagy kategóriát. A fenti témák bármikor újra böngészhetők."}</p>
              {ads.length === 0 ? (
                <button data-testid="button-empty-submit" type="button" onClick={() => scrollToForm(activeType === "all" ? undefined : activeType)} className="relative mt-6 inline-flex min-h-11 items-center gap-2 rounded-sm bg-[#1c3835] px-5 font-bold text-[#faf7ee] hover:bg-[#315b52] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1c3835]">Hirdetést adok fel <ArrowRight className="h-4 w-4" aria-hidden="true" /></button>
              ) : (
                <button data-testid="button-clear-filters" type="button" onClick={() => { setSearch(""); setActiveType("all"); }} className="relative mt-6 inline-flex min-h-11 items-center gap-2 rounded-sm bg-[#1c3835] px-5 font-bold text-[#faf7ee] hover:bg-[#315b52] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1c3835]"><X className="h-4 w-4" aria-hidden="true" /> Szűrők törlése</button>
              )}
            </div>
          ) : (
            <div className="space-y-12">
              {CATEGORIES.filter((category) => activeType === "all" || category.value === activeType).map((category) => {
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
                              <span className="relative z-10 text-[11px] font-black uppercase tracking-[0.17em]">{category.label} / {art.number}</span>
                              <Icon className="absolute -right-3 -top-6 h-28 w-28 stroke-[0.8] opacity-20" aria-hidden="true" />
                              {date && <time dateTime={ad.createdAt} className="relative z-10 text-xs font-medium">{date}</time>}
                            </div>
                            <div className="flex flex-1 flex-col px-6 pb-6 pt-6 sm:px-7">
                              <h4 data-testid={`text-ad-title-${ad.id}`} className="break-words text-xl font-black leading-snug tracking-[-0.025em] text-[#1c3835] sm:text-2xl">{ad.title}</h4>
                              <p data-testid={`text-ad-description-${ad.id}`} className="mt-4 flex-1 whitespace-pre-wrap break-words text-sm leading-7 text-[#55645c]">{ad.description}</p>
                              <div className="mt-7 border-t border-[#deddd1] pt-5">
                                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
                                  <span className="font-bold text-[#1c3835]">{ad.name}</span>
                                  {ad.city && <span className="inline-flex items-center gap-1.5 text-[#617067]"><MapPin className="h-4 w-4" aria-hidden="true" />{ad.city}</span>}
                                </div>
                                <div className="mt-4 flex flex-wrap gap-2">
                                  {ad.email && <a data-testid={`link-email-ad-${ad.id}`} href={`mailto:${ad.email}`} className="inline-flex min-h-10 items-center gap-2 rounded-sm px-4 text-xs font-bold transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1c3835]" style={{ backgroundColor: art.ink, color: "#faf8f1" }}><Mail className="h-3.5 w-3.5" aria-hidden="true" /> E-mail küldése</a>}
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

      <section id="hirdetes-feladas" className="border-y border-[#c5cfc2] bg-[#dfe8db] px-5 py-14 sm:py-20" aria-labelledby="submit-heading">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[0.78fr_1.22fr] lg:gap-16">
          <div className="lg:sticky lg:top-8 lg:self-start">
            <span className="text-[11px] font-black uppercase tracking-[0.2em] text-[#99543d]">Tegye ki a táblára</span>
            <h2 id="submit-heading" className="mt-3 font-serif text-4xl italic leading-tight tracking-[-0.04em] text-[#1c3835] sm:text-5xl">Van valami, amit megosztana a szakmával?</h2>
            <p className="mt-5 max-w-md leading-7 text-[#52675c]">Írja meg a hirdetését. Beküldéséhez nem kell regisztrálnia; az oldal többi regisztrációja és hirdetésfeladása továbbra is szünetel.</p>
            <div className="mt-8 space-y-5 border-l-2 border-[#9cac9c] pl-5">
              <div className="flex gap-3"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#1c3835] text-xs font-bold text-[#faf7ee]">1</span><div><strong className="block text-sm text-[#1c3835]">Töltse ki az adatokat</strong><p className="mt-1 text-sm leading-6 text-[#52675c]">Válasszon témát, és írjon egyértelmű leírást.</p></div></div>
              <div className="flex gap-3"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#1c3835] text-xs font-bold text-[#faf7ee]">2</span><div><strong className="block text-sm text-[#1c3835]">Adminisztrátori ellenőrzés</strong><p className="mt-1 text-sm leading-6 text-[#52675c]">A beküldött hirdetést manuálisan átnézzük. A beküldés nem jelent automatikus megjelenést.</p></div></div>
              <div className="flex gap-3"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#1c3835] text-xs font-bold text-[#faf7ee]">3</span><div><strong className="block text-sm text-[#1c3835]">Megjelenés jóváhagyás után</strong><p className="mt-1 text-sm leading-6 text-[#52675c]">A jóváhagyott hirdetés és kapcsolattartási adatai nyilvánossá válnak.</p></div></div>
            </div>
          </div>

          <div ref={formRef} className="scroll-mt-6 rounded-sm border border-[#c4cfc2] bg-[#faf8f1] p-5 shadow-[8px_10px_0_#c7d3c5] sm:p-8">
            {successMessage ? (
              <div ref={successRef} tabIndex={-1} data-testid="status-submit-success" role="status" className="rounded-xl bg-[#edf6f0] px-6 py-12 text-center outline-none">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#d7ecde] text-[#236847]"><Check className="h-7 w-7" aria-hidden="true" /></span>
                <h3 className="mt-5 text-2xl font-black text-[#0f1f4a]">Köszönjük a beküldést!</h3>
                <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-slate-700">{successMessage}</p>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">A hirdetés csak manuális adminisztrátori jóváhagyás után jelenik meg, így most még nem látható a listában.</p>
                <button data-testid="button-submit-another" type="button" onClick={() => { setSuccessMessage(""); window.setTimeout(() => document.getElementById("master-ad-type")?.focus(), 0); }} className="mt-7 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#0f1f4a] px-5 font-bold text-white hover:bg-[#1e3a8a]">Új hirdetést írok <ArrowRight className="h-4 w-4" aria-hidden="true" /></button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate aria-label="Szakmai hirdetés beküldése">
                <div className="mb-7 flex items-start justify-between gap-4 border-b border-slate-100 pb-6">
                  <div><h3 className="text-xl font-black text-[#0f1f4a]">Hirdetés beküldése</h3><p className="mt-1 text-sm text-slate-500">A *-gal jelölt mezők kötelezők.</p></div>
                  <span className="hidden shrink-0 rounded-lg bg-[#fff5dc] px-3 py-1.5 text-xs font-extrabold text-[#80521a] sm:inline-flex">Díjmentes beküldés</span>
                </div>
                <div className="space-y-5">
                  <div>
                    <label htmlFor="master-ad-type" className={LABEL_CLASS}>Kategória *</label>
                    <select id="master-ad-type" data-testid="select-ad-type" value={form.type} onChange={(event) => setField("type", event.target.value as FormValues["type"])} aria-invalid={!!fieldErrors.type} aria-describedby={fieldErrors.type ? "master-ad-type-error" : undefined} className={INPUT_CLASS}>
                      <option value="">Válasszon kategóriát</option>
                      {CATEGORIES.map((category) => <option key={category.value} value={category.value}>{category.label}</option>)}
                    </select>
                    {fieldErrors.type && <p id="master-ad-type-error" className="mt-1 text-sm text-red-700">{fieldErrors.type}</p>}
                  </div>
                  <div>
                    <label htmlFor="master-ad-title" className={LABEL_CLASS}>Hirdetés címe *</label>
                    <input id="master-ad-title" data-testid="input-ad-title" value={form.title} onChange={(event) => setField("title", event.target.value)} maxLength={120} placeholder="Röviden, miről szól a hirdetés?" aria-invalid={!!fieldErrors.title} aria-describedby={fieldErrors.title ? "master-ad-title-error" : undefined} className={INPUT_CLASS} />
                    {fieldErrors.title && <p id="master-ad-title-error" className="mt-1 text-sm text-red-700">{fieldErrors.title}</p>}
                  </div>
                  <div>
                    <label htmlFor="master-ad-description" className={LABEL_CLASS}>Részletes leírás *</label>
                    <textarea id="master-ad-description" data-testid="textarea-ad-description" value={form.description} onChange={(event) => setField("description", event.target.value)} maxLength={3000} rows={6} placeholder="Írja le a fontos részleteket, a helyszínt, az állapotot vagy a feltételeket." aria-invalid={!!fieldErrors.description} aria-describedby={fieldErrors.description ? "master-ad-description-error" : "master-ad-description-hint"} className={`${INPUT_CLASS} min-h-[148px] resize-y`} />
                    <div className="mt-1 flex justify-between gap-2 text-xs text-slate-500"><span id="master-ad-description-hint">Legalább 20 karakter.</span><span>{form.description.length}/3000</span></div>
                    {fieldErrors.description && <p id="master-ad-description-error" className="mt-1 text-sm text-red-700">{fieldErrors.description}</p>}
                  </div>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="master-ad-name" className={LABEL_CLASS}>Kapcsolattartó neve *</label>
                      <input id="master-ad-name" data-testid="input-ad-name" value={form.name} onChange={(event) => setField("name", event.target.value)} autoComplete="name" maxLength={120} placeholder="Az Ön neve" aria-invalid={!!fieldErrors.name} aria-describedby={fieldErrors.name ? "master-ad-name-error" : undefined} className={INPUT_CLASS} />
                      {fieldErrors.name && <p id="master-ad-name-error" className="mt-1 text-sm text-red-700">{fieldErrors.name}</p>}
                    </div>
                    <div>
                      <label htmlFor="master-ad-city" className={LABEL_CLASS}>Település *</label>
                      <input id="master-ad-city" data-testid="input-ad-city" value={form.city} onChange={(event) => setField("city", event.target.value)} autoComplete="address-level2" maxLength={120} placeholder="Pl. Szeged" aria-invalid={!!fieldErrors.city} aria-describedby={fieldErrors.city ? "master-ad-city-error" : undefined} className={INPUT_CLASS} />
                      {fieldErrors.city && <p id="master-ad-city-error" className="mt-1 text-sm text-red-700">{fieldErrors.city}</p>}
                    </div>
                  </div>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="master-ad-email" className={LABEL_CLASS}>E-mail-cím *</label>
                      <input id="master-ad-email" data-testid="input-ad-email" type="email" value={form.email} onChange={(event) => setField("email", event.target.value)} autoComplete="email" maxLength={254} placeholder="nev@pelda.hu" aria-invalid={!!fieldErrors.email} aria-describedby={fieldErrors.email ? "master-ad-email-error" : "master-ad-email-hint"} className={INPUT_CLASS} />
                      <p id="master-ad-email-hint" className="mt-1 text-xs leading-5 text-slate-500">Jóváhagyás után az e-mail-cím nyilvános lesz.</p>
                      {fieldErrors.email && <p id="master-ad-email-error" className="mt-1 text-sm text-red-700">{fieldErrors.email}</p>}
                    </div>
                    <div>
                      <label htmlFor="master-ad-phone" className={LABEL_CLASS}>Telefonszám <span className="font-normal text-slate-500">(nem kötelező)</span></label>
                      <input id="master-ad-phone" data-testid="input-ad-phone" type="tel" value={form.phone} onChange={(event) => setField("phone", event.target.value)} autoComplete="tel" maxLength={30} placeholder="+36 ..." aria-invalid={!!fieldErrors.phone} aria-describedby={fieldErrors.phone ? "master-ad-phone-error" : "master-ad-phone-hint"} className={INPUT_CLASS} />
                      <p id="master-ad-phone-hint" className="mt-1 text-xs leading-5 text-slate-500">Ha megadja, jóváhagyás után ez is nyilvános lesz.</p>
                      {fieldErrors.phone && <p id="master-ad-phone-error" className="mt-1 text-sm text-red-700">{fieldErrors.phone}</p>}
                    </div>
                  </div>
                  <div className="absolute -left-[10000px] h-px w-px overflow-hidden" aria-hidden="true">
                    <label htmlFor="master-ad-website">Weboldal</label>
                    <input id="master-ad-website" data-testid="input-ad-website" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={(event) => setField("website", event.target.value)} />
                  </div>
                  <div className="rounded-xl border border-[#dce5f1] bg-[#f6f8fc] p-4">
                    <label htmlFor="master-ad-consent" className="flex cursor-pointer items-start gap-3 text-sm leading-6 text-[#142650]">
                      <input id="master-ad-consent" data-testid="checkbox-ad-consent" type="checkbox" checked={form.consent} onChange={(event) => setField("consent", event.target.checked)} aria-invalid={!!fieldErrors.consent} aria-describedby={fieldErrors.consent ? "master-ad-consent-error" : undefined} className="mt-1 h-4 w-4 shrink-0 accent-[#1e3a8a]" />
                       <span>Kijelentem, hogy a saját vagy az általam képviselt szakmai hirdetést küldöm be. Hozzájárulok, hogy a hirdetésem és a megadott kapcsolattartási adataim az adminisztrátori jóváhagyás után nyilvánosan megjelenjenek. Megismertem az <Link href="/adatvedelem" data-testid="link-privacy-policy" target="_blank" rel="noopener noreferrer" className="font-bold text-[#1e3a8a] underline underline-offset-2 hover:text-[#b26118]">adatvédelmi tájékoztatót</Link>. *</span>
                    </label>
                    {fieldErrors.consent && <p id="master-ad-consent-error" className="mt-2 text-sm text-red-700">{fieldErrors.consent}</p>}
                  </div>
                </div>
                {submitError && <div ref={errorRef} tabIndex={-1} data-testid="status-submit-error" role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-800 outline-none">{submitError}</div>}
                <button data-testid="button-submit-ad" type="submit" disabled={submitting} className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#fbbf24] px-6 py-3 text-sm font-extrabold text-[#0f1f4a] transition-colors hover:bg-[#fcd34d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e3a8a] disabled:cursor-not-allowed disabled:opacity-60">
                  {submitting ? "Beküldés folyamatban…" : "Hirdetés beküldése jóváhagyásra"} <Send className="h-4 w-4" aria-hidden="true" />
                </button>
                <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-slate-500"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#1e3a8a]" aria-hidden="true" />A beküldés nem jelenti a hirdetés automatikus közzétételét vagy a hirdető személyazonosságának ellenőrzését.</p>
              </form>
            )}
          </div>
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