import {
  formatNumber,
  itemCategories,
  safeInternalHref,
  WORK_TYPE_LABELS,
  type EmploymentItem,
  type EmploymentMode,
  type Filters,
  type SearchOptions,
} from "./employment-types";

type ContextState = "idle" | "loading" | "ready" | "error";

export function EmploymentResults({
  mode,
  filters,
  items,
  options,
  total,
  loading,
  error,
  hasMore,
  activeFilters,
  contextState,
  contextError,
  authenticated,
  mutationBusy,
  mutationMessage,
  onOpenOffer,
  onRetry,
  onLoadMore,
  onSelectItem,
}: {
  mode: EmploymentMode;
  filters: Filters;
  items: EmploymentItem[];
  options: SearchOptions;
  total: number;
  loading: boolean;
  error: string | null;
  hasMore: boolean;
  activeFilters: boolean;
  contextState: ContextState;
  contextError: string;
  authenticated: boolean;
  mutationBusy: boolean;
  mutationMessage: string;
  onOpenOffer: () => void;
  onRetry: () => void;
  onLoadMore: () => void;
  onSelectItem: (item: EmploymentItem) => void;
}) {
  return (
    <section className="hem__results" aria-labelledby="at-employment-results-heading">
      <div className="hem__results-head">
        <h2 className="hem__subheading" id="at-employment-results-heading">{mode === "seekers" ? "Arbeitssuchende" : "Stellenangebote"}</h2>
        <span className="hem__result-count" aria-live="polite">
          {loading && items.length === 0 ? "Wird geladen …" : error && items.length === 0 ? "Daten nicht verfügbar" : `${formatNumber(total)} Treffer`}
        </span>
        {mode === "offers" && (
          <button
            type="button"
            className="hem__employer-cta"
            onClick={onOpenOffer}
            disabled={contextState === "loading" || mutationBusy}
          >
            {contextState === "loading" ? "Konto wird geprüft …" : authenticated ? "Stelle veröffentlichen" : contextState === "error" ? "Konto erneut prüfen" : "Anmelden und Stelle veröffentlichen"}
          </button>
        )}
      </div>
      <p className="hem__status" role="status" aria-live="polite">
        {loading
          ? items.length > 0 ? `Weitere Treffer werden geladen · ${formatNumber(items.length)} / ${formatNumber(total)}` : "Die gefilterten Treffer werden geladen …"
          : error
            ? error
            : total > 0
              ? `Angezeigt: ${formatNumber(items.length)} von ${formatNumber(total)}`
              : activeFilters
                ? "Für diese Filter gibt es derzeit keine Treffer."
                : mode === "seekers" ? "Derzeit sind keine freigegebenen Arbeitssuchenden sichtbar." : "Derzeit sind keine freigegebenen Stellenangebote sichtbar."}
      </p>
      {mode === "offers" && contextState === "error" && <p className="hem__form-status hem__form-status--error" role="alert">{contextError}</p>}
      {mutationMessage && (
        <p className={`hem__form-status ${mutationMessage.includes("nicht") || mutationMessage.includes("noch") ? "hem__form-status--error" : "hem__form-status--success"}`} role="status">
          {mutationMessage}
        </p>
      )}
      {error && (
        <div className="hem__error" role="alert">
          <span>Es werden keine Ersatzdaten angezeigt.</span>
          <button type="button" onClick={onRetry}>Erneut versuchen</button>
        </div>
      )}
      <div className="hem__list">
        {loading && items.length === 0 && Array.from({ length: 4 }, (_, index) => <div className="hem__skeleton" key={index} aria-hidden="true" />)}
        {!loading && !error && items.length === 0 && (
          <div className="hem__empty" role="status">
            <p>{total === 0 ? "Derzeit gibt es keine freigegebenen Treffer." : "Es sind keine weiteren Treffer sichtbar."}</p>
            <span>Die Übersicht verwendet ausschließlich freigegebene österreichische Datensätze.</span>
          </div>
        )}
        {items.map((item) => {
          const title = item.title || item.displayName || item.company || "Eintrag";
          const href = safeInternalHref(item.href);
          const categoryLabels = itemCategories(item, mode, filters.professionMode, options);
          const types = (item.workTypes ?? []).map((type) => WORK_TYPE_LABELS[type]);
          return (
            <article className="hem__card" key={item.id} data-testid={`card-at-employment-${item.id}`}>
              {(item.isTest || item.isFictional) && <span className="hem__demo-badge">Testdaten · fiktiv</span>}
              <div className="hem__card-heading">
                <div>
                  <p className="hem__eyebrow">{mode === "seekers" ? "ARBEITSSUCHEND" : "STELLE IN ÖSTERREICH"}</p>
                  {href
                    ? <a className="hem__title-link" href={href}><h3 className="hem__card-title">{title}</h3></a>
                    : <h3 className="hem__card-title">{title}</h3>}
                </div>
                <button type="button" className="hem__detail-button" onClick={() => onSelectItem(item)}>Details</button>
              </div>
              {[item.city, item.county, item.company].some(Boolean) && (
                <p className="hem__card-meta">{[item.city, item.county, item.company].filter(Boolean).join(" · ")}</p>
              )}
              {categoryLabels.length > 0 && <p className="hem__card-tags">{categoryLabels.join(" · ")}</p>}
              {item.subcategories && item.subcategories.length > 0 && <p className="hem__card-tags">{item.subcategories.map((child) => child.name).join(" · ")}</p>}
              {types.length > 0 && <p className="hem__card-tags">{types.join(" · ")}</p>}
              {item.description && <p className="hem__card-description">{item.description}</p>}
              {mode === "offers" && typeof item.positions === "number" && <p className="hem__card-meta">Offene Stellen: {formatNumber(item.positions)}</p>}
              {item.publicContacts && (item.publicContacts.phone || item.publicContacts.email) && (
                <div className="hem__contacts">
                  {item.publicContacts.phone && <a className="hem__contact" href={`tel:${item.publicContacts.phone.replace(/[^\d+]/g, "")}`}>Telefon: {item.publicContacts.phone}</a>}
                  {item.publicContacts.email && <a className="hem__contact" href={`mailto:${encodeURIComponent(item.publicContacts.email)}`}>E-Mail schreiben</a>}
                </div>
              )}
            </article>
          );
        })}
      </div>
      {hasMore && (
        <button type="button" className="hem__more" disabled={loading} onClick={onLoadMore}>
          {loading ? "Wird geladen …" : `Weitere 20 Treffer · ${formatNumber(Math.max(0, total - items.length))} verbleibend`}
        </button>
      )}
    </section>
  );
}
