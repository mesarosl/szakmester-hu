import { useCallback, useEffect, useRef, useState } from "react";
import { fetchEmploymentSearch, fetchWorkCountries } from "./employment-api";
import {
  EMPTY_SEARCH_OPTIONS,
  type EmploymentItem,
  type EmploymentMode,
  type Filters,
  type SearchOptions,
  type SearchStats,
  type WorkCountry,
} from "./employment-types";

export function useEmploymentSearch(mode: EmploymentMode, filters: Filters) {
  const [options, setOptions] = useState<SearchOptions>(EMPTY_SEARCH_OPTIONS);
  const [countries, setCountries] = useState<WorkCountry[]>([]);
  const [countriesError, setCountriesError] = useState(false);
  const [items, setItems] = useState<EmploymentItem[]>([]);
  const [total, setTotal] = useState(0);
  const [stats, setStats] = useState<SearchStats | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const controllerRef = useRef<AbortController | null>(null);
  const sequenceRef = useRef(0);
  const nextOffsetRef = useRef(0);

  const loadResults = useCallback(async (reset = true) => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    const sequence = ++sequenceRef.current;
    const offset = reset ? 0 : nextOffsetRef.current;
    if (reset) {
      setItems([]);
      setTotal(0);
      setStats(null);
      setHasMore(false);
      nextOffsetRef.current = 0;
    }
    setLoading(true);
    setError(null);
    try {
      const result = await fetchEmploymentSearch(mode, filters, offset, controller.signal);
      if (sequence !== sequenceRef.current) return;
      setOptions(result.options);
      setStats(result.stats);
      setTotal(result.total);
      setHasMore(result.hasMore);
      nextOffsetRef.current = result.nextOffset;
      setItems((current) => reset ? result.items : [...current, ...result.items]);
    } catch (cause) {
      if (controller.signal.aborted || sequence !== sequenceRef.current) return;
      setError(cause instanceof Error ? cause.message : "Die Suche ist vorübergehend nicht verfügbar.");
      if (reset) setItems([]);
      setHasMore(false);
    } finally {
      if (!controller.signal.aborted && sequence === sequenceRef.current) setLoading(false);
    }
  }, [filters, mode]);

  useEffect(() => {
    void loadResults(true);
    return () => {
      controllerRef.current?.abort();
      sequenceRef.current += 1;
    };
  }, [loadResults, retryKey]);

  useEffect(() => {
    const controller = new AbortController();
    fetchWorkCountries(controller.signal)
      .then((value) => { setCountries(value); setCountriesError(false); })
      .catch(() => { if (!controller.signal.aborted) setCountriesError(true); });
    return () => controller.abort();
  }, []);

  const retry = useCallback(() => setRetryKey((current) => current + 1), []);

  return {
    options,
    countries,
    countriesError,
    items,
    total,
    stats,
    hasMore,
    loading,
    error,
    loadResults,
    retry,
  };
}
