const { marketing, cleanText, pause } = require("./copy.cjs");
const version = "public-code-gate-final-20261008";
const scriptName = "js/public-launch-v1.js";
const cssName = "css/public-launch-v1.css";
function escape(value) { return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); }
// The real site already owns navigation. SEO must not add another visible menu.
function stripCrawlNavigation(source) {
  return source.replace(/<nav\b[^>]*\bdata-public-crawl-navigation\s*=\s*["']true["'][^>]*>[\s\S]*?<\/nav>/gi, "");
}
function html(source, lang = "hu", prefixOverride = null) {
  let result = stripCrawlNavigation(source);
  // Remove the obsolete owned notice, without converting it into a second menu.
  result = result.replace(/<aside\b[^>]*data-public-launch-notice="true"[^>]*>[\s\S]*?<\/aside>/gi, "");
  result = result.replace(/<meta\b[^>]*(?:name="description"|property="og:description"|name="twitter:description")[^>]*>/gi,
    tag => tag.replace(/content="([^"]*)"/, (original, value) => {
      const cleaned = cleanText(value, lang);
      return cleaned === value ? original : 'content="' + escape(cleaned) + '"';
    }));
  result = result.replace(/<title>([\s\S]*?)<\/title>/i, (_, title) => "<title>" + cleanText(title, lang) + "</title>");
  // Reuse the deployed base prefix, including nested static entries.
  const loader = result.match(/<script\b[^>]*src=["']([^"']*?)js\/(?:job-seeker-toolkit-v1|brand-compat-v1|information-hub-live-v1)\.js[^"']*["']/i);
  const prefix = prefixOverride !== null ? prefixOverride : loader ? loader[1] : result.includes('"/assets/') || result.includes('src="/js/') ? "/" : "./";
  const old = new RegExp('((?:js/public-launch-v1\\.js|css/public-launch-v1\\.css))(?:\\?[^"\\x27<> ]*)?', "g");
  result = result.replace(old, "$1?v=" + version);
  if (prefixOverride !== null) result = result.replace(/(?:href|src)=["'][^"']*(js\/public-launch-v1\.js|css\/public-launch-v1\.css)[^"']*["']/g,
    (match, file) => (file.startsWith("js/") ? 'src="' : 'href="') + prefix + file + "?v=" + version + '"');
  if (!result.includes(scriptName)) {
    result = result.replace(/<\/head>/i, `<link rel="stylesheet" href="${prefix}${cssName}?v=${version}">\n<script defer src="${prefix}${scriptName}?v=${version}"></script>\n</head>`);
  }
  return result;
}
function build(source) {
  return source.replace("__PUBLIC_LAUNCH_COPY__", JSON.stringify(marketing).replace(/</g, "\\u003c"))
    .replace("__PUBLIC_LAUNCH_PAUSE__", pause.toString())
    .replace("__PUBLIC_LAUNCH_CLEAN__", cleanText.toString());
}
function accountGate(source) {
  if (source.includes("require_once __DIR__ . '/registration-access-gate.php';")) return source;
  const hook = "\nrequire_once __DIR__ . '/registration-access-gate.php';\n";
  if (/declare\s*\(\s*strict_types\s*=\s*1\s*\)\s*;/.test(source))
    return source.replace(/declare\s*\(\s*strict_types\s*=\s*1\s*\)\s*;/, match => match + hook);
  if (!source.startsWith("<?php")) throw Error("Unrecognized PHP entry");
  return source.replace("<?php", "<?php" + hook);
}
function registrationPageGate(source) {
  if (source.includes("require_once __DIR__ . '/php/registration-page-gate.php';")) return html(source);
  if (!source.startsWith("<?php")) throw Error("Unrecognized registration page");
  return html(source.replace("<?php", "<?php\nrequire_once __DIR__ . '/php/registration-page-gate.php';\n"));
}
module.exports = { html, build, accountGate, registrationPageGate, stripCrawlNavigation, version, scriptName, cssName };
