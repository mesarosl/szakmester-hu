import { useEffect, useState, type FormEvent } from "react";
import { Link } from "wouter";
import { countryPath, type PublicCountry } from "@/lib/country-routes";
import "@/insurance-inquiry.css";

const topics = ["Haus / Wohnung", "Vermögenswerte", "Kfz", "Drohne", "Lebensversicherung", "Krankenversicherung"];
const recipients = { at: "Info.at@fachmeister.eu", de: "Info.de@fachmeister.eu" };
const endpoint = `${import.meta.env.BASE_URL}php/insurance-inquiry.php`;

export function CountryInsuranceInquiry({ country, topic, onTopicChange }: {
  country: PublicCountry;
  topic: string;
  onTopicChange: (topic: string) => void;
}) {
  const [status, setStatus] = useState<"idle" | "sending" | "success">("idle");
  const [error, setError] = useState("");
  const [available, setAvailable] = useState<boolean | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    fetch(endpoint, { cache: "no-store", signal: controller.signal })
      .then(async response => {
        const result = await response.json();
        if (!response.ok || result.ok !== true) throw new Error();
        setAvailable(result.available === true);
      }).catch(() => { if (!controller.signal.aborted) setAvailable(false); });
    return () => controller.abort();
  }, []);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending" || available !== true) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus("sending"); setError("");
    try {
      const response = await fetch(endpoint, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          country: country.toUpperCase(), name: data.get("name"), phone: data.get("phone"),
          email: data.get("email"), insuranceType: data.get("insuranceType"),
          website: data.get("website"), consent: data.get("consent") === "on",
        }),
      });
      const result = await response.json();
      if (!response.ok || result.ok !== true || result.country !== country.toUpperCase()) {
        throw new Error(typeof result.error === "string" ? result.error : "Die Anfrage konnte nicht weitergeleitet werden.");
      }
      form.reset(); setStatus("success");
    } catch (cause) {
      setError(cause instanceof Error && cause.message !== "Failed to fetch"
        ? cause.message : "Netzwerkfehler. Ihre Eingaben bleiben erhalten. Bitte versuchen Sie es erneut.");
      setStatus("idle");
    }
  }
  return <div className="country-insurance-form country-insurance-inquiry">
    {status === "success" ? <div role="status">
      <h3>Ihre Anfrage wurde versendet.</h3>
      <p>Der Mailserver hat die Weiterleitung an {recipients[country]} angenommen. Dies ist noch kein Versicherungsangebot.</p>
      <button type="button" onClick={() => setStatus("idle")}>Neue Anfrage</button>
    </div> : <form onSubmit={submit} className="space-y-4">
      <h3>Kostenlose Versicherungsanfrage</h3>
      <p>Geben Sie Ihre Kontaktdaten und das gewünschte Thema an. Fachmeister leitet Ihre Anfrage an die Kontaktstelle für {country === "at" ? "Österreich" : "Deutschland"} weiter.</p>
      <label>Vollständiger Name<input name="name" required minLength={2} maxLength={100} autoComplete="name" /></label>
      <label>Telefonnummer<input name="phone" type="tel" required minLength={6} maxLength={35} autoComplete="tel" placeholder={country === "at" ? "+43 660 1234567" : "+49 151 12345678"} /></label>
      <label>E-Mail-Adresse (optional)<input name="email" type="email" maxLength={200} autoComplete="email" /></label>
      <label>Versicherungsthema<select name="insuranceType" value={topic} onChange={event => onTopicChange(event.target.value)}>{topics.map(topic => <option key={topic}>{topic}</option>)}</select></label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <label className="country-insurance-consent"><input name="consent" type="checkbox" required />
        <span>Ich stimme der Verarbeitung und Weitergabe meiner Angaben für diese Anfrage an {recipients[country]} zu. <Link href={countryPath(country, "/privacy")}>Datenschutzhinweise</Link></span>
      </label>
      {available === null && <p role="status">Verfügbarkeit wird geprüft…</p>}
      {available === false && <p role="alert">Der Versand ist derzeit nicht verfügbar. Bitte wenden Sie sich an <a href={`mailto:${recipients[country]}`}>{recipients[country]}</a>.</p>}
      {error && <p role="alert">{error}</p>}
      <button type="submit" disabled={status === "sending" || available !== true}>{status === "sending" ? "Wird gesendet…" : "Anfrage kostenlos senden"}</button>
    </form>}
  </div>;
}
