import { useEffect, useMemo, useState } from "react";
import { useSeo } from "@/hooks/useSeo";
import { useCategoryGroups } from "@/lib/categories-live";
import { MASTER_BASE_PATH } from "@/lib/master-paths";
import { HU_SETTLEMENTS } from "@/lib/hu-settlements";
import { MasterRegistrationPresentation } from "@/components/MasterRegistrationPresentation";
import "./PausedMasterSearch.css";

const counties = [...new Set(HU_SETTLEMENTS.map((s) => s.county))].sort((a, b) => a.localeCompare(b, "hu"));
type Subcategory = { id: number; parentSlug: string; slug: string; name: string };
type SubcategoryState = { parent: string; items: Subcategory[]; loading: boolean; error: boolean };

export function PausedMasterSearch() {
  // A statikus oldal hash-útvonalat, a fejlesztői előnézet normál query stringet használ.
  const query = new URLSearchParams(window.location.hash.split("?")[1] ?? window.location.search);
  const [selection, setSelection] = useState(() => ({
    category: query.get("category") ?? "",
    subcategory: query.get("subcategory") ?? "",
    parent: query.get("subcategoryParent") ?? "",
  }));
  const { category: requestedCategory, subcategory: requestedSubcategory, parent: requestedParent } = selection;
  const { groups, loading, error } = useCategoryGroups();
  const categories = useMemo(() => groups.flatMap((g) => g.items), [groups]);
  const category = categories.find((item) => item.id === requestedCategory);
  const [subcategories, setSubcategories] = useState<SubcategoryState>({ parent: "", items: [], loading: false, error: false });
  const [retrySubcategories, setRetrySubcategories] = useState(0);
  const subcategoryItems = subcategories.items.filter((item) => !requestedCategory || item.parentSlug === requestedCategory);
  const subcategory = subcategoryItems.find((item) => item.slug === requestedSubcategory && (!requestedParent || item.parentSlug === requestedParent));
  const [county, setCounty] = useState("");
  const [zipCode, setZipCode] = useState("");
  const [subcategorySearch, setSubcategorySearch] = useState("");
  const visibleSubcategories = subcategoryItems.filter((item) => `${item.name} ${item.parentSlug}`.toLocaleLowerCase("hu").includes(subcategorySearch.toLocaleLowerCase("hu")));

  const changeSelection = (next: typeof selection) => {
    const url = new URL(window.location.href);
    const params = new URLSearchParams(url.hash.includes("?") ? url.hash.split("?")[1] : url.search);
    for (const [key, value] of Object.entries(next)) {
      const name = key === "parent" ? "subcategoryParent" : key;
      if (value) params.set(name, value); else params.delete(name);
    }
    if (url.hash) {
      url.hash = url.hash.split("?")[0] + (params.size ? `?${params}` : "");
      url.search = params.toString();
    } else url.search = params.toString();
    window.history.replaceState(window.history.state, "", url);
    setSelection(next);
  };

  useEffect(() => {
    const controller = new AbortController();
    setSubcategories((current) => ({ ...current, loading: true, error: false }));
    const base = import.meta.env.DEV ? "https://www.szakmester.hu/" : window.location.origin + import.meta.env.BASE_URL;
    fetch(`${base}php/subcategories.php?all=1`, {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data: unknown = await response.json();
        if (!Array.isArray(data) || !data.every((item) =>
          item && typeof item === "object" && typeof item.parentSlug === "string"
          && typeof item.slug === "string" && typeof item.name === "string"
        )) throw new Error("Hibás alkategóriaadat");
        return data as Subcategory[];
      })
      .then((items) => {
        if (!controller.signal.aborted) setSubcategories({ parent: "__all__", items, loading: false, error: false });
      })
      .catch(() => {
        if (!controller.signal.aborted) setSubcategories({ parent: "__all__", items: [], loading: false, error: true });
      });
    return () => controller.abort();
  }, [retrySubcategories]);

  useSeo({
    title: `${category?.label ?? "Szakember"} keresés | Szakmester.hu`,
    description: "Kategória és helyszín szerint szűrhető szakemberkereső. A nyilvános mesterprofilok jelenleg szünetelnek.",
    canonical: MASTER_BASE_PATH,
  });

  const resetFilters = () => {
    setCounty("");
    setZipCode("");
    setSubcategorySearch("");
    changeSelection({ category: "", subcategory: "", parent: "" });
  };

  return (
    <main className="master-search" data-independent-master-filter="true" data-hu-map-replaces-intro="" data-review-section="3.8">
      <div className="hu-master-search-slot" data-hu-master-search-slot="" />

      <div className="master-search__body">
        <div className="master-search__guide"><MasterRegistrationPresentation /></div>
      </div>
    </main>
  );
}