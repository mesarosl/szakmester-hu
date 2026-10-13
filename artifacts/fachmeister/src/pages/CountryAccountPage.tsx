import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { ArrowUpRight, BriefcaseBusiness, CircleAlert, FileText, RefreshCw, ShieldCheck, UserRound } from "lucide-react";
import type { PublicCountry } from "@/lib/country-routes";
import { countryPath } from "@/lib/country-routes";
import "@/country-parity.css";

type Status = { state: "loading" | "ready" | "error"; value?: Record<string, unknown>; message?: string };

const pathBase = import.meta.env.BASE_URL;

function endpoint(path: string) {
  return `${pathBase.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`;
}

function useAccountStatus(url: string) {
  const [status, setStatus] = useState<Status>({ state: "loading" });
  const sequence = useRef(0);
  const load = useCallback(async () => {
    const current = ++sequence.current;
    setStatus({ state: "loading" });
    try {
      const response = await fetch(url, { credentials: "include", cache: "no-store", headers: { Accept: "application/json" } });
      const value = await response.json() as Record<string, unknown>;
      if (!response.ok) throw new Error(typeof value.error === "string" ? value.error : "Der Kontostatus konnte nicht geladen werden.");
      if (current === sequence.current) setStatus({ state: "ready", value });
    } catch (error) {
      if (current === sequence.current) setStatus({ state: "error", message: error instanceof Error ? error.message : "Verbindung fehlgeschlagen." });
    }
  }, [url]);
  useEffect(() => { void load(); return () => { sequence.current += 1; }; }, [load]);
  return { status, retry: load };
}

function StatusCard({ title, status, retry }: { title: string; status: Status; retry: () => void }) {
  return <div className={`account-status account-status--${status.state}`} aria-live="polite">
    {status.state === "loading" ? <><span className="account-skeleton" /><span className="account-skeleton account-skeleton--short" /></> :
      status.state === "error" ? <><CircleAlert aria-hidden="true" /><span>{status.message}</span><button type="button" onClick={retry}><RefreshCw aria-hidden="true" /> Erneut versuchen</button></> :
        <><ShieldCheck aria-hidden="true" /><span>{title}</span></>}
  </div>;
}

export function CountryAccountPage({ country }: { country: PublicCountry }) {
  const market = country.toUpperCase();
  const worker = useAccountStatus(endpoint("php/worker-account.php?action=status"));
  const workerQuiz = useAccountStatus(endpoint("php/worker-quiz.php?action=status"));
  const master = useAccountStatus(endpoint(`php/master-onboarding.php?action=status&country=${market}`));
  const formHost = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const host = formHost.current;
    if (!host || !customElements.get("szakmester-registration-form")) return;
    const form = document.createElement("szakmester-registration-form");
    form.setAttribute("base", pathBase);
    form.setAttribute("country", market);
    host.replaceChildren(form);
    return () => { host.replaceChildren(); };
  }, [market, master.status.state]);
  const workerAccount = worker.status.value?.authenticated === true;
  const quizAccount = workerQuiz.status.value?.authenticated === true;
  const masterAccount = Boolean(master.status.value?.account && typeof master.status.value.account === "object");
  const accountLogin = `registration.php?role=worker&country=${market}`;
  const resultPath = `${pathBase}testergebnisse.html?country=${market}`;

  return <main className="country-account-page">
    <header className="country-account-heading">
      <p>FACHMEISTER.EU <span /> KONTO · {country === "at" ? "ÖSTERREICH" : "DEUTSCHLAND"}</p>
      <h1>Ihr Konto.<br /><em>Ihre Entscheidung.</em></h1>
      <div>Rufen Sie den tatsächlichen Anmeldestatus ab und verwalten Sie Ihre gespeicherten Angaben.</div>
    </header>
    <section className="country-account-grid" aria-label="Rollen und Kontostatus">
      <article className="country-account-card">
        <span className="country-account-icon"><UserRound aria-hidden="true" /></span>
        <p className="country-account-kicker">01 · ARBEITSSUCHENDE</p>
        <h2>Arbeitsuchenden-Konto</h2>
        <StatusCard title={workerAccount ? `Angemeldet${typeof worker.status.value?.firstName === "string" ? `: ${worker.status.value.firstName}` : ""}` : "Nicht angemeldet"} status={worker.status} retry={worker.retry} />
        <p>Profile und private Übungsergebnisse bleiben an Ihr Konto gebunden.</p>
        <div className="country-account-actions">
          <a href={endpoint(accountLogin)}>{workerAccount ? "Konto öffnen" : "Konto erstellen"} <ArrowUpRight aria-hidden="true" /></a>
          <Link href={countryPath(country, "/arbeitssuchende")}>Arbeitssuche öffnen <ArrowUpRight aria-hidden="true" /></Link>
        </div>
      </article>
      <article className="country-account-card">
        <span className="country-account-icon"><BriefcaseBusiness aria-hidden="true" /></span>
        <p className="country-account-kicker">02 · FACHBETRIEBE</p>
        <h2>Fachbetrieb &amp; Anzeigen</h2>
        <StatusCard title={masterAccount ? "Entwurf und Konto gefunden" : "Status geprüft"} status={master.status} retry={master.retry} />
        <p>Der Onboarding-Entwurf lässt sich im Formular bearbeiten und speichern. Eine Veröffentlichung erfolgt erst nach Prüfung.</p>
        <div className="country-account-actions">
          <Link href={countryPath(country, "/meisteranzeigen")}>Anzeigen verwalten <ArrowUpRight aria-hidden="true" /></Link>
          <Link href={countryPath(country, "/fachbetriebssuche")}>Fachbetriebssuche <ArrowUpRight aria-hidden="true" /></Link>
        </div>
      </article>
      <article className="country-account-card country-account-card--wide">
        <span className="country-account-icon"><FileText aria-hidden="true" /></span>
        <p className="country-account-kicker">03 · PRIVATE ÜBUNGSERGEBNISSE</p>
        <h2>Ergebnisse bleiben privat.</h2>
        <StatusCard title={quizAccount ? "Ergebnisse können gespeichert werden" : "Anmeldung erforderlich, bevor Ergebnisse gespeichert werden"} status={workerQuiz.status} retry={workerQuiz.retry} />
        <p>Der Übungstest funktioniert anonym. Nur wenn Sie angemeldet sind und aktiv zustimmen, werden Ergebnisse dem Konto zugeordnet. Neue Ergebnisse sind standardmäßig privat.</p>
        <div className="country-account-actions">
          <a href={resultPath}>Ergebnisse ansehen <ArrowUpRight aria-hidden="true" /></a>
          <Link href={countryPath(country, "/arbeitssuchende")}>Zum Übungstest <ArrowUpRight aria-hidden="true" /></Link>
        </div>
      </article>
    </section>
    <section className="country-account-onboarding" aria-labelledby="account-onboarding-title">
      <div>
        <p className="country-account-kicker">FACHBETRIEB · ENTWURF</p>
        <h2 id="account-onboarding-title">Angaben speichern, später fortsetzen.</h2>
        <p>Der Fachbetriebsassistent verwendet den bestehenden Onboarding-Dienst und den Länderstatus für {market}. Sie können einen Entwurf bearbeiten, ohne ihn zu veröffentlichen.</p>
      </div>
      <div ref={formHost} className="country-account-onboarding__host" />
    </section>
  </main>;
}
