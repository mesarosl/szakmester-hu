import { useState, useEffect } from "react";
import { szApi, type SzJobSeeker } from "../../lib/szakmester-api";

function SeekerEditModal({ seeker, onClose, onSaved }: { seeker: SzJobSeeker; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState({
    name: seeker.name,
    county: seeker.county,
    city: seeker.city,
    birthYear: String(seeker.birthYear ?? ""),
    specialty: seeker.specialty,
    workHistory: seeker.workHistory ?? "",
    workType: seeker.workType ?? "full",
    phone: seeker.phone ?? "",
    email: seeker.email ?? "",
    whatsapp: seeker.whatsapp ?? "",
    viber: seeker.viber ?? "",
    contactPreference: seeker.contactPreference ?? "phone",
    bio: seeker.bio ?? "",
    availableFrom: seeker.availableFrom ?? "",
    availableTo: seeker.availableTo ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const f = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(prev => ({ ...prev, [k]: e.target.value }));

  async function handleSave() {
    if (!form.name || !form.specialty) { setError("Név és szakma kötelező"); return; }
    setSaving(true);
    setError(null);
    try {
      await szApi.updateSeeker(seeker.id, {
        ...form,
        birthYear: form.birthYear ? Number(form.birthYear) : undefined,
        phone: form.phone || null,
        email: form.email || null,
        whatsapp: form.whatsapp || null,
        viber: form.viber || null,
        bio: form.bio || null,
        availableFrom: form.availableFrom || null,
        availableTo: form.availableTo || null,
      });
      onSaved();
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Mentési hiba");
    } finally {
      setSaving(false);
    }
  }

  async function handleApprove() {
    await szApi.approveSeeker(seeker.id);
    onSaved();
    onClose();
  }

  async function handleDelete() {
    if (!confirm("Biztosan törlöd ezt a munkakeresőt?")) return;
    await szApi.deleteSeeker(seeker.id);
    onSaved();
    onClose();
  }

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-start justify-center p-4 overflow-y-auto">
      <div className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-2xl my-4">
        {/* Vizuális előnézet fejléc */}
        <div className="rounded-t-2xl bg-gradient-to-r from-[#0f1f4a] to-[#1e3a8a] px-6 py-5 relative">
          <div className="absolute top-4 right-4 flex items-center gap-2">
            <span className="text-[10px] font-black bg-amber-400/90 text-amber-900 px-3 py-1 rounded-full">👁️ ELŐNÉZET & SZERKESZTÉS</span>
            <button onClick={onClose} className="bg-white/20 hover:bg-white/40 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold">✕</button>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white/20 border-2 border-white/40 flex items-center justify-center text-3xl shrink-0">
              👷
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap mb-1">
                {seeker.isApproved
                  ? <span className="text-[10px] font-bold bg-green-400/20 text-green-300 border border-green-400/30 px-2 py-0.5 rounded-full">✅ Aktív</span>
                  : <span className="text-[10px] font-bold bg-yellow-400/20 text-yellow-300 border border-yellow-400/30 px-2 py-0.5 rounded-full">⏳ Várakozó</span>}
                <span className="text-blue-300 text-[10px]">#{seeker.id}</span>
              </div>
              <h3 className="text-xl font-black text-white">{seeker.name}</h3>
              <p className="text-blue-200 text-sm">
                🛠️ {seeker.specialty} · 📍 {seeker.city}, {seeker.county}
                {seeker.birthYear ? ` · ${new Date().getFullYear() - seeker.birthYear} év` : ""}
              </p>
            </div>
          </div>
        </div>

        <div className="px-6 py-5 space-y-4 max-h-[75vh] overflow-y-auto">
          {error && <div className="rounded-xl border border-red-200 bg-red-50 text-red-700 px-4 py-3 text-sm">{error}</div>}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Név*</label>
              <input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.name} onChange={f("name")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Születési év</label>
              <input type="number" min="1940" max="2010" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.birthYear} onChange={f("birthYear")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Szakma*</label>
              <input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.specialty} onChange={f("specialty")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Munkaidő típusa</label>
              <select className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.workType} onChange={f("workType")}>
                <option value="full">Teljes munkaidő</option>
                <option value="part">Részmunkaidő</option>
                <option value="contract">Vállalkozóként</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Város</label>
              <input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.city} onChange={f("city")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Megye</label>
              <input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.county} onChange={f("county")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Telefon</label>
              <input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.phone} onChange={f("phone")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">E-mail</label>
              <input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.email} onChange={f("email")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">WhatsApp</label>
              <input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.whatsapp} onChange={f("whatsapp")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Viber</label>
              <input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.viber} onChange={f("viber")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Kapcsolatfelvétel preferencia</label>
              <select className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.contactPreference} onChange={f("contactPreference")}>
                <option value="phone">Telefon</option>
                <option value="email">E-mail</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="viber">Viber</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Elérhető-tól</label>
              <input type="date" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.availableFrom} onChange={f("availableFrom")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Elérhető-ig</label>
              <input type="date" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.availableTo} onChange={f("availableTo")} />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">Munkatörténet / Tapasztalat</label>
            <textarea rows={3} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm resize-none" value={form.workHistory} onChange={f("workHistory")} placeholder="Korábbi munkahelyek, tapasztalatok..." />
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">Bemutatkozás (bio)</label>
            <textarea rows={3} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm resize-none" value={form.bio} onChange={f("bio")} placeholder="Rövid bemutatkozás..." />
          </div>

          <div className="rounded-xl bg-muted/30 border border-border p-3 text-xs text-muted-foreground space-y-1">
            <div><strong>Likes:</strong> {seeker.likes}</div>
            <div><strong>Feladva:</strong> {new Date(seeker.createdAt).toLocaleDateString("hu-HU")}</div>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-border flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {!seeker.isApproved && (
              <button onClick={() => void handleApprove()}
                className="px-4 py-2 rounded-lg bg-green-600 text-white text-sm font-semibold hover:bg-green-700">
                ✅ Jóváhagyás
              </button>
            )}
            <button onClick={() => void handleDelete()}
              className="px-4 py-2 rounded-lg bg-red-50 text-red-700 text-sm font-semibold hover:bg-red-100 border border-red-200">
              🗑️ Törlés
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={onClose} className="px-4 py-2 rounded-lg border border-border text-sm hover:bg-muted">Mégse</button>
            <button
              onClick={() => void handleSave()}
              disabled={saving}
              className="px-5 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 disabled:opacity-50"
            >
              {saving ? "Mentés..." : "💾 Mentés"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SzakmesterJobSeekersTab() {
  const [seekers, setSeekers] = useState<SzJobSeeker[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "pending" | "approved">("all");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<SzJobSeeker | null>(null);

  function load() {
    setLoading(true);
    szApi.getSeekers()
      .then(setSeekers)
      .catch(() => setError("Betöltési hiba"))
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  const filtered = seekers.filter((s) => {
    if (filter === "pending" && s.isApproved) return false;
    if (filter === "approved" && !s.isApproved) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        s.name.toLowerCase().includes(q) ||
        s.specialty.toLowerCase().includes(q) ||
        s.city.toLowerCase().includes(q) ||
        s.county.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const pendingCount = seekers.filter((s) => !s.isApproved).length;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-bold">Munkát keresők</h2>
          {pendingCount > 0 && (
            <span className="px-2.5 py-0.5 rounded-full bg-yellow-100 text-yellow-700 text-xs font-bold">
              {pendingCount} várakozó
            </span>
          )}
          <span className="px-2.5 py-0.5 rounded-full bg-muted text-muted-foreground text-xs font-semibold">
            {seekers.length} összesen
          </span>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            placeholder="Keresés név, szakma, város..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-3 py-1.5 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 w-full sm:w-64"
          />
          <div className="flex gap-1">
            {(["all", "pending", "approved"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                  filter === f ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                {f === "all" ? "Mind" : f === "pending" ? "Várakozó" : "Jóváhagyott"}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mb-4 px-3 py-2 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-700 flex items-center gap-2">
        💡 Kattints bármelyik <strong>sorra</strong> a részletek megtekintéséhez és szerkesztéséhez
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 text-red-700 px-6 py-4">{error}</div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-border bg-card px-6 py-12 text-center text-muted-foreground">
          Nincs találat.
        </div>
      ) : (
        <div className="rounded-2xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Név</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Szakma</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Város / Megye</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Típus</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Elérhetőség</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Állapot</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Regisztrált</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s, idx) => (
                  <tr
                    key={s.id}
                    onClick={() => setEditing(s)}
                    className={`border-b border-border last:border-0 cursor-pointer hover:bg-primary/5 transition-colors ${idx % 2 === 0 ? "bg-card" : "bg-muted/10"}`}
                  >
                    <td className="px-4 py-3">
                      <div className="font-semibold">{s.name}</div>
                      {s.birthYear && (
                        <div className="text-xs text-muted-foreground">{s.birthYear} ({new Date().getFullYear() - s.birthYear} év)</div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-medium">{s.specialty}</span>
                      <div className="text-xs text-muted-foreground line-clamp-1 max-w-[160px]">{s.workHistory}</div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {s.city}<br />
                      <span className="text-xs">{s.county} megye</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded text-xs font-semibold ${
                        s.workType === "full"
                          ? "bg-blue-100 text-blue-700"
                          : s.workType === "part"
                          ? "bg-purple-100 text-purple-700"
                          : "bg-gray-100 text-gray-700"
                      }`}>
                        {s.workType === "full" ? "Teljes" : s.workType === "part" ? "Részmunkaidő" : s.workType ?? "—"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground space-y-0.5">
                      {s.phone && <div>📞 {s.phone}</div>}
                      {s.email && <div>✉️ {s.email}</div>}
                      {s.whatsapp && <div>💬 WA</div>}
                      {s.viber && <div>📲 Viber</div>}
                    </td>
                    <td className="px-4 py-3">
                      {s.isApproved ? (
                        <span className="px-2.5 py-1 rounded-full bg-green-100 text-green-700 text-xs font-bold">✓ Aktív</span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full bg-yellow-100 text-yellow-700 text-xs font-bold">⏳ Várakozó</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                      {new Date(s.createdAt).toLocaleDateString("hu-HU")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {filtered.length > 0 && (
        <div className="mt-4 text-xs text-muted-foreground text-right">
          {filtered.length} rekord megjelenítve
        </div>
      )}

      {editing && (
        <SeekerEditModal
          seeker={editing}
          onClose={() => setEditing(null)}
          onSaved={load}
        />
      )}
    </div>
  );
}
