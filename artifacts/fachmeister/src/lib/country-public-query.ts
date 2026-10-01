import type { PublicCountry } from "@/lib/country-routes";

/** Merge native browser search parameters with a search embedded in Wouter's route. */
export function mergeCountryQueries(location: string, browserSearch: string): URLSearchParams {
  const nativeSearch = browserSearch.startsWith("?") ? browserSearch.slice(1) : browserSearch;
  const merged = new URLSearchParams(nativeSearch);
  const queryStart = location.indexOf("?");
  if (queryStart < 0) return merged;

  const routeSearch = location.slice(queryStart + 1).split("#", 1)[0] ?? "";
  for (const [key, value] of new URLSearchParams(routeSearch)) {
    merged.set(key, value);
  }
  return merged;
}

/** Keep market-independent terms while dropping location filters on an explicit market switch. */
export function countryMarketSwitchSearch(
  search: URLSearchParams,
  sourceCountry: PublicCountry,
  destinationCountry: PublicCountry,
  section: string,
): URLSearchParams {
  const next = new URLSearchParams(search);
  if (sourceCountry === destinationCountry) return next;

  for (const key of ["region", "county", "city", "postcode", "street"]) {
    next.delete(key);
  }

  if (section === "worker-search") {
    if (next.get("country")?.toUpperCase() === sourceCountry.toUpperCase()) {
      next.set("country", destinationCountry.toUpperCase());
    }
  } else {
    next.delete("country");
  }

  return next;
}