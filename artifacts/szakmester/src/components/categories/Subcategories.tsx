import { useEffect, useState } from "react";
import { Link, useParams } from "wouter";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useSeo } from "@/hooks/useSeo";
import { useCategoryGroups } from "@/lib/categories-live";
import { categoryPath } from "@/lib/category-paths";
import { ContextualRoutes } from "./ContextualRoutes";
import { initialCategory } from "@/lib/category-initial";

interface Subcategory {
  id: number;
  parentSlug: string;
  parentName?: string;
  slug: string;
  name: string;
  shortDescription: string;
  description: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string;
}

const endpoint = `${import.meta.env.BASE_URL}php/subcategories.php`;

export function SubcategoryList({ parentSlug }: { parentSlug: string }) {
  const boot = (initialCategory()?.children ?? []).filter(item => item.parentSlug === parentSlug) as unknown as Subcategory[];
  const [items, setItems] = useState<Subcategory[]>(boot);
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    if (!boot.length) setItems([]);
    setError(false);
    const refresh = () => fetch(`${endpoint}?parent=${encodeURIComponent(parentSlug)}`, { cache: "no-store", signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json() as Promise<Subcategory[]>;
      })
      .then(data => {
        if (!Array.isArray(data)) throw new Error("Invalid subcategories");
        setError(false);
        setItems(data);
      })
      .catch(err => { if (err.name !== "AbortError") setError(true); });
    void refresh();
    const timer = setInterval(() => { void refresh(); }, 30_000);
    window.addEventListener("focus", refresh);
    return () => { controller.abort(); clearInterval(timer); window.removeEventListener("focus", refresh); };
  }, [parentSlug]);

  if (error) return <p role="alert" className="mx-auto max-w-4xl px-4 py-4 text-sm text-red-700">Az alkategóriák most nem tölthetők be. Próbálja újra később.</p>;
  if (!items.length) return null;
  return (
    <section className="mx-auto max-w-4xl px-4 pb-10" aria-labelledby="subcategories-heading">
      <h2 id="subcategories-heading" className="mb-4 text-xl font-black text-[#0f1f4a]">Alkategóriák</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {items.map(item => (
          <Link key={item.id} href={categoryPath(parentSlug, item.slug)}
            className="group flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-[#1e3a8a] hover:shadow-md focus-visible:outline-2 focus-visible:outline-[#1e3a8a]">
            <span>
              <strong className="block text-[#0f1f4a]">{item.name}</strong>
              {item.shortDescription && <span className="mt-1 block text-sm text-slate-600">{item.shortDescription}</span>}
            </span>
            <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-[#f97316]" aria-hidden="true" />
          </Link>
        ))}
      </div>
    </section>
  );
}

export function SubcategoryDetail() {
  const { slug = "", subslug = "" } = useParams<{ slug: string; subslug: string }>();
  const { groups, loading: categoriesLoading, error: categoriesError } = useCategoryGroups();
  const parent = groups.flatMap(group => group.items).find(item => item.id === slug);
  const initial = initialCategory()?.page;
  const boot = initial?.parentSlug === slug && initial?.slug === subslug ? initial as unknown as Subcategory : null;
  const [item, setItem] = useState<Subcategory | null>(boot);
  const [status, setStatus] = useState<"loading" | "ready" | "missing" | "error">(boot ? "ready" : "loading");

  useEffect(() => {
    const controller = new AbortController();
    if (!boot) setItem(null);
    setStatus(boot ? "ready" : "loading");
    fetch(`${endpoint}?parent=${encodeURIComponent(slug)}&slug=${encodeURIComponent(subslug)}`, {
      cache: "no-store", signal: controller.signal,
    })
      .then(async response => {
        if (response.status === 404) {
          try {
            const catalogue = await fetch(`${import.meta.env.BASE_URL}data/categories.json`, { signal: controller.signal });
            if (catalogue.ok) {
              const categories = await catalogue.json() as { slug: string; aliases?: string[]; isActive?: boolean }[];
              const current = categories.find(category =>
                category.isActive !== false && category.aliases?.includes(slug));
              if (current) {
                window.location.replace(categoryPath(current.slug, subslug));
                return null;
              }
            }
          } catch (error) {
            if (controller.signal.aborted) return null;
          }
          setStatus("missing");
          return null;
        }
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json() as Promise<Subcategory>;
      })
      .then(data => {
        if (data) {
          if (data.parentSlug !== slug || data.slug !== subslug) throw new Error("Invalid subcategory");
          setItem(data);
          setStatus("ready");
        }
      })
      .catch(err => { if (err.name !== "AbortError") setStatus("error"); });
    return () => controller.abort();
  }, [slug, subslug]);

  useSeo({
    title: item?.metaTitle || `${item?.name ?? "Alkategória"} – szakmester.hu`,
    description: item?.metaDescription || item?.shortDescription || `${item?.name ?? "Alkategória"} – szakmester.hu`,
    keywords: item?.keywords || item?.name || "",
    canonical: categoryPath(slug, subslug),
    noindex: !item?.description && !item?.shortDescription,
  });

  if (status === "loading" || categoriesLoading) return <main className="min-h-screen mx-auto max-w-4xl px-4 py-20 text-slate-600">Alkategória betöltése…</main>;
  if (status === "error" || categoriesError) return <main role="alert" className="mx-auto max-w-4xl px-4 py-20 text-red-700">Az alkategória most nem tölthető be. Próbálja újra később.</main>;
  if (status === "missing" || !item || !parent) return <main className="mx-auto max-w-4xl px-4 py-20"><h1 className="text-2xl font-black text-[#0f1f4a]">Az alkategória nem található</h1><Link href={categoryPath(slug)} className="mt-4 inline-block text-[#1e3a8a] underline">Vissza a szülőkategóriához</Link></main>;

  return (
    <main className="min-h-[60vh] bg-slate-50">
      <div className="bg-[#0f1f4a] px-4 py-12 text-white">
        <div className="mx-auto max-w-4xl">
          <Link href={categoryPath(slug)} className="mb-5 inline-flex items-center gap-2 text-sm text-white/80 hover:text-white">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {parent.label}
          </Link>
          <h1 className="text-3xl font-black md:text-4xl">{item.name}</h1>
          {item.shortDescription && <p className="mt-3 text-lg text-white/80">{item.shortDescription}</p>}
        </div>
      </div>
      <div className="mx-auto max-w-4xl px-4 py-10">
        {item.description
          ? <div className="whitespace-pre-line rounded-2xl border border-slate-200 bg-white p-6 leading-relaxed text-slate-700 shadow-sm">{item.description}</div>
          : <p className="text-slate-600">Ehhez az alkategóriához még nincs részletes leírás.</p>}
        <Link href={`/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester?category=${encodeURIComponent(slug)}&subcategory=${encodeURIComponent(subslug)}`}
          className="mt-7 inline-flex rounded-xl bg-[#f97316] px-5 py-3 font-bold text-white hover:bg-[#ea6c0a]">
          Ezzel foglalkozó szakmesterek keresése
        </Link>
        <Link href={categoryPath(slug)} className="mt-7 inline-flex items-center gap-2 font-semibold text-[#1e3a8a] hover:underline">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Vissza: {parent.label}
        </Link>
        <div className="mt-9"><ContextualRoutes profession={item.name} category={slug} subcategory={subslug} /></div>
      </div>
    </main>
  );
}