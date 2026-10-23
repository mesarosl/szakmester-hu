import { useCallback, useEffect, useState } from "react";
import type { PublicCountry } from "@/lib/country-routes";

export type CountryFeedType = "masters" | "jobs" | "workers";

export type SafeCountryListing = {
  id: string;
  title: string;
  category?: string;
  subcategory?: string;
  city?: string;
  county?: string;
  summary?: string;
  skills: string[];
  imageUrl?: string;
  workType?: string;
  workerStatus?: string;
};

type CountryFeedResponse = {
  country: PublicCountry;
  type: CountryFeedType;
  items: Array<Record<string, unknown>>;
  total: number;
  submissionsPaused: boolean;
};

type FeedState = {
  items: SafeCountryListing[];
  total: number;
  submissionsPaused: boolean;
};

function asText(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

export function projectSafeCountryListing(value: Record<string, unknown>): SafeCountryListing {
  const skills = Array.isArray(value.skills)
    ? value.skills.flatMap((skill) => asText(skill) ?? [])
    : [];
  return {
    id: String(value.id),
    title: asText(value.title) ?? "",
    category: asText(value.category),
    subcategory: asText(value.subcategory),
    city: asText(value.city),
    county: asText(value.county),
    summary: asText(value.shortDescription) ?? asText(value.summary),
    skills,
    imageUrl: asText(value.imageUrl),
    workType: asText(value.workType),
    workerStatus: asText(value.workerStatus),
  };
}

export function validateCountryFeedPayload(
  payload: unknown,
  country: PublicCountry,
  type: CountryFeedType,
): CountryFeedResponse {
  if (!payload || typeof payload !== "object") throw new Error("Ungültige Antwort des öffentlichen Länder-Feeds.");
  const data = payload as Record<string, unknown>;
  const responseCountry = typeof data.country === "string" ? data.country.trim().toLowerCase() : "";
  if (responseCountry !== country || data.type !== type || typeof data.submissionsPaused !== "boolean") {
    throw new Error("Der Länder-Feed hat nicht die erwarteten Markt- und Freigabedaten geliefert.");
  }
  if (!Array.isArray(data.items) || !Number.isInteger(data.total) || Number(data.total) < 0) {
    throw new Error("Der öffentliche Länder-Feed ist unvollständig.");
  }
  if (data.items.some((item) => !item || typeof item !== "object" || Array.isArray(item))) {
    throw new Error("Der öffentliche Länder-Feed enthält einen ungültigen Eintrag.");
  }
  if (data.items.some((item) => {
    const row = item as Record<string, unknown>;
    return !asText(row.title);
  })) {
    throw new Error("Der öffentliche Länder-Feed enthält keinen freigegebenen Eintragstitel.");
  }
  if (data.items.some((item) => {
    const id = (item as Record<string, unknown>).id;
    return typeof id !== "string" || !/^[1-9]\d{0,17}$/.test(id);
  })) {
    throw new Error("Der öffentliche Länder-Feed enthält eine ungültige Eintragskennung.");
  }
  return { ...data, country } as CountryFeedResponse;
}

function feedUrl(country: PublicCountry, type: CountryFeedType): string {
  const artifactBase = import.meta.env.BASE_URL.replace(/\/+$/, "");
  const params = new URLSearchParams({ type });
  return `${artifactBase}/php/markets/${country}/listings.php?${params.toString()}`;
}

export function useCountryPublicFeed(country: PublicCountry, type: CountryFeedType, enabled = true) {
  const [state, setState] = useState<FeedState>({ items: [], total: 0, submissionsPaused: false });
  const [isLoading, setIsLoading] = useState(enabled);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    if (!enabled) {
      setIsLoading(false);
      setError(null);
      return () => { cancelled = true; };
    }
    setIsLoading(true);
    setError(null);
    fetch(feedUrl(country, type), { credentials: "include", headers: { Accept: "application/json" } })
      .then(async (response) => {
        if (!response.ok) throw new Error(`Der Länder-Feed ist derzeit nicht erreichbar (HTTP ${response.status}).`);
        return validateCountryFeedPayload(await response.json(), country, type);
      })
      .then((payload) => {
        if (cancelled) return;
        setState({
          items: payload.items.map((item) => projectSafeCountryListing(item)),
          total: payload.total,
          submissionsPaused: payload.submissionsPaused,
        });
      })
      .catch((cause: unknown) => {
        if (cancelled) return;
        setState({ items: [], total: 0, submissionsPaused: false });
        setError(cause instanceof Error ? cause.message : "Der Länder-Feed konnte nicht geladen werden.");
      })
      .finally(() => { if (!cancelled) setIsLoading(false); });
    return () => { cancelled = true; };
  }, [country, type, enabled, refreshKey]);

  const retry = useCallback(() => setRefreshKey((key) => key + 1), []);
  return { ...state, isLoading, error, retry };
}