import { Fragment } from "react";
import { AustriaMap } from "@/components/home/AustriaMap";
import { formatNumber, WORK_TYPE_FILTER_OPTIONS, type EmploymentMode, type SearchOptions, type SearchStats } from "./employment-types";

export function EmploymentOverview({
  mode,
  selectedCounty,
  options,
  stats,
  loading,
  onCountySelect,
}: {
  mode: EmploymentMode;
  selectedCounty: string;
  options: SearchOptions;
  stats: SearchStats | null;
  loading: boolean;
  onCountySelect: (county: string) => void;
}) {
  const workTypes = WORK_TYPE_FILTER_OPTIONS.filter((type) => type.value !== "side");

  return (
    <div className="hem__overview">
      <section className="hem__map-pane" aria-labelledby="at-employment-map-heading">
        <div className="hem__section-head">
          <div>
            <p className="hem__eyebrow">ÖSTERREICH · 9 BUNDESLÄNDER</p>
            <h2 className="hem__subheading" id="at-employment-map-heading">Regionale Übersicht</h2>
          </div>
          <span className="hem__map-mode">{mode === "seekers" ? "Fachkräfte" : "Stellen"}</span>
        </div>
        <div className="hem__map-wrap">
          <div className="hem__map-frame">
            <AustriaMap
              mapOnly
              selectedRegion={selectedCounty || null}
              onRegionSelect={onCountySelect}
            />
          </div>
        </div>
        <p className="hem__map-status" role="status">
          {loading ? "Die gefilterten Bundeslanddaten werden aktualisiert." : "Wählen Sie ein Bundesland auf der Karte oder in der Filterliste."}
        </p>
        <div className="hem__county-counts" aria-label="Ergebnisse nach Bundesland">
          {options.counties.map((county) => (
            <button
              type="button"
              key={county}
              className={selectedCounty === county ? "is-selected" : ""}
              aria-pressed={selectedCounty === county}
              onClick={() => onCountySelect(county)}
            >
              <span>{county}</span>
              <strong>{stats ? formatNumber(stats.countyCounts[county] ?? 0) : "–"}</strong>
            </button>
          ))}
        </div>
      </section>
      <aside className="hem__stats" aria-label="Gefilterte Übersicht" aria-live="polite">
        <p className="hem__eyebrow">{mode === "seekers" ? "ARBEITSSUCHENDE" : "STELLENANGEBOTE"} · ÖSTERREICH</p>
        <dl className="hem__stats-list">
          {mode === "seekers" ? (
            <>
              <dt>Arbeitssuchende</dt><dd>{stats ? formatNumber(stats.total) : "–"}</dd>
              <dt>Meiste Profile in</dt><dd>{stats?.topCity ? `${stats.topCity.name} · ${formatNumber(stats.topCity.count)}` : "Keine Stadtdaten"}</dd>
            </>
          ) : (
            <>
              <dt>Neue Stellen · 7 Tage</dt><dd>{stats ? formatNumber(stats.newCount) : "–"}</dd>
              <dt>Meiste Stellen in</dt><dd>{stats?.topCity ? `${stats.topCity.name} · ${formatNumber(stats.topCity.count)}` : "Keine Stadtdaten"}</dd>
            </>
          )}
          {workTypes.map((type) => (
            <Fragment key={type.value}>
              <dt>{type.label}</dt><dd>{stats ? formatNumber(stats.workTypes[type.value] ?? 0) : "–"}</dd>
            </Fragment>
          ))}
        </dl>
        {stats && stats.demoCount > 0 && (
          <p className="hem__demo-note" role="note">
            Testdatensatz: {formatNumber(stats.demoCount)}. Fiktive Datensätze sind keine tatsächlichen Arbeitsuchenden oder Stellen.
          </p>
        )}
      </aside>
    </div>
  );
}
