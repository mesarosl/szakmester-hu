import { useEffect, useState } from "react";
import { EmploymentDetailDialog } from "./EmploymentDetailDialog";
import { EmploymentFilters } from "./EmploymentFilters";
import { EmploymentOverview } from "./EmploymentOverview";
import { EmploymentResults } from "./EmploymentResults";
import { OfferSubmissionDialog } from "./OfferSubmissionDialog";
import { OwnOffersList } from "./OwnOffersList";
import "./employment.css";
import { useEmploymentAccount } from "./useEmploymentAccount";
import { useEmploymentSearch } from "./useEmploymentSearch";
import {
  emptyFilters,
  type EmploymentItem,
  type EmploymentMode,
  type Filters,
} from "./employment-types";

export function AustriaEmploymentSearch() {
  const [mode, setMode] = useState<EmploymentMode>("seekers");
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [searchInput, setSearchInput] = useState("");
  const [selectedItem, setSelectedItem] = useState<EmploymentItem | null>(null);
  const search = useEmploymentSearch(mode, filters);
  const account = useEmploymentAccount(mode === "offers", () => search.loadResults(true));

  const activeFilters = Object.entries(filters).some(([key, value]) =>
    key === "professionMode" ? value !== "desired" : Boolean(value),
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const value = searchInput.trim();
      setFilters((current) => current.search === value ? current : { ...current, search: value });
    }, 180);
    return () => window.clearTimeout(timer);
  }, [filters.search, searchInput]);

  function changeFilter<K extends keyof Filters>(key: K, value: Filters[K]) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  function chooseCounty(county: string) {
    setFilters((current) => ({
      ...current,
      county: current.county === county ? "" : county,
      city: "",
    }));
  }

  function selectMode(nextMode: EmploymentMode) {
    if (nextMode === mode) return;
    setMode(nextMode);
    setFilters(emptyFilters());
    setSearchInput("");
    setSelectedItem(null);
  }

  function resetFilters() {
    setFilters(emptyFilters());
    setSearchInput("");
  }

  return (
    <section
      className="at-employment hem"
      data-mode={mode}
      aria-label={mode === "seekers" ? "Arbeitssuchende in Österreich" : "Stellenangebote in Österreich"}
    >
      <div className="hem__banner" aria-label="Arbeitssuchende und Arbeitgeber">
        <button
          type="button"
          className="hem__banner-side hem__banner-side--people hem__mode"
          data-mode="seekers"
          aria-pressed={mode === "seekers"}
          onClick={() => selectMode("seekers")}
        >
          <img
            src={`${import.meta.env.BASE_URL}images/country-hero-jobseeker.jpg`}
            alt="Illustration einer arbeitssuchenden Person im Handwerk"
            sizes="50vw"
          />
          <span className="hem__mode-label">Arbeitssuchende</span>
        </button>
        <button
          type="button"
          className="hem__banner-side hem__banner-side--employers hem__mode"
          data-mode="offers"
          aria-pressed={mode === "offers"}
          onClick={() => selectMode("offers")}
        >
          <img
            src={`${import.meta.env.BASE_URL}images/country-hero-masters.jpg`}
            alt="Illustration von Fachleuten und Arbeitgebern im österreichischen Handwerk"
            sizes="50vw"
          />
          <span className="hem__mode-label">Stellenangebote</span>
        </button>
      </div>

      <EmploymentOverview
        mode={mode}
        selectedCounty={filters.county}
        options={search.options}
        stats={search.stats}
        loading={search.loading}
        onCountySelect={chooseCounty}
      />

      <EmploymentFilters
        mode={mode}
        filters={filters}
        options={search.options}
        countries={search.countries}
        countriesError={search.countriesError}
        searchInput={searchInput}
        onSearchInput={setSearchInput}
        onFilterChange={changeFilter}
        onReset={resetFilters}
      />

      <EmploymentResults
        mode={mode}
        filters={filters}
        items={search.items}
        options={search.options}
        total={search.total}
        loading={search.loading}
        error={search.error}
        hasMore={search.hasMore}
        activeFilters={activeFilters}
        contextState={account.contextState}
        contextError={account.contextError}
        authenticated={account.authenticated}
        mutationBusy={account.mutationBusy}
        mutationMessage={account.mutationMessage}
        onOpenOffer={account.openOfferDialog}
        onRetry={search.retry}
        onLoadMore={() => void search.loadResults(false)}
        onSelectItem={setSelectedItem}
      />

      {mode === "offers" && account.authenticated && (
        <OwnOffersList
          offers={account.ownOffers}
          refreshing={account.ownOffersRefreshing}
          contextError={account.contextError}
          mutatingOfferId={account.mutatingOfferId}
          mutationBusy={account.mutationBusy}
          onRefresh={() => void account.loadOwnContext()}
          onWithdraw={(id) => void account.withdrawOffer(id)}
        />
      )}

      <EmploymentDetailDialog
        item={selectedItem}
        mode={mode}
        professionMode={filters.professionMode}
        options={search.options}
        countries={search.countries}
        onClose={() => setSelectedItem(null)}
      />

      <OfferSubmissionDialog
        isOpen={account.offerDialogOpen}
        contextState={account.contextState}
        contextError={account.contextError}
        authenticated={account.authenticated}
        loginUrl={account.loginUrl}
        options={search.options}
        draft={account.draft}
        submitError={account.submitError}
        submitNotice={account.submitNotice}
        submitting={account.submitting}
        onClose={account.closeOfferDialog}
        onRetry={() => { void account.loadOwnContext(); }}
        onDraftChange={account.updateDraft}
        onSubmit={account.submitOffer}
      />
    </section>
  );
}
