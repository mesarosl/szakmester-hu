export type CountryQueryKey =
  | "q"
  | "region"
  | "id"
  | "script"
  | "category"
  | "subcategory"
  | "postalCode"
  | "street"
  | "city"
  | "order"
  | "country"
  | "workTypes"
  | "workerStatus"
  | "role";
export type CountryQueryUpdate = Partial<Record<CountryQueryKey, string | null>>;

function cleanSearch(search: string): string {
  return search.startsWith("?") ? search.slice(1) : search;
}

function searchFromHash(hash: string): string {
  const queryIndex = hash.indexOf("?");
  if (queryIndex < 0) return "";
  return hash.slice(queryIndex + 1).split("#", 1)[0] ?? "";
}

/** Native query wins; legacy hash-query keys fill only values absent natively. */
export function countrySearchParams(search: string, hash = ""): URLSearchParams {
  const params = new URLSearchParams(searchFromHash(hash));
  new URLSearchParams(cleanSearch(search)).forEach((value, key) => params.set(key, value));
  return params;
}

export function parseCountryQuery(search: string, hash = "") {
  const params = countrySearchParams(search, hash);
  const script = params.get("script");
  return {
    q: params.get("q") ?? "",
    region: params.get("region") ?? "",
    id: params.get("id"),
    script: script === "lat" || script === "cyr" ? script : null,
  };
}

export function updateCountryQuery(
  path: string,
  search: string,
  hash: string,
  updates: CountryQueryUpdate,
): string {
  const params = countrySearchParams(search, hash);
  Object.entries(updates).forEach(([key, value]) => {
    if (value === null || value === undefined || value === "") params.delete(key);
    else params.set(key, value);
  });
  const query = params.toString();
  return `${path}${query ? `?${query}` : ""}`;
}

export function normalizeCountryFilter(value: string): string {
  return value.normalize("NFKC").trim().toLocaleLowerCase().normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ");
}
