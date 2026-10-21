import { useCallback, useEffect, useState } from "react";
import { COUNTY_PATHS } from "@/components/home/hungaryData";

export type MapTotals = { masters: number; workers: number; jobs: number };
export type CountyActivity = MapTotals & { county: string };
export type MasterCityActivity = { city: string; population: number; count: number };
export type MasterCountyActivity = {
  county: string;
  total: number;
  leadingCity: { city: string; count: number } | null;
  largestCities: MasterCityActivity[];
};
export type MasterStats = {
  total: number;
  new24h: number;
  demoTotal: number;
  generatedAt: string;
  populationSource: { url: string; date: string };
  counties: MasterCountyActivity[];
};
export type ActivityResponse = { totals: MapTotals; counties: CountyActivity[]; masterStats?: MasterStats };

const normalizeCounty = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("hu").replace(/[^a-z0-9]/g, "");
export function canonicalCountyName(value: string) {
  const normalized = normalizeCounty(value);
  if (normalized === "csongrad" || normalized === "csongradcsanad") return "Csongrád-Csanád";
  return COUNTY_PATHS.find((county) =>
    normalizeCounty(county.name) === normalized || normalizeCounty(county.id) === normalized,
  )?.name ?? value;
}

let cachedActivity: ActivityResponse | null = null;
let cachedAt = 0;
let pendingRequest: Promise<ActivityResponse> | null = null;
const CACHE_TTL_MS = 30_000;

async function requestActivity(): Promise<ActivityResponse> {
  if (pendingRequest) return pendingRequest;
  pendingRequest = fetch(`${import.meta.env.BASE_URL}php/map-activity.php`, { cache: "no-store" })
    .then(async (response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json() as ActivityResponse;
      const validTotal = (value: unknown) => Number.isFinite(value) && Number(value) >= 0;
      if (!data || !data.totals || !Array.isArray(data.counties) ||
          !["masters", "workers", "jobs"].every((key) => validTotal(data.totals[key as keyof MapTotals])) ||
          !COUNTY_PATHS.every((county) => data.counties.some((item) =>
            canonicalCountyName(item.county) === canonicalCountyName(county.name) && ["masters", "workers", "jobs"].every((key) =>
              validTotal(item[key as keyof CountyActivity])))) ||
          new Set(data.counties.map((item) => canonicalCountyName(item.county))).size !== COUNTY_PATHS.length) {
        throw new Error("Érvénytelen térképadatok");
      }
      cachedActivity = data;
      cachedAt = Date.now();
      return data;
    })
    .catch((error: unknown) => {
      cachedActivity = null;
      cachedAt = 0;
      throw error;
    })
    .finally(() => { pendingRequest = null; });
  return pendingRequest;
}

function hasValidMasterStats(stats: unknown): stats is MasterStats {
  if (!stats || typeof stats !== "object") return false;
  const value = stats as MasterStats;
  const count = (n: unknown) => Number.isSafeInteger(n) && Number(n) >= 0;
  return count(value.total) && count(value.new24h) && count(value.demoTotal) &&
    typeof value.generatedAt === "string" && Number.isFinite(Date.parse(value.generatedAt)) &&
    Boolean(value.populationSource) && typeof value.populationSource.url === "string" &&
    /^https?:\/\//i.test(value.populationSource.url) && typeof value.populationSource.date === "string" &&
    Array.isArray(value.counties) && COUNTY_PATHS.every((county) => {
      const record = value.counties.find((item) => canonicalCountyName(item.county) === canonicalCountyName(county.name));
      return Boolean(record && count(record.total) &&
        (record.leadingCity === null || Boolean(record.leadingCity && typeof record.leadingCity.city === "string" && count(record.leadingCity.count))) &&
        Array.isArray(record.largestCities) && record.largestCities.length === (record.county === "Budapest" ? 1 : 5) &&
        record.largestCities.every((city) => city && typeof city.city === "string" && count(city.population) && count(city.count)));
    });
}

export function useMapActivity(requireMasterStats = false) {
  const [data, setData] = useState<ActivityResponse | null>(
    cachedActivity && Date.now() - cachedAt < CACHE_TTL_MS ? cachedActivity : null,
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback((isActive: () => boolean) => {
    setLoading(true);
    setError(null);
    requestActivity().then((result) => {
      if (requireMasterStats && !hasValidMasterStats(result.masterStats)) throw new Error("A mesterhirdetések adatai nem érhetők el");
      if (isActive()) setData(result);
    }).catch((reason: unknown) => {
      if (isActive()) {
        setData(null);
        setError(reason instanceof Error ? reason.message : "Ismeretlen hiba");
      }
    }).finally(() => {
      if (isActive()) setLoading(false);
    });
  }, [requireMasterStats]);

  useEffect(() => {
    let mounted = true;
    const isActive = () => mounted;
    const onFocus = () => refresh(isActive);
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") refresh(isActive);
    };
    refresh(isActive);
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      mounted = false;
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [refresh]);

  const retry = useCallback(() => refresh(() => true), [refresh]);
  return { data, loading, error, retry };
}
