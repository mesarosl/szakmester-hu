import { useMemo } from "react";
import { MapPin, Search } from "lucide-react";
import type { CountryCategory, CountryLocale } from "@/lib/country-catalogue";
import type { MarketCountry } from "@/hooks/useCountryPublicFeed";
import { MARKET_COUNTRY_CODES } from "@/lib/country-listing-filters";

export type ListingFilterKey =
  | "q"
  | "region"
  | "category"
  | "subcategory"
  | "postalCode"
  | "street"
  | "city"
  | "order"
  | "country"
  | "workTypes"
  | "workerStatus";

export type CountryListingFilters = Record<Exclude<ListingFilterKey, "workTypes">, string> & {
  workTypes: string[];
};

export type CountryFilterLabels = {
  search: string;
  searchHint: string;
  region: string;
  allRegions: string;
  category: string;
  allCategories: string;
  subcategory: string;
  allSubcategories: string;
  postalCode: string;
  street: string;
  city: string;
  order: string;
  ascending: string;
  descending: string;
  country: string;
  anyCountry: string;
  workType: string;
  anyWorkType: string;
  workerStatus: string;
  anyWorkerStatus: string;
  filtersApplied: string;
  addressFieldsUnavailable: string;
  categoryGroups: string[];
};

type CountrySearchControlsProps = {
  filters: CountryListingFilters;
  locale: CountryLocale;
  country: MarketCountry;
  feedType: "masters" | "jobs" | "workers";
  categories: CountryCategory[];
  regions: Array<{ value: string; label: string }>;
  countryNames: Record<MarketCountry, string>;
  workTypeOptions: Array<{ value: string; label: string }>;
  workerStatusOptions: Array<{ value: string; label: string }>;
  labels: CountryFilterLabels;
  clearLabel: string;
  onChange: (values: Partial<CountryListingFilters>) => void;
  onCountryChange: (value: MarketCountry) => void;
  onClear: () => void;
};

