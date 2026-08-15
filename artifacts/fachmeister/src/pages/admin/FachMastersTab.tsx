import { useState, useEffect } from "react";
import { fachApi, type SzMaster } from "../../lib/fach-api";
import { UploadButton, Spinner, Lightbox } from "./FachShared";

function MasterPreviewModal({ master, onClose, onEdit }: { master: SzMaster; onClose: () => void; onEdit: () => void }) {
  const [lb, setLb] = useState<number | null>(null);
  const imgs = master.image ? [master.image] : [];
  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-start justify-center overflow-y-auto py-6 px-4" onClick={onClose}>
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl relative" onClick={e => e.stopPropagation()}>
        <div className="relative h-48 rounded-t-3xl overflow-hidden flex items-center justify-center bg-gradient-to-r from-[#0f1f4a] to-[#1e3a8a]">
          <button onClick={onClose} className="absolute top-4 right-4 bg-black/40 hover:bg-black/60 text-white rounded-full px-3 py-1.5 text-sm font-bold">✕ Schließen</button>
          <div className="relative z-10 flex flex-col items-center gap-2">
            {master.image ? (
              <button onClick={() => setLb(0)}>
                <img src={master.image} alt={master.name} className="w-20 h-20 rounded-2xl object-cover border-4 border-white/60 shadow-lg cursor-zoom-in" />
              </button>
            ) : (
              <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-5xl shadow-lg bg-white/20">👷</div>
            )}
            <span className="bg-amber-400 text-amber-900 text-xs font-black px-3 py-1 rounded-full">🔍 VORSCHAU</span>
          </div>
        </div>
        <div className="px-6 pt-5 pb-7 space-y-4">
          <div>
            <h2 className="text-xl font-black text-[#0f1f4a]">{master.name}</h2>
            <p className="text-sm text-gray-500 mt-0.5">📍 {master.city}, {master.county}</p>
          </div>
          <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4">
            <p className="text-[#0f1f4a] text-sm leading-relaxed italic">„{master.description}"</p>
          </div>
          {imgs.length > 0 && (
            <div className="flex flex-wrap gap-3">
              {imgs.map((img, i) => (
                <button key={i} onClick={() => setLb(i)}>
                  <img src={img} alt="" className="w-24 h-24 object-cover rounded-xl border-2 border-border cursor-zoom-in" />
                </button>
              ))}
            </div>
          )}
          <div className="rounded-2xl border-2 border-blue-200 bg-blue-50 p-4 space-y-2">
            {master.phone && <p className="text-sm font-bold text-gray-800">☎ {master.phone}</p>}
            {master.email && <p className="text-sm text-gray-700">✉ {master.email}</p>}
          </div>
          <div className="flex gap-2">
            <button onClick={onEdit} className="px-4 py-2 rounded-lg bg-amber-100 text-amber-700 text-sm font-bold hover:bg-amber-200">✏️ Bearbeiten</button>
            <button onClick={onClose} className="px-4 py-2 rounded-lg border border-border text-sm hover:bg-muted">Schließen</button>
          </div>
        </div>
      </div>
      {lb !== null && <Lightbox images={imgs} index={lb} onClose={() => setLb(null)} />}
    </div>
  );
}

