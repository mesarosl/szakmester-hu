"use strict";
const OLD_PAUSE_NOTICE = "A nyilvános hirdetések és regisztrációk átmenetileg szünetelnek.";
const CURRENT_REGISTRATION_NOTICE = "Novemberben kezdünk. E-mailes regisztráció már elérhető; a nyilvános profilokhoz és hirdetésekhez külön jóváhagyás szükséges.";
function repairPhp(source) {
  const start = source.indexOf("if (!file_exists($htmlFile)) {");
  const end = source.indexOf("\n$html = file_get_contents($htmlFile);", start);
  if (start < 0 || end < start || !source.slice(start, end).includes("exit;")) {
    throw new Error("Unrecognised live entry boundary");
  }
  const fallback = `if (!file_exists($htmlFile)) {
  header('HTTP/1.1 503 Service Unavailable');
  header('Content-Type: text/html; charset=UTF-8');
  header('Cache-Control: no-store');
  echo '<!DOCTYPE html><html lang="hu"><head><meta charset="UTF-8"><title>Szakmester.hu – átmeneti hiba</title></head><body><h1>Az oldal átmenetileg nem érhető el.</h1><p>Kérjük, próbálja újra később.</p><p>Telefon: +36 30 654 7123</p></body></html>';
  exit;
}
`;
  let result = source.slice(0, start) + fallback + source.slice(end);
  // The first old category/city fallback was immediately overwritten by the
  // second assignment. Remove only that dead assignment, not the live fallback.
  const marker = result.indexOf("// ─── Noscript blokk");
  if (marker < 0) throw new Error("Missing noscript boundary");
  const first = result.indexOf("$ns = ", marker);
  const second = result.indexOf("$ns = ", first + 6);
  const old = result.slice(first, second);
  if (first < 0 || second < 0 || !old.includes("Szakma kategoriak")
    || !old.includes("Szakemberek varosonkent") || /\brequire\b|\binclude\b|\bfunction\b/.test(old)) {
    throw new Error("Unrecognised overwritten fallback");
  }
  result = result.slice(0, first) + result.slice(second);
  // Match the already-published info strip; this changes no access permissions.
  return result.replace(OLD_PAUSE_NOTICE, CURRENT_REGISTRATION_NOTICE);
}
function repairHtml(source) {
  return source.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, tag => {
    if (/src=["']https:\/\/www\.googletagmanager\.com\/gtag\/js\?id=G-XXXXXXXXXX["']/.test(tag)) return "";
    if (tag.includes("gtag('config', 'G-XXXXXXXXXX')")
      && tag.includes("gtag('config', 'AW-XXXXXXXXXX')")) {
      // Never remove a block containing any real configured GA/Ads ID.
      const ids = [...tag.matchAll(/gtag\(\s*['"]config['"]\s*,\s*['"]([^'"]+)/g)].map(m => m[1]);
      if (ids.every(id => /^(G|AW)-X+$/.test(id))) return "";
    }
    return tag;
  });
}
function repairHtaccess(source, retired) {
  const marker = "# BEGIN HU LEGACY ENTRY RETIREMENT";
  if (source.includes(marker)) throw new Error("Retirement block already exists; reconcile first");
  const lines = [marker, "<IfModule mod_rewrite.c>", "RewriteEngine On"];
  for (const name of retired) {
    if (name === "index.static.html") {
      lines.push("RewriteRule ^index[.]static[.]html$ https://www.szakmester.hu/ [R=301,L]");
    } else if (name === "test.php" || /^index\.php\.ad-stage-[a-f0-9]+\.php$/.test(name)) {
      lines.push(`RewriteRule ^${name.replace(/\./g, "[.]")}$ - [R=404,L]`);
    } else throw new Error("Unreviewed legacy entry");
  }
  lines.push("</IfModule>", "# END HU LEGACY ENTRY RETIREMENT", "");
  const end = "# END MANAGED SECURITY BASELINE\n";
  const where = source.indexOf(end);
  if (where < 0) throw new Error("Keep the verified security prefix");
  const split = where + end.length;
  return source.slice(0, split) + lines.join("\n") + source.slice(split);
}
module.exports = { repairPhp, repairHtml, repairHtaccess, OLD_PAUSE_NOTICE, CURRENT_REGISTRATION_NOTICE };
