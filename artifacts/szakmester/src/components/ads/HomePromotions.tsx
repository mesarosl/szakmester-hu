import { safeBannerHref, safeImageSrc } from "@/components/ads/BannerSlot";
import { useBanners } from "@/hooks/useBanners";

const dateTime = new Intl.DateTimeFormat("hu-HU", {
  year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit",
  timeZone: "Europe/Vienna",
});

export function HomePromotions() {
  const { banners, loading, error } = useBanners();
  const now = Date.now();
  const promotions = banners.filter((banner) =>
    banner.slot === "house" && banner.page === "/"
    && !!banner.startsAt && !!banner.expiresAt
    && Date.parse(banner.startsAt) <= now && Date.parse(banner.expiresAt) > now);

  return (
    <section className="bg-white px-4 py-12 md:py-16" aria-labelledby="home-promotions-title">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-[#ea580c]">A Szakmester.hu ajánlatai</p>
          <h2 id="home-promotions-title" className="mt-2 text-3xl font-black text-[#0f1f4a] md:text-4xl">Hírek és ajánlatok</h2>
        </div>
        {loading && <p className="text-slate-600" role="status">Ajánlatok betöltése…</p>}
        {!loading && error && <p className="rounded-xl bg-red-50 p-4 text-red-800" role="alert">Az ajánlatok most nem tölthetők be. Kérjük, próbálja újra később.</p>}
        {!loading && !error && promotions.length === 0 && <p className="rounded-2xl border border-slate-200 bg-slate-50 px-6 py-8 text-slate-600">Jelenleg nincs aktív ajánlatunk.</p>}
        {promotions.length > 0 && <div className="grid gap-6 md:grid-cols-2">
          {promotions.map((promotion) => {
            const media = safeImageSrc(promotion.mediaType === "video" ? promotion.videoUrl : promotion.imageUrl);
            const href = safeBannerHref(promotion.linkUrl);
            if (!media) return null;
            return (
              <article key={promotion.id} className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-50 shadow-sm" aria-label={promotion.title}>
                <div className="aspect-video w-full bg-[#0f1f4a]">
                  {promotion.mediaType === "video"
                    ? <video src={media} controls playsInline preload="metadata" className="h-full w-full object-contain" aria-label={promotion.title} />
                    : <img src={media} alt={promotion.altText || promotion.title} loading="lazy" className="h-full w-full object-cover" />}
                </div>
                <div className="p-6 md:p-8">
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