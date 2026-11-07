import { useEffect, useState, type ReactNode } from "react";
import { useLocation } from "wouter";
import { bannerMatchesPage, currentBannerRoute, refreshBanners, useBanners, type BannerSlotName, type PublicBanner } from "@/hooks/useBanners";

/** Only explicit web/mail protocols and local paths may become clickable destinations. */
export function safeBannerHref(input: string): string | null {
  const value = input.trim();
  if (!value || /[\u0000-\u001f\u007f]/.test(value)) return null;
  if (value.startsWith("/") && !value.startsWith("//") && !value.startsWith("/\\")) {
    const destination = value.replace(/^\/#\/?/, "/").split("#")[0];
    const route = destination.startsWith("/") ? destination : `/${destination}`;
    return `${window.location.origin}${import.meta.env.BASE_URL}#${route}`;
  }
  try {
    const url = new URL(value);
    if (!["https:", "http:", "mailto:"].includes(url.protocol)) return null;
    if (url.protocol === "mailto:") return url.href;
    if ([window.location.hostname, "szakmester.hu", "www.szakmester.hu"].includes(url.hostname)) {
      const route = url.hash.startsWith("#/") ? url.hash.slice(1) : url.pathname;
      return `${window.location.origin}${import.meta.env.BASE_URL}#${route}${url.search}`;
    }
    return url.href;
  } catch {
    return null;
  }
}

export function safeImageSrc(input: string): string | null {
  const value = input.trim();
  if (!value || /[\u0000-\u001f\u007f]/.test(value) || value.startsWith("//")) return null;
  try {
    // PHP stores /images/banners/... from the production root. In a prefixed
    // Vite preview those same images belong beneath the artifact's BASE_URL.
    const path = value.startsWith("/") ? `${import.meta.env.BASE_URL}${value.slice(1)}` : value;
    const url = new URL(path, `${window.location.origin}${import.meta.env.BASE_URL}`);
    return ["http:", "https:"].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

const inlinePattern = /(\[([^\]\n]+)\]\(([^)\s]+)\)|\*\*([^*\n]+)\*\*|__([^_\n]+)__|==([^=\n]+)==|_([^_\n]+)_)/g;
function inline(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let cursor = 0;
  for (const match of text.matchAll(inlinePattern)) {
    const position = match.index ?? 0;
    if (position > cursor) nodes.push(text.slice(cursor, position));
    if (match[2]) {
      const href = safeBannerHref(match[3]);
      nodes.push(href
        ? <a key={position} href={href} target="_blank" rel="noopener noreferrer" data-testid={`link-banner-inline-${position}`}>{match[2]}</a>
        : match[2]);
    } else if (match[4]) nodes.push(<strong key={position}>{match[4]}</strong>);
    else if (match[5]) nodes.push(<u key={position}>{match[5]}</u>);
    else if (match[6]) nodes.push(<mark key={position}>{match[6]}</mark>);
    else if (match[7]) nodes.push(<em key={position}>{match[7]}</em>);
    cursor = position + match[0].length;
  }
  if (cursor < text.length) nodes.push(text.slice(cursor));
  return nodes;
}

/** Small, deliberately non-HTML markdown subset. Server text is always rendered as React text. */
function BannerBody({ text }: { text: string }) {
  const blocks: ReactNode[] = [];
  let bullets: string[] = [];
  let numbers: { number: number; text: string }[] = [];
  const flushBullets = () => {
    if (!bullets.length) return;
    blocks.push(<ul key={`list-${blocks.length}`}>{bullets.map((bullet, index) => <li key={index}>{inline(bullet)}</li>)}</ul>);
    bullets = [];
  };
  const flushNumbers = () => {
    if (!numbers.length) return;
    blocks.push(<ol key={`list-${blocks.length}`} start={numbers[0].number}>{numbers.map((item, index) => <li key={index}>{inline(item.text)}</li>)}</ol>);
    numbers = [];
  };
  text.split(/\r?\n/).forEach((line) => {
    const numbered = line.match(/^\s*(\d+)\.\s+(.+)$/);
    if (/^\s*-\s+/.test(line)) {
      flushNumbers();
      bullets.push(line.replace(/^\s*-\s+/, ""));
    } else if (numbered) {
      flushBullets();
      numbers.push({ number: Number(numbered[1]), text: numbered[2] });
    } else {
      flushBullets();
      flushNumbers();
      const heading = line.match(/^\s*##\s+(.+)$/);
      if (heading) blocks.push(<h3 key={`heading-${blocks.length}`}>{inline(heading[1])}</h3>);
      else if (line.trim()) blocks.push(<p key={`p-${blocks.length}`}>{inline(line)}</p>);
    }
  });
  flushBullets();
  flushNumbers();
  return <div className="banner-card__body">{blocks}</div>;
}

const formats = new Set(["leaderboard", "billboard", "sidebar", "mobile", "interstitial"]);
const sizeFormats: Record<string, string> = {
  "728x90": "leaderboard", "970x90": "leaderboard",
  "970x250": "billboard", "300x250": "sidebar", "300x600": "sidebar",
  "320x50": "mobile", "320x100": "mobile", "336x280": "interstitial",
};
export function BannerCard({ banner, compact = false }: { banner: PublicBanner; compact?: boolean }) {
  const format = formats.has(banner.placement) ? banner.placement : (sizeFormats[banner.placement] || "leaderboard");
  const destination = safeBannerHref(banner.linkUrl);
  const image = safeImageSrc(banner.imageUrl);
  const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(banner.contactEmail.trim()) ? safeBannerHref(`mailto:${banner.contactEmail.trim()}`) : null;
  if (!image && !banner.title && !banner.body) return null;
  const label = banner.metaTitle || banner.title || banner.name || "Hirdetés";
  return (
    <article className={`banner-card banner-card--${format}${compact ? " banner-card--in-grid" : ""}`} aria-label={`Hirdetés: ${label}`} itemScope itemType="https://schema.org/Advertisement" data-testid={`card-banner-${banner.id}`}>
      <meta itemProp="headline" content={banner.metaTitle || banner.title || banner.name} />
      {banner.metaDescription && <meta itemProp="description" content={banner.metaDescription} />}
      {banner.metaKeywords && <meta itemProp="keywords" content={banner.metaKeywords} />}
      {destination && <a className="banner-card__surface-link" href={destination} target="_blank" rel="noopener noreferrer" aria-label={`${label} – hirdetés megnyitása új lapon`} />}
      {image && (destination
        ? <a className="banner-card__image-link" href={destination} target="_blank" rel="noopener noreferrer" aria-label={`${label} – megnyitás új lapon`} data-testid={`link-banner-image-${banner.id}`}><img className="banner-card__image" src={image} alt={banner.altText || banner.title || banner.name || "Hirdetés képe"} loading="lazy" itemProp="image" /></a>
        : <img className="banner-card__image" src={image} alt={banner.altText || banner.title || banner.name || "Hirdetés képe"} loading="lazy" itemProp="image" />)}
      {(banner.title || banner.body || destination || email) && <div className="banner-card__content">
        <p className="banner-card__eyebrow">Hirdetés</p>
        {banner.title && <h2 className="banner-card__title" itemProp="name">{banner.title}</h2>}
        {banner.body && <BannerBody text={banner.body} />}
        {(destination || email) && <div className="banner-card__actions">
          {destination && <a className="banner-card__cta" href={destination} target="_blank" rel="noopener noreferrer" data-testid={`link-banner-cta-${banner.id}`}>Részletek megtekintése <span aria-hidden="true"> ↗</span></a>}
          {email && <a className="banner-card__email" href={email} target="_blank" rel="noopener noreferrer" data-testid={`link-banner-email-${banner.id}`}>Kapcsolat e-mailben</a>}
        </div>}
      </div>}
    </article>
  );
}

export function BannerSlot({ slot }: { slot: BannerSlotName }) {
  const { banners, loading, error } = useBanners();
  useLocation();
  const route = currentBannerRoute();
  const matching = banners.filter((banner) => banner.slot === slot && bannerMatchesPage(banner.page, route));
  if (slot === "top" && error) return <div className="banner-region"><p role="alert" className="banner-error" data-testid="status-banner-error">{error}<button type="button" onClick={() => void refreshBanners()} data-testid="button-retry-banners">Újrapróbálás</button></p></div>;
  if (loading || !matching.length) return null;
  return (
    <aside className={`banner-region banner-region--${slot}`} aria-label={`Hirdetési felület – ${slot}`} data-testid={`region-banners-${slot}`}>
      <div className="banner-region__list">
        {matching.map((banner) => <BannerCard key={banner.id} banner={banner} />)}
      </div>
    </aside>
  );
}

/** One card-sized advert after each seven real results; no adverts in an empty list. */
export function useListingBanners() {
  const { banners } = useBanners();
  useLocation();
  const route = currentBannerRoute();
  const matching = (slot: BannerSlotName) =>
    banners.filter((banner) => banner.slot === slot && bannerMatchesPage(banner.page, route));
  return {
    inline: matching("inline"),
    // Older "top" inventory is kept visible, but no longer interrupts the header.
    middle: [...matching("middle"), ...matching("top")],
    bottom: matching("bottom"),
  };
}

export function ListingAd({ banner, compact = false }: { banner: PublicBanner; compact?: boolean }) {
  return <aside className={compact ? "listing-ad listing-ad--compact" : "listing-ad listing-ad--wide"} aria-label="Reklám"><BannerCard banner={banner} compact={compact} /></aside>;
}

export function ListingAdsAfter({ index, total, ads }: { index: number; total: number; ads: ReturnType<typeof useListingBanners> }) {
  const shown = index + 1;
  return <>
    {shown % 7 === 0 && ads.inline.length > 0 && <ListingAd compact banner={ads.inline[(shown / 7 - 1) % ads.inline.length]} />}
    {shown === Math.ceil(total / 2) && ads.middle.map((banner) => <ListingAd key={`middle-${banner.id}`} banner={banner} />)}
    {shown === total && ads.bottom.map((banner) => <ListingAd key={`bottom-${banner.id}`} banner={banner} />)}
  </>;
}

export function BannerOutsideListings({ slot }: { slot: "top" | "middle" | "bottom" }) {
  useLocation();
  const route = currentBannerRoute();
  if ((slot === "top" && route === "/") || ["/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester", "/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok", "/allasborze-allashirdetesek-allas-kereses"].includes(route)) return null;
  return <BannerSlot slot={slot} />;
}

/** Home and contact own an in-content middle slot; every other route receives one here. */
export function MiddleBannerFallback() {
  useLocation();
  const [hash, setHash] = useState(() => window.location.hash);
  useEffect(() => {
    const update = () => setHash(window.location.hash);
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  void hash;
  return ["/", "/kontakt", "/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester", "/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok", "/allasborze-allashirdetesek-allas-kereses"].includes(currentBannerRoute()) ? null : <BannerSlot slot="middle" />;
}