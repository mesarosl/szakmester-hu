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