import { useState } from "react";
import { useParams } from "wouter";
import { useGetJob } from "@workspace/api-client-react";
import { MapPin, Calendar, User, Phone, Mail, Clock, Facebook, Instagram, Youtube, Linkedin, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useSeo } from "@/hooks/useSeo";
import { getCategoryKeywords, getJobDescription, getImageAlt } from "@/lib/seoKeywords";
import { LikeButton } from "@/components/shared/LikeButton";
import { resolveCategoryLabel, useCategoryGroups } from "@/lib/categories-live";

/* ── YouTube embed ID kinyerő ── */
function getYoutubeId(url: string): string | null {
  const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([^?&\s]+)/);
  return m?.[1] ?? null;
}

/* ── Lightbox egyszerű képnagyító ── */
function ImageLightbox({ images, index, onClose }: { images: string[]; index: number; onClose: () => void }) {
  const [cur, setCur] = useState(index);
  return (
    <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center" onClick={onClose}>
      <button onClick={onClose} className="absolute top-4 right-4 text-white text-3xl font-bold hover:text-gray-300">✕</button>
      {images.length > 1 && (
        <>
          <button onClick={e => { e.stopPropagation(); setCur(c => (c - 1 + images.length) % images.length); }}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-white text-4xl font-bold hover:text-gray-300">‹</button>
          <button onClick={e => { e.stopPropagation(); setCur(c => (c + 1) % images.length); }}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-white text-4xl font-bold hover:text-gray-300">›</button>
        </>
      )}
      <img src={images[cur]} alt={`kép ${cur + 1}`} className="max-h-[85vh] max-w-[90vw] object-contain rounded-xl" onClick={e => e.stopPropagation()} />
      {images.length > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
          {images.map((_, i) => <span key={i} className={`w-2 h-2 rounded-full ${i === cur ? "bg-white" : "bg-white/40"}`} />)}
        </div>
      )}
    </div>
  );
}

