import { useEffect, useState, type FormEvent } from "react";
import { Link } from "wouter";
import { CheckCircle2, LockKeyhole, MailCheck } from "lucide-react";
import { useSeo } from "@/mirror/primary/hooks/useSeo";
import { MesterRegisztracio } from "@/mirror/primary/pages/MesterRegisztracio";
import { MasterOnboardingForm } from "@/mirror/primary/components/MasterOnboardingForm";

type AccountRole = "master" | "megrendelo";
type AuthMode = "register" | "login" | "reset-request" | "reset" | "verify";

interface Account {
  email?: string;
  firstName?: string;
  lastName?: string;
  verified?: boolean;
}

interface ApiResult {
  csrfToken?: string;
  authenticated?: boolean;
  account?: Account;
  message?: string;
  error?: string;
}

const roleCopy: Record<AccountRole, {
  eyebrow: string;
  title: string;
  intro: string;
  pause: string;
  next: string;
}> = {
  master: {
    eyebrow: "SZAKEMBERI FIÓK",
    title: "Meglévő szakemberi fiók",
    intro: "Új regisztrációhoz használd a fenti részletes űrlapot. Meglévő fiókoddal itt léphetsz be, vagy kérhetsz jelszó-megújító hivatkozást.",
    pause: "A részletes szakmai adatlap privát piszkozatként összeállítható és menthető. A nyilvános hirdetés és a fizetős csomag aktiválása továbbra is szünetel.",
    next: "Belépés után a fenti űrlap betölti a saját mentett piszkozatodat. A számlázási adatok nem kerülnek automatikusan a nyilvános adatlapra.",
  },
  megrendelo: {
    eyebrow: "MEGRENDELŐI FIÓK",
    title: "Hozz létre megrendelői fiókot",
    intro: "A fiók létrehozásához add meg a nevedet és az e-mail-címedet. A regisztráció után e-mailben kell megerősítened a címedet.",
    pause: "A fiók nem hoz létre hirdetést vagy nyilvános profilt. A munkabörzén a hirdetésfeladás jelenleg szünetel.",
    next: "A munkabörze hirdetésfeladása jelenleg szünetel; ellenőrzött fiók létrehozása nem jelenti a hirdetés közzétételét.",
  },
};

function errorText(error: unknown) {
  return error instanceof Error ? error.message : "A kérést nem sikerült feldolgozni. Próbáld újra később.";
}