function MasterEditModal({ master, onClose, onSaved }: { master: SzMaster; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState({
    name: master.name, category: master.category, city: master.city, county: master.county,
    zipCode: master.zipCode ?? "", phone: master.phone ?? "", email: master.email ?? "",
    description: master.description, website: master.website ?? "", facebook: master.facebook ?? "",
    instagram: master.instagram ?? "", tiktok: master.tiktok ?? "", youtube: master.youtube ?? "",
    whatsapp: master.whatsapp ?? "", viber: master.viber ?? "",
    packageDays: String(master.packageDays), packageStart: master.packageStart ?? "", packageEnd: master.packageEnd ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const f = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(prev => ({ ...prev, [k]: e.target.value }));

  async function handleSave() {
    setSaving(true); setError(null);
    try {
      await fachApi.updateMaster(master.id, {
        ...form,
        packageDays: Number(form.packageDays),
        zipCode: form.zipCode || null, phone: form.phone || null, email: form.email || null,
        website: form.website || null, facebook: form.facebook || null, instagram: form.instagram || null,
        tiktok: form.tiktok || null, youtube: form.youtube || null, whatsapp: form.whatsapp || null,
        viber: form.viber || null, packageStart: form.packageStart || null, packageEnd: form.packageEnd || null,
      });
      onSaved(); onClose();
    } catch (e) { setError(e instanceof Error ? e.message : "Speicherfehler"); }
    finally { setSaving(false); }
  }

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-2xl my-4">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h3 className="font-bold text-lg">✏️ Handwerker bearbeiten <span className="text-muted-foreground font-normal text-sm">#{master.id}</span></h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground text-xl font-bold">✕</button>
        </div>
        <div className="px-6 py-5 space-y-4 max-h-[70vh] overflow-y-auto">
          {error && <div className="rounded-xl border border-red-200 bg-red-50 text-red-700 px-4 py-3 text-sm">{error}</div>}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {([["name","Name*"],["category","Kategorie"],["city","Stadt"],["county","Bundesland"],["zipCode","PLZ"],["phone","Telefon"],["email","E-Mail"],["whatsapp","WhatsApp"],["viber","Viber"]] as [string,string][]).map(([k, label]) => (
              <div key={k}>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">{label}</label>
                <input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={(form as Record<string,string>)[k]} onChange={f(k)} />
              </div>
            ))}
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Paket (Tage)</label>
              <input type="number" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.packageDays} onChange={f("packageDays")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Paket-Beginn</label>
              <input type="date" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.packageStart} onChange={f("packageStart")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Paket-Ende</label>
              <input type="date" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.packageEnd} onChange={f("packageEnd")} />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">Beschreibung / Vorstellung</label>
            <textarea rows={4} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm resize-none" value={form.description} onChange={f("description")} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {([["website","Website"],["facebook","Facebook"],["instagram","Instagram"],["tiktok","TikTok"],["youtube","YouTube"]] as [string,string][]).map(([k, label]) => (
              <div key={k}>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">{label}</label>
                <input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={(form as Record<string,string>)[k]} onChange={f(k)} placeholder="https://..." />
              </div>
            ))}
          </div>
        </div>
        <div className="px-6 py-4 border-t border-border flex items-center justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 rounded-lg border border-border text-sm hover:bg-muted">Abbrechen</button>
          <button onClick={() => void handleSave()} disabled={saving} className="px-5 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 disabled:opacity-50">
            {saving ? "Speichern..." : "💾 Speichern"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function FachMastersTab() {
  const [masters, setMasters] = useState<SzMaster[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "approved" | "pending">("all");
  const [preview, setPreview] = useState<SzMaster | null>(null);
  const [editing, setEditing] = useState<SzMaster | null>(null);

  function load() {
    setLoading(true);
    fachApi.getMasters().then(setMasters).catch(() => setError("Ladefehler")).finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  async function handleApprove(id: number) { await fachApi.approveMaster(id); load(); }
  async function handleDelete(id: number) {
    if (!confirm("Diesen Handwerker wirklich löschen?")) return;
    await fachApi.deleteMaster(id); load();
  }
  async function handleHighlight(id: number, color: string | null) {
    await fachApi.setMasterHighlight(id, color); load();
  }

  const filtered = masters.filter((m) => {
    if (filter === "approved" && !m.isApproved) return false;
    if (filter === "pending" && m.isApproved) return false;
    if (search) {
      const q = search.toLowerCase();
      return m.name.toLowerCase().includes(q) || m.city.toLowerCase().includes(q) || m.category.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <h2 className="text-xl font-bold">Handwerker <span className="text-muted-foreground font-normal text-base">({masters.length})</span></h2>
        <div className="flex items-center gap-2">
          <input type="text" placeholder="Suchen..." className="rounded-lg border border-border bg-background px-3 py-2 text-sm w-48" value={search} onChange={(e) => setSearch(e.target.value)} />
          <select className="rounded-lg border border-border bg-background px-3 py-2 text-sm" value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)}>
            <option value="all">Alle ({masters.length})</option>
            <option value="approved">Aktiv ({masters.filter(m => m.isApproved).length})</option>
            <option value="pending">Wartend ({masters.filter(m => !m.isApproved).length})</option>
          </select>
        </div>
      </div>

      <div className="mb-4 px-3 py-2 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-700 flex items-center gap-2">
        💡 <strong>✏️ Bearbeiten</strong>: Daten ändern · <strong>👁️ Vorschau</strong>: Wie auf der Website
      </div>

      {error && <div className="mb-4 rounded-xl border border-red-200 bg-red-50 text-red-700 px-4 py-3 text-sm">{error}</div>}

      {loading ? <Spinner /> : filtered.length === 0 ? (
        <div className="rounded-xl border border-border bg-card px-6 py-12 text-center text-muted-foreground">Kein Handwerker gefunden.</div>
      ) : (
        <div className="rounded-2xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-muted/40 border-b border-border">
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Foto</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Name</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Kategorie</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Ort</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Paket</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Aufrufe</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Status</th>
                  <th className="text-right px-4 py-3 font-semibold text-muted-foreground">Aktionen</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((m, idx) => (
                  <tr key={m.id} className={`border-b border-border last:border-0 hover:bg-muted/10 transition-colors ${idx % 2 === 0 ? "bg-card" : "bg-muted/5"}`}>
                    <td className="px-4 py-3">
                      {m.image ? (
                        <button onClick={() => setPreview(m)} className="group">
                          <img src={m.image} alt={m.name} className="w-10 h-10 rounded-full object-cover border-2 border-border group-hover:border-primary transition-all cursor-zoom-in"
                            onError={e => { (e.target as HTMLImageElement).style.display = "none"; }} />
                        </button>
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-muted border border-dashed border-border flex items-center justify-center text-base">👷</div>
                      )}
                    </td>
                    <td className="px-4 py-3"><div className="font-medium">{m.name}</div>{m.phone && <div className="text-xs text-muted-foreground">{m.phone}</div>}</td>
                    <td className="px-4 py-3 text-muted-foreground">{m.category}</td>
                    <td className="px-4 py-3 text-muted-foreground"><div>{m.city}</div>{m.zipCode && <div className="text-xs">{m.zipCode} · {m.county}</div>}</td>
                    <td className="px-4 py-3 text-muted-foreground"><div>{m.packageDays} Tage</div>{m.packageEnd && <div className="text-xs">bis: {m.packageEnd}</div>}</td>
                    <td className="px-4 py-3 text-muted-foreground">{m.views}x</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${m.isApproved ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                        {m.isApproved ? "✅ Aktiv" : "⏳ Wartend"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5 flex-wrap">
                        <button onClick={() => setPreview(m)} className="px-2.5 py-1 rounded-lg bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition-colors" title="Vorschau">👁️</button>
                        <button onClick={() => setEditing(m)} className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-700 text-xs font-bold hover:bg-amber-200 transition-colors" title="Bearbeiten">✏️ Bearb.</button>
                        <UploadButton label="Foto" size="sm" onUpload={async files => { await fachApi.uploadMasterImage(m.id, files[0]!); load(); }} />
                        {!m.isApproved && (
                          <button onClick={() => void handleApprove(m.id)} className="px-2.5 py-1 rounded-lg bg-green-100 text-green-700 text-xs font-semibold hover:bg-green-200">✓ Genehmigen</button>
                        )}
                        <select
                          value={m.highlightColor ?? ""}
                          onChange={(e) => void handleHighlight(m.id, e.target.value || null)}
                          className="px-2 py-1 rounded-lg border border-border bg-background text-xs font-semibold cursor-pointer"
                          title="Rahmenfarbe"
                          style={{ borderColor: m.highlightColor === "orange" ? "#f97316" : m.highlightColor === "blue" ? "#1e3a8a" : undefined, color: m.highlightColor === "orange" ? "#f97316" : m.highlightColor === "blue" ? "#1e3a8a" : undefined }}
                        >
                          <option value="">⬜ Kein Rahmen</option>
                          <option value="orange">🟠 Orange</option>
                          <option value="blue">🔵 Blau</option>
                        </select>
                        <button onClick={() => void handleDelete(m.id)} className="px-2.5 py-1 rounded-lg bg-red-50 text-red-600 text-xs hover:bg-red-100">🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {preview && <MasterPreviewModal master={preview} onClose={() => setPreview(null)} onEdit={() => { const m = preview; setPreview(null); setEditing(m); }} />}
      {editing && <MasterEditModal master={editing} onClose={() => setEditing(null)} onSaved={load} />}
    </div>
  );
}
