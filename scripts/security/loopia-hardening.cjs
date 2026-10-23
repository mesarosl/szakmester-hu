"use strict";

// A narrow HTTP defence, not an antivirus or a PHP-user isolation boundary.
const BEGIN = "# BEGIN MANAGED SECURITY BASELINE";
const END = "# END MANAGED SECURITY BASELINE";
const BLOCK = `${BEGIN}
<IfModule mod_rewrite.c>
RewriteEngine On
RewriteRule "(^|/)(?:\\.git|\\.svn|\\.hg)(?:/|$)" - [F,L,NC]
RewriteRule "(^|/)(?:\\.env(?:\\.[^/]*)?|\\.user\\.ini|\\.htaccess|\\.htpasswd|composer\\.(?:json|lock)|package(?:-lock)?\\.json|pnpm-lock\\.yaml|yarn\\.lock)$" - [F,L,NC]
RewriteRule "(^|/)[^/]+\\.(?:sql|sqlite3?|bak|orig|save|log)$" - [F,L,NC]
RewriteRule "^(?:uploads|media)/.*\\.(?:php[0-9]*|phtml|phar|cgi|pl|py|sh)(?:[./]|$)" - [F,L,NC]
</IfModule>
<IfModule mod_headers.c>
Header always set X-Content-Type-Options "nosniff"
Header always set Referrer-Policy "strict-origin-when-cross-origin"
</IfModule>
${END}
`;

function harden(original) {
  const text = original.toString("utf8");
  if (text.includes(BEGIN) || text.includes(END)) {
    if (text.split(BEGIN).length !== 2 || text.split(END).length !== 2) {
      throw new Error("Ambiguous managed security block");
    }
    const start = text.indexOf(BEGIN);
    const end = text.indexOf(END, start);
    if (end < start || start !== 0) throw new Error("Unexpected security block placement");
    return Buffer.from(BLOCK + text.slice(end + END.length).replace(/^\r?\n/, ""));
  }
  // Keep existing routes and access rules byte-for-byte after the new prefix.
  return Buffer.concat([Buffer.from(BLOCK), original]);
}

function inspectPayload(name, bytes) {
  const issues = [];
  const normalized = name.replace(/\\/g, "/");
  const text = bytes.toString("latin1");
  if (/(?:^|\/)(?:uploads|media|images)\/.*\.(?:php\d*|phtml|phar|cgi|pl|py|sh)(?:[./]|$)/i.test(normalized)) {
    issues.push("Executable file inside a public media directory");
  }
  // A three-byte <?= sequence occurs by chance in compressed photographs.
  // Short tags must be followed by a textual expression, not arbitrary binary.
  if (/\.(?:jpe?g|png|gif|webp|avif|ico)$/i.test(normalized)
    && /<\?php\b|<\?=[\x09\x0a\x0d\x20-\x7e]{1,2048}(?:\?>|$)/i.test(text)) {
    issues.push("PHP code inside a purported image");
  }
  if (/\b(?:eval|assert)\s*\(\s*(?:base64_decode|gzinflate|gzuncompress|str_rot13)\s*\(/i.test(text)) {
    issues.push("Obfuscated PHP execution pattern; manual review required");
  }
  if (/(?:^|\/)\.user\.ini$/i.test(normalized) && /auto_(?:prepend|append)_file\s*=/i.test(text)) {
    issues.push("PHP automatic include setting; manual review required");
  }
  return issues;
}

module.exports = { BEGIN, END, BLOCK, harden, inspectPayload };