export function RoleAccountRegistration({ role }: { role: AccountRole }) {
  const copy = roleCopy[role];
  const accountEndpoint = import.meta.env.DEV
    ? `${import.meta.env.BASE_URL}php/worker-account.php`
    : "/php/worker-account.php";
  useSeo({
    title: `${role === "master" ? "Szakemberi" : "Megrendelői"} fiók | SZAKMESTER.hu`,
    description: copy.intro,
  });
  const [mode, setMode] = useState<AuthMode>(role === "master" ? "login" : "register");
  const [csrf, setCsrf] = useState("");
  const [account, setAccount] = useState<Account | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [verificationToken, setVerificationToken] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const verifyToken = params.get("worker_verify") || "";
    const passwordToken = params.get("worker_reset") || "";
    if (verifyToken) {
      setVerificationToken(verifyToken);
      setMode("verify");
    } else if (passwordToken && role !== "master") {
      setResetToken(passwordToken);
      setMode("reset");
    }
    if (verifyToken || (passwordToken && role !== "master")) {
      const cleanUrl = new URL(window.location.href);
      cleanUrl.searchParams.delete("worker_verify");
      cleanUrl.searchParams.delete("worker_reset");
      window.history.replaceState(null, "", cleanUrl);
    }

    let cancelled = false;
    fetch(`${accountEndpoint}?action=status&role=${encodeURIComponent(role)}`, {
      method: "GET",
      credentials: "same-origin",
      cache: "no-store",
      headers: { Accept: "application/json" },
    })
      .then(async response => {
        const result = await response.json().catch(() => ({})) as ApiResult;
        if (import.meta.env.DEV && response.status === 404) {
          throw new Error("A fiók létrehozásához a Loopia PHP-szolgáltatása szükséges; a helyi előnézetből nem küldhető be regisztráció.");
        }
        if (!response.ok) throw new Error(result.error || "A fiók állapotát nem sikerült betölteni.");
        if (!result || typeof result !== "object" || Array.isArray(result)) throw new Error("A szerver érvénytelen választ adott.");
        if (cancelled) return;
        setCsrf(typeof result.csrfToken === "string" ? result.csrfToken : "");
        if (result.authenticated === true && result.account?.verified === true) {
          setAccount(result.account);
          if (!verifyToken && !passwordToken) setMode("login");
        } else if (result.authenticated === true) {
          setAccount(null);
          setMode("verify");
          setMessage("A fiók e-mail-címét még meg kell erősíteni a belépéshez.");
        }
      })
      .catch(reason => { if (!cancelled) setError(errorText(reason)); });
    return () => { cancelled = true; };
  }, [role]);

  async function request(action: string, payload: Record<string, string> = {}) {
    if (!csrf) throw new Error("A biztonsági token nem érhető el. Frissítsd az oldalt, majd próbáld újra.");
    const response = await fetch(`${accountEndpoint}?action=${encodeURIComponent(action)}&role=${encodeURIComponent(role)}`, {
      method: "POST",
      credentials: "same-origin",
      cache: "no-store",
      headers: { "Content-Type": "application/json", "X-CSRF-Token": csrf, Accept: "application/json" },
      body: JSON.stringify({ ...payload, csrfToken: csrf }),
    });
    const result = await response.json().catch(() => ({})) as ApiResult;
    if (!response.ok) throw new Error(result.error || "A kérést nem sikerült feldolgozni.");
    if (!result || typeof result !== "object" || Array.isArray(result)) throw new Error("A szerver érvénytelen választ adott.");
    if (typeof result.csrfToken === "string") setCsrf(result.csrfToken);
    return result;
  }

  async function refreshStatus() {
    const response = await fetch(`${accountEndpoint}?action=status&role=${encodeURIComponent(role)}`, {
      method: "GET",
      credentials: "same-origin",
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
    const result = await response.json().catch(() => ({})) as ApiResult;
    if (!response.ok) throw new Error(result.error || "A fiók állapotát nem sikerült ellenőrizni.");
    if (typeof result.csrfToken === "string") setCsrf(result.csrfToken);
    const signedIn = result.authenticated === true && result.account?.verified === true;
    setAccount(signedIn ? result.account! : null);
    if (role === "master") window.dispatchEvent(new Event("szakmester-account-change"));
    return signedIn;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const value = (name: string) => String(data.get(name) || "").trim();
    const password = String(data.get("password") || "");
    if ((mode === "register" || mode === "reset") && password !== String(data.get("passwordConfirm") || "")) {
      setError("A két jelszó nem egyezik.");
      return;
    }
    setBusy(true);
    try {
      if (mode === "register") {
        await request("register", {
          firstName: value("firstName"),
          lastName: value("lastName"),
          email: value("email").toLowerCase(),
          password,
          ...(value("phone") ? { phone: value("phone") } : {}),
          ...(value("county") ? { county: value("county") } : {}),
          ...(value("city") ? { city: value("city") } : {}),
        });
        form.reset();
        setMode("verify");
        setMessage("Ha létrehozható a fiók, megerősítő e-mail érkezik. Ha nem kapsz levelet, újra próbálhatod ugyanazzal a jelszóval, beléphetsz meglévő fiókodba, vagy kérhetsz jelszó-visszaállítást.");
      } else if (mode === "login") {
        await request("login", { email: value("email").toLowerCase(), password });
        const verified = await refreshStatus();
        if (!verified) {
          setMode("verify");
          setMessage("A fiók e-mail-címe még nincs megerősítve. Nyisd meg a megerősítő e-mailt.");
        } else {
          setMessage("Beléptél az ellenőrzött fiókba.");
        }
      } else if (mode === "reset-request") {
        await request("reset-request", { email: value("email").toLowerCase() });
        form.reset();
        setMessage("Ha ehhez az e-mail-címhez tartozik fiók, elküldtük a jelszó-visszaállítás lépéseit.");
      } else if (mode === "reset") {
        await request("reset", { token: resetToken, newPassword: password });
        setResetToken("");
        setAccount(null);
        form.reset();
        setMode("login");
        setMessage("A jelszót megváltoztattuk. Jelentkezz be az új jelszóval.");
      } else {
        await request("verify", { token: verificationToken || value("token") });
        setVerificationToken("");
        const verified = await refreshStatus();
        setMode("login");
        setMessage(verified
          ? "Az e-mail-cím megerősítése sikeres. A fiók ellenőrzött, be vagy jelentkezve."
          : "A megerősítési kérést feldolgoztuk. Jelentkezz be, majd ellenőrizd, hogy a fiók e-mail-címe megerősítettként jelenik-e meg.");
      }
    } catch (reason) {
      setError(errorText(reason));
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    setError("");
    setMessage("");
    setBusy(true);
    try {
      await request("logout");
      setAccount(null);
      if (role === "master") window.dispatchEvent(new Event("szakmester-account-change"));
      setMode("login");
      setMessage("Kiléptél a fiókból.");
    } catch (reason) {
      setError(errorText(reason));
    } finally {
      setBusy(false);
    }
  }

  const headings: Record<AuthMode, string> = {
    register: "Fiók létrehozása",
    login: "Belépés",
    "reset-request": "Elfelejtett jelszó",
    reset: "Új jelszó beállítása",
    verify: "E-mail-cím megerősítése",
  };
  const tokenPending = (mode === "verify" && !!verificationToken) || (mode === "reset" && !!resetToken);
  const showAccount = !!account && !tokenPending;

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      {role === "master" && <section className="mb-10" aria-label="Részletes szakemberi regisztráció"><MasterOnboardingForm /></section>}
      <div className="grid gap-8 lg:grid-cols-[1fr_0.85fr]">
        <section className="rounded-3xl bg-[#0f1f4a] p-7 text-white shadow-xl sm:p-10">
          <p className="text-xs font-black tracking-[0.18em] text-orange-300">{copy.eyebrow}</p>
          <h1 className="mt-3 text-3xl font-black leading-tight sm:text-4xl">{copy.title}</h1>
          <p className="mt-5 leading-7 text-blue-100">{copy.intro}</p>
          <div className="mt-6 rounded-2xl border border-amber-300/40 bg-amber-100/10 p-4 text-sm leading-6 text-amber-50">
            <strong className="block text-amber-200">Fontos tudnivaló</strong>{copy.pause}
          </div>
          <p className="mt-5 text-sm leading-6 text-blue-100">{copy.next}</p>
          <p className="mt-5 text-sm text-blue-100">
            <Link href="/adatvedelem" className="underline underline-offset-4 hover:text-white">Adatvédelmi tájékoztató</Link>
            {" · "}
            <Link href="/kontakt" className="underline underline-offset-4 hover:text-white">Kapcsolat</Link>
          </p>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-lg sm:p-8" aria-labelledby="account-form-title">
          <div className="flex items-center gap-3">
            {showAccount ? <CheckCircle2 className="h-7 w-7 text-emerald-600" aria-hidden="true" /> :
              mode === "verify" ? <MailCheck className="h-7 w-7 text-blue-700" aria-hidden="true" /> :
                <LockKeyhole className="h-7 w-7 text-blue-700" aria-hidden="true" />}
            <h2 id="account-form-title" className="text-2xl font-black text-[#0f1f4a]">{showAccount ? "Ellenőrzött fiók" : headings[mode]}</h2>
          </div>

          {showAccount ? (
            <div className="mt-6 space-y-5">
              <p className="rounded-xl bg-emerald-50 p-4 text-sm font-semibold leading-6 text-emerald-900" data-testid="status-verified-account">
                Az e-mail-cím megerősített, a fiók ellenőrzött. {account.email ? `Fiók: ${account.email}` : ""}
              </p>
              <p className="text-sm leading-6 text-slate-600">{copy.next}</p>
              <button type="button" onClick={() => void logout()} disabled={busy}
                className="min-h-11 rounded-xl border border-slate-300 px-5 py-2 font-bold text-[#0f1f4a] hover:bg-slate-50 disabled:opacity-60"
                data-testid="button-logout">Kilépés</button>
            </div>
          ) : (
            <>
              {(
                <div className="mt-5 flex flex-wrap gap-2" aria-label="Fiókműveletek">
                  {(["register", "login", "reset-request"] as const).map(item => (
                    <button type="button" key={item} onClick={() => { setMode(item); setMessage(""); setError(""); }}
                      aria-pressed={mode === item} data-testid={`button-mode-${item}`}
                      className={`min-h-10 rounded-lg border px-3 py-2 text-sm font-bold ${mode === item ? "border-blue-800 bg-blue-50 text-blue-950" : "border-slate-200 text-slate-600 hover:bg-slate-50"}`}>
                      {item === "register" ? "Fiók létrehozása" : item === "login" ? "Belépés" : "Elfelejtett jelszó"}
                    </button>
                  ))}
                </div>
              )}
              {mode === "verify" && (
                <p className="mt-4 text-sm leading-6 text-slate-600">
                  {message || "A belépéshez erősítsd meg az e-mail-címedet a levélben kapott hivatkozással vagy kóddal."}
                </p>
              )}
              <form className="mt-5 space-y-4" onSubmit={event => void submit(event)} noValidate>
                {mode === "register" && (
                  <>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="text-sm font-bold text-slate-700">Vezetéknév
                        <input name="lastName" autoComplete="family-name" maxLength={80} required className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-300 px-3 font-normal" data-testid="input-last-name" />
                      </label>
                      <label className="text-sm font-bold text-slate-700">Keresztnév
                        <input name="firstName" autoComplete="given-name" maxLength={80} required className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-300 px-3 font-normal" data-testid="input-first-name" />
                      </label>
                    </div>
                    <label className="block text-sm font-bold text-slate-700">E-mail-cím
                      <input name="email" type="email" autoComplete="email" maxLength={200} required className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-300 px-3 font-normal" data-testid="input-email" />
                    </label>
                    <label className="block text-sm font-bold text-slate-700">Jelszó
                      <input name="password" type="password" autoComplete="new-password" minLength={12} maxLength={128} required className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-300 px-3 font-normal" data-testid="input-password" />
                      <span className="mt-1 block text-xs font-normal text-slate-500">Legalább 12 karakter.</span>
                    </label>
                    <label className="block text-sm font-bold text-slate-700">Jelszó ismét
                      <input name="passwordConfirm" type="password" autoComplete="new-password" minLength={12} maxLength={128} required className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-300 px-3 font-normal" data-testid="input-password-confirm" />
                    </label>
                    <details className="rounded-lg bg-slate-50 p-3">
                      <summary className="cursor-pointer text-sm font-semibold text-slate-700">További adatok (nem kötelező)</summary>
                      <div className="mt-3 grid gap-3 sm:grid-cols-2">
                        <label className="text-sm font-semibold text-slate-700">Telefonszám
                          <input name="phone" type="tel" autoComplete="tel" maxLength={40} className="mt-1 block min-h-11 w-full rounded-lg border border-slate-300 px-3 font-normal" data-testid="input-phone" />
                        </label>
                        <label className="text-sm font-semibold text-slate-700">Megye
                          <input name="county" autoComplete="address-level1" maxLength={80} className="mt-1 block min-h-11 w-full rounded-lg border border-slate-300 px-3 font-normal" data-testid="input-county" />
                        </label>
                        <label className="text-sm font-semibold text-slate-700 sm:col-span-2">Település
                          <input name="city" autoComplete="address-level2" maxLength={100} className="mt-1 block min-h-11 w-full rounded-lg border border-slate-300 px-3 font-normal" data-testid="input-city" />
                        </label>
                      </div>
                    </details>
                  </>
                )}
                {role === "master" && mode === "register" && <div data-master-video-registration />}
                {mode === "login" && <>
                  <label className="block text-sm font-bold text-slate-700">E-mail-cím<input name="email" type="email" autoComplete="username" maxLength={200} required className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-300 px-3 font-normal" data-testid="input-email" /></label>
                  <label className="block text-sm font-bold text-slate-700">Jelszó<input name="password" type="password" autoComplete="current-password" required className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-300 px-3 font-normal" data-testid="input-password" /></label>
                </>}
                {mode === "reset-request" && <label className="block text-sm font-bold text-slate-700">Regisztrált e-mail-cím<input name="email" type="email" autoComplete="email" maxLength={200} required className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-300 px-3 font-normal" data-testid="input-email" /></label>}
                {mode === "reset" && <>
                  {!resetToken && <label className="block text-sm font-bold text-slate-700">Visszaállító kód<input name="token" autoComplete="one-time-code" required className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-300 px-3 font-normal" data-testid="input-reset-token" /></label>}
                  <label className="block text-sm font-bold text-slate-700">Új jelszó<input name="password" type="password" autoComplete="new-password" minLength={12} maxLength={128} required className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-300 px-3 font-normal" data-testid="input-password" /></label>
                  <label className="block text-sm font-bold text-slate-700">Új jelszó ismét<input name="passwordConfirm" type="password" autoComplete="new-password" minLength={12} maxLength={128} required className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-300 px-3 font-normal" data-testid="input-password-confirm" /></label>
                </>}
                {mode === "verify" && !verificationToken && <label className="block text-sm font-bold text-slate-700">Megerősítő kód<input name="token" autoComplete="one-time-code" required className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-300 px-3 font-normal" data-testid="input-verification-token" /></label>}
                {error && <p role="alert" aria-live="assertive" className="rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-800" data-testid="status-account-error">{error}</p>}
                {message && mode !== "verify" && <p role="status" aria-live="polite" className="rounded-lg bg-emerald-50 p-3 text-sm leading-6 text-emerald-900" data-testid="status-account-message">{message}</p>}
                <button type="submit" disabled={busy || !csrf}
                  className="min-h-12 w-full rounded-xl bg-[#f97316] px-5 py-3 font-black text-[#0f1f4a] hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-55"
                  data-testid="button-submit-account">
                  {busy ? "Feldolgozás…" : mode === "register" ? "Fiók létrehozása" : mode === "login" ? "Belépés" : mode === "reset-request" ? "Visszaállító e-mail kérése" : mode === "reset" ? "Jelszó mentése" : "E-mail-cím megerősítése"}
                </button>
                {!csrf && !error && <p role="status" className="text-xs text-slate-500">Biztonságos kapcsolat előkészítése…</p>}
              </form>
            </>
          )}
        </section>
      </div>

      {role === "master" && import.meta.env.DEV && (
        <section className="mt-10 rounded-2xl border border-dashed border-slate-400 bg-slate-100 p-5">
          <button type="button" onClick={() => setShowPreview(open => !open)} aria-expanded={showPreview}
            className="font-bold text-[#0f1f4a] underline underline-offset-4" data-testid="button-toggle-master-preview">
            {showPreview ? "Szakemberi regisztrációs előnézet bezárása" : "Fejlesztői előnézet: korábbi szakemberi regisztrációs varázsló"}
          </button>
          {showPreview && <div className="mt-5"><MesterRegisztracio previewOnly /></div>}
        </section>
      )}
    </main>
  );
}