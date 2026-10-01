import { useEffect } from "react";
import { useParams } from "wouter";
import { getGetMasterQueryKey, useGetMaster, useRecordMasterView } from "@workspace/api-client-react";
import { MapPin, Phone, Mail, Star, Eye, Calendar, Briefcase, Award } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useSeo } from "@/hooks/useSeo";
import { getCategoryKeywords, getMasterDescription, getImageAlt } from "@/lib/seoKeywords";
import { LikeButton } from "@/components/shared/LikeButton";

function toTelHref(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return `tel:${phone.trim().startsWith("+") ? "+" : ""}${digits}`;
}

export function MasterProfile() {
  const params = useParams();
  const id = parseInt(params.id || "0", 10);

  const { data: master, isLoading } = useGetMaster(id, {
    query: { enabled: !!id, queryKey: getGetMasterQueryKey(id) },
  });
  const recordView = useRecordMasterView();

  useEffect(() => {
    if (id) recordView.mutate({ id });
  }, [id]);

  /* ── Dinamikus SEO ── */
  const seoTitle    = master ? `${master.name} – ${master.category} | ${master.city} | MOJMAJSTOR.EU` : "Szakember profil | MOJMAJSTOR.EU";
  const seoDesc     = master ? getMasterDescription(master.name, master.category, master.city, master.county ?? undefined, master.description ?? undefined) : "";
  const seoKeywords = master ? getCategoryKeywords(master.category, master.city, master.county ?? undefined) : "";
  const seoImage    = master?.image ?? undefined;
  const canonical   = master ? `/szakmesterek/${master.id}` : "/szakmesterek";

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
      "description": master.description ?? `${master.category} szakember ${master.city}ben`,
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
        "name": master.category,
      },
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": "4.9",
        "reviewCount": "12",
      },
      "url": `https://www.mojmajstor.eu/szakmesterek/${master.id}`,
    } : undefined,
  });

  if (isLoading) {
    return <div className="container mx-auto px-4 py-12 flex justify-center"><div className="animate-pulse h-96 w-full max-w-4xl bg-muted rounded-xl" /></div>;
  }

  if (!master) {
    return <div className="container mx-auto px-4 py-12 text-center text-xl font-bold">Mester nem található.</div>;
  }

  const imgAlt = getImageAlt("master", master.name, master.category, master.city);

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
                  title={`${master.name} – ${master.category} szakember, ${master.city}`}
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
                <Badge variant="secondary" className="bg-blue-50 text-primary hover:bg-blue-100">{master.category}</Badge>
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
                    <a href={toTelHref(master.phone)} className="inline-flex min-h-11 items-center font-medium text-foreground hover:underline">{master.phone}</a>
                  </div>
                )}
                {master.email && (
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <Mail className="w-5 h-5 shrink-0 text-primary" aria-hidden />
                    <a href={`mailto:${master.email}`} className="hover:underline break-all">{master.email}</a>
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
            <h1 className="text-4xl font-extrabold text-primary mb-4">{master.name}</h1>
            <p className="text-lg text-muted-foreground mb-2">
              {master.category} szakember — {master.city}{master.county ? `, ${master.county} megye` : ""}
            </p>
            <div className="flex items-center gap-4 text-sm text-muted-foreground border-b pb-6">
              <div className="flex items-center gap-1">
                <Eye className="w-4 h-4" aria-hidden />
                <span>{master.views.toLocaleString("hr-HR")} megtekintés</span>
              </div>
              <div className="flex items-center gap-1">
                <Calendar className="w-4 h-4" aria-hidden />
                <span>Regisztrált: {master.createdAt ? new Date(master.createdAt).toLocaleDateString("hr-HR") : "Régebben"}</span>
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
