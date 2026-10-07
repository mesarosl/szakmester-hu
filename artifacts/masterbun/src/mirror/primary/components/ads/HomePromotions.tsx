import { Link } from "wouter";
import { safeBannerHref, safeImageSrc } from "@/mirror/primary/components/ads/BannerSlot";
import { useBanners } from "@/mirror/primary/hooks/useBanners";
import { useNews } from "@/mirror/primary/hooks/useNews";
import { CATEGORY_BASE_PATH } from "@/mirror/primary/lib/category-paths";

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
  const isEmpty = !loading && !newsLoading && !error && !newsError && newsItems.length === 0 && promotions.length === 0;

  return (
    <section className="promotions-editorial" aria-labelledby="home-promotions-title">
      <div className="editorial-shell">
        <div className="promotions-editorial__heading">
          <div>
            <span className="editorial-kicker">A Szakmester.hu felülete</span>
            <h2 id="home-promotions-title">Hírek és ajánlatok</h2>
          </div>
          <p>Itt kapnak helyet az aktuális hírek és a saját ajánlatok. Addig is a szakmák és a tájékoztatók segítenek eligazodni.</p>
        </div>
        {(loading || newsLoading) && !newsItems.length && !promotions.length && (
          <div className="promotions-skeleton" role="status" aria-label="Hírek és ajánlatok betöltése"><span /><span /></div>
        )}
        {newsError && <p className="promotions-error" role="alert">A hírek most nem tölthetők be. Kérjük, próbálja újra később.</p>}
        {!loading && error && <p className="promotions-error" role="alert">A bannerajánlatok most nem tölthetők be. Kérjük, próbálja újra később.</p>}
        {isEmpty && (
          <div className="promotions-empty" data-testid="status-home-promotions-empty">
            <div className="promotions-empty__image">
              <img src={`${import.meta.env.BASE_URL}images/hero-carpenter.jpg`} alt="Asztalos munkáját végzi egy műhelyben – illusztráció" loading="lazy" />
            </div>
            <div className="promotions-empty__body">
              <span className="editorial-kicker">Jó helyen jár</span>
              <h3>Az eligazodás nem várhat a hirdetésekre.</h3>
              <p>Ismerje meg a szakmákat, nézzen körül a térképen, és tájékozódjon arról, hogyan működik az oldal. A kereséshez vezető első lépés sokszor egy jó kérdés.</p>
              <div className="promotions-empty__actions">
                <Link href={CATEGORY_BASE_PATH} className="editorial-link" data-testid="link-promotions-categories">Szakmák böngészése <span aria-hidden="true">↗</span></Link>
                <Link href="/rolunk" className="editorial-link" data-testid="link-promotions-about">Rólunk <span aria-hidden="true">↗</span></Link>
              </div>
              <span className="promotions-empty__status">Jelenleg nincs közzétett hír vagy aktív ajánlat.</span>
            </div>
          </div>
        )}
        {newsItems.length > 0 && (
          <div className="promotions-list">
            {newsItems.map((item) => {
              const href = safeBannerHref(item.linkUrl);
              const media = item.mediaPath && item.mediaType !== "none" ? safeImageSrc(item.mediaPath) : null;
              const label = { news: "Hír", offer: "Ajánlat", notice: "Értesítés" }[item.type];
              return (
                <article key={item.id} data-testid={`card-home-news-${item.id}`}>
                  <span className="promotions-pill">{label}</span>
                  {media && <div className="mt-4">
                    {item.mediaType === "video"
                      ? <video src={media} controls playsInline preload="metadata" aria-label={`Videó: ${item.title}`} />
                      : <img src={media} alt={item.title} loading="lazy" />}
                  </div>}
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                  {item.expiresAt && !Number.isNaN(Date.parse(item.expiresAt)) && <p className="mt-5 border-t border-[#dcdedb] pt-3 text-xs">Érvényes: {dateTime.format(new Date(item.expiresAt))}-ig</p>}
                  {href && item.linkLabel && <a href={href} target="_blank" rel="noopener noreferrer" data-testid={`link-home-news-${item.id}`}>{item.linkLabel} ↗</a>}
                </article>
              );
            })}
          </div>
        )}
        {promotions.length > 0 && <div className="promotions-list">
          {promotions.map((promotion) => {
            const media = safeImageSrc(promotion.mediaType === "video" ? promotion.videoUrl : promotion.imageUrl);
            const href = safeBannerHref(promotion.linkUrl);
            if (!media) return null;
            return (
              <article key={promotion.id} aria-label={promotion.title} itemScope itemType="https://schema.org/Advertisement" data-testid={`card-house-promotion-${promotion.id}`}>
                <meta itemProp="name" content={promotion.metaTitle || promotion.title} />
                <meta itemProp="headline" content={promotion.metaTitle || promotion.title} />
                {promotion.metaDescription && <meta itemProp="description" content={promotion.metaDescription} />}
                {promotion.metaKeywords && <meta itemProp="keywords" content={promotion.metaKeywords} />}
                {promotion.mediaType === "video"
                  ? <video src={media} controls playsInline preload="metadata" aria-label={promotion.title} />
                  : <img src={media} alt={promotion.altText || promotion.title} loading="lazy" itemProp="image" />}
                <h3>{promotion.title}</h3>
                <p>{promotion.body}</p>
                <p className="mt-5 border-t border-[#dcdedb] pt-3 text-xs">Érvényes: <time dateTime={promotion.startsAt}>{dateTime.format(new Date(promotion.startsAt))}</time>{" – "}<time dateTime={promotion.expiresAt}>{dateTime.format(new Date(promotion.expiresAt))}</time></p>
                {href && <a href={href} target="_blank" rel="noopener noreferrer" data-testid={`link-house-promotion-${promotion.id}`}>Részletek ↗</a>}
              </article>
            );
          })}
        </div>}
      </div>
    </section>
  );
}