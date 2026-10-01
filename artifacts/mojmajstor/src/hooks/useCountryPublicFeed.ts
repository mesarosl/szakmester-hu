import { useQuery } from "@tanstack/react-query";

export type MarketCountry = "si" | "hr" | "rs" | "ba" | "me" | "mk";
export type MarketFeedType = "masters" | "jobs" | "workers";

export type CountryPublicListing = {
  id: string;
  title: string;
  category?: string | null;
  subcategory?: string | null;
  city?: string | null;
  county?: string | null;
  shortDescription?: string | null;
  imageUrl?: string | null;
  skills?: string[] | string | null;
  workType?: string | null;
  workerStatus?: string | null;
};

export type CountryPublicFeed = {
  country: MarketCountry;
  type: MarketFeedType;
  items: CountryPublicListing[];
  total: number;
  submissionsPaused: true;
};

export class CountryPublicFeedError extends Error {
  constructor(message: string, readonly status?: number) {
    super(message);
    this.name = "CountryPublicFeedError";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

const allowedItemFields = new Set([
  "id",
  "title",
  "category",
  "subcategory",
  "city",
  "county",
  "shortDescription",
  "imageUrl",
  "skills",
  "workType",
  "workerStatus",
]);

function validateItem(value: unknown): value is CountryPublicListing {
  if (!isRecord(value) || Object.keys(value).some((key) => !allowedItemFields.has(key))) return false;
  if (typeof value.id !== "string" || !/^[1-9]\d*$/.test(value.id)) return false;
  if (typeof value.title !== "string" || value.title.trim().length === 0) return false;
  const stringFields = ["category", "subcategory", "city", "county", "shortDescription", "imageUrl", "workType", "workerStatus"];
  if (stringFields.some((field) => value[field] !== undefined && value[field] !== null && typeof value[field] !== "string")) return false;
  const skills = value.skills;
  if (
    skills !== undefined &&
    skills !== null &&
    typeof skills !== "string" &&
    (!Array.isArray(skills) || skills.some((skill) => typeof skill !== "string"))
  ) return false;
  return true;
}

function validateFeed(value: unknown, country: MarketCountry, type: MarketFeedType): CountryPublicFeed {
  if (!isRecord(value) || !Array.isArray(value.items)) {
    throw new CountryPublicFeedError("The country listings response has an invalid shape.");
  }
  const responseCountry = typeof value.country === "string" ? value.country.toLowerCase() : "";
  if (
    responseCountry !== country ||
    value.type !== type ||
    !value.items.every(validateItem) ||
    typeof value.total !== "number" ||
    !Number.isSafeInteger(value.total) ||
    value.total < 0 ||
    value.total < value.items.length ||
    value.submissionsPaused !== true
  ) {
    throw new CountryPublicFeedError("The country listings response failed its safety checks.");
  }
  return {
    country,
    type,
    items: value.items as CountryPublicListing[],
    total: value.total,
    submissionsPaused: true,
  };
}

export function countryPublicFeedUrl(country: MarketCountry, type: MarketFeedType, id?: string) {
  const base = import.meta.env.BASE_URL.replace(/\/?$/, "/");
  const query = new URLSearchParams({ type });
  if (id !== undefined && /^[1-9]\d*$/.test(id)) query.set("id", id);
  return `${base}php/markets/${country}/listings.php?${query.toString()}`;
}

async function fetchCountryPublicFeed(
  country: MarketCountry,
  type: MarketFeedType,
  id: string | undefined,
  signal: AbortSignal,
): Promise<CountryPublicFeed> {
  const response = await fetch(countryPublicFeedUrl(country, type, id), {
    method: "GET",
    headers: { Accept: "application/json" },
    signal,
  });
  if (!response.ok) {
    throw new CountryPublicFeedError(
      response.status === 503
        ? "The country listings source is temporarily unavailable."
        : `The country listings request failed (${response.status}).`,
      response.status,
    );
  }
  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new CountryPublicFeedError("The country listings source did not return readable JSON.", response.status);
  }
  return validateFeed(payload, country, type);
}

export function useCountryPublicFeed(country: MarketCountry, type: MarketFeedType, id?: string, enabled = true) {
  return useQuery({
    queryKey: ["country-public-feed", country, type, id ?? null],
    queryFn: ({ signal }) => fetchCountryPublicFeed(country, type, id, signal),
    enabled,
    retry: false,
    staleTime: 30_000,
  });
}