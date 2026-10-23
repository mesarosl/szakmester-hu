import {
  isRecord,
  parseSearchResponse,
  type EmploymentMode,
  type Filters,
  type OfferAccountContext,
  type OfferSubmitPayload,
  type OwnOffer,
  type SearchResponse,
  type WorkCountry,
} from "./employment-types";

const artifactBase = import.meta.env.BASE_URL.replace(/\/+$/, "");
const SEARCH_ENDPOINT = `${artifactBase}/php/at-employment-search.php`;
const OFFERS_ENDPOINT = `${artifactBase}/php/at-employment-offers.php`;
const COUNTRIES_ENDPOINT = `${artifactBase}/data/work-countries.json`;

export async function fetchEmploymentSearch(
  mode: EmploymentMode,
  filters: Filters,
  offset: number,
  signal: AbortSignal,
): Promise<SearchResponse> {
  const params = new URLSearchParams({ mode, offset: String(offset), limit: "20" });
  Object.entries(filters).forEach(([key, value]) => { if (value) params.set(key, value); });
  const response = await fetch(`${SEARCH_ENDPOINT}?${params.toString()}`, {
    cache: "no-store",
    credentials: "include",
    headers: { Accept: "application/json" },
    signal,
  });
  const payload: unknown = await response.json();
  const result = parseSearchResponse(payload, mode);
  if (!response.ok) throw new Error("Die österreichische Suche ist derzeit nicht erreichbar.");
  return result;
}

export async function fetchWorkCountries(signal: AbortSignal): Promise<WorkCountry[]> {
  const response = await fetch(COUNTRIES_ENDPOINT, {
    cache: "force-cache",
    headers: { Accept: "application/json" },
    signal,
  });
  if (!response.ok) throw new Error("Länderliste nicht erreichbar.");
  const value: unknown = await response.json();
  if (!Array.isArray(value)) throw new Error("Ungültige Länderliste.");
  return value.flatMap((entry): WorkCountry[] => {
    if (!isRecord(entry) || typeof entry.code !== "string" || !/^[A-Z]{2}$/.test(entry.code) || typeof entry.name !== "string") return [];
    return [{ code: entry.code, name: entry.name }];
  });
}

export async function fetchOfferAccountContext(signal: AbortSignal): Promise<OfferAccountContext> {
  const response = await fetch(OFFERS_ENDPOINT, {
    cache: "no-store",
    credentials: "include",
    headers: { Accept: "application/json" },
    signal,
  });
  const payload: unknown = await response.json();
  if (!response.ok || !isRecord(payload) || payload.ok !== true || payload.country !== "AT" ||
      typeof payload.authenticated !== "boolean" ||
      !Array.isArray(payload.offers)) {
    throw new Error(isRecord(payload) && typeof payload.error === "string"
      ? payload.error
      : "Der österreichische Kontostatus konnte nicht bestätigt werden.");
  }
  const accountKey = typeof payload.accountKey === "string" ? payload.accountKey : null;
  if (payload.authenticated &&
      (accountKey === null || accountKey.trim() === "" ||
       typeof payload.csrf !== "string" || payload.csrf.trim() === "")) {
    throw new Error("Die österreichische Anmeldung ist unvollständig. Bitte prüfen Sie Ihr Konto erneut.");
  }
  const offers = payload.offers.flatMap((entry): OwnOffer[] => {
    if (!isRecord(entry) || (typeof entry.id !== "string" && typeof entry.id !== "number")) return [];
    return [{
      id: String(entry.id),
      title: typeof entry.title === "string" ? entry.title : "Inserat",
      status: typeof entry.status === "string" ? entry.status : "",
      expiresAt: typeof entry.expiresAt === "string" ? entry.expiresAt : undefined,
    }];
  });
  return {
    ok: true,
    country: "AT",
    authenticated: payload.authenticated,
    accountKey,
    csrf: typeof payload.csrf === "string" ? payload.csrf : "",
    offers,
    loginUrl: typeof payload.loginUrl === "string" ? payload.loginUrl : "",
  };
}

async function postOfferAction(
  payload: OfferSubmitPayload | { action: "withdraw"; id: string },
  csrf: string,
  signal: AbortSignal,
): Promise<{ response: Response; payload: unknown }> {
  const response = await fetch(OFFERS_ENDPOINT, {
    method: "POST",
    credentials: "include",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "X-CSRF-Token": csrf,
    },
    signal,
    body: JSON.stringify(payload),
  });
  return { response, payload: await response.json() };
}

export function submitEmploymentOffer(payload: OfferSubmitPayload, csrf: string, signal: AbortSignal) {
  return postOfferAction(payload, csrf, signal);
}

export function withdrawEmploymentOffer(id: string, csrf: string, signal: AbortSignal) {
  return postOfferAction({ action: "withdraw", id }, csrf, signal);
}

export function validPendingOfferReply(response: Response, value: unknown): boolean {
  return response.ok && isRecord(value) && value.ok === true && value.country === "AT" &&
    value.status === "pending" && isRecord(value.offer) && value.offer.status === "pending";
}

export function validWithdrawnOfferReply(response: Response, value: unknown): boolean {
  return response.ok && isRecord(value) && value.ok === true && value.country === "AT" &&
    isRecord(value.offer) && value.offer.status === "withdrawn";
}

export function apiError(value: unknown, fallback: string): string {
  return isRecord(value) && typeof value.error === "string" ? value.error : fallback;
}

