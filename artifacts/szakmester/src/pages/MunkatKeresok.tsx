import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useListJobSeekers, useCreateJobSeeker, getListJobSeekersQueryKey } from "@workspace/api-client-react";
import { useSeo } from "@/hooks/useSeo";
import { Search, MapPin, Phone, Mail, Briefcase, Calendar, X, ChevronDown, CheckCircle, Users, PlusCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

const HUNGARIAN_COUNTIES = [
  "Budapest", "Baranya", "Bács-Kiskun", "Békés", "Borsod-Abaúj-Zemplén",
  "Csongrád-Csanád", "Fejér", "Győr-Moson-Sopron", "Hajdú-Bihar", "Heves",
  "Jász-Nagykun-Szolnok", "Komárom-Esztergom", "Nógrád", "Pest", "Somogy",
  "Szabolcs-Szatmár-Bereg", "Tolna", "Vas", "Veszprém", "Zala",
];

const SPECIALTIES = [
  "Kőműves", "Villanyszerelő", "Vízszerelő", "Festő-mázoló", "Ács",
  "Burkoló", "Gipszkartonos", "Kertész", "Hegesztő", "Autószerelő",
  "Segédmunkás", "Takarító", "Tehergépkocsi-vezető", "Mezőgazdasági munkás",
  "Raktáros", "Pincér", "Szakács", "Beton- és vasszerelő", "Vakoló",
  "Tetőfedő", "Egyéb",
];

const SPECIALTY_EMOJIS: Record<string, string> = {
  "Kőműves": "🧱", "Villanyszerelő": "⚡", "Vízszerelő": "🚿",
  "Festő-mázoló": "🖌️", "Ács": "🪚", "Burkoló": "🪨",
  "Gipszkartonos": "🔧", "Kertész": "🌿", "Hegesztő": "🔥",
  "Autószerelő": "🚗", "Segédmunkás": "🦺", "Takarító": "🧹",
  "Tehergépkocsi-vezető": "🚛", "Mezőgazdasági munkás": "🌾",
  "Raktáros": "📦", "Pincér": "🍽️", "Szakács": "👨‍🍳",
  "Beton- és vasszerelő": "🏗️", "Vakoló": "🏚️", "Tetőfedő": "🏠",
  "Egyéb": "💼",
};

const currentYear = new Date().getFullYear();

export function MunkatKeresok() {
  useSeo({
    title: "Munkát keresők – Szakmester.hu",
    description: "Helyi munkát kereső szakemberek és segédmunkások listája. Szűrjön megye és szakterület szerint, és vegye fel a kapcsolatot közvetlenül.",
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [countyFilter, setCountyFilter] = useState("");
  const [specialtyFilter, setSpecialtyFilter] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [expandedCard, setExpandedCard] = useState<number | null>(null);

  const [form, setForm] = useState({
    name: "", county: "", city: "", birthYear: "",
    specialty: "", workHistory: "", phone: "", email: "",
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const queryParams = {
    ...(countyFilter ? { county: countyFilter } : {}),
    ...(specialtyFilter ? { specialty: specialtyFilter } : {}),
    ...(searchTerm ? { search: searchTerm } : {}),
  };

  const { data: seekers = [], isLoading } = useListJobSeekers(queryParams);

  const mutation = useCreateJobSeeker({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListJobSeekersQueryKey() });
        setShowModal(false);
        setForm({ name: "", county: "", city: "", birthYear: "", specialty: "", workHistory: "", phone: "", email: "" });
        toast({ title: "✅ Profil létrehozva!", description: "Hirdetése azonnal megjelent a listában." });
      },
      onError: () => {
        toast({ title: "Hiba", description: "Nem sikerült a regisztráció. Próbálja újra!", variant: "destructive" });
      },
    },
  });

  function validateForm() {
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = "Név megadása kötelező";
    if (!form.county) errs.county = "Megye kiválasztása kötelező";
    if (!form.city.trim()) errs.city = "Város megadása kötelező";
    const by = Number(form.birthYear);
    if (!form.birthYear || isNaN(by) || by < 1940 || by > currentYear - 16) errs.birthYear = "Érvényes születési év szükséges";
    if (!form.specialty) errs.specialty = "Szakterület kiválasztása kötelező";
    if (!form.workHistory.trim() || form.workHistory.trim().length < 20) errs.workHistory = "Legalább 20 karakter szükséges";
    if (!form.phone && !form.email) errs.contact = "Telefonszám vagy email cím szükséges";
    return errs;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validateForm();
    setFormErrors(errs);
    if (Object.keys(errs).length > 0) return;
    mutation.mutate({
      data: {
        name: form.name.trim(),
        county: form.county,
        city: form.city.trim(),
        birthYear: Number(form.birthYear),
        specialty: form.specialty,
        workHistory: form.workHistory.trim(),
        phone: form.phone.trim() || undefined,
        email: form.email.trim() || undefined,
      },
    });
  }

  const age = (birthYear: number) => currentYear - birthYear;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ── Hero ── */}
      <div className="bg-[#0f1f4a] text-white py-14 px-4">
        <div className="container mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 text-white/80 text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-4">
            <Briefcase className="w-3.5 h-3.5" /> Munkaerő portál
          </div>
          <h1 className="text-4xl md:text-5xl font-black mb-4 leading-tight">
            Munkát kereső <span className="text-[#f97316]">szakemberek</span>
          </h1>
          <p className="text-blue-200 text-lg max-w-2xl mx-auto mb-8">
            Regisztrált munkakeresők listája megye szerint. Vegye fel velük a kapcsolatot telefonon vagy emailen.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => setShowModal(true)}
              className="inline-flex items-center gap-2 bg-[#f97316] hover:bg-[#ea6c0a] text-white font-black px-8 py-3.5 rounded-xl transition-all shadow-lg shadow-orange-500/25 text-base"
            >
              <PlusCircle className="w-5 h-5" /> Regisztrálok munkát keresőként
            </button>
          </div>

          {/* Stats */}
          <div className="flex flex-wrap justify-center gap-8 mt-10 pt-8 border-t border-white/10">
            <div className="text-center">
              <div className="text-3xl font-black text-[#f97316]">{seekers.length > 0 ? seekers.length : "0"}</div>
              <div className="text-blue-200 text-sm mt-0.5">Aktív profil</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-black text-[#fbbf24]">{HUNGARIAN_COUNTIES.length}</div>
              <div className="text-blue-200 text-sm mt-0.5">Megye</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-black text-white">{SPECIALTIES.length - 1}</div>
              <div className="text-blue-200 text-sm mt-0.5">Szakterület</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-black text-green-400">Ingyenes</div>
              <div className="text-blue-200 text-sm mt-0.5">Regisztráció</div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Filters ── */}
      <div className="bg-white border-b border-gray-100 shadow-sm sticky top-[var(--navbar-height,120px)] z-10">
        <div className="container mx-auto px-4 py-3 flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-[180px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Keresés névben, szakterületben..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 h-10 text-sm"
            />
          </div>
          <div className="relative min-w-[150px]">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            <select
              value={countyFilter}
              onChange={(e) => setCountyFilter(e.target.value)}
              className="w-full pl-9 pr-8 h-10 text-sm border border-gray-200 rounded-md bg-white appearance-none focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
            >
              <option value="">Összes megye</option>
              {HUNGARIAN_COUNTIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>
          <div className="relative min-w-[160px]">
            <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            <select
              value={specialtyFilter}
              onChange={(e) => setSpecialtyFilter(e.target.value)}
              className="w-full pl-9 pr-8 h-10 text-sm border border-gray-200 rounded-md bg-white appearance-none focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
            >
              <option value="">Összes szakterület</option>
              {SPECIALTIES.map((s) => <option key={s} value={s}>{SPECIALTY_EMOJIS[s]} {s}</option>)}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>
          {(countyFilter || specialtyFilter || searchTerm) && (
            <button
              onClick={() => { setCountyFilter(""); setSpecialtyFilter(""); setSearchTerm(""); }}
              className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-red-500 transition-colors px-3 py-2 rounded-md hover:bg-red-50"
            >
              <X className="w-3.5 h-3.5" /> Törlés
            </button>
          )}
          <div className="ml-auto text-sm text-gray-400 hidden sm:block">
            {isLoading ? "Betöltés..." : `${seekers.length} profil`}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-10">
        {/* ── Loading ── */}
        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 animate-pulse">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-14 h-14 rounded-full bg-gray-200" />
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
                    <div className="h-3 bg-gray-100 rounded w-1/2" />
                  </div>
                </div>
                <div className="h-3 bg-gray-100 rounded mb-2 w-full" />
                <div className="h-3 bg-gray-100 rounded w-5/6" />
              </div>
            ))}
          </div>
        )}

        {/* ── Empty ── */}
        {!isLoading && seekers.length === 0 && (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🔍</div>
            <h2 className="text-xl font-black text-gray-700 mb-2">
              {countyFilter || specialtyFilter || searchTerm ? "Nincs találat a szűrőkre" : "Még nincs regisztrált munkakereső"}
            </h2>
            <p className="text-gray-400 text-sm mb-6 max-w-xs mx-auto">
              {countyFilter || specialtyFilter || searchTerm
                ? "Próbáljon más feltételekkel keresni."
                : "Legyen Ön az első! Ingyenes regisztrációval azonnal megjelenik."}
            </p>
            <button
              onClick={() => setShowModal(true)}
              className="inline-flex items-center gap-2 bg-[#f97316] text-white font-black px-6 py-3 rounded-xl hover:bg-[#ea6c0a] transition-all"
            >
              <PlusCircle className="w-4 h-4" /> Regisztrálok most
            </button>
          </div>
        )}

        {/* ── Cards grid ── */}
        {!isLoading && seekers.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {seekers.map((s) => {
              const emoji = SPECIALTY_EMOJIS[s.specialty] ?? "💼";
              const isExpanded = expandedCard === s.id;
              return (
                <div key={s.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all overflow-hidden">
                  {/* Card top stripe */}
                  <div className="h-2 bg-gradient-to-r from-[#0f1f4a] to-[#1e3a8a]" />
                  <div className="p-5">
                    {/* Header */}
                    <div className="flex items-start gap-3 mb-4">
                      <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#1e3a8a] to-[#0f1f4a] flex items-center justify-center text-2xl shrink-0 shadow-md">
                        {emoji}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-black text-gray-900 text-base leading-tight truncate">{s.name}</h3>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="text-[#f97316] font-bold text-sm">{s.specialty}</span>
                        </div>
                        <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                          <span className="flex items-center gap-0.5"><MapPin className="w-3 h-3" /> {s.city}, {s.county}</span>
                          <span className="flex items-center gap-0.5"><Calendar className="w-3 h-3" /> {age(s.birthYear)} év</span>
                        </div>
                      </div>
                    </div>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      <span className="bg-blue-50 text-[#1e3a8a] text-[10px] font-bold px-2.5 py-0.5 rounded-full">{s.county}</span>
                      <span className="bg-orange-50 text-[#f97316] text-[10px] font-bold px-2.5 py-0.5 rounded-full">{s.specialty}</span>
                      <span className="bg-gray-100 text-gray-500 text-[10px] font-bold px-2.5 py-0.5 rounded-full">{s.birthYear} szül.</span>
                    </div>

                    {/* Work history preview */}
                    <p className={`text-gray-600 text-sm leading-relaxed ${isExpanded ? "" : "line-clamp-3"}`}>
                      {s.workHistory}
                    </p>
                    {s.workHistory.length > 120 && (
                      <button
                        onClick={() => setExpandedCard(isExpanded ? null : s.id)}
                        className="text-[#1e3a8a] text-xs font-semibold mt-1 hover:underline"
                      >
                        {isExpanded ? "Kevesebbet ▲" : "Tovább olvasom ▼"}
                      </button>
                    )}

                    {/* Contact buttons */}
                    <div className="mt-4 flex flex-col gap-2">
                      {s.phone && (
                        <a
                          href={`tel:${s.phone}`}
                          className="flex items-center justify-center gap-2 bg-[#0f1f4a] hover:bg-[#1e3a8a] text-white font-bold text-sm py-2.5 rounded-xl transition-colors"
                        >
                          <Phone className="w-4 h-4" /> {s.phone}
                        </a>
                      )}
                      {s.email && (
                        <a
                          href={`mailto:${s.email}`}
                          className="flex items-center justify-center gap-2 border-2 border-[#1e3a8a] text-[#1e3a8a] hover:bg-[#1e3a8a] hover:text-white font-bold text-sm py-2.5 rounded-xl transition-colors"
                        >
                          <Mail className="w-4 h-4" /> Email küldése
                        </a>
                      )}
                      {!s.phone && !s.email && (
                        <div className="text-center text-gray-400 text-xs py-2">Kapcsolat nem megadva</div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ── CTA bottom ── */}
        {!isLoading && seekers.length > 0 && (
          <div
            className="mt-12 rounded-3xl p-8 text-white text-center"
            style={{ background: "linear-gradient(135deg,#0f1f4a,#1e3a8a)" }}
          >
            <div className="text-4xl mb-3">👷</div>
            <h3 className="text-2xl font-black mb-2">Ön is munkát keres?</h3>
            <p className="text-blue-200 text-sm mb-5 max-w-md mx-auto">
              Ingyenes regisztrációval megjelenik a listán. A munkaadók közvetlenül keresik meg Önt telefonon vagy emailen.
            </p>
            <button
              onClick={() => setShowModal(true)}
              className="inline-flex items-center gap-2 bg-[#f97316] hover:bg-[#ea6c0a] text-white font-black px-8 py-3 rounded-xl transition-all text-base shadow-lg shadow-orange-500/25"
            >
              <PlusCircle className="w-5 h-5" /> Ingyenes regisztráció
            </button>
          </div>
        )}
      </div>

      {/* ── Registration Modal ── */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl max-h-[90vh] overflow-y-auto">
            {/* Modal header */}
            <div className="bg-gradient-to-r from-[#0f1f4a] to-[#1e3a8a] px-6 py-5 rounded-t-2xl flex items-center justify-between">
              <div>
                <h2 className="text-xl font-black text-white">Regisztrálok munkát keresőként</h2>
                <p className="text-blue-200 text-xs mt-0.5">Az adatok azonnal megjelennek a listában</p>
              </div>
              <button onClick={() => setShowModal(false)} className="text-white/70 hover:text-white p-1.5 rounded-full hover:bg-white/10 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {/* Name */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1.5">Teljes neve *</label>
                <Input
                  placeholder="pl. Kovács János"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className={formErrors.name ? "border-red-400" : ""}
                />
                {formErrors.name && <p className="text-red-500 text-xs mt-1">{formErrors.name}</p>}
              </div>

              {/* County + City row */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Megye *</label>
                  <div className="relative">
                    <select
                      value={form.county}
                      onChange={(e) => setForm({ ...form, county: e.target.value })}
                      className={`w-full h-10 pl-3 pr-8 text-sm border rounded-md bg-white appearance-none focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] ${formErrors.county ? "border-red-400" : "border-gray-200"}`}
                    >
                      <option value="">Válasszon...</option>
                      {HUNGARIAN_COUNTIES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  </div>
                  {formErrors.county && <p className="text-red-500 text-xs mt-1">{formErrors.county}</p>}
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Város *</label>
                  <Input
                    placeholder="pl. Pécs"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className={formErrors.city ? "border-red-400" : ""}
                  />
                  {formErrors.city && <p className="text-red-500 text-xs mt-1">{formErrors.city}</p>}
                </div>
              </div>

              {/* Birth year + Specialty row */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Születési év *</label>
                  <Input
                    type="number"
                    placeholder="pl. 1985"
                    min={1940}
                    max={currentYear - 16}
                    value={form.birthYear}
                    onChange={(e) => setForm({ ...form, birthYear: e.target.value })}
                    className={formErrors.birthYear ? "border-red-400" : ""}
                  />
                  {formErrors.birthYear && <p className="text-red-500 text-xs mt-1">{formErrors.birthYear}</p>}
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Szakterület *</label>
                  <div className="relative">
                    <select
                      value={form.specialty}
                      onChange={(e) => setForm({ ...form, specialty: e.target.value })}
                      className={`w-full h-10 pl-3 pr-8 text-sm border rounded-md bg-white appearance-none focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] ${formErrors.specialty ? "border-red-400" : "border-gray-200"}`}
                    >
                      <option value="">Válasszon...</option>
                      {SPECIALTIES.map((s) => <option key={s} value={s}>{SPECIALTY_EMOJIS[s]} {s}</option>)}
                    </select>
                    <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  </div>
                  {formErrors.specialty && <p className="text-red-500 text-xs mt-1">{formErrors.specialty}</p>}
                </div>
              </div>

              {/* Work history */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1.5">
                  Mit dolgozott eddig? <span className="text-gray-400 font-normal">(min. 20 karakter)</span> *
                </label>
                <textarea
                  rows={4}
                  placeholder="pl. 8 éve dolgozom kőművesként, főleg lakásfelújításokat csináltam Pécs környékén. Értetek a burkoláshoz is."
                  value={form.workHistory}
                  onChange={(e) => setForm({ ...form, workHistory: e.target.value })}
                  className={`w-full px-3 py-2.5 text-sm border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] ${formErrors.workHistory ? "border-red-400" : "border-gray-200"}`}
                />
                <div className="flex justify-between mt-0.5">
                  {formErrors.workHistory
                    ? <p className="text-red-500 text-xs">{formErrors.workHistory}</p>
                    : <span />}
                  <span className="text-xs text-gray-400">{form.workHistory.length} kar.</span>
                </div>
              </div>

              {/* Phone + Email */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1.5">Elérhetőség <span className="text-gray-400 font-normal">(legalább egy kötelező)</span></label>
                {formErrors.contact && <p className="text-red-500 text-xs mb-2">{formErrors.contact}</p>}
                <div className="grid grid-cols-1 gap-2.5">
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                      type="tel"
                      placeholder="Telefonszám"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      className="pl-9"
                    />
                  </div>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                      type="email"
                      placeholder="Email cím"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="pl-9"
                    />
                  </div>
                </div>
              </div>

              {/* Info box */}
              <div className="bg-blue-50 border border-blue-100 rounded-xl p-3.5 flex gap-2.5 text-sm text-blue-700">
                <CheckCircle className="w-4 h-4 mt-0.5 shrink-0 text-blue-500" />
                <span>Az adatok azonnal megjelennek a listán. Bármikor törölheti profilját a Kontakt oldalon.</span>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={mutation.isPending}
                className="w-full bg-[#f97316] hover:bg-[#ea6c0a] disabled:opacity-60 text-white font-black py-3.5 rounded-xl transition-all text-base flex items-center justify-center gap-2 shadow-lg shadow-orange-500/20"
              >
                {mutation.isPending ? (
                  <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Feltöltés...</span>
                ) : (
                  <><Users className="w-5 h-5" /> Profil közzététele</>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
