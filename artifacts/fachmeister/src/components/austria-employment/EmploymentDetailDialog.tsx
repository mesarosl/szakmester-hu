import { useEffect, useRef, type ReactNode } from "react";
import {
  formatDate,
  formatNumber,
  itemCategories,
  safeInternalHref,
  WORKER_STATUS_OPTIONS,
  WORK_TYPE_LABELS,
  type EmploymentItem,
  type EmploymentMode,
  type Filters,
  type SearchOptions,
  type WorkCountry,
} from "./employment-types";

export function EmploymentDetailDialog({
  item,
  mode,
  professionMode,
  options,
  countries,
  onClose,
}: {
  item: EmploymentItem | null;
  mode: EmploymentMode;
  professionMode: Filters["professionMode"];
  options: SearchOptions;
  countries: WorkCountry[];
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (item && !dialog.open) dialog.showModal();
    if (!item && dialog.open) dialog.close();
  }, [item]);

  const href = safeInternalHref(item?.href);
  const categories = item ? itemCategories(item, mode, professionMode, options) : [];
  const workTypes = item?.workTypes?.map((type) => WORK_TYPE_LABELS[type]) ?? [];
  const workCountries = item?.workCountries?.map((code) => countries.find((country) => country.code === code)?.name ?? code) ?? [];
  const title = item?.title || item?.displayName || item?.company || "Eintrag";

  return (
    <dialog
      ref={dialogRef}
      className="hem__dialog"
      aria-labelledby="at-employment-detail-title"
      onClose={onClose}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      {item && (
        <div className="hem__dialog-panel">
          <header className="hem__dialog-head">
            <div>
              <p className="hem__eyebrow">{mode === "seekers" ? "Öffentliches Fachkräfteprofil" : "Freigegebenes Stellenangebot"}</p>
              <h2 className="hem__subheading" id="at-employment-detail-title">{title}</h2>
            </div>
            <button type="button" className="hem__dialog-close" onClick={onClose}>Schließen</button>
          </header>
          <div className="hem__dialog-body hem__detail-body">
            {(item.company || item.displayName) && <p className="hem__detail-company">{item.company || item.displayName}</p>}
            {(item.city || item.county) && <p className="hem__card-meta">{[item.city, item.county].filter(Boolean).join(" · ")}</p>}
            {categories.length > 0 && <DetailRow label="Beruf" value={categories.join(" · ")} />}
            {item.subcategories && item.subcategories.length > 0 && (
              <DetailRow label="Spezialisierung" value={item.subcategories.map((child) => child.name).join(" · ")} />
            )}
            {workTypes.length > 0 && <DetailRow label="Beschäftigungsart" value={workTypes.join(" · ")} />}
            {mode === "seekers" && item.workerStatus && WORKER_STATUS_OPTIONS.some((status) => status.value === item.workerStatus) && (
              <DetailRow label="Status" value={WORKER_STATUS_OPTIONS.find((status) => status.value === item.workerStatus)?.label ?? ""} />
            )}
            {workCountries.length > 0 && <DetailRow label="Einsatzländer" value={workCountries.join(" · ")} />}
            {item.workCounties && item.workCounties.length > 0 && <DetailRow label="Einsatzgebiet in Österreich" value={item.workCounties.join(" · ")} />}
            {mode === "offers" && typeof item.positions === "number" && <DetailRow label="Offene Stellen" value={formatNumber(item.positions)} />}
            {item.description && <div className="hem__detail-description"><h3>Beschreibung</h3><p>{item.description}</p></div>}
            {mode === "seekers" && item.experienceDescription && <div className="hem__detail-description"><h3>Berufserfahrung</h3><p>{item.experienceDescription}</p></div>}
            {item.publicContacts?.phone && (
              <DetailRow label="Telefon" value={<a href={`tel:${item.publicContacts.phone.replace(/[^\d+]/g, "")}`}>{item.publicContacts.phone}</a>} />
            )}
            {item.publicContacts?.email && (
              <DetailRow label="E-Mail" value={<a href={`mailto:${encodeURIComponent(item.publicContacts.email)}`}>{item.publicContacts.email}</a>} />
            )}
            {item.publishedAt && formatDate(item.publishedAt) && <DetailRow label="Veröffentlicht" value={formatDate(item.publishedAt)} />}
            {item.expiresAt && formatDate(item.expiresAt) && <DetailRow label="Gültig bis" value={formatDate(item.expiresAt)} />}
            {href && <a className="hem__submit hem__detail-link" href={href}>Profil öffnen</a>}
          </div>
        </div>
      )}
    </dialog>
  );
}

function DetailRow({ label, value }: { label: string; value: ReactNode }) {
  return <div className="hem__detail-row"><span>{label}</span><strong>{value}</strong></div>;
}
