import { useEffect, useRef, type FormEvent } from "react";
import { safeInternalHref } from "./employment-types";
import type { OfferDraft, SearchOptions } from "./employment-types";

type Props = {
  isOpen: boolean;
  contextState: "idle" | "loading" | "ready" | "error";
  contextError: string;
  authenticated: boolean;
  loginUrl: string;
  options: SearchOptions;
  draft: OfferDraft;
  submitError: string;
  submitNotice: string;
  submitting: boolean;
  onClose: () => void;
  onRetry: () => void;
  onDraftChange: <K extends keyof OfferDraft>(key: K, value: OfferDraft[K]) => void;
  onSubmit: () => Promise<void>;
};

export function OfferSubmissionDialog({
  isOpen,
  contextState,
  contextError,
  authenticated,
  loginUrl,
  options,
  draft,
  submitError,
  submitNotice,
  submitting,
  onClose,
  onRetry,
  onDraftChange,
  onSubmit,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  if (!isOpen) return null;
  const loginHref = safeInternalHref(loginUrl);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void onSubmit();
  }

  return (
    <dialog
      ref={dialogRef}
      className="hem__dialog"
      aria-labelledby="at-employment-offer-dialog-title"
      onClose={onClose}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <div className="hem__dialog-panel">
        <header className="hem__dialog-head">
          <div>
            <p className="hem__eyebrow">FÜR ÖSTERREICHISCHE ARBEITGEBER</p>
            <h2 className="hem__subheading" id="at-employment-offer-dialog-title">Stellenanzeige einreichen</h2>
          </div>
          <button type="button" className="hem__dialog-close" onClick={onClose}>Schließen</button>
        </header>
        {submitNotice && <p className="hem__form-status hem__form-status--success hem__dialog-message" role="status">{submitNotice}</p>}
        {submitError && <p className="hem__form-status hem__form-status--error hem__dialog-message" role="alert">{submitError}</p>}
        {(contextState === "loading" || contextState === "idle") && (
          <div className="hem__dialog-body"><p role="status">Österreichisches Konto wird geprüft …</p></div>
        )}
        {contextState === "error" && (
          <div className="hem__dialog-body">
            <p role="alert">{contextError || "Der Kontostatus konnte nicht geprüft werden."}</p>
            <button type="button" className="hem__submit" onClick={onRetry}>Erneut prüfen</button>
          </div>
        )}
        {contextState === "ready" && !authenticated && (
          <div className="hem__dialog-body">
            <p>Eine Stellenanzeige können Sie mit einem angemeldeten österreichischen Auftraggeber- oder Handwerkerkonto einreichen. Neue Einreichungen bleiben bis zur administrativen Freigabe privat.</p>
            {loginHref
              ? <a className="hem__submit" href={loginHref}>Bei Fachmeister anmelden</a>
              : <p>Der Anmeldelink ist aktuell nicht verfügbar.</p>}
          </div>
        )}
        {contextState === "ready" && authenticated && (
          <form className="hem__offer-form" onSubmit={submit}>
            <label className="hem__dialog-field">
              <span>Berufsbezeichnung</span>
              <input name="title" value={draft.title} minLength={5} maxLength={120} required onChange={(event) => onDraftChange("title", event.target.value)} />
            </label>
            <label className="hem__dialog-field">
              <span>Unternehmen / Arbeitgeber</span>
              <input name="company" value={draft.company} minLength={2} maxLength={120} required onChange={(event) => onDraftChange("company", event.target.value)} />
            </label>
            <label className="hem__dialog-field hem__dialog-field--wide">
              <span>Aufgabenbeschreibung</span>
              <textarea name="description" value={draft.description} rows={4} minLength={40} maxLength={5000} required onChange={(event) => onDraftChange("description", event.target.value)} />
            </label>
            <label className="hem__dialog-field">
              <span>Bundesland</span>
              <select name="county" value={draft.county} required onChange={(event) => onDraftChange("county", event.target.value)}>
                <option value="">Bundesland auswählen</option>
                {options.counties.map((county) => <option value={county} key={county}>{county}</option>)}
              </select>
            </label>
            <label className="hem__dialog-field">
              <span>Arbeitsort</span>
              <input name="city" value={draft.city} minLength={2} maxLength={100} required onChange={(event) => onDraftChange("city", event.target.value)} />
            </label>
            <label className="hem__dialog-field">
              <span>Freigegebener Beruf</span>
              <select
                name="category"
                value={draft.category}
                required
                onChange={(event) => {
                  onDraftChange("category", event.target.value);
                  onDraftChange("subcategory", "");
                }}
              >
                <option value="">Beruf auswählen</option>
                {options.categories.map((category) => <option value={category.slug} key={category.slug}>{category.name}</option>)}
              </select>
            </label>
            <label className="hem__dialog-field">
              <span>Spezialisierung · optional</span>
              <select name="subcategory" value={draft.subcategory} onChange={(event) => onDraftChange("subcategory", event.target.value)}>
                <option value="">Keine Angabe</option>
                {options.subcategories.filter((child) => !draft.category || child.parentSlug === draft.category)
                  .map((child) => <option value={`${child.parentSlug}/${child.slug}`} key={`${child.parentSlug}/${child.slug}`}>{child.name}</option>)}
              </select>
            </label>
            <label className="hem__dialog-field">
              <span>Beschäftigungsart</span>
              <select name="workType" value={draft.workType} required onChange={(event) => onDraftChange("workType", event.target.value as OfferDraft["workType"])}>
                <option value="">Beschäftigungsart auswählen</option>
                <option value="full">Vollzeit</option>
                <option value="part">Teilzeit</option>
                <option value="occasional">Gelegentlich</option>
              </select>
            </label>
            <label className="hem__dialog-field">
              <span>Anzahl offener Stellen</span>
              <input name="positions" type="number" min={1} max={1000} step={1} value={draft.positions} required onChange={(event) => onDraftChange("positions", event.target.value)} />
            </label>
            <label className="hem__dialog-field">
              <span>Telefon · optional</span>
              <input name="phone" type="tel" maxLength={40} value={draft.phone} onChange={(event) => onDraftChange("phone", event.target.value)} />
            </label>
            <label className="hem__dialog-field">
              <span>E-Mail · optional</span>
              <input name="email" type="email" maxLength={254} value={draft.email} onChange={(event) => onDraftChange("email", event.target.value)} />
            </label>
            <label className="hem__dialog-field">
              <span>Veröffentlichung bis</span>
              <input name="expiresAt" type="date" value={draft.expiresAt} required onChange={(event) => onDraftChange("expiresAt", event.target.value)} />
            </label>
            <label className="hem__consent hem__dialog-field--wide">
              <input type="checkbox" checked={draft.consent} required onChange={(event) => onDraftChange("consent", event.target.checked)} />
              <span>Ich bin berechtigt, diese Stellenanzeige und die angegebenen Unternehmens- und Kontaktdaten zu veröffentlichen. Mir ist bewusst, dass das Inserat bis zur Freigabe privat bleibt.</span>
            </label>
            <div className="hem__form-actions hem__dialog-field--wide">
              <button type="submit" className="hem__submit" disabled={submitting}>
                {submitting ? "Wird eingereicht …" : "Zur Prüfung einreichen"}
              </button>
              <span>Neue Inserate werden erst nach administrativer Freigabe öffentlich.</span>
            </div>
          </form>
        )}
      </div>
    </dialog>
  );
}
