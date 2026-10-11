/* Keep legacy public presentation assets inside their artifact in preview.
   Production root-based Loopia entries remain completely unchanged. */
export function countryPreviewAssets() {
  let prefix = "/";
  let serving = false;
  return {
    name: "country-public-preview-assets",
    configResolved(config) {
      serving = config.command === "serve";
      prefix = config.base.endsWith("/") ? config.base : `${config.base}/`;
    },
    transformIndexHtml: {
      order: "pre",
      handler(html) {
        if (!serving || prefix === "/") return html;
        return html.replace(
          /(<(?:script|link|img)\b[^>]*?\b(?:src|href)\s*=\s*)(["'])\/((?:(?:js|css|images|fonts|flags|icons)\/|favicon|apple-touch-icon|site\.webmanifest)[^"'<>]*)(\2)/gi,
          (_all, attribute, quote, asset) => `${attribute}${quote}${prefix}${asset}${quote}`,
        );
      },
    },
  };
}
