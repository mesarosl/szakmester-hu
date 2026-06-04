import { Helmet } from "react-helmet-async";

interface SEOHeadProps {
  title: string;
  description: string;
  keywords?: string;
  ogImage?: string;
  ogImageAlt?: string;
  ogType?: string;
  canonical?: string;
  jsonLd?: object;
  noindex?: boolean;
}

export function SEOHead({
  title,
  description,
  keywords,
  ogImage = "/opengraph.jpg",
  ogImageAlt,
  ogType = "website",
  canonical,
  jsonLd,
  noindex = false,
}: SEOHeadProps) {
  const fullTitle = title.includes("fagyi.com") ? title : `${title} | fagyi.com`;
  const siteUrl = "https://fagyi.com";
  const canonicalUrl = canonical ? `${siteUrl}${canonical}` : siteUrl;
  const resolvedOgImage = ogImage.startsWith("http") ? ogImage : `${siteUrl}${ogImage}`;
  const resolvedOgImageAlt = ogImageAlt ?? fullTitle;
  const robotsContent = noindex
    ? "noindex, follow"
    : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";

  return (
    <Helmet>
      <html lang="hu" />
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      {keywords && <meta name="keywords" content={keywords} />}
      <meta name="robots" content={robotsContent} />
      <meta http-equiv="content-language" content="hu" />
      <meta name="language" content="Hungarian" />
      <meta name="author" content="fagyi.com" />
      <meta name="copyright" content="fagyi.com" />
      <meta name="geo.region" content="HU" />
      <meta name="geo.placename" content="Budapest" />
      <meta name="geo.country" content="Hungary" />
      <link rel="canonical" href={canonicalUrl} />
      <link rel="alternate" hrefLang="hu" href={canonicalUrl} />
      <link rel="alternate" hrefLang="x-default" href={canonicalUrl} />

      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content={ogType} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:image" content={resolvedOgImage} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={resolvedOgImageAlt} />
      <meta property="og:locale" content="hu_HU" />
      <meta property="og:site_name" content="fagyi.com" />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={resolvedOgImage} />
      <meta name="twitter:image:alt" content={resolvedOgImageAlt} />

      {jsonLd && (
        <script type="application/ld+json">
          {JSON.stringify(jsonLd)}
        </script>
      )}
    </Helmet>
  );
}
