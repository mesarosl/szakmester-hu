import { useEffect } from "react";

interface SeoProps {
  title: string;
  description: string;
  keywords?: string;
  canonical?: string;
  ogImage?: string;
  ogType?: string;
  ogLocale?: string;
  noindex?: boolean;
  structuredData?: object;
}

function setMeta(name: string, content: string, prop = false) {
  const attr = prop ? "property" : "name";
  let el = document.querySelector(`meta[${attr}="${name}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function setLink(rel: string, href: string) {
  let el = document.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", rel);
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

function setJsonLd(id: string, data: object) {
  let el = document.querySelector(`script[data-seo-id="${id}"]`) as HTMLScriptElement | null;
  if (!el) {
    el = document.createElement("script");
    el.type = "application/ld+json";
    el.setAttribute("data-seo-id", id);
    document.head.appendChild(el);
  }
  el.textContent = JSON.stringify(data);
}

const BASE_URL = "https://www.mojmajstor.eu";
const DEFAULT_OG_IMAGE = `${BASE_URL}/og-image.jpg`;
const HOMEPAGE_ALTERNATES = [
  ["hu-HU", "https://www.szakmester.hu/"],
  ["de-DE", "https://www.fachmeister.eu/"],
  ["de-AT", "https://www.fachmeister.eu/"],
  ["hr-HR", "https://www.mojmajstor.eu/"],
] as const;

function clearAlternateLinks() {
  document.querySelectorAll('link[rel="alternate"][hreflang]').forEach((el) => el.remove());
}

function syncHomepageAlternates() {
  clearAlternateLinks();
  const hash = window.location.hash;
  const isUnparameterizedHomepage =
    window.location.pathname === "/" &&
    !window.location.search &&
    (!hash || hash === "#/");
  if (isUnparameterizedHomepage) {
    HOMEPAGE_ALTERNATES.forEach(([language, href]) => {
      const link = document.createElement("link");
      link.rel = "alternate";
      link.hreflang = language;
      link.href = href;
      link.dataset.seoHreflang = "true";
      document.head.appendChild(link);
    });
  }
}

export function useSeo({
  title,
  description,
  keywords,
  canonical,
  ogImage,
  ogType = "website",
  ogLocale = "hr_HR",
  noindex = false,
  structuredData,
}: SeoProps) {
  useEffect(() => {
    const fullTitle = title.includes("MOJMAJSTOR")
      ? title
      : `${title} | MOJMAJSTOR.EU`;
    document.title = fullTitle;

    setMeta("description", description);
    setMeta("robots", noindex ? "noindex, nofollow" : "index, follow");
    if (keywords) setMeta("keywords", keywords);
    else document.querySelector('meta[name="keywords"]')?.remove();
    setMeta("og:site_name", "MojMajstor.eu", true);
    setMeta("og:locale", ogLocale, true);

    const url = canonical
      ? `${BASE_URL}${canonical}`
      : `${BASE_URL}${window.location.pathname}`;

    setLink("canonical", url);
    const refreshAlternateLinks = () => syncHomepageAlternates();
    refreshAlternateLinks();
    window.addEventListener("hashchange", refreshAlternateLinks);
    window.addEventListener("popstate", refreshAlternateLinks);

    setMeta("og:type", ogType, true);
    setMeta("og:title", fullTitle, true);
    setMeta("og:description", description, true);
    setMeta("og:url", url, true);
    setMeta("og:image", ogImage || DEFAULT_OG_IMAGE, true);
    setMeta("twitter:card", "summary_large_image");
    setMeta("twitter:title", fullTitle);
    setMeta("twitter:description", description);
    setMeta("twitter:image", ogImage || DEFAULT_OG_IMAGE);
    setMeta("twitter:site", "@szakmesterhu");

    if (structuredData) {
      setJsonLd("page", structuredData);
    }
    return () => {
      window.removeEventListener("hashchange", refreshAlternateLinks);
      window.removeEventListener("popstate", refreshAlternateLinks);
      document.querySelectorAll('link[data-seo-hreflang="true"]').forEach((el) => el.remove());
    };
  }, [title, description, keywords, canonical, ogImage, ogType, ogLocale, noindex, structuredData]);
}