export function JobDetail() {
  const params = useParams();
  const id = parseInt(params.id || "0", 10);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const { groups } = useCategoryGroups();

  const { data: job, isLoading } = useGetJob(id, { query: { queryKey: ["job", id], enabled: !!id } });
  const categoryLabel = job ? resolveCategoryLabel(job.category, groups) : "";
  const jobExtra = job as (typeof job & { subcategories?: Array<{ name: string; slug: string }>; workConstraints?: string }) | undefined;

  /* ── Dinamikus SEO ── */
  const seoTitle    = job ? `${job.title} | ${categoryLabel} munkahirdetés – ${job.city} | SZAKMESTER.HU` : "Munkahirdetés | SZAKMESTER.HU";
  const seoDesc     = job ? getJobDescription(job.title, categoryLabel, job.city, job.county, job.description) : "";
  const seoKeywords = job ? getCategoryKeywords(categoryLabel, job.city, job.county) : "";
  const seoImage    = job?.images?.[0] ?? undefined;

  useSeo({
    title: seoTitle,
    description: seoDesc,
    keywords: seoKeywords,
    canonical: job ? `/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok/${job.id}` : "/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok",
    ogImage: seoImage,
    ogType: "article",
    structuredData: job ? {
      "@context": "https://schema.org",
      "@type": "JobPosting",
      "title": job.title,
      "description": job.description,
      "datePosted": job.createdAt ? new Date(job.createdAt).toISOString().split("T")[0] : new Date().toISOString().split("T")[0],
      "validThrough": job.deadline ? new Date(job.deadline).toISOString().split("T")[0] : undefined,
      "hiringOrganization": { "@type": "Organization", "name": job.posterName ?? "Magánszemély", "sameAs": "https://www.szakmester.hu" },
      "jobLocation": { "@type": "Place", "address": { "@type": "PostalAddress", "addressLocality": job.city, "addressRegion": job.county ?? "", "addressCountry": "HU" } },
      "occupationalCategory": categoryLabel,
      "employmentType": "CONTRACT",
      "url": `https://www.szakmester.hu/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok/${job.id}`,
    } : undefined,
  });

  if (isLoading) {
    return <div className="container mx-auto px-4 py-12 flex justify-center"><div className="animate-pulse h-96 w-full max-w-3xl bg-muted rounded-xl" /></div>;
  }

  if (!job) {
    return <div className="container mx-auto px-4 py-12 text-center text-xl font-bold">Munka nem található.</div>;
  }

  const youtubeId = (job as { youtube?: string | null }).youtube ? getYoutubeId((job as { youtube: string }).youtube) : null;
  const hasSocial = (job as { facebook?: string | null; instagram?: string | null; tiktok?: string | null; linkedin?: string | null }).facebook
    || (job as { instagram?: string | null }).instagram
    || (job as { tiktok?: string | null }).tiktok
    || (job as { linkedin?: string | null }).linkedin;

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-4xl mx-auto bg-card border shadow-lg rounded-2xl overflow-hidden">

        {/* ── Fejléc ── */}
        <div className="bg-primary p-8 text-primary-foreground">
          <Badge variant="secondary" className="bg-white/20 text-white border-none hover:bg-white/30 mb-4">{categoryLabel}</Badge>
          <h1 className="text-3xl sm:text-4xl font-extrabold mb-4">{job.title}</h1>
          <div className="flex flex-wrap items-center gap-6 text-sm font-medium text-white/80">
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5" aria-hidden />
              <span>{job.city}, {job.county} megye</span>
            </div>
            <div className="flex items-center gap-2 text-[#febb02]">
              <Clock className="w-5 h-5" aria-hidden />
              <span>Határidő: {new Date(job.deadline).toLocaleDateString("hu-HU")}</span>
            </div>
            <LikeButton targetType="job" targetId={job.id} size="sm" className="border-white/30 text-white hover:bg-white/10" />
          </div>
        </div>

        <div className="p-6 md:p-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

            {/* ── Bal: leírás + képek + videó ── */}
            <div className="md:col-span-2 space-y-8">

              {/* Leírás */}
              <div>
                <h2 className="text-2xl font-bold mb-4">Munka leírása</h2>
                <div className="prose max-w-none text-muted-foreground">
                  <p className="whitespace-pre-wrap leading-relaxed text-lg">{job.description}</p>
                </div>
                {!!jobExtra?.subcategories?.length && (
                  <div className="mt-4">
                    <h3 className="font-bold mb-2">Kapcsolódó munkatípusok</h3>
                    <div className="flex flex-wrap gap-2">{jobExtra.subcategories.map((child) => <Badge key={child.slug} variant="secondary">{child.name}</Badge>)}</div>
                  </div>
                )}
                {!!jobExtra?.workConstraints && (
                  <div className="mt-4 rounded-xl bg-amber-50 border border-amber-200 p-4">
                    <h3 className="font-bold text-amber-900 mb-1">Munkavégzési feltételek</h3>
                    <p className="whitespace-pre-wrap text-amber-900">{jobExtra.workConstraints}</p>
                  </div>
                )}
              </div>

              {/* Képek */}
              {job.images && job.images.length > 0 && (
                <div>
                  <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                    📷 Csatolt képek
                    <span className="text-sm font-normal text-muted-foreground">({job.images.length} db)</span>
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {job.images.map((img, idx) => (
                      <button key={idx} onClick={() => setLightbox(idx)} className="group relative aspect-square overflow-hidden rounded-xl border border-border hover:border-primary transition-all">
                        <img
                          src={img}
                          alt={getImageAlt("job", `${job.title} – ${idx + 1}. kép`, categoryLabel, job.city)}
                          title={`${categoryLabel} munka fotó – ${job.city} | Szakmester.hu`}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          loading="lazy"
                          onError={e => { (e.target as HTMLImageElement).parentElement!.style.display = "none"; }}
                        />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all flex items-center justify-center">
                          <span className="text-white text-2xl opacity-0 group-hover:opacity-100 transition-opacity">🔍</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* YouTube videó */}
              {youtubeId && (
                <div>
                  <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                    <Youtube className="w-5 h-5 text-red-600" />
                    Bemutató videó
                  </h3>
                  <div className="relative aspect-video rounded-2xl overflow-hidden border border-border shadow-sm">
                    <iframe
                      src={`https://www.youtube.com/embed/${youtubeId}`}
                      title="Munkahirdetés videó"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="absolute inset-0 w-full h-full"
                    />
                  </div>
                </div>
              )}

              {/* Social média */}
              {hasSocial && (
                <div>
                  <h3 className="text-xl font-bold mb-3">Közösségi média</h3>
                  <div className="flex flex-wrap gap-3">
                    {(job as { facebook?: string | null }).facebook && (
                      <a href={(job as { facebook: string }).facebook} target="_blank" rel="noreferrer"
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-700 font-semibold text-sm hover:bg-blue-100 transition-colors">
                        <Facebook className="w-4 h-4" /> Facebook
                      </a>
                    )}
                    {(job as { instagram?: string | null }).instagram && (
                      <a href={(job as { instagram: string }).instagram} target="_blank" rel="noreferrer"
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-pink-50 border border-pink-200 text-pink-700 font-semibold text-sm hover:bg-pink-100 transition-colors">
                        <Instagram className="w-4 h-4" /> Instagram
                      </a>
                    )}
                    {(job as { tiktok?: string | null }).tiktok && (
                      <a href={(job as { tiktok: string }).tiktok} target="_blank" rel="noreferrer"
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gray-100 border border-gray-300 text-gray-800 font-semibold text-sm hover:bg-gray-200 transition-colors">
                        🎵 TikTok
                      </a>
                    )}
                    {(job as { linkedin?: string | null }).linkedin && (
                      <a href={(job as { linkedin: string }).linkedin} target="_blank" rel="noreferrer"
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-50 border border-blue-300 text-blue-800 font-semibold text-sm hover:bg-blue-100 transition-colors">
                        <Linkedin className="w-4 h-4" /> LinkedIn
                      </a>
                    )}
                  </div>
                </div>
              )}

            </div>

            {/* ── Jobb: megrendelő adatai ── */}
            <div className="md:col-span-1">
              <div className="bg-secondary/30 rounded-xl p-6 border sticky top-4">
                <h3 className="font-bold text-lg mb-4">Megrendelő adatai</h3>
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="bg-background p-2 rounded-full border"><User className="w-5 h-5 text-muted-foreground" /></div>
                    <span className="selectable-contact font-medium" data-contact-field="name">{job.posterName}</span>
                  </div>
                  {job.phone && (
                    <div className="flex items-center gap-3">
                      <div className="bg-background p-2 rounded-full border"><Phone className="w-5 h-5 text-primary" /></div>
                      <a href={`tel:${job.phone.replace(/[^\d+]/g, "")}`} className="selectable-contact contact-intent font-bold text-primary hover:underline">{job.phone}</a>
                    </div>
                  )}
                  {job.email && (
                    <div className="flex items-center gap-3">
                      <div className="bg-background p-2 rounded-full border"><Mail className="w-5 h-5 text-primary" /></div>
                      <a href={`mailto:${job.email}`} className="selectable-contact contact-intent text-primary hover:underline break-all text-sm">{job.email}</a>
                    </div>
                  )}
                  {(job as { whatsappPhone?: string | null }).whatsappPhone && (
                    <div className="flex items-center gap-3">
                      <div className="bg-green-50 p-2 rounded-full border border-green-200">
                        <span className="text-lg leading-none">💬</span>
                      </div>
                      <a href={`https://wa.me/${((job as { whatsappPhone: string }).whatsappPhone).replace(/\D/g,"")}`} target="_blank" rel="noreferrer"
                        className="selectable-contact contact-intent font-bold text-green-600 hover:underline text-sm">
                        WhatsApp: {(job as { whatsappPhone: string }).whatsappPhone}
                      </a>
                    </div>
                  )}
                  {(job as { viberPhone?: string | null }).viberPhone && (
                    <div className="flex items-center gap-3">
                      <div className="bg-purple-50 p-2 rounded-full border border-purple-200">
                        <span className="text-lg leading-none">📱</span>
                      </div>
                      <a href={`viber://chat?number=${((job as { viberPhone: string }).viberPhone).replace(/\D/g,"")}`}
                        className="selectable-contact contact-intent font-bold text-purple-600 hover:underline text-sm">
                        Viber: {(job as { viberPhone: string }).viberPhone}
                      </a>
                    </div>
                  )}
                </div>
                <div className="mt-6 pt-5 border-t space-y-3">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Calendar className="w-4 h-4" />
                    <span>Kezdés: {new Date(job.startDate).toLocaleDateString("hu-HU")}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Clock className="w-4 h-4" />
                    <span>Határidő: {new Date(job.deadline).toLocaleDateString("hu-HU")}</span>
                  </div>
                  <Button className="w-full h-12 text-lg font-bold mt-2">Jelentkezem a munkára</Button>
                </div>
              </div>

              {/* SEO blokk */}
              <div className="mt-4 p-4 bg-gray-50 rounded-xl border text-xs text-gray-500">
                <p>📍 <strong>{categoryLabel}</strong> keresett – <strong>{job.city}</strong>{job.county ? `, ${job.county} megye` : ""}</p>
                <p className="mt-1">⏰ Határidő: {new Date(job.deadline).toLocaleDateString("hu-HU")}</p>
                <p className="mt-1">🔗 Forrás: <strong>Szakmester.hu Munkabörze</strong></p>
              </div>
            </div>

          </div>
        </div>
      </div>

      {lightbox !== null && job.images && (
        <ImageLightbox images={job.images} index={lightbox} onClose={() => setLightbox(null)} />
      )}
    </div>
  );
}
