import { useQuery } from "@tanstack/react-query";

export type CatalogCounts = {
  categoryCount: number;
  subcategoryCount: number;
  groupCount: number;
  subcategoryCounts: Record<string, number>;
};

export function useCatalogCounts() {
  return useQuery({
    queryKey: ["public-catalog-counts", import.meta.env.BASE_URL],
    queryFn: async (): Promise<CatalogCounts> => {
      const response = await fetch(`${import.meta.env.BASE_URL}php/public-catalog-summary.php`, { cache: "no-store" });
      if (!response.ok) throw new Error("A katalógus összesítése nem érhető el.");
      const data = await response.json();
      if (data.ok !== true || !["categoryCount", "subcategoryCount", "groupCount"].every(
        key => Number.isSafeInteger(data[key]) && data[key] >= 0
      )) throw new Error("Hibás katalógusösszesítés.");
      return data;
    },
    staleTime: 0,
    refetchInterval: 30_000,
    refetchOnWindowFocus: true,
    refetchOnMount: "always",
  });
}
