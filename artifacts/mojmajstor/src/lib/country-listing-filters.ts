import { COUNTRY_CATEGORIES, type CountryCategory } from "@/lib/country-catalogue";
import type { CountryListingFilters } from "@/components/country/CountrySearchControls";

export const MARKET_COUNTRY_CODES = ["si", "hr", "rs", "ba", "me", "mk"] as const;
export type MarketCountryCode = (typeof MARKET_COUNTRY_CODES)[number];

const MARKET_WORK_TYPES = ["full", "part", "occasional", "side"];
const MARKET_WORKER_STATUSES = ["other", "student", "retired"];

export function isMarketCountryCode(value: unknown): value is MarketCountryCode {
  return typeof value === "string" && MARKET_COUNTRY_CODES.some((code) => code === value);
}

export function readCountryListingFilters(
  params: URLSearchParams,
  _country: MarketCountryCode,
  categories: readonly CountryCategory[] = COUNTRY_CATEGORIES,
): CountryListingFilters {
  const categoryValue = params.get("category") ?? "";
  const category = categories.find(({ id }) => String(id) === categoryValue);
  const subcategoryValue = params.get("subcategory") ?? "";
  const subcategory = category?.children.find(({ id }) => String(id) === subcategoryValue);

  return {
    q: params.get("q") ?? "",
    region: params.get("region") ?? "",
    category: category ? String(category.id) : "",
    subcategory: subcategory ? String(subcategory.id) : "",
    postalCode: params.get("postalCode") ?? "",
    street: params.get("street") ?? "",
    city: params.get("city") ?? "",
    order: params.get("order") === "desc" ? "desc" : "",
    country: _country,
    workTypes: (params.get("workTypes") ?? "")
      .split(",")
      .filter((value, index, values) => MARKET_WORK_TYPES.includes(value) && values.indexOf(value) === index),
    workerStatus: MARKET_WORKER_STATUSES.includes(params.get("workerStatus") ?? "")
      ? params.get("workerStatus") ?? ""
      : "",
  };
}

export function shouldReplaceListingHistory(updates: Partial<CountryListingFilters>) {
  return Object.keys(updates).length === 1 && Object.prototype.hasOwnProperty.call(updates, "q");
}