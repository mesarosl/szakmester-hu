import { useState, useEffect } from "react";
import { Link, useParams } from "wouter";
import { useSeo } from "@/hooks/useSeo";
import { ArrowLeft, CheckCircle, Tag, Wrench, Search } from "lucide-react";
import { CategoryGlyph } from "@/components/categories/CategoryGlyph";
import { useCategoryGroups } from "@/lib/categories-live";
import { SubcategoryList } from "@/components/categories/Subcategories";
import { CATEGORY_BASE_PATH, categoryPath } from "@/lib/category-paths";
import { ContextualRoutes } from "@/components/categories/ContextualRoutes";
import { initialCategory } from "@/lib/category-initial";

interface CategoryPage {
  id: number;
  slug: string;
  name: string;
  groupLabel: string;
  shortDescription: string;
  description: string;
  servicesOffered: string;
  avgPrice: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string;
  updatedAt: string;
}

export function KategoriaLeiras() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug ?? "";
  const { groups: CATEGORY_GROUPS, loading: categoriesLoading, error: categoriesError } = useCategoryGroups();

  const initial = initialCategory()?.page;
  const boot = initial?.slug === slug && !initial?.parentSlug ? initial as unknown as CategoryPage : null;
  const [page, setPage] = useState<CategoryPage | null>(boot);
  const [loading, setLoading] = useState(!boot);
  const [notFound, setNotFound] = useState(false);
  const [loadError, setLoadError] = useState(false);

  // Find label from categories
  const catItem = CATEGORY_GROUPS.flatMap((g) => g.items).find((i) => i.id === slug);
  const catGroup = CATEGORY_GROUPS.find((g) => g.items.some((i) => i.id === slug));

  useSeo({
    title: page?.metaTitle || `${catItem?.label ?? slug} – szakmester.hu`,
    description: page?.metaDescription || page?.shortDescription || `${catItem?.label ?? slug} szakemberek Magyarországon.`,
    keywords: page?.keywords || catItem?.label || slug,
    canonical: categoryPath(slug),
    noindex: !page?.description && !page?.shortDescription,
  });

  useEffect(() => {
    setLoading(!boot);
    setNotFound(false);
    setLoadError(false);
    if (!boot) setPage(null);
    fetch(`${import.meta.env.BASE_URL}php/category-pages.php?slug=${encodeURIComponent(slug)}`)
      .then(async (r) => {
        if (r.status === 404) {
          // A korábbi hash-linkek is az adminban átnevezett kategória új URL-jére mutassanak.
          try {
            const catalogue = await fetch(`${import.meta.env.BASE_URL}data/categories.json`);
            if (catalogue.ok) {
              const categories = await catalogue.json() as { slug: string; aliases?: string[]; isActive?: boolean }[];
              const current = categories.find((item) =>
                item.isActive !== false && item.aliases?.includes(slug));
              if (current) {
                window.location.replace(categoryPath(current.slug));
                return null;
              }
            }
          } catch { /* A régi katalógus nem érhető el a dinamikus környezetben. */ }
          setNotFound(true);
          return null;
        }
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((data) => { if (data) setPage(data as CategoryPage); })
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));
  }, [slug]);

  const services = page?.servicesOffered
    ? page.servicesOffered.split("\n").map((s) => s.trim()).filter(Boolean)
    : [];

  const keywords = page?.keywords
    ? page.keywords.split(",").map((k) => k.trim()).filter(Boolean)
    : [];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-100 px-4 py-3">
        <div className="max-w-4xl mx-auto flex items-center gap-2 text-sm text-gray-500">
          <Link href="/" className="hover:text-[#1e3a8a] transition-colors">Főoldal</Link>
          <span>/</span>
          <Link href={CATEGORY_BASE_PATH} className="hover:text-[#1e3a8a] transition-colors">Mesterségek leírása</Link>
          <span>/</span>
          <span className="text-gray-700 font-semibold">{catItem?.label ?? slug}</span>
        </div>
      </div>

      {loading || categoriesLoading ? (
        <div className="flex items-center justify-center py-32">
          <div className="w-10 h-10 rounded-full border-4 border-[#0f1f4a] border-t-transparent animate-spin" />
        </div>
      ) : categoriesError ? (
        <div className="max-w-2xl mx-auto px-4 py-20 text-center text-red-700" role="alert">
          {categoriesError}
        </div>
      ) : loadError ? (
        <div className="max-w-2xl mx-auto px-4 py-20 text-center text-red-700" role="alert">A kategórialeírás betöltése sikertelen. Kérjük, próbálja meg később.</div>
      ) : notFound || !page ? (
        <div className="max-w-2xl mx-auto px-4 py-24 text-center">
          <div className="w-20 h-20 rounded-full bg-[#eff6ff] flex items-center justify-center mx-auto mb-5">
            <CategoryGlyph icon={catItem?.emoji} size={36} />
          </div>
          <h1 className="text-2xl font-black text-[#0f1f4a] mb-3">{catItem?.label ?? slug}</h1>
          <p className="text-gray-500 mb-6">Ennek a kategóriának még nincs részletes leírása, de hamarosan elkészítjük.</p>
          <Link href={`/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester?category=${encodeURIComponent(slug)}`}>
            <button className="bg-[#f97316] hover:bg-[#ea6c0a] text-white font-bold px-6 py-3 rounded-xl transition-colors">
              Keresés {catItem?.label ?? slug} szakemberekre
            </button>
          </Link>
          <div className="mt-4">
            <Link href={CATEGORY_BASE_PATH} className="text-[#1e3a8a] text-sm hover:underline flex items-center gap-1 justify-center">
              <ArrowLeft className="w-4 h-4" />
              Vissza a mesterségek listájára
            </Link>
          </div>
          <SubcategoryList parentSlug={slug} />
          <div className="max-w-4xl mx-auto px-4 pb-10"><ContextualRoutes profession={catItem?.label ?? slug} category={slug} /></div>
        </div>
      ) : (
        <>
          {/* Hero */}
          <div className="bg-[#0f1f4a] text-white py-12 px-4">
            <div className="max-w-4xl mx-auto">
              <Link href={CATEGORY_BASE_PATH} className="inline-flex items-center gap-1 text-white/60 hover:text-white transition-colors text-sm mb-4">
                <ArrowLeft className="w-4 h-4" />
                Mesterségek leírása
              </Link>
              <div className="category-detail-hero__row flex items-center gap-5">
                <div className="w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center shrink-0">
                   <CategoryGlyph icon={catItem?.emoji} size={32} />
                </div>
                <div className="category-detail-hero__copy min-w-0">
                  {catGroup && (
                    <div className="text-white/60 text-sm font-semibold mb-1">{catGroup.label}</div>
                  )}
                   <h1 className="text-3xl md:text-4xl font-black">{catItem?.label ?? page.name}</h1>
                  {page.shortDescription && (
                    <p className="text-white/75 text-lg mt-1">{page.shortDescription}</p>
                  )}
                </div>
              </div>
              {page.avgPrice && (
                <div className="mt-4 inline-flex items-center gap-2 bg-white/10 px-4 py-2 rounded-xl text-sm font-semibold">
                  <Tag className="w-4 h-4 text-[#fbbf24]" />
                  <span className="text-white/80">Átlagos díj:</span>
                  <span className="text-[#fbbf24]">{page.avgPrice}</span>
                </div>
              )}
            </div>
          </div>

          <div className="max-w-4xl mx-auto px-4 py-10">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Main content */}
              <div className="lg:col-span-2 space-y-6">
                {page.description && (
                  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-7">
                    <h2 className="text-xl font-black text-[#0f1f4a] mb-4 flex items-center gap-2">
                      <Wrench className="w-5 h-5 text-[#f97316]" />
                      Részletes leírás
                    </h2>
                    <div className="text-gray-700 leading-relaxed whitespace-pre-line">
                      {page.description}
                    </div>
                  </div>
                )}

                {services.length > 0 && (
                  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-7">
                    <h2 className="text-xl font-black text-[#0f1f4a] mb-4">Elvégzett munkák</h2>
                    <ul className="space-y-2">
                      {services.map((s, i) => (
                        <li key={i} className="flex items-start gap-3 text-gray-700">
                          <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 shrink-0" />
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {keywords.length > 0 && (
                  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-7">
                    <h2 className="text-base font-bold text-gray-500 mb-3">Kapcsolódó kifejezések</h2>
                    <div className="flex flex-wrap gap-2">
                      {keywords.map((k, i) => (
                        <span key={i} className="px-3 py-1 bg-[#eff6ff] text-[#1e3a8a] text-sm rounded-full font-medium border border-[#bfdbfe]">
                          {k}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Sidebar */}
              <div className="space-y-4">
                <div className="bg-[#0f1f4a] text-white rounded-2xl p-6">
                   <h3 className="font-black text-lg mb-2">Keressen {catItem?.label ?? page.name} szakembert!</h3>
                   <p className="text-white/70 text-sm mb-4">Böngéssze az ehhez a kategóriához tartozó mestereket.</p>
                    <Link href={`/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester?category=${encodeURIComponent(slug)}`}>
                    <button className="w-full bg-[#f97316] hover:bg-[#ea6c0a] text-white font-bold py-3 rounded-xl transition-colors flex items-center justify-center gap-2">
                      <Search className="w-4 h-4" />
                      Mesterek keresése
                    </button>
                  </Link>
                </div>

                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                  <h3 className="font-bold text-[#0f1f4a] text-sm mb-3">Más mesterségek</h3>
                  <div className="space-y-2">
                    {CATEGORY_GROUPS.flatMap((g) => g.items)
                      .filter((i) => i.id !== slug)
                      .slice(0, 6)
                      .map((i) => (
                        <Link key={i.id} href={categoryPath(i.id)}>
                          <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer group">
                             <CategoryGlyph icon={i.emoji} size={18} className="text-base" />
                            <span className="text-sm text-gray-600 group-hover:text-[#1e3a8a] transition-colors">{i.label}</span>
                          </div>
                        </Link>
                      ))}
                    <Link href={CATEGORY_BASE_PATH}>
                      <div className="text-center text-xs text-[#1e3a8a] hover:underline cursor-pointer mt-2 font-semibold">
                        Összes mesterség →
                      </div>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <SubcategoryList parentSlug={slug} />
          <div className="max-w-4xl mx-auto px-4 pb-10"><ContextualRoutes profession={catItem?.label ?? page.name} category={slug} /></div>
        </>
      )}
    </div>
  );
}
