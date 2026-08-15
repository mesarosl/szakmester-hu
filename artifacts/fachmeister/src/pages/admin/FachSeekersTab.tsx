import { useState, useEffect } from "react";
import { fachApi, type SzJobSeeker } from "../../lib/fach-api";
import { Spinner } from "./FachShared";

function SeekerEditModal({ seeker, onClose, onSaved }: { seeker: SzJobSeeker; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState({
    name: seeker.name, county: seeker.county, city: seeker.city,
    birthYear: String(seeker.birthYear ?? ""), specialty: seeker.specialty,
    workHistory: seeker.workHistory ?? "", workType: seeker.workType ?? "full",
    phone: seeker.phone ?? "", email: seeker.email ?? "",
    whatsapp: seeker.whatsapp ?? "", viber: seeker.viber ?? "",
    contactPreference: seeker.contactPreference ?? "phone",
    bio: seeker.bio ?? "", availableFrom: seeker.availableFrom ?? "", availableTo: seeker.availableTo ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const f = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(prev => ({ ...prev, [k]: e.target.value }));

  async function handleSave() {
    if (!form.name || !form.specialty) { setError("Name und Fachgebiet sind Pflichtfelder"); return; }
    setSaving(true); setError(null);
    try {
      await fachApi.updateSeeker(seeker.id, { ...form, birthYear: form.birthYear ? Number(form.birthYear) : undefined, phone: form.phone || null, email: form.email || null, whatsapp: form.whatsapp || null, viber: form.viber || null, bio: form.bio || null, availableFrom: form.availableFrom || null, availableTo: form.availableTo || null });
      onSaved(); onClose();
    } catch (e) { setError(e instanceof Error ? e.message : "Speicherfehler"); }
    finally { setSaving(false); }
  }

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-start justify-center p-4 overflow-y-auto">
      <div className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-2xl my-4">
        <div className="rounded-t-2xl bg-gradient-to-r from-[#0f1f4a] to-[#1e3a8a] px-6 py-5 relative">
          <div className="absolute top-4 right-4 flex items-center gap-2">
            <span className="text-[10px] font-black bg-amber-400/90 text-amber-900 px-3 py-1 rounded-full">👁️ VORSCHAU & BEARBEITUNG</span>
            <button onClick={onClose} className="bg-white/20 hover:bg-white/40 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold">✕</button>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white/20 border-2 border-white/40 flex items-center justify-center text-3xl shrink-0">👷</div>
            <div>
              <div className="flex items-center gap-2 flex-wrap mb-1">
                {seeker.isApproved
                  ? <span className="text-[10px] font-bold bg-green-400/20 text-green-300 border border-green-400/30 px-2 py-0.5 rounded-full">✅ Aktiv</span>
                  : <span className="text-[10px] font-bold bg-yellow-400/20 text-yellow-300 border border-yellow-400/30 px-2 py-0.5 rounded-full">⏳ Wartend</span>}
                <span className="text-blue-300 text-[10px]">#{seeker.id}</span>
              </div>
              <h3 className="text-xl font-black text-white">{seeker.name}</h3>
              <p className="text-blue-200 text-sm">🛠️ {seeker.specialty} · 📍 {seeker.city}, {seeker.county}</p>
            </div>
          </div>
        </div>
        <div className="px-6 py-5 space-y-4 max-h-[70vh] overflow-y-auto">
          {error && <div className="rounded-xl border border-red-200 bg-red-50 text-red-700 px-4 py-3 text-sm">{error}</div>}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div><label className="block text-xs font-semibold text-muted-foreground mb-1">Name*</label><input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.name} onChange={f("name")} /></div>
            <div><label className="block text-xs font-semibold text-muted-foreground mb-1">Geburtsjahr</label><input type="number" min="1940" max="2010" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.birthYear} onChange={f("birthYear")} /></div>
            <div><label className="block text-xs font-semibold text-muted-foreground mb-1">Fachgebiet*</label><input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.specialty} onChange={f("specialty")} /></div>
            <div><label className="block text-xs font-semibold text-muted-foreground mb-1">Arbeitszeit</label>
              <select className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.workType} onChange={f("workType")}>
                <option value="full">Vollzeit</option><option value="part">Teilzeit</option><option value="contract">Selbstständig</option>
              </select>
            </div>
            <div><label className="block text-xs font-semibold text-muted-foreground mb-1">Stadt</label><input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.city} onChange={f("city")} /></div>
            <div><label className="block text-xs font-semibold text-muted-foreground mb-1">Bundesland</label><input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.county} onChange={f("county")} /></div>
            <div><label className="block text-xs font-semibold text-muted-foreground mb-1">Telefon</label><input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.phone} onChange={f("phone")} /></div>
            <div><label className="block text-xs font-semibold text-muted-foreground mb-1">E-Mail</label><input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.email} onChange={f("email")} /></div>
            <div><label className="block text-xs font-semibold text-muted-foreground mb-1">WhatsApp</label><input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.whatsapp} onChange={f("whatsapp")} /></div>
            <div><label className="block text-xs font-semibold text-muted-foreground mb-1">Viber</label><input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.viber} onChange={f("viber")} /></div>
            <div><label className="block text-xs font-semibold text-muted-foreground mb-1">Verfügbar ab</label><input type="date" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.availableFrom} onChange={f("availableFrom")} /></div>
            <div><label className="block text-xs font-semibold text-muted-foreground mb-1">Verfügbar bis</label><input type="date" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.availableTo} onChange={f("availableTo")} /></div>
          </div>
          <div><label className="block text-xs font-semibold text-muted-foreground mb-1">Berufserfahrung</label><textarea rows={3} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm resize-none" value={form.workHistory} onChange={f("workHistory")} placeholder="Frühere Arbeitgeber, Erfahrungen..." /></div>
          <div><label className="block text-xs font-semibold text-muted-foreground mb-1">Kurzbeschreibung (Bio)</label><textarea rows={3} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm resize-none" value={form.bio} onChange={f("bio")} placeholder="Kurze Vorstellung..." /></div>
        </div>
        <div className="px-6 py-4 border-t border-border flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {!seeker.isApproved && (
              <button onClick={async () => { await fachApi.approveSeeker(seeker.id); onSaved(); onClose(); }}
                className="px-4 py-2 rounded-lg bg-green-600 text-white text-sm font-semibold hover:bg-green-700">✅ Genehmigen</button>
            )}
            <button onClick={async () => { if (!confirm("Wirklich löschen?")) return; await fachApi.deleteSeeker(seeker.id); onSaved(); onClose(); }}
              className="px-4 py-2 rounded-lg bg-red-50 text-red-700 text-sm font-semibold hover:bg-red-100 border border-red-200">🗑️ Löschen</button>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={onClose} className="px-4 py-2 rounded-lg border border-border text-sm hover:bg-muted">Abbrechen</button>
            <button onClick={() => void handleSave()} disabled={saving} className="px-5 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 disabled:opacity-50">
              {saving ? "Speichern..." : "💾 Speichern"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function FachSeekersTab() {
  const [seekers, setSeekers] = useState<SzJobSeeker[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "pending" | "approved">("all");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<SzJobSeeker | null>(null);

  function load() {
    setLoading(true);
    fachApi.getSeekers().then(setSeekers).catch(() => setError("Ladefehler")).finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  const filtered = seekers.filter((s) => {
    if (filter === "pending" && s.isApproved) return false;
    if (filter === "approved" && !s.isApproved) return false;
    if (search) {
      const q = search.toLowerCase();
      return s.name.toLowerCase().includes(q) || s.specialty.toLowerCase().includes(q) || s.city.toLowerCase().includes(q);
    }
    return true;
  });

  const pendingCount = seekers.filter(s => !s.isApproved).length;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-bold">Arbeitssuchende</h2>
          {pendingCount > 0 && <span className="px-2.5 py-0.5 rounded-full bg-yellow-100 text-yellow-700 text-xs font-bold">{pendingCount} wartend</span>}
          <span className="px-2.5 py-0.5 rounded-full bg-muted text-muted-foreground text-xs font-semibold">{seekers.length} gesamt</span>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <input type="text" placeholder="Name, Fachgebiet, Stadt..." value={search} onChange={(e) => setSearch(e.target.value)}
            className="px-3 py-1.5 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 w-full sm:w-64" />
          <div className="flex gap-1">
            {(["all", "pending", "approved"] as const).map((fi) => (
              <button key={fi} onClick={() => setFilter(fi)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${filter === fi ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"}`}>
                {fi === "all" ? "Alle" : fi === "pending" ? "Wartend" : "Genehmigt"}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mb-4 px-3 py-2 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-700 flex items-center gap-2">
        💡 Klick auf eine <strong>Zeile</strong> für Details und Bearbeitung
      </div>

      {loading ? <Spinner /> : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 text-red-700 px-6 py-4">{error}</div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-border bg-card px-6 py-12 text-center text-muted-foreground">Keine Ergebnisse.</div>
      ) : (
        <div className="rounded-2xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Name</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Fachgebiet</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Stadt / Bundesland</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Typ</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Kontakt</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Status</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Registriert</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s, idx) => (
                  <tr key={s.id} onClick={() => setEditing(s)}
                    className={`border-b border-border last:border-0 cursor-pointer hover:bg-primary/5 transition-colors ${idx % 2 === 0 ? "bg-card" : "bg-muted/10"}`}>
                    <td className="px-4 py-3">
                      <div className="font-semibold">{s.name}</div>
                      {s.birthYear && <div className="text-xs text-muted-foreground">{s.birthYear} ({new Date().getFullYear() - s.birthYear} J.)</div>}
                    </td>
                    <td className="px-4 py-3"><span className="font-medium">{s.specialty}</span></td>
                    <td className="px-4 py-3 text-muted-foreground">{s.city}<br /><span className="text-xs">{s.county}</span></td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded text-xs font-semibold ${s.workType === "full" ? "bg-blue-100 text-blue-700" : s.workType === "part" ? "bg-purple-100 text-purple-700" : "bg-gray-100 text-gray-700"}`}>
                        {s.workType === "full" ? "Vollzeit" : s.workType === "part" ? "Teilzeit" : s.workType ?? "—"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground space-y-0.5">
                      {s.phone && <div>📞 {s.phone}</div>}
                      {s.email && <div>✉️ {s.email}</div>}
                    </td>
                    <td className="px-4 py-3">
                      {s.isApproved ? <span className="px-2.5 py-1 rounded-full bg-green-100 text-green-700 text-xs font-bold">✓ Aktiv</span>
                        : <span className="px-2.5 py-1 rounded-full bg-yellow-100 text-yellow-700 text-xs font-bold">⏳ Wartend</span>}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">{new Date(s.createdAt).toLocaleDateString("de-DE")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {filtered.length > 0 && <div className="mt-4 text-xs text-muted-foreground text-right">{filtered.length} Einträge angezeigt</div>}
      {editing && <SeekerEditModal seeker={editing} onClose={() => setEditing(null)} onSaved={load} />}
    </div>
  );
}
