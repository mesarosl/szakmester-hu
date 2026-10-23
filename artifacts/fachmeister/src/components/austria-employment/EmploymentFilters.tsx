import {
  WORKER_STATUS_OPTIONS,
  WORK_TYPE_FILTER_OPTIONS,
  type EmploymentMode,
  type Filters,
  type SearchOptions,
  type WorkCountry,
} from "./employment-types";

export function EmploymentFilters({
  mode,
  filters,
  options,
  countries,
  countriesError,
  searchInput,
  onSearchInput,
  onFilterChange,
  onReset,
}: {
  mode: EmploymentMode;
  filters: Filters;
  options: SearchOptions;
  countries: WorkCountry[];
  countriesError: boolean;
  searchInput: string;
  onSearchInput: (value: string) => void;
  onFilterChange: <K extends keyof Filters>(key: K, value: Filters[K]) => void;
  onReset: () => void;
}) {
  const filteredCities = options.cities.filter((city) => !filters.county || city.county === filters.county);
  const filteredSubcategories = options.subcategories.filter((child) => !filters.category || child.parentSlug === filters.category);
  const workTypes = mode === "seekers"
    ? WORK_TYPE_FILTER_OPTIONS
    : WORK_TYPE_FILTER_OPTIONS.filter((item) => item.value !== "side");

  return (
    <div className="hem__filters" role="group" aria-label="Suchfilter">
      <label className="hem__field">
        <span className="hem__label">Bundesland</span>
        <select value={filters.county} onChange={(event) => {
          onFilterChange("county", event.target.value);
          onFilterChange("city", "");
        }}>
          <option value="">Alle Bundesländer</option>
          {options.counties.map((county) => <option value={county} key={county}>{county}</option>)}
        </select>
      </label>
      <label className="hem__field">
        <span className="hem__label">Ort</span>
        <select value={filters.city} disabled={filteredCities.length === 0} onChange={(event) => onFilterChange("city", event.target.value)}>
          <option value="">Alle Orte</option>
          {filteredCities.map((city) => <option value={city.name} key={`${city.county}|${city.name}`}>{city.name}{!filters.county ? ` · ${city.county}` : ""}</option>)}
        </select>
      </label>
      <label className="hem__field">
        <span className="hem__label">{mode === "seekers" && filters.professionMode === "experience" ? "Erfahrungsberuf" : "Beruf"}</span>
        <select value={filters.category} onChange={(event) => {
          onFilterChange("category", event.target.value);
          onFilterChange("subcategory", "");
        }}>
          <option value="">Alle Berufe</option>
          {options.categories.map((category) => <option value={category.slug} key={category.slug}>{category.name}</option>)}
        </select>
      </label>
      <label className="hem__field">
        <span className="hem__label">Spezialisierung</span>
        <select value={filters.subcategory} disabled={!filteredSubcategories.length} onChange={(event) => onFilterChange("subcategory", event.target.value)}>
          <option value="">Alle Spezialisierungen</option>
          {filteredSubcategories.map((child) => <option value={`${child.parentSlug}/${child.slug}`} key={`${child.parentSlug}/${child.slug}`}>{child.name}</option>)}
        </select>
      </label>
      <label className="hem__field hem__field--multiple">
        <span className="hem__label">Beschäftigungsart</span>
        <select
          multiple
          size={5}
          value={filters.workType ? filters.workType.split(",").filter(Boolean) : []}
          onChange={(event) => onFilterChange("workType", Array.from(event.currentTarget.selectedOptions, (option) => option.value).filter(Boolean).join(","))}
        >
          {workTypes.map((type) => <option value={type.value} key={type.value}>{type.label}</option>)}
        </select>
      </label>
      {mode === "seekers" && (
        <>
          <label className="hem__field">
            <span className="hem__label">Berufsangabe</span>
            <select value={filters.professionMode} onChange={(event) => {
              onFilterChange("professionMode", event.target.value === "experience" ? "experience" : "desired");
              onFilterChange("subcategory", "");
            }}>
              <option value="desired">Gewünschter Beruf</option>
              <option value="experience">Berufserfahrung</option>
            </select>
          </label>
          <label className="hem__field">
            <span className="hem__label">Status</span>
            <select value={filters.workerStatus} onChange={(event) => onFilterChange("workerStatus", event.target.value)}>
              <option value="">Alle Status</option>
              {WORKER_STATUS_OPTIONS.map((status) => <option value={status.value} key={status.value}>{status.label}</option>)}
            </select>
          </label>
          <label className="hem__field">
            <span className="hem__label">Mögliche Einsatzländer</span>
            <select value={filters.country} onChange={(event) => onFilterChange("country", event.target.value)}>
              <option value="">Alle Länder</option>
              {countries.map((country) => <option value={country.code} key={country.code}>{country.name}</option>)}
            </select>
            {countriesError && <span className="hem__field-note">Die Länderliste ist derzeit nicht erreichbar.</span>}
          </label>
          <label className="hem__field">
            <span className="hem__label">Einsatzgebiet · Bundesland</span>
            <select value={filters.workCounty} onChange={(event) => onFilterChange("workCounty", event.target.value)}>
              <option value="">Alle Bundesländer</option>
              {options.counties.map((county) => <option value={county} key={county}>{county}</option>)}
            </select>
          </label>
        </>
      )}
      <label className="hem__field hem__field--search">
        <span className="hem__label">Freitextsuche</span>
        <input
          type="search"
          value={searchInput}
          maxLength={200}
          placeholder="Beruf, Beschreibung oder Erfahrung"
          onChange={(event) => onSearchInput(event.target.value)}
        />
      </label>
      <button type="button" className="hem__reset" onClick={onReset}>Filter zurücksetzen</button>
    </div>
  );
}
