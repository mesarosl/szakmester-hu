import { useCallback, useEffect, useState } from "react";
import { Link } from "wouter";
import { countryPath } from "@/lib/country-routes";

type HomeBanner = {
  id: string | number;
  slot: string;
  page: string;
  title: string;
  body: string;
  mediaType: "none" | "image" | "video";
  imageUrl: string;
  videoUrl: string;
  altText: string;
  linkUrl: string;
  linkLabel: string;
  startsAt: string;
  expiresAt: string;
};

type FeedState = {
  banners: HomeBanner[];
  loading: boolean;
  error: string | null;
};

const endpoint = `${import.meta.env.BASE_URL}api/banners.php`;
const dateTime = new Intl.DateTimeFormat("de-AT", {
  year: "numeric",
  month: "long",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Vienna",
});

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function validUrl(value: string, image = false): string | null {
  if (!value || value.startsWith("//") || /[\u0000-\u001f\u007f]/.test(value)) return null;
  try {
    const url = new URL(value, window.location.origin + "/");
    if (!["http:", "https:"].includes(url.protocol)) return null;
    if (image) return url.href;
    return url.href;
  } catch {
    return null;
  }
}

function parseBanners(payload: unknown): HomeBanner[] {
  if (!Array.isArray(payload)) throw new Error("Der Anzeigen-Feed hat kein gültiges Format geliefert.");
  const now = Date.now();
  return payload.flatMap((entry): HomeBanner[] => {
    if (!entry || typeof entry !== "object") return [];
    const row = entry as Record<string, unknown>;
    if ((typeof row.id !== "string" && typeof row.id !== "number") || row.slot !== "house") return [];
    const page = text(row.page) || "*";
    if (page !== "/" && page !== "*") return [];
    const startsAt = text(row.startsAt);
    const expiresAt = text(row.expiresAt);
    if (startsAt && (!Number.isFinite(Date.parse(startsAt)) || Date.parse(startsAt) > now)) return [];
    if (expiresAt && (!Number.isFinite(Date.parse(expiresAt)) || Date.parse(expiresAt) <= now)) return [];
    return [{
      id: row.id,
      slot: "house",
      page,
      title: text(row.title),
      body: text(row.body),
      mediaType: row.mediaType === "video" ? "video" : row.mediaType === "image" ? "image" : "none",
      imageUrl: text(row.imageUrl),
      videoUrl: text(row.videoUrl),
      altText: text(row.altText),
      linkUrl: text(row.linkUrl),
      linkLabel: text(row.linkLabel) || text(row.studioCta),
      startsAt,
      expiresAt,
    }];
  });
}

export function HomePromotions() {
  const [state, setState] = useState<FeedState>({ banners: [], loading: true, error: null });
  const [refreshKey, setRefreshKey] = useState(0);
  const retry = useCallback(() => setRefreshKey((key) => key + 1), []);

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (active) setState((current) => ({ ...current, loading: true, error: null }));
      try {
        const response = await fetch(endpoint, {
          cache: "no-store",
          credentials: "include",
          headers: { Accept: "application/json" },
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const banners = parseBanners(await response.json());
        if (active) setState({ banners, loading: false, error: null });
      } catch (cause) {
        if (active) setState({
          banners: [],
          loading: false,
          error: cause instanceof Error ? cause.message : "Der Anzeigen-Feed ist derzeit nicht erreichbar.",
        });
      }
    };
    void load();
    const timer = window.setInterval(() => { void load(); }, 60_000);
    window.addEventListener("focus", load);
    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener("focus", load);
    };
  }, [refreshKey]);

  return (
    <section className="promotions-editorial" aria-labelledby="at-home-promotions-title">
      <div className="editorial-shell">
        <div className="promotions-editorial__heading">
          <div>
            <span className="editorial-kicker">Fachmeister Österreich</span>
            <h2 id="at-home-promotions-title">Angebote und Hinweise</h2>
          </div>
          <p>Hier erscheinen veröffentlichte Aktions- und Hinweisbanner aus dem bestehenden Anzeigenservice.</p>
        </div>
        {state.loading && state.banners.length === 0 && (
          <div className="promotions-skeleton" role="status" aria-label="Angebote werden geladen"><span /><span /></div>
        )}
        {state.error && (
          <div className="promotions-error" role="alert">
            <p>Die Angebote konnten nicht geladen werden.</p>
            <button type="button" onClick={retry}>Erneut versuchen</button>
          </div>
        )}
        {!state.loading && !state.error && state.banners.length === 0 && (
          <div className="promotions-empty" data-testid="status-at-home-promotions-empty">
            <div className="promotions-empty__image">
              <img src={`${import.meta.env.BASE_URL}images/country-hero-carpenter.jpg`} alt="Tischlerarbeit in einer Werkstatt – Illustration" loading="lazy" />
            </div>
            <div className="promotions-empty__body">
              <span className="editorial-kicker">Gut orientiert</span>
              <h3>Gewerke und Regionen entdecken.</h3>
              <p>Stöbern Sie im österreichischen Gewerke-Katalog und informieren Sie sich über die Fachmeister-Plattform.</p>
              <div className="promotions-empty__actions">
                <Link href={countryPath("at", "/gewerke")} className="editorial-link" data-testid="link-at-promotions-categories">Gewerke ansehen <span aria-hidden="true">↗</span></Link>
                <Link href={countryPath("at", "/ueber-uns")} className="editorial-link" data-testid="link-at-promotions-about">Über Fachmeister <span aria-hidden="true">↗</span></Link>
              </div>
              <span className="promotions-empty__status">Derzeit ist kein aktives Fachmeister-Angebot veröffentlicht.</span>
            </div>
          </div>
        )}
        {state.banners.length > 0 && (
          <div className="promotions-list">
            {state.banners.map((banner) => {
              const media = validUrl(banner.mediaType === "video" ? banner.videoUrl : banner.imageUrl, true);
              const href = validUrl(banner.linkUrl);
              return (
                <article key={banner.id} data-testid={`card-at-home-promotion-${banner.id}`}>
                  <span className="promotions-pill">Angebot</span>
                  {media && banner.mediaType !== "none" && (
                    <div className="mt-4">
                      {banner.mediaType === "video"
                        ? <video src={media} controls playsInline preload="none" aria-label={banner.title || "Angebotsvideo"} />
                        : <img src={media} alt={banner.altText || banner.title} loading="lazy" />}
                    </div>
                  )}
                  <h3>{banner.title || "Angebot von Fachmeister"}</h3>
                  {banner.body && <p>{banner.body}</p>}
                  {banner.expiresAt && Number.isFinite(Date.parse(banner.expiresAt)) && (
                    <p className="promotions-expires">Gültig bis <time dateTime={banner.expiresAt}>{dateTime.format(new Date(banner.expiresAt))}</time></p>
                  )}
                  {href && <a href={href} target="_blank" rel="noopener noreferrer">Details ansehen ↗</a>}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
