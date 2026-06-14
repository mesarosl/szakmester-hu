---
name: Szakmester static deploy állapot
description: Hol tartunk a szakmester.hu PHP tárhelyre való feltöltésével — mi kész, mi hiányzik.
---

# Szakmester.hu Static Deploy — aktuális állapot

## Mi van kész

- `vite.config.static.ts` — base: "/", hash routing, rollupOptions input: index.static.html
- `src/AppStatic.tsx` — wouter useHashLocation alapú hash routing (/#/szakmesterek stb.)
- `src/main.static.tsx` — statikus belépési pont
- `index.static.html` — dedikált HTML belépési pont a statikus buildhez
- `public/.htaccess` — Apache SPA routing (fallback index.html-re)
- `public/admin/index.php` — PHP admin panel (jelszó: szakmester2024 — LE KELL CSERÉLNI)
- `src/components/shared/ShareButtons.tsx` — WhatsApp/Viber/Messenger/Email/Instagram/Link megosztó gombok
- ShareButtons beépítve: MasterCard.tsx (MasterDetail overlay) + Munkaborze.tsx (JobCard)
- `scripts/src/ftp-deploy.ts` — basic-ftp alapú automatikus FTP feltöltő script
- `scripts/package.json` — "deploy:ftp" script hozzáadva

## Build parancs

```
pnpm --filter @workspace/szakmester exec vite build --config vite.config.static.ts
```

## Utána: dist-static előkészítés

```bash
mv dist-static/index.static.html dist-static/index.html
cp public/data/*.json dist-static/data/
cp public/.htaccess dist-static/.htaccess
cp public/admin/index.php dist-static/admin/index.php
```

## FTP Deploy (hiányzik még)

A `scripts/src/ftp-deploy.ts` kész, de ezek a Secrets még nincsenek megadva:
- `FTP_HOST` — pl. ftp.szakmester.hu
- `FTP_USER` — FTP felhasználónév
- `FTP_PASSWORD` — FTP jelszó
- `FTP_DIR` — pl. /public_html

Futtatás (ha Secrets megvan):
```
pnpm --filter @workspace/scripts run deploy:ftp
```

## PHP Admin belépési adatok

- URL: https://szakmester.hu/admin/
- Jelszó: szakmester2024 (CSERÉLD LE a public/admin/index.php-ban, ADMIN_PASSWORD konstans)

## ZIP fájl

Az utolsó kész ZIP: /home/runner/workspace/szakmester-hu.zip (7.5 MB)
Tartalom: index.html, assets/, data/, images/, admin/index.php, .htaccess, sitemap.xml, robots.txt

**Why:** Hash routing kell mert PHP tárhelyen nincs Node.js server-side routing; a "./" base + history routing törte az asset path-okat aloldalakon.
**How to apply:** Mindig a static build-et használd (vite.config.static.ts), ne a normál vite.config.ts-t az FTP feltöltéshez.
