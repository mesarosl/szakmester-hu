import { safeBannerHref, safeImageSrc } from "@/components/ads/BannerSlot";
import { useBanners } from "@/hooks/useBanners";
import { useNews } from "@/hooks/useNews";

const dateTime = new Intl.DateTimeFormat("hu-HU", {
  year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit",
  timeZone: "Europe/Vienna",
});

export function HomePromotions() {
  const { banners, loading, error } = useBanners();
  const { items: newsItems, loading: newsLoading, error: newsError } = useNews();
  const now = Date.now();
  const promotions = banners.filter((banner) =>
    banner.slot === "house" && banner.page === "/"
    && !!banner.startsAt && !!banner.expiresAt
    && Date.parse(banner.startsAt) <= now && Date.parse(banner.expiresAt) > now);

  return (
    <section className="px-4 py-12 md:py-16" aria-labelledby="home-promotions-title">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-[#ea580c]">A Szakmester.hu ajánlatai</p>
          <h2 id="home-promotions-title" className="mt-2 text-3xl font-black text-[#0f1f4a] md:text-4xl">Hírek és ajánlatok</h2>
        </div>
        {(loading || newsLoading) && !newsItems.length && !promotions.length && <p className="text-slate-600" role="status">Hírek és ajánlatok betöltése…</p>}
        {newsError && <p className="mb-5 rounded-xl bg-red-50 p-4 text-red-800" role="alert">A hírek most nem tölthetők be. Kérjük, próbálja újra később.</p>}
        {!loading && error && <p className="mb-5 rounded-xl bg-red-50 p-4 text-red-800" role="alert">A bannerajánlatok most nem tölthetők be. Kérjük, próbálja újra később.</p>}
        {!loading && !newsLoading && !error && !newsError && newsItems.length === 0 && promotions.length === 0 &&
          <p className="rounded-2xl border border-slate-200 bg-slate-50 px-6 py-8 text-slate-600">Jelenleg nincs közzétett hír vagy aktív ajánlat.</p>}
        {newsItems.length > 0 && (
          <div className="mb-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {newsItems.map((item) => {
              const href = safeBannerHref(item.linkUrl);
              const label = { news: "Hír", offer: "Ajánlat", notice: "Értesítés" }[item.type];
              return (
                <article key={item.id} className="flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <span className={`w-fit rounded-full px-3 py-1 text-xs font-black uppercase tracking-wide ${item.type === "offer" ? "bg-orange-100 text-orange-700" : item.type === "notice" ? "bg-blue-100 text-blue-800" : "bg-slate-100 text-[#0f1f4a]"}`}>{label}</span>
                   {item.mediaPath && item.mediaType !== "none" && safeImageSrc(item.mediaPath) && (
                     <div className="mt-4 h-[150px] overflow-hidden rounded-xl bg-slate-100">
                       {item.mediaType === "video"
                         ? <video src={safeImageSrc(item.mediaPath) ?? undefined} controls playsInline preload="metadata" className="h-full w-full object-contain" aria-label={`Videó: ${item.title}`} />
                         : <img src={safeImageSrc(item.mediaPath) ?? undefined} alt={item.title} loading="lazy" className="h-full w-full object-cover" />}
                     </div>
                   )}
                  <h3 className="mt-4 text-xl font-black text-[#0f1f4a]">{item.title}</h3>
                  <p className="mt-3 flex-1 whitespace-pre-line break-words leading-relaxed text-slate-700">{item.body}</p>
                  {item.expiresAt && !Number.isNaN(Date.parse(item.expiresAt)) &&
                    <p className="mt-5 border-t border-slate-100 pt-3 text-xs text-slate-500">Érvényes: {dateTime.format(new Date(item.expiresAt))}-ig</p>}
                  {href && item.linkLabel && <a href={href} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex w-fit rounded-xl bg-[#f97316] px-4 py-2 font-bold text-white hover:bg-[#dc5e0a]">{item.linkLabel} →</a>}
                </article>
              );
            })}
          </div>
        )}
        {promotions.length > 0 && <div className="grid gap-6 md:grid-cols-2">
          {promotions.map((promotion) => {
            const media = safeImageSrc(promotion.mediaType === "video" ? promotion.videoUrl : promotion.imageUrl);
            const href = safeBannerHref(promotion.linkUrl);
            if (!media) return null;
            return (
              <article key={promotion.id} className="min-w-0" aria-label={promotion.title} itemScope itemType="https://schema.org/Advertisement">
                <meta itemProp="name" content={promotion.metaTitle || promotion.title} />
                <meta itemProp="headline" content={promotion.metaTitle || promotion.title} />
                {promotion.metaDescription && <meta itemProp="description" content={promotion.metaDescription} />}
                {promotion.metaKeywords && <meta itemProp="keywords" content={promotion.metaKeywords} />}
                <div className="aspect-video w-full">
                  {promotion.mediaType === "video"
                    ? <video src={media} controls playsInline preload="metadata" className="h-full w-full object-contain" aria-label={promotion.title} />
                    : <img src={media} alt={promotion.altText || promotion.title} loading="lazy" itemProp="image" className="h-full w-full object-cover" />}
                </div>
                <div className="py-5">
                  <h3 className="text-2xl font-black text-[#0f1f4a]">{promotion.title}</h3>
                  <p className="mt-3 whitespace-pre-line leading-relaxed text-slate-700">{promotion.body}</p>
                  <p className="mt-6 border-t border-slate-200 pt-4 text-sm font-semibold text-slate-600">
                    Érvényes: <time dateTime={promotion.startsAt}>{dateTime.format(new Date(promotion.startsAt))}</time>
                    {" – "}<time dateTime={promotion.expiresAt}>{dateTime.format(new Date(promotion.expiresAt))}</time>
                  </p>
                  {href && <a href={href} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex rounded-xl bg-[#f97316] px-5 py-3 font-bold text-white hover:bg-[#dc5e0a]">Részletek →</a>}
                </div>
              </article>
            );
          })}
        </div>}
      </div>
    </section>
  );
}