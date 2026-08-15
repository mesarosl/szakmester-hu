import { useState, useEffect } from "react";
import { api, type AdminMaster } from "../lib/api";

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

type ModalMode = "preview" | "edit";

export default function SzakmesterekTab() {
  const [masters, setMasters] = useState<AdminMaster[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<AdminMaster | null>(null);
  const [mode, setMode] = useState<ModalMode>("preview");
  const [form, setForm] = useState<Partial<AdminMaster>>({});
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [filterStatus, setFilterStatus] = useState<"all" | "approved" | "pending">("all");
  const [search, setSearch] = useState("");

  useEffect(() => { load(); }, []);

  async function load() {
    setLoading(true);
    try { setMasters(await api.getMasters()); } catch { /* empty */ }
    setLoading(false);
  }

  function openMaster(m: AdminMaster) {
    setSelected(m);
    setForm({ ...m });
    setMode("preview");
    setMsg(null);
  }

  function closeModal() { setSelected(null); setMsg(null); }

  function notify(text: string, ok = true) {
    setMsg({ text, ok });
    setTimeout(() => setMsg(null), 3000);
  }

  async function handleSave() {
    if (!selected) return;
    setSaving(true);
    try {
      const updated = await api.updateMaster(selected.id, form);
      setMasters(prev => prev.map(m => m.id === updated.id ? updated : m));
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
      const updated = await api.approveMaster(selected.id);
      setMasters(prev => prev.map(m => m.id === updated.id ? updated : m));
      setSelected(updated);
      notify("✓ Jóváhagyva — megjelenik a publikus listában!");
    } catch { notify("Hiba!", false); }
    setSaving(false);
  }

  async function handleReject() {
    if (!selected) return;
    setSaving(true);
    try {
      const updated = await api.rejectMaster(selected.id);
      setMasters(prev => prev.map(m => m.id === updated.id ? updated : m));
      setSelected(updated);
      notify("Elutasítva — nem látható publikusan.");
    } catch { notify("Hiba!", false); }
    setSaving(false);
  }

  async function handleDelete() {
    if (!selected) return;
    if (!confirm(`Biztosan törlöd: "${selected.name}"?`)) return;
    try {
      await api.deleteMaster(selected.id);
      setMasters(prev => prev.filter(m => m.id !== selected.id));
      closeModal();
      notify("Törölve.");
    } catch { notify("Hiba!", false); }
  }

  const filtered = masters.filter(m => {
    const matchSearch = !search ||
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.category.toLowerCase().includes(search.toLowerCase()) ||
      m.city.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "all" || (filterStatus === "approved" ? m.approved : !m.approved);
    return matchSearch && matchStatus;
  });

  const pending = masters.filter(m => !m.approved).length;

  return (
    <div>
      <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
        <div>
          <h2 className="text-xl font-bold text-foreground">🔨 Szakmesterek kezelése</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            {masters.length} mester összesen
            {pending > 0 && <span className="ml-2 bg-amber-100 text-amber-700 font-semibold px-2 py-0.5 rounded-full text-xs">{pending} függőben</span>}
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
        placeholder="Keresés névben, kategóriában, városban…"
        className="w-full mb-4 px-4 py-2.5 rounded-lg border border-border bg-background text-sm outline-none focus:ring-2 focus:ring-primary/30" />

      {loading ? (
        <div className="text-center py-16 text-muted-foreground">Betöltés…</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <p className="text-4xl mb-3">🔍</p>
          <p>Nincs találat</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(m => (
            <div key={m.id} onClick={() => openMaster(m)}
              className="flex items-center gap-4 p-4 bg-card border border-border rounded-xl cursor-pointer hover:border-primary/50 hover:shadow-sm transition-all group">
              <div className="w-12 h-12 rounded-lg overflow-hidden bg-secondary shrink-0">
                {m.image ? (
                  <img src={m.image} alt={m.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-2xl">🔨</div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-foreground truncate">{m.name}</p>
                <p className="text-sm text-muted-foreground truncate">{m.category} · {m.city}, {m.county}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${m.approved ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>
                  {m.approved ? "✓ Jóváhagyva" : "⏳ Függőben"}
                </span>
                <span className="text-xs text-muted-foreground">{m.views} megtekintés</span>
                <span className="text-primary opacity-0 group-hover:opacity-100 transition-opacity text-sm">→</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={e => { if (e.target === e.currentTarget) closeModal(); }}>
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
                  {selected.image && (
                    <div className="h-56 overflow-hidden">
                      <img src={selected.image} alt={selected.name} className="w-full h-full object-cover" />
                    </div>
                  )}
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <h3 className="text-xl font-bold text-gray-900">{selected.name}</h3>
                      <span className={`shrink-0 text-xs font-bold px-2.5 py-1 rounded-full ${selected.approved ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>
                        {selected.approved ? "✓ Jóváhagyva" : "⏳ Függőben"}
                      </span>
                    </div>
                    <span className="inline-block bg-blue-50 text-blue-700 border border-blue-100 text-xs font-semibold px-3 py-1 rounded-full mb-3">
                      {selected.category}
                    </span>
                    <div className="flex items-center gap-1.5 text-sm text-gray-500 mb-3">
                      📍 {selected.city}, {selected.county} megye
                    </div>
                    <p className="text-gray-700 text-sm leading-relaxed mb-4">{selected.description}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-gray-100">
                      {selected.phone && (
                        <div className="flex items-center gap-2 text-sm">
                          <span className="text-gray-400">📞</span>
                          <a href={`tel:${selected.phone}`} className="text-blue-600 font-medium hover:underline">{selected.phone}</a>
                        </div>
                      )}
                      {selected.email && (
                        <div className="flex items-center gap-2 text-sm">
                          <span className="text-gray-400">✉️</span>
                          <a href={`mailto:${selected.email}`} className="text-blue-600 hover:underline truncate">{selected.email}</a>
                        </div>
                      )}
                    </div>
                    <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-400">
                      <span>👁 {selected.views} megtekintés</span>
                      {selected.packageStart && selected.packageEnd && (
                        <span>Csomag: {selected.packageStart} – {selected.packageEnd}</span>
                      )}
                      <span>{selected.packageDays} nap csomag</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mt-5">
                  <button onClick={() => setMode("edit")}
                    className="flex-1 bg-secondary hover:bg-secondary/80 text-foreground font-semibold py-2.5 px-4 rounded-xl transition-all text-sm">
                    ✏️ Szerkesztés
                  </button>
                  {!selected.approved ? (
                    <button onClick={() => void handleApprove()} disabled={saving}
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-2.5 px-4 rounded-xl transition-all text-sm disabled:opacity-60">
                      ✓ Jóváhagyás
                    </button>
                  ) : (
                    <button onClick={() => void handleReject()} disabled={saving}
                      className="flex-1 bg-amber-500 hover:bg-amber-600 text-white font-semibold py-2.5 px-4 rounded-xl transition-all text-sm disabled:opacity-60">
                      ⏸ Felfüggesztés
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
                    <label className="block text-xs font-semibold text-muted-foreground mb-1">Név *</label>
                    <input value={form.name ?? ""} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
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
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-muted-foreground mb-1">Bemutatkozás / Leírás</label>
                    <textarea rows={4} value={form.description ?? ""} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                      className="w-full px-3 py-2 border border-border rounded-lg text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-muted-foreground mb-1">Kép URL</label>
                    <input value={form.image ?? ""} onChange={e => setForm(f => ({ ...f, image: e.target.value }))}
                      className="w-full px-3 py-2 border border-border rounded-lg text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary/30" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground mb-1">Csomag (nap)</label>
                    <input type="number" value={form.packageDays ?? 60} onChange={e => setForm(f => ({ ...f, packageDays: Number(e.target.value) }))}
                      className="w-full px-3 py-2 border border-border rounded-lg text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary/30" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground mb-1">Csomag kezdete (YYYY-MM-DD)</label>
                    <input value={form.packageStart ?? ""} onChange={e => setForm(f => ({ ...f, packageStart: e.target.value }))}
                      className="w-full px-3 py-2 border border-border rounded-lg text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary/30" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground mb-1">Csomag vége (YYYY-MM-DD)</label>
                    <input value={form.packageEnd ?? ""} onChange={e => setForm(f => ({ ...f, packageEnd: e.target.value }))}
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
                {!selected.approved ? (
                  <button onClick={() => void handleApprove()} disabled={saving}
                    className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-2.5 px-4 rounded-xl transition-all text-sm disabled:opacity-60">
                    ✓ Jóváhagyás (Mentés után is jóváhagyható)
                  </button>
                ) : (
                  <button onClick={() => void handleReject()} disabled={saving}
                    className="w-full bg-amber-500 hover:bg-amber-600 text-white font-semibold py-2.5 px-4 rounded-xl transition-all text-sm">
                    ⏸ Felfüggesztés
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
