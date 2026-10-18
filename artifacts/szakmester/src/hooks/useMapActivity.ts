import { useCallback, useEffect, useState } from "react";
import { COUNTY_PATHS } from "@/components/home/hungaryData";

export type MapTotals = { masters: number; workers: number; jobs: number };
export type CountyActivity = MapTotals & { county: string };
type ActivityResponse = { totals: MapTotals; counties: CountyActivity[] };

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

export function useMapActivity() {
  const [data, setData] = useState<ActivityResponse | null>(
    cachedActivity && Date.now() - cachedAt < CACHE_TTL_MS ? cachedActivity : null,
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback((isActive: () => boolean) => {
    setLoading(true);
    setError(null);
    requestActivity().then((result) => {
      if (isActive()) setData(result);
    }).catch((reason: unknown) => {
      if (isActive()) {
        setData(null);
        setError(reason instanceof Error ? reason.message : "Ismeretlen hiba");
      }
    }).finally(() => {
      if (isActive()) setLoading(false);
    });
  }, []);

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
