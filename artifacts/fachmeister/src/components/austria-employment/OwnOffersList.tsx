import { formatDate, OFFER_STATUS_LABELS, type OwnOffer } from "./employment-types";

export function OwnOffersList({
  offers,
  refreshing,
  contextError,
  mutatingOfferId,
  mutationBusy,
  onRefresh,
  onWithdraw,
}: {
  offers: OwnOffer[];
  refreshing: boolean;
  contextError: string;
  mutatingOfferId: string;
  mutationBusy: boolean;
  onRefresh: () => void;
  onWithdraw: (id: string) => void;
}) {
  return (
    <section className="hem__own" aria-labelledby="at-own-offers-heading">
      <div className="hem__own-head">
        <div>
          <p className="hem__eyebrow">PRIVATER BEREICH</p>
          <h2 className="hem__subheading" id="at-own-offers-heading">Meine Stellenanzeigen</h2>
        </div>
        <button type="button" className="hem__own-refresh" disabled={refreshing || mutationBusy} onClick={onRefresh}>
          {refreshing ? "Aktualisiert …" : "Liste aktualisieren"}
        </button>
      </div>
      {contextError && <p className="hem__form-status" role="alert">{contextError}</p>}
      {refreshing && offers.length === 0
        ? <div className="hem__own-loading" role="status">Private Inserate werden geladen …</div>
        : offers.length === 0
          ? <p className="hem__own-empty">Für dieses Konto sind noch keine eigenen Stellenanzeigen gespeichert.</p>
          : <div className="hem__own-list">
              {offers.map((offer) => (
                <article className="hem__own-card" key={offer.id}>
                  <strong>{offer.title}</strong>
                  <span className={`hem__own-status hem__own-status--${offer.status || "unknown"}`}>{OFFER_STATUS_LABELS[offer.status] ?? "Status nicht verfügbar"}</span>
                  {offer.expiresAt && <span>Gültig bis {formatDate(offer.expiresAt)}</span>}
                  {offer.status !== "withdrawn" && (
                    <button
                      type="button"
                      className="hem__withdraw"
                      disabled={mutationBusy}
                      onClick={() => onWithdraw(offer.id)}
                    >
                      {mutatingOfferId === offer.id ? "Wird zurückgezogen …" : "Zurückziehen"}
                    </button>
                  )}
                </article>
              ))}
            </div>}
    </section>
  );
}
