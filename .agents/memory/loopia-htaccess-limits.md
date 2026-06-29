---
name: Loopia .htaccess korlátok
description: Melyik .htaccess direktívák okoznak 500-t Loopia shared hosting-on, és mi a biztonságos minimum.
---

# Loopia .htaccess korlátok

## Szabály
Loopia shared hosting-on csak az alapvető `RewriteEngine` + `RewriteRule` direktívák engedélyezettek `.htaccess`-ben. Az összetettebb direktívák 500-t okoznak.

**Why:** Loopia Apache konfigurációja korlátozott `AllowOverride` beállítással fut. Ezért:
- `Options -MultiViews` → 500 (Options direktíva tiltott)
- `<IfModule mod_deflate.c> AddOutputFilterByType DEFLATE ...` → 500 (mod_deflate nem engedélyezett .htaccess-ből)
- `<IfModule mod_expires.c> ExpiresActive On / ExpiresByType ...` → 500 (mod_expires nem engedélyezett .htaccess-ből)
- `<IfModule mod_headers.c> Header always set ...` → 500 (mod_headers nem engedélyezett .htaccess-ből)
- `RewriteRule ^ /index.php [L]` (abszolút path) → problematikus, relatív path kell
- `RewriteRule ^ index.php [L]` (relatív path) → ✅ MŰKÖDIK

## Biztonságos .htaccess Loopián
```apache
DirectoryIndex index.php index.html
RewriteEngine On
RewriteRule ^admin(/.*)?$ - [L]
RewriteRule ^php(/.*)?$ - [L]
RewriteCond %{REQUEST_FILENAME} -f
RewriteRule ^ - [L]
RewriteCond %{REQUEST_FILENAME} -d
RewriteRule ^ - [L]
RewriteRule ^ index.php [L]
```

**How to apply:** Minden Loopia FTP deploy-nál CSAK ezt a minimális .htaccess-t használd. NE adj hozzá tömörítés/cache/security header direktívákat — ezek a Loopia vezérlőpultból kezelhetők.

## Diagnosztika
- `test.php` echo PHP_VERSION → PHP 8.3.30 fut a Loopián
- Server path: `/www/webvol26/o0/e4r512i707bc8hc/szakmester.hu/public_html`
- `file_get_contents(__DIR__ . '/index.html')` → működik, ha index.html létezik
