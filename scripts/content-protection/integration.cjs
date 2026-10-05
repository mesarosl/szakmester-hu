const BEGIN = "# BEGIN SITE CONTENT PROTECTION";
const END = "# END SITE CONTENT PROTECTION";
const excludes = "^/(?:admin[^/]*|moderator[^/]*|php|api|data[^/]*|assets|images|flags|icons|js|css|uploads|auth|login|logout|belepes|regisztracio|register|registration|account|fiok|preview|anmelden|registrieren|konto|inloggen|registratie|autentificare|inregistrare|cont|logowanie|rejestracja|prijava|registracija|nalog|racun)(?:[/._-]|$)";

function routing(source, staticRoot = false) {
  source = source.replace(/# BEGIN SITE CONTENT PROTECTION[\s\S]*?# END SITE CONTENT PROTECTION\n?/, "");
  const rules = `${BEGIN}
RewriteEngine On
${staticRoot ? "RewriteRule ^$ php/content-protection/document.php [L]\n" : ""}\
RewriteCond %{REQUEST_URI} !${excludes} [NC]
RewriteCond %{REQUEST_FILENAME} -f
RewriteRule \\.html$ php/content-protection/document.php [L]
RewriteCond %{REQUEST_URI} !${excludes} [NC]
RewriteCond %{REQUEST_FILENAME} -d
RewriteCond %{REQUEST_FILENAME}/index.php !-f
RewriteCond %{REQUEST_FILENAME}/index.html -f
RewriteRule ^ php/content-protection/document.php [L]
${END}
`;
  return rules + source;
}
function phpHook(source, nested = false) {
  if (source.includes("SITE CONTENT PROTECTION PHP")) return source;
  if (!source.startsWith("<?php") || /\bnamespace\s/.test(source)) throw Error("Unsupported PHP entry");
  const hook = "\n// SITE CONTENT PROTECTION PHP\nrequire_once " +
    (nested ? "dirname(__DIR__)" : "__DIR__") + " . '/php/content-protection/guard.php';\n" +
    "\\Szakmester\\Security\\guardPublicDocument();\n";
  const declaration = source.match(/declare\s*\(\s*strict_types\s*=\s*1\s*\)\s*;/)?.[0];
  let result = declaration ? source.replace(declaration, declaration + hook) : source.replace("<?php", "<?php" + hook);
  if (nested) {
    const expression = "echo wbo_apply_metadata($html, $title, $description, $canonicalPath);";
    if (source.split(expression).length !== 2) throw Error("Unknown category HTML output");
    result = result.replace(expression, "echo \\Szakmester\\Security\\protectHtml(wbo_apply_metadata($html, $title, $description, $canonicalPath));");
  } else {
    if (source.split("echo $html;").length !== 2) throw Error("Unknown HTML output");
    result = result.replace("echo $html;", "echo \\Szakmester\\Security\\protectHtml($html);");
  }
  return result;
}
function activatedConfig(source, site) {
  const allowCrawling = site && require("./public-crawler-access.json")[site];
  return source.replace("'enabled' => false", allowCrawling ? "'enabled' => false" : "'enabled' => true")
    .replace("'frontendEnabled' => false", "'frontendEnabled' => true");
}
function frontendHtml(source, css, js) {
  const clean = source.replace(/<style data-site-content-protection="true">[\s\S]*?<\/style>\n?/g, "")
    .replace(/<script data-content-protection="true" data-enabled="true">[\s\S]*?<\/script>\n?/g, "");
  if (!clean.includes("</head>")) throw Error("HTML head is not supported");
  return clean.replace("</head>", `<style data-site-content-protection="true">${css}</style>\n` +
    `<script data-content-protection="true" data-enabled="true">${js}</script>\n</head>`);
}
module.exports = { routing, phpHook, activatedConfig, frontendHtml };
