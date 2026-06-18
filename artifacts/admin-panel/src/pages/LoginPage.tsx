import { useState } from "react";
import { api } from "../lib/api";

export default function LoginPage({ onLogin }: { onLogin: () => void }) {
  const [pw, setPw] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [dlState, setDlState] = useState<"idle" | "loading" | "done" | "error">("idle");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api.login(pw);
      onLogin();
    } catch {
      setError("Hibás jelszó.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDownload() {
    if (!pw) { setError("Írd be a jelszót a letöltéshez is."); return; }
    setError("");
    setDlState("loading");
    try {
      // Jelszó ellenőrzés
      const check = await fetch("/api/admin/me", {
        credentials: "include",
        headers: { "Authorization": `Bearer ${pw}` },
      });
      if (!check.ok) throw new Error("Hibás jelszó");
      // Közvetlen navigáció – Content-Disposition: attachment miatt letöltés indul,
      // az oldal nem navigál el
      window.location.href = `/api/admin/export?pw=${encodeURIComponent(pw)}`;
      setDlState("done");
      setTimeout(() => { setDlState("idle"); onLogin(); }, 3000);
    } catch {
      setDlState("error");
      setError("Letöltés sikertelen. Ellenőrizd a jelszót.");
      setTimeout(() => setDlState("idle"), 3000);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="w-full max-w-sm">
        <div className="bg-card rounded-2xl shadow-lg border border-border p-8">
          <div className="text-center mb-8">
            <div className="text-3xl font-black mb-3 tracking-tight">
              <span style={{ color: "#f97316" }}>SZAK</span>
              <span className="text-foreground">MESTER</span>
              <span className="text-muted-foreground text-sm font-normal">.hu</span>
            </div>
            <h1 className="text-xl font-bold text-foreground">Admin felület</h1>
            <p className="text-muted-foreground text-sm mt-1">Csak jogosult hozzáférés</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Jelszó</label>
              <input
                type="password"
                value={pw}
                onChange={(e) => { setPw(e.target.value); setError(""); }}
                className="w-full px-4 py-2.5 rounded-xl border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 text-sm"
                placeholder="••••••••••"
                autoFocus
                required
              />
            </div>
            {error && <p className="text-destructive text-sm">{error}</p>}
            <button
              type="submit"
              disabled={loading || !pw}
              className="w-full py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Belépés..." : "Belépés az admin felületre"}
            </button>
          </form>

          <div className="mt-4 pt-4 border-t border-border">
            <button
              type="button"
              onClick={() => void handleDownload()}
              disabled={dlState === "loading" || !pw}
              className={`w-full py-2.5 rounded-xl font-semibold text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 border ${
                dlState === "done"
                  ? "bg-green-50 text-green-700 border-green-300"
                  : dlState === "error"
                  ? "bg-red-50 text-red-600 border-red-300"
                  : "bg-primary/10 text-primary border-primary/30 hover:bg-primary/20"
              }`}
            >
              {dlState === "loading" ? (
                <><span className="w-4 h-4 rounded-full border-2 border-primary/30 border-t-primary animate-spin" /> Exportálás (~30mp)...</>
              ) : dlState === "done" ? (
                <>✓ ZIP letöltve!</>
              ) : dlState === "error" ? (
                <>✗ Hiba — próbáld újra</>
              ) : (
                <>⬇️ ZIP letöltés cPanel-re</>
              )}
            </button>
            <p className="text-xs text-muted-foreground text-center mt-2">
              Írd be a jelszót, majd kattints ide — letölti a teljes weboldalt
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
