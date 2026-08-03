---
name: Sister platform static deploy requirements
description: What every new Loopia-deployed static React site (mojmajstor/fachmeister) needs to work correctly
---

# Static deploy checklist for sister platforms (Loopia shared hosting)

**Why:** Loopia runs Apache+PHP. A plain `index.html` without PHP wrapper will render blank — CSS loads but React tree crashes silently without proper Content-Type + PHP entry point.

## Required files per site

| File | Location | Purpose |
|------|----------|---------|
| `vite.config.static.ts` | artifact root | Static build config with correct aliases |
| `index.static.html` | artifact root | Vite entry; becomes `index.html` in dist |
| `public/.htaccess` | `public/` | Route all requests → `index.php` |
| `public/index.php` | `public/` | PHP wrapper: reads index.html, outputs with correct headers |

## `vite.config.static.ts` — required aliases

```typescript
alias: {
  "@": path.resolve(import.meta.dirname, "src"),
  "@assets": ...,
  "@workspace/api-client-react": path.resolve(
    import.meta.dirname, "src/lib/static-api-client.ts"
  ),
}
```

**Why:** Without the `@workspace/api-client-react` alias the real API client bundles in, which on Loopia (no API server) silently crashes React before rendering anything. Page shows cream background but completely blank content.

## `.htaccess` (Loopia-safe)

```
DirectoryIndex index.php index.html
RewriteEngine On
RewriteCond %{REQUEST_FILENAME} -f
RewriteRule ^ - [L]
RewriteCond %{REQUEST_FILENAME} -d
RewriteRule ^ - [L]
RewriteRule ^ index.php [L]
```

**Do NOT use** `/index.php` (absolute path causes 500 on Loopia — relative path only).

## `index.php`

```php
<?php
header('Content-Type: text/html; charset=UTF-8');
header('Cache-Control: public, max-age=3600');
$html = @file_get_contents(__DIR__ . '/index.html');
if ($html === false) { http_response_code(500); exit; }
echo $html;
```

## No Replit references in deployed code

Impressum/Impresum pages had `href="https://replit.com"` hosting section — must be replaced with Loopia AB details. Check all Impressum pages before deploy.

## FTP deploy scripts

- `scripts/src/ftp-deploy-mojmajstor.ts` — uploads to `/mojmajstor.eu/public_html/`
- `scripts/src/ftp-deploy-fachmeister.ts` — uploads to `/fachmeister.eu/public_html/`
- Do NOT use `FTP_DIR` env var in these scripts (it's set to szakmester path); both use hardcoded dirs

## fachmeister.eu special note

Site shows Loopia parking until the user activates hosting for fachmeister.eu domain in the Loopia control panel. Files upload correctly but the domain isn't linked to the hosting package yet.
