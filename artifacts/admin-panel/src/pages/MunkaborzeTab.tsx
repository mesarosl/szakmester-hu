import { useState, useEffect } from "react";
import { api, type AdminJob } from "../lib/api";

type ModalMode = "preview" | "edit";

const CATEGORIES = [
  "Villanyszerelés","Vízszerelés","Festés-mázolás","Kőműves munkák",
  "Ács-tetőfedés","Autójavítás","Kertészet","Takarítás","Lakatos","Burkoló",
  "Asztalos","Gázszerelő","Klímaszerelő","Egyéb",
];

const COUNTIES = [
  "Budapest","Baranya","Bács-Kiskun","Békés","Borsod-Abaúj-Zemplén",
  "Csongrád-Csanád","Fejér","Győr-Moson-Sopron","Hajdú-Bihar","Heves",
  "Jász-Nagykun-Szolnok","Komárom-Esztergom","Nógrád","Pest","Somogy",
  "Szabolcs-Szatmár-Bereg","Tolna","Vas","Veszprém","Zala",
];

export default function MunkaborzeTab() {
  const [jobs, setJobs] = useState<AdminJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<AdminJob | null>(null);
  const [mode, setMode] = useState<ModalMode>("preview");
  const [form, setForm] = useState<Partial<AdminJob>>({});
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [filterStatus, setFilterStatus] = useState<"all" | "approved" | "pending">("all");
  const [search, setSearch] = useState("");

  useEffect(() => { void load(); }, []);

  async function load() {
    setLoading(true);
    try { setJobs(await api.getAdminJobs()); } catch { /* empty */ }
    setLoading(false);
  }

  function openJob(j: AdminJob) {
    setSelected(j);
    setForm({ ...j });
    setMode("preview");
    setMsg(null);
  }

  function closeModal() { setSelected(null); setMsg(null); }

  function notify(text: string, ok = true) {
    setMsg({ text, ok });
    setTimeout(() => setMsg(null), 3500);
  }

  async function handleSave() {
    if (!selected) return;
    setSaving(true);
    try {
      const updated = await api.updateJob(selected.id, form);
      setJobs(prev => prev.map(j => j.id === updated.id ? updated : j));
      setSelected(updated);
      setForm({ ...updated });
      setMode("preview");
      notify("✓ Mentve!");
    } catch { notify("Hiba történt!", false); }
    setSaving(false);
  }

  async function handleApprove() {
    if (!selected) return;
    setSaving(true);
    try {
      const updated = await api.approveJob(selected.id);
      setJobs(prev => prev.map(j => j.id === updated.id ? updated : j));
      setSelected(updated);
      notify("✓ Jóváhagyva — a kapcsolati adatok megjelennek a hirdetésen!");
    } catch { notify("Hiba!", false); }
    setSaving(false);
  }

  async function handleReject() {
    if (!selected) return;
    setSaving(true);
    try {
      const updated = await api.rejectJob(selected.id);
      setJobs(prev => prev.map(j => j.id === updated.id ? updated : j));
      setSelected(updated);
      notify("Visszavonva — a kapcsolati adatok rejtve vannak.");
    } catch { notify("Hiba!", false); }
    setSaving(false);
  }

  async function handleDelete() {
    if (!selected) return;
    if (!confirm(`Biztosan törlöd: "${selected.title}"?`)) return;
    try {
      await api.deleteJob(selected.id);
      setJobs(prev => prev.filter(j => j.id !== selected.id));
      closeModal();
    } catch { notify("Hiba!", false); }
  }

  const filtered = jobs.filter(j => {
    const matchSearch = !search ||
      j.title.toLowerCase().includes(search.toLowerCase()) ||
      j.category.toLowerCase().includes(search.toLowerCase()) ||
      j.city.toLowerCase().includes(search.toLowerCase()) ||
      j.posterName.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "all" || (filterStatus === "approved" ? j.isPublic : !j.isPublic);
    return matchSearch && matchStatus;
  });

  const pending = jobs.filter(j => !j.isPublic).length;

  function fmtDate(d: string) {
    try { return new Date(d).toLocaleDateString("hu-HU"); } catch { return d; }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
        <div>
          <h2 className="text-xl font-bold text-foreground">💼 Munkabörze kezelése</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            {jobs.length} hirdetés összesen
            {pending > 0 && (
              <span className="ml-2 bg-amber-100 text-amber-700 font-semibold px-2 py-0.5 rounded-full text-xs">
                {pending} függőben
              </span>
            )}
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {(["all","pending","approved"] as const).map(s => (
            <button key={s} onClick={() => setFilterStatus(s)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${filterStatus === s ? "bg-primary text-white" : "bg-secondary text-foreground hover:bg-secondary/80"}`}>
              {s === "all" ? "Összes" : s === "pending" ? "⏳ Függőben" : "✓ Jóváhagyva"}
            </button>
          ))}
        </div>
      </div>

      <input value={search} onChange={e => setSearch(e.target.value)}
        placeholder="Keresés hirdetés címben, kategóriában, városban, feladó nevében…"
        className="w-full mb-4 px-4 py-2.5 rounded-lg border border-border bg-background text-sm outline-none focus:ring-2 focus:ring-primary/30" />

      {loading ? (
        <div className="text-center py-16 text-muted-foreground">Betöltés…</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <p className="text-4xl mb-3">🔍</p>
          <p>{search || filterStatus !== "all" ? "Nincs találat a szűrőkre" : "Még nincsenek munkahirdetések"}</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(j => (
            <div key={j.id} onClick={() => openJob(j)}
              className="flex items-center gap-4 p-4 bg-card border border-border rounded-xl cursor-pointer hover:border-primary/50 hover:shadow-sm transition-all group">
              <div className="w-12 h-12 rounded-lg bg-secondary shrink-0 flex items-center justify-center text-2xl">
                💼
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-foreground truncate">{j.title}</p>
                <p className="text-sm text-muted-foreground truncate">
                  {j.category} · {j.city}, {j.county} · Feladó: {j.posterName}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${j.isPublic ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>
                  {j.isPublic ? "✓ Jóváhagyva" : "⏳ Függőben"}
                </span>
                <span className="text-xs text-muted-foreground">Határidő: {fmtDate(j.deadline)}</span>
                <span className="text-primary opacity-0 group-hover:opacity-100 transition-opacity text-sm">→</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={e => { if (e.target === e.currentTarget) closeModal(); }}>
          <div className="bg-background rounded-2xl shadow-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto">

            <div className="sticky top-0 bg-background border-b border-border px-6 py-4 flex items-center justify-between z-10">
              <div className="flex gap-2">
                <button onClick={() => { setMode("preview"); setForm({ ...selected }); }}
                  className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${mode === "preview" ? "bg-primary text-white" : "bg-secondary text-foreground hover:bg-secondary/80"}`}>
                  👁 Előnézet
                </button>
                <button onClick={() => setMode("edit")}
                  className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${mode === "edit" ? "bg-primary text-white" : "bg-secondary text-foreground hover:bg-secondary/80"}`}>
                  ✏️ Szerkesztés
                </button>
              </div>
              <button onClick={closeModal} className="text-muted-foreground hover:text-foreground text-2xl leading-none">×</button>
            </div>

            {msg && (
              <div className={`mx-6 mt-4 px-4 py-2.5 rounded-lg text-sm font-medium ${msg.ok ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-600 border border-red-200"}`}>
                {msg.text}
              </div>
            )}

            {mode === "preview" ? (
              <div className="p-6">
                <div className="bg-white border border-border rounded-xl overflow-hidden shadow-sm">
                  {selected.images && selected.images.length > 0 && (
                    <div className="flex gap-2 p-3 bg-gray-50 overflow-x-auto">
                      {selected.images.map((img, i) => (
                        <img key={i} src={img} alt="" className="h-32 w-auto rounded-lg object-cover shrink-0" />
                      ))}
                    </div>
                  )}
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <h3 className="text-xl font-bold text-gray-900 leading-tight">{selected.title}</h3>
                      <span className={`shrink-0 text-xs font-bold px-2.5 py-1 rounded-full ${selected.isPublic ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>
                        {selected.isPublic ? "✓ Jóváhagyva" : "⏳ Függőben"}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2 mb-3">
                      <span className="bg-blue-50 text-blue-700 border border-blue-100 text-xs font-semibold px-3 py-1 rounded-full">
                        {selected.category}
                      </span>
                      <span className="bg-gray-100 text-gray-600 text-xs px-3 py-1 rounded-full">
                        📍 {selected.city}, {selected.county}
                      </span>
                    </div>

                    <p className="text-gray-700 text-sm leading-relaxed mb-4">{selected.description}</p>

                    <div className="grid grid-cols-2 gap-3 py-3 border-t border-gray-100 mb-3">
                      <div>
                        <p className="text-xs text-gray-400 mb-0.5">Munkakezdés</p>
                        <p className="text-sm font-semibold text-gray-800">{fmtDate(selected.startDate)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-400 mb-0.5">Ajánlat határideje</p>
                        <p className="text-sm font-semibold text-gray-800">{fmtDate(selected.deadline)}</p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-gray-100">
                      <p className="text-xs text-gray-400 mb-2 font-semibold uppercase tracking-wide">Megrendelő kapcsolati adatai</p>
                      <p className="text-sm font-semibold text-gray-800 mb-1">👤 {selected.posterName}</p>
                      {selected.isPublic ? (
                        <div className="space-y-1">
                          {selected.phone && (
                            <a href={`tel:${selected.phone}`} className="flex items-center gap-2 text-sm text-blue-600 hover:underline">
                              📞 {selected.phone}
                            </a>
                          )}
                          {selected.email && (
                            <a href={`mailto:${selected.email}`} className="flex items-center gap-2 text-sm text-blue-600 hover:underline">
                              ✉️ {selected.email}
                            </a>
                          )}
                        </div>
                      ) : (
                        <p className="text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                          ⚠️ A kapcsolati adatok jóváhagyás után lesznek láthatók a publikus oldalon
                        </p>
                      )}
                    </div>

                    <p className="text-xs text-gray-400 mt-3">
                      Feladva: {fmtDate(selected.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mt-5">
                  <button onClick={() => setMode("edit")}
                    className="flex-1 bg-secondary hover:bg-secondary/80 text-foreground font-semibold py-2.5 px-4 rounded-xl transition-all text-sm">
                    ✏️ Szerkesztés
                  </button>
                  {!selected.isPublic ? (
                    <button onClick={() => void handleApprove()} disabled={saving}
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-2.5 px-4 rounded-xl transition-all text-sm disabled:opacity-60">
                      ✓ Jóváhagyás
                    </button>
                  ) : (
                    <button onClick={() => void handleReject()} disabled={saving}
                      className="flex-1 bg-amber-500 hover:bg-amber-600 text-white font-semibold py-2.5 px-4 rounded-xl transition-all text-sm disabled:opacity-60">
                      ⏸ Visszavonás
                    </button>
                  )}
                  <button onClick={() => void handleDelete()}
                    className="bg-red-50 hover:bg-red-100 text-red-600 font-semibold py-2.5 px-4 rounded-xl transition-all text-sm border border-red-200">
                    🗑 Törlés
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-muted-foreground mb-1">Hirdetés címe *</label>
                    <input value={form.title ?? ""} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                      className="w-full px-3 py-2 border border-border rounded-lg text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary/30" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground mb-1">Kategória</label>
                    <select value={form.category ?? ""} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                      className="w-full px-3 py-2 border border-border rounded-lg text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary/30">
                      {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground mb-1">Megye</label>
                    <select value={form.county ?? ""} onChange={e => setForm(f => ({ ...f, county: e.target.value }))}
                      className="w-full px-3 py-2 border border-border rounded-lg text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary/30">
                      {COUNTIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground mb-1">Város</label>
                    <input value={form.city ?? ""} onChange={e => setForm(f => ({ ...f, city: e.target.value }))}
                      className="w-full px-3 py-2 border border-border rounded-lg text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary/30" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-muted-foreground mb-1">Leírás</label>
                    <textarea rows={4} value={form.description ?? ""} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                      className="w-full px-3 py-2 border border-border rounded-lg text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground mb-1">Munkakezdés (YYYY-MM-DD)</label>
                    <input value={form.startDate ?? ""} onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))}
                      className="w-full px-3 py-2 border border-border rounded-lg text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary/30" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground mb-1">Ajánlat határideje (YYYY-MM-DD)</label>
                    <input value={form.deadline ?? ""} onChange={e => setForm(f => ({ ...f, deadline: e.target.value }))}
                      className="w-full px-3 py-2 border border-border rounded-lg text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary/30" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground mb-1">Feladó neve</label>
                    <input value={form.posterName ?? ""} onChange={e => setForm(f => ({ ...f, posterName: e.target.value }))}
                      className="w-full px-3 py-2 border border-border rounded-lg text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary/30" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground mb-1">Telefon</label>
                    <input value={form.phone ?? ""} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                      className="w-full px-3 py-2 border border-border rounded-lg text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary/30" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground mb-1">E-mail</label>
                    <input value={form.email ?? ""} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                      className="w-full px-3 py-2 border border-border rounded-lg text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary/30" />
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-2">
                  <button onClick={() => void handleSave()} disabled={saving}
                    className="flex-1 bg-primary hover:bg-primary/90 text-white font-semibold py-2.5 px-4 rounded-xl transition-all text-sm disabled:opacity-60">
                    {saving ? "Mentés…" : "💾 Mentés"}
                  </button>
                  <button onClick={() => { setMode("preview"); setForm({ ...selected }); }}
                    className="px-4 py-2.5 rounded-xl border border-border text-sm font-semibold hover:bg-secondary transition-all">
                    Mégse
                  </button>
                </div>
                {!selected.isPublic ? (
                  <button onClick={() => void handleApprove()} disabled={saving}
                    className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-2.5 px-4 rounded-xl transition-all text-sm disabled:opacity-60">
                    ✓ Jóváhagyás
                  </button>
                ) : (
                  <button onClick={() => void handleReject()} disabled={saving}
                    className="w-full bg-amber-500 hover:bg-amber-600 text-white font-semibold py-2.5 px-4 rounded-xl transition-all text-sm">
                    ⏸ Visszavonás
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
