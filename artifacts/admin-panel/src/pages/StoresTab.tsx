import { useState, useEffect, useRef } from "react";
import { api, type Store, COUNTIES } from "../lib/api";

const EMPTY_STORE: Omit<Store, "id"> = {
  name: "", county: "Budapest", city: "", address: "",
  phone: "", email: "", website: "", facebook: "", instagram: "",
  tiktok: "", whatsapp: "", viber: "", description: "", rating: "", hours: "", image: "",
};

function StoreForm({
  initial,
  onSave,
  onCancel,
}: {
  initial: Omit<Store, "id"> | Store;
  onSave: (data: Omit<Store, "id">) => Promise<void>;
  onCancel: () => void;
}) {
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);

  function set(key: keyof typeof form, val: string) {
    setForm((f) => ({ ...f, [key]: val }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(form);
    } finally {
      setSaving(false);
    }
  }

  const fields: { key: keyof typeof EMPTY_STORE; label: string; required?: boolean }[] = [
    { key: "name", label: "Üzlet neve", required: true },
    { key: "city", label: "Város", required: true },
    { key: "address", label: "Cím (teljes)", required: true },
    { key: "description", label: "Leírás", required: true },
    { key: "phone", label: "Telefon" },
    { key: "email", label: "Email" },
    { key: "website", label: "Weboldal (https://...)" },
    { key: "hours", label: "Nyitvatartás" },
    { key: "rating", label: "Értékelés (pl. 4.8)" },
    { key: "facebook", label: "Facebook URL" },
    { key: "instagram", label: "Instagram URL" },
    { key: "tiktok", label: "TikTok URL" },
    { key: "whatsapp", label: "WhatsApp szám (+36...)" },
    { key: "viber", label: "Viber szám (+36...)" },
  ];

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="sm:col-span-2">
          <label className="block text-xs font-medium text-muted-foreground mb-1">Megye *</label>
          <select
            value={form.county}
            onChange={(e) => set("county", e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
            required
          >
            {COUNTIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        {fields.map(({ key, label, required }) => (
          <div key={key} className={key === "description" ? "sm:col-span-2" : ""}>
            <label className="block text-xs font-medium text-muted-foreground mb-1">
              {label}{required ? " *" : ""}
            </label>
            {key === "description" ? (
              <textarea
                value={(form[key] as string) ?? ""}
                onChange={(e) => set(key, e.target.value)}
                rows={3}
                className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 resize-none"
                required={required}
              />
            ) : (
              <input
                type="text"
                value={(form[key] as string) ?? ""}
                onChange={(e) => set(key, e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                required={required}
              />
            )}
          </div>
        ))}
      </div>
      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 disabled:opacity-50"
        >
          {saving ? "Mentés..." : "Mentés"}
        </button>
        <button type="button" onClick={onCancel} className="px-5 py-2 rounded-lg border border-border text-sm hover:bg-muted">
          Mégse
        </button>
      </div>
    </form>
  );
}

export default function StoresTab() {
  const [stores, setStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | "new" | null>(null);
  const [uploadingId, setUploadingId] = useState<number | null>(null);
  const [msg, setMsg] = useState("");
  const fileRefs = useRef<Record<number, HTMLInputElement | null>>({});

  async function load() {
    setLoading(true);
    try { setStores(await api.getStores()); }
    finally { setLoading(false); }
  }

  useEffect(() => { void load(); }, []);

  function notify(m: string) {
    setMsg(m);
    setTimeout(() => setMsg(""), 3000);
  }

  async function handleCreate(data: Omit<Store, "id">) {
    await api.createStore(data);
    await load();
    setEditingId(null);
    notify("✓ Üzlet létrehozva");
  }

  async function handleUpdate(id: number, data: Omit<Store, "id">) {
    await api.updateStore(id, data);
    await load();
    setEditingId(null);
    notify("✓ Üzlet frissítve");
  }

  async function handleDelete(id: number) {
    if (!confirm("Törlöd ezt az üzletet?")) return;
    await api.deleteStore(id);
    await load();
    notify("✓ Üzlet törölve");
  }

  async function handleImageUpload(id: number, file: File) {
    setUploadingId(id);
    try {
      await api.uploadStoreImage(id, file);
      await load();
      notify("✓ Kép feltöltve");
    } finally {
      setUploadingId(null);
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-foreground">
          Üzletek <span className="text-muted-foreground text-base font-normal ml-1">({stores.length})</span>
        </h2>
        <button
          onClick={() => setEditingId("new")}
          className="px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 flex items-center gap-2"
        >
          <span>+</span> Új üzlet
        </button>
      </div>

      {msg && (
        <div className="mb-4 px-4 py-3 rounded-xl bg-green-50 border border-green-200 text-green-800 text-sm font-medium">
          {msg}
        </div>
      )}

      {editingId === "new" && (
        <div className="mb-6 bg-card rounded-2xl border border-primary/30 p-6 shadow-sm">
          <h3 className="font-bold text-foreground mb-4">Új üzlet hozzáadása</h3>
          <StoreForm
            initial={EMPTY_STORE}
            onSave={handleCreate}
            onCancel={() => setEditingId(null)}
          />
        </div>
      )}

      {loading ? (
        <div className="py-12 text-center text-muted-foreground text-sm">Betöltés...</div>
      ) : (
        <div className="space-y-3">
          {stores.map((store) => (
            <div key={store.id} className="bg-card rounded-2xl border border-border overflow-hidden">
              {editingId === store.id ? (
                <div className="p-6">
                  <h3 className="font-bold text-foreground mb-4">Üzlet szerkesztése: {store.name}</h3>
                  <StoreForm
                    initial={store}
                    onSave={(data) => handleUpdate(store.id, data)}
                    onCancel={() => setEditingId(null)}
                  />
                </div>
              ) : (
                <div className="flex items-start gap-4 p-4">
                  <div className="flex flex-col items-center gap-1">
                    <div className="w-20 h-20 rounded-xl overflow-hidden bg-muted flex-shrink-0 relative">
                      {store.image ? (
                        <img src={store.image} alt={store.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-2xl text-muted-foreground">🍦</div>
                      )}
                      <button
                        onClick={() => fileRefs.current[store.id]?.click()}
                        disabled={uploadingId === store.id}
                        className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-medium rounded-xl"
                        title="Ajánlott méret: 400×400 px, max 5 MB"
                      >
                        {uploadingId === store.id ? "..." : "📷"}
                      </button>
                      <input
                        ref={(el) => { fileRefs.current[store.id] = el; }}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => { const f = e.target.files?.[0]; if (f) void handleImageUpload(store.id, f); }}
                      />
                    </div>
                    <span className="text-[9px] text-muted-foreground font-mono leading-tight text-center">400×400 px</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-foreground">{store.name}</h3>
                        <p className="text-xs text-muted-foreground">{store.county} · {store.address}</p>
                        {store.phone && <p className="text-xs text-muted-foreground mt-0.5">📞 {store.phone}</p>}
                      </div>
                      <div className="flex gap-2 flex-shrink-0">
                        <button
                          onClick={() => setEditingId(store.id)}
                          className="px-3 py-1.5 rounded-lg border border-border text-xs font-medium hover:bg-muted transition-colors"
                        >
                          Szerkeszt
                        </button>
                        <button
                          onClick={() => void handleDelete(store.id)}
                          className="px-3 py-1.5 rounded-lg border border-destructive/30 text-xs font-medium text-destructive hover:bg-destructive/10 transition-colors"
                        >
                          Törlés
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
