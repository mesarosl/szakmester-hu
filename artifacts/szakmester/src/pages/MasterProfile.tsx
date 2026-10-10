import { useEffect } from "react";
import { useParams } from "wouter";
import { getGetMasterQueryKey, useGetMaster, useRecordMasterView } from "@workspace/api-client-react";
import { MapPin, Phone, Mail, Star, Eye, Calendar, Briefcase, Award } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useSeo } from "@/hooks/useSeo";
import { getCategoryKeywords, getMasterDescription, getImageAlt } from "@/lib/seoKeywords";
import { LikeButton } from "@/components/shared/LikeButton";
import { resolveCategoryLabel, useCategoryGroups } from "@/lib/categories-live";
import { getMasterSpecialties } from "@/lib/masterSpecialties";

function toTelHref(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return `tel:${phone.trim().startsWith("+") ? "+" : ""}${digits}`;
}

export function MasterProfile() {
  const params = useParams();
  const id = parseInt(params.id || "0", 10);
  const { groups } = useCategoryGroups();

  const { data: master, isLoading, error, refetch } = useGetMaster(id, { query: { enabled: !!id, queryKey: getGetMasterQueryKey(id), retry: false } });
  const specialties = master ? getMasterSpecialties(master, groups) : { parents: [], children: [] };
  const categoryLabel = master ? specialties.parents[0]?.label ?? resolveCategoryLabel(master.category, groups) : "";
  const recordView = useRecordMasterView();

  useEffect(() => {
    if (id) recordView.mutate({ id });
  }, [id]);

  /* ── Dinamikus SEO ── */
  const seoTitle    = master ? `${master.name} – ${categoryLabel} | ${master.city} | SZAKMESTER.HU` : "Szakember profil | SZAKMESTER.HU";
  const seoDesc     = master ? getMasterDescription(master.name, categoryLabel, master.city, master.county ?? undefined, master.description ?? undefined) : "";
  const seoKeywords = master ? getCategoryKeywords(categoryLabel, master.city, master.county ?? undefined) : "";
  const seoImage    = master?.image ?? undefined;
  const canonical   = master ? `/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester/${master.id}` : "/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester";

  useSeo({
    title: seoTitle,
    description: seoDesc,
    keywords: seoKeywords,
    canonical,
    ogImage: seoImage,
    ogType: "profile",
    structuredData: master ? {
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      "name": master.name,
      "description": master.description ?? `${categoryLabel} szakember ${master.city}ben`,
      "image": master.image ?? "",
      "telephone": master.phone ?? "",
      "email": master.email ?? "",
      "address": {
        "@type": "PostalAddress",
        "addressLocality": master.city,
        "addressRegion": master.county ?? "",
        "addressCountry": "HU",
      },
      "areaServed": {
        "@type": "State",
        "name": master.county ?? "Magyarország",
      },
      "hasOfferCatalog": {
        "@type": "OfferCatalog",
        "name": categoryLabel,
      },
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": "4.9",
        "reviewCount": "12",
      },
      "url": `https://www.szakmester.hu/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester/${master.id}`,
    } : undefined,
  });

  if (error && !master && (!("status" in error) || error.status !== 404)) {
    return <div className="container mx-auto px-4 py-12 text-center" role="alert">
      <p className="text-xl font-bold">A rendszer jelenleg foglalt.</p>
      <p className="mt-2">A profil most nem tölthető be. Kérjük, próbálja újra rövidesen.</p>
      <button className="mt-4 underline" onClick={() => void refetch()}>Újrapróbálás</button>
    </div>;
  }
  if (isLoading) {
    return <div className="container mx-auto px-4 py-12 flex justify-center"><div className="animate-pulse h-96 w-full max-w-4xl bg-muted rounded-xl" /></div>;
  }

  if (!master) {
    return <div className="container mx-auto px-4 py-12 text-center text-xl font-bold">Mester nem található.</div>;
  }

  const imgAlt = getImageAlt("master", master.name, categoryLabel, master.city);

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">

        {/* Left Col */}
        <div className="md:col-span-1 flex flex-col gap-6">
          <div className="bg-card border shadow-sm rounded-2xl overflow-hidden">
            <div className="aspect-square bg-muted relative">
              {master.image ? (
                <img
                  src={master.image}
                  alt={imgAlt}
                  title={`${master.name} – ${categoryLabel} szakember, ${master.city}`}
                  className="w-full h-full object-cover"
                  loading="eager"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-secondary/50">
                  <Briefcase className="w-20 h-20 text-muted-foreground/30" aria-hidden />
                </div>
              )}
            </div>
            <div className="p-6 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div className="flex flex-wrap gap-1">
                  {specialties.parents.map((parent) => (
                    <Badge key={parent.slug} variant="secondary" className="bg-blue-50 text-primary hover:bg-blue-100">{parent.label}</Badge>
                  ))}
                </div>
                <div className="flex items-center gap-1 text-amber-500 font-bold">
                  <Star className="w-4 h-4 fill-current" aria-hidden /> 4.9
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-muted-foreground">
                  <MapPin className="w-5 h-5 shrink-0 text-primary" aria-hidden />
                  <span>{master.city}, {master.county} megye</span>
                </div>
                {master.phone && (
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <Phone className="w-5 h-5 shrink-0 text-primary" aria-hidden />
                    <a href={toTelHref(master.phone)} className="selectable-contact contact-intent inline-flex min-h-11 items-center font-medium text-foreground hover:underline">{master.phone}</a>
                  </div>
                )}
                {master.email && (
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <Mail className="w-5 h-5 shrink-0 text-primary" aria-hidden />
                    <a href={`mailto:${master.email}`} className="selectable-contact contact-intent hover:underline break-all">{master.email}</a>
                  </div>
                )}
              </div>
              <Button className="w-full mt-4 font-bold text-lg" size="lg">Kapcsolatfelvétel</Button>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-100 rounded-2xl p-6 text-center">
            <Award className="w-12 h-12 text-primary mx-auto mb-4" aria-hidden />
            <h3 className="font-bold text-primary mb-2">Megbízható Szakember</h3>
            <p className="text-sm text-blue-800">Ez a profil ellenőrzött szakembert takar. Válasszon megbízható kivitelezőt!</p>
          </div>
        </div>

        {/* Right Col */}
        <div className="md:col-span-2 flex flex-col gap-8">
          <div>
            <h1 className="selectable-contact text-4xl font-extrabold text-primary mb-4" data-contact-field="name">{master.name}</h1>
            <p className="text-lg text-muted-foreground mb-2">
              {specialties.parents.map((parent) => parent.label).join(", ") || categoryLabel} szakember — {master.city}{master.county ? `, ${master.county} megye` : ""}
            </p>
            {specialties.children.length > 0 && (
              <section className="mb-5" aria-labelledby="master-specialties-heading">
                <h2 id="master-specialties-heading" className="text-sm font-bold text-primary mb-2">Vállalt konkrét munkák</h2>
                <div className="flex flex-wrap gap-2">
                  {specialties.children.map((child) => (
                    <span key={`${child.parentSlug}:${child.slug}`} className="rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800">
                      {child.name}
                    </span>
                  ))}
                </div>
              </section>
            )}
            <div className="flex items-center gap-4 text-sm text-muted-foreground border-b pb-6">
              <div className="flex items-center gap-1">
                <Eye className="w-4 h-4" aria-hidden />
                <span>{master.views.toLocaleString("hu-HU")} megtekintés</span>
              </div>
              <div className="flex items-center gap-1">
                <Calendar className="w-4 h-4" aria-hidden />
                <span>Regisztrált: {master.createdAt ? new Date(master.createdAt).toLocaleDateString("hu-HU") : "Régebben"}</span>
              </div>
              <LikeButton targetType="master" targetId={master.id} size="sm" />
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-bold mb-4">Bemutatkozás</h2>
            <div className="prose max-w-none text-muted-foreground">
              <p className="whitespace-pre-wrap leading-relaxed text-lg">{master.description}</p>
            </div>
          </div>

          <div className="bg-secondary/20 border rounded-2xl p-8 mt-4">
            <h3 className="text-xl font-bold mb-4 text-center">Értékelések</h3>
            <div className="text-center py-8">
              <p className="text-muted-foreground mb-4">Még nincsenek szöveges értékelések ehhez a szakemberhez.</p>
              <Button variant="outline">Értékelés írása</Button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
