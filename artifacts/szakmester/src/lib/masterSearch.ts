/** Accent-insensitive specialty matching, including common Hungarian plural/case endings. */
export function matchesMasterSearch(query: string, fields: unknown[]): boolean {
  const normalize = (value: unknown) => String(value ?? "").toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const indexed = normalize(fields.join(" "));
  const suffixes = ["okat", "eket", "akat", "oket", "ban", "ben", "val", "vel", "nak", "nek", "ot", "et", "at", "ok", "ek", "ak"];
  return normalize(query).trim().split(/\s+/).every((term) => {
    if (!term || indexed.includes(term)) return true;
    return suffixes.some((suffix) => term.endsWith(suffix) &&
      term.length - suffix.length >= 4 && indexed.includes(term.slice(0, -suffix.length)));
  });
}