export function CountrySearchControls({
  filters,
  locale,
  country,
  feedType,
  categories,
  regions,
  countryNames,
  workTypeOptions,
  workerStatusOptions,
  labels,
  clearLabel,
  onChange,
  onCountryChange,
  onClear,
}: CountrySearchControlsProps) {
  const selectedCategory = categories.find(({ id }) => String(id) === filters.category);
  const queryCount = useMemo(
    () =>
      [
        filters.q,
        filters.region,
        filters.category,
        filters.subcategory,
        filters.postalCode,
        filters.street,
        filters.city,
        filters.order,
        filters.country && filters.country !== country ? filters.country : "",
        filters.workTypes.join(","),
        filters.workerStatus,
      ].filter(Boolean).length,
    [filters, country],
  );

  return (
    <fieldset className="country-filter-fieldset" aria-label={labels.search}>
      <div className="market-filter-row">
        <label className="category-search market-search">
          <Search size={18} aria-hidden="true" />
          <input
            data-testid="market-search"
            type="search"
            value={filters.q}
            onChange={(event) => onChange({ q: event.target.value })}
            placeholder={labels.searchHint}
            aria-label={labels.search}
          />
        </label>
        <label className="category-search market-region-filter">
          <MapPin size={17} aria-hidden="true" />
          <select
            data-testid="market-region-filter"
            value={filters.region}
            onChange={(event) => onChange({ region: event.target.value })}
            aria-label={labels.region}
          >
            <option value="">{labels.allRegions}</option>
            {filters.region && !regions.some(({ value }) => value === filters.region) && (
              <option value={filters.region}>{filters.region}</option>
            )}
            {regions.map(({ value, label }) => (
              <option value={value} key={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="country-filter-grid">
        <label className="country-filter-field">
          <span>{labels.category}</span>
          <select
            data-testid="market-category-filter"
            value={filters.category}
            onChange={(event) => onChange({ category: event.target.value, subcategory: "" })}
          >
            <option value="">{labels.allCategories}</option>
            {labels.categoryGroups.map((group, index) => {
              const groupCategories = categories.filter(
                (category) => (category.group === "haz" ? 0 : category.group === "auto" ? 1 : 2) === index,
              );
              return (
                <optgroup key={group} label={group}>
                  {groupCategories.map((category) => (
                    <option value={String(category.id)} key={category.id}>
                      {category.names[locale]}
                    </option>
                  ))}
                </optgroup>
              );
            })}
          </select>
        </label>

        {selectedCategory?.children.length ? (
          <label className="country-filter-field">
            <span>{labels.subcategory}</span>
            <select
              data-testid="market-subcategory-filter"
              value={filters.subcategory}
              onChange={(event) => onChange({ subcategory: event.target.value })}
            >
              <option value="">{labels.allSubcategories}</option>
              {selectedCategory.children.map((child) => (
                <option value={String(child.id)} key={child.id}>
                  {child.names[locale]}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <label className="country-filter-field">
            <span>{labels.subcategory}</span>
            <select value="" disabled aria-label={labels.subcategory}>
              <option value="">{labels.allSubcategories}</option>
            </select>
          </label>
        )}

        {feedType === "masters" && (
          <>
            <label className="country-filter-field">
              <span>{labels.postalCode}</span>
              <input
                data-testid="market-postal-filter"
                inputMode="numeric"
                value={filters.postalCode}
                onChange={(event) => onChange({ postalCode: event.target.value })}
              />
            </label>
            <label className="country-filter-field">
              <span>{labels.street}</span>
              <input
                data-testid="market-street-filter"
                value={filters.street}
                onChange={(event) => onChange({ street: event.target.value })}
              />
            </label>
          </>
        )}

        {feedType === "jobs" && (
          <>
            <label className="country-filter-field">
              <span>{labels.city}</span>
              <input
                data-testid="market-city-filter"
                value={filters.city}
                onChange={(event) => onChange({ city: event.target.value })}
              />
            </label>
            <label className="country-filter-field">
              <span>{labels.order}</span>
              <select
                data-testid="market-order-filter"
                value={filters.order}
                onChange={(event) => onChange({ order: event.target.value })}
              >
                <option value="asc">{labels.ascending}</option>
                <option value="desc">{labels.descending}</option>
              </select>
            </label>
          </>
        )}

        {feedType === "workers" && (
          <>
            <label className="country-filter-field">
              <span>{labels.country}</span>
              <select
                data-testid="market-country-filter"
                value={country}
                onChange={(event) => onCountryChange(event.target.value as MarketCountry)}
              >
                {MARKET_COUNTRY_CODES.map((value) => (
                  <option value={value} key={value}>
                    {countryNames[value]}
                  </option>
                ))}
              </select>
            </label>
            <fieldset className="country-filter-checks">
              <legend>{labels.workType}</legend>
              <div>
                {workTypeOptions.map(({ value, label }) => (
                  <label key={value}>
                    <input
                      type="checkbox"
                      checked={filters.workTypes.includes(value)}
                      onChange={(event) => {
                        const selected = new Set(filters.workTypes);
                        if (event.target.checked) selected.add(value);
                        else selected.delete(value);
                        onChange({ workTypes: Array.from(selected) });
                      }}
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <label className="country-filter-field">
              <span>{labels.workerStatus}</span>
              <select
                data-testid="market-worker-status-filter"
                value={filters.workerStatus}
                onChange={(event) => onChange({ workerStatus: event.target.value })}
              >
                <option value="">{labels.anyWorkerStatus}</option>
                {workerStatusOptions.map(({ value, label }) => (
                  <option value={value} key={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </>
        )}
      </div>

      {feedType === "masters" && <p className="country-filter-address-note">{labels.addressFieldsUnavailable}</p>}

      {queryCount > 0 && (
        <div className="country-filter-summary" role="status" aria-live="polite">
          <span>{labels.filtersApplied}: {queryCount}</span>
          <button type="button" onClick={onClear}>
            {clearLabel}
          </button>
        </div>
      )}
    </fieldset>
  );
}