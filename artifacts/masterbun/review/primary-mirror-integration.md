# Primary source mirror integration

## Frontend entry

- `src/App.tsx` mounts the copied `src/mirror/primary/AppStatic.tsx` as the canonical app. The previous Romanian app is retained intact as `src/AppLegacy.tsx` and can be opened with `?legacy=1`.
- `src/mirror/primary/` is a copy of `artifacts/szakmester/src/`; its `@/` imports were redirected into this isolated tree. Original Hungarian sources are not edited.
- `src/mirror/primary/AppStatic.tsx` retains the primary paused router and adds native Romanian route aliases. `/categorii` remains the native taxonomy route.
- The home source remains `src/mirror/primary/pages/InformationalHome.tsx`, with its actual imported primary dependencies and styles.
- The taxonomy read adapter is `src/mirror/primary/lib/categories-live.ts`; it reads `src/mirror/primary/data/category-catalog.ro.json` (copied from the already existing Masterbun read-only catalog), preserving its three groups and parent-child IDs. This resolves to 195 parents and 179 children; no Hungarian catalogue fetch is used.
- Romanian category and subcategory detail views use the same local catalogue in `lib/romanian-catalog.ts`, `pages/KategoriaLeiras.tsx`, `pages/MesterségekLeirasa.tsx`, and `components/categories/Subcategories.tsx`; these cloned views no longer call Hungarian category-page or PHP subcategory APIs.
- The native map keeps the original paired map/category-browser placement and selection interactions. County polygons are a simplified, projected import of geoBoundaries ROU ADM1 (2017, 42 features): source `src/mirror/primary/data/romania-counties-source.geojson`, render paths `data/romania-county-paths.json`, renderer `components/home/HungaryMap.tsx` (exported as `RomaniaMap`) and `components/home/hungaryData.ts`. Data is geoBoundaries Open under CC BY 4.0; source metadata and attribution must remain available.

## Captured live DOM selectors and effects

The immutable reference is `reference/hu-live/index.html` plus its linked JS/CSS, manifest and SHA records. Keep these DOM contracts when applying the capture's visual scripts:

- Launch notice + six quick links are top-of-body markup (`data-public-launch-notice="true"`); do not place the home hero above it.
- `home-tips-trial-1c4716195f80.js` keys off `section[aria-labelledby="home-promotions-title"]`, mounts the six paper cards as `[data-home-tips-trial="true"]` immediately before that section, and opens its native `<dialog>` from `.sn-read`. `HomePromotions` supplies the corresponding heading selector. Its original `document.currentScript` path calculation assumes `/js/` (one parent directory equals the app base); if served from `/mirror/js/`, adjust its translated build output to calculate the base correctly or serve it from the original `/js/` path.
- `home-middle-live-v1.js` keys off `.home-editorial`, `section[aria-labelledby="home-promotions-title"]`, and `section[aria-label="Oldaladatok"]`; it marks the exact section sequence and inserts its captured middle guide.
- `insurance-bottom-live-v1.js` uses `.home-editorial .editorial-insurance` and `.editorial-footer-strip`; the insurance block belongs after the footer strip.
- `munkaborze-presentation-live-v1.js` and `master-registration-presentation-live-v2.js` bind to `[data-munkaborze-presentation]` and `[data-master-registration-presentation]`.
- `information-hub-live-v1.js` decorates the existing category/search presentation hooks and its own inserted slide guides; don't replace those sections with simplified copies.
- `network-partner-flags-834ad9f355d4051f.js` supplies static country flag image data used by the source footer/partner cards.
- Ad visuals are driven by `banner-studio-text.js`, `ad-slider-trial.js`, `banner-studio-live.js`, and `network-ad-slider.js`; original anchors are `section[aria-labelledby="home-promotions-title"]` and source ad slots. The live HTML sets the Hungarian API URL in script attributes; do not carry its HU market/API binding into RO.

`MirrorLiveEffects.tsx` loads local captured CSS/JS from `public/mirror/css` and `public/mirror/js`, in deterministic script order. Analytics/tracking, content-protection, and the cross-domain `daily-tips.php` fetch are intentionally not loaded: they make POSTs or external data requests. The reference `daily-tips` dynamic endpoint has no captured local data snapshot; don't silently substitute a Romanian summary for it.

## Required integration handoff

1. Copy the captured effect assets into `public/mirror/css/` and `public/mirror/js/` with the basenames above. Captured hero/category images referenced by the original JSX use `/images/<source filename>` and must retain those filenames in `public/images/`.
2. Set RO market/API config for any active advertisement read endpoint. Until an actual RO endpoint is available, keep the source's API-bound ad fetch inactive rather than querying the Hungarian endpoint.
3. The copied source's original Hungary SVG was replaced only in the isolated mirror with the cited Romanian 42-county geometry. The display is paused/read-only: selecting a county updates the information bar but does not fabricate local professional listings or issue requests.
4. Translation is supplied by the build-time TSX/JS transform. Do not apply DOM text replacement after render; machine route IDs, `data-*` markers and source selectors must remain unchanged.

No forms, votes, registrations, purchases, or mutations were submitted during verification. The copied public insurance form has a separate RO-only handler; paused listing, registration and purchase handlers were not enabled. The shared country-vote API supplies the existing public poll; no votes were cast.

## Original admin restoration — 2026-10-07

The original live primary admin and 39 missing dependencies/resources were installed on masterbun.ro, without replacing existing country controllers or the public frontend entry. The country uses its own protected credential configuration; no Hungarian credentials, accounts, moderators or private records were copied. Existing Romanian protected subcategory data was checked unchanged by readback.

The original admin, Field-Sales and master-ad PHP control flow was compared independently of string/inline-HTML localization. Ten Romanian Field-Sales templates preserve source identifiers, order and interpolation variables. The live Romanian login was verified with the runtime secret, followed by authenticated dashboard, Field-Sales, master-ad, pricing and category page requests. Anonymous and invalid-cookie requests cannot access Field-Sales; direct partial access is rejected. Login branding and document language were checked after the visual correction.

This is not full-source parity certification. Existing country-specific controllers still need comparison, the complete public frontend has not been released, and the original legacy reminder endpoint has a source-side parse error and was withheld. No reminder schedule was activated.

## Tips and top-six localization

The source-mirror preview now renders the six original tips cards, including their embedded HTML labels and reading times, in Romanian. The top-six heading and its presentation-script match both use “Top 6 meșteri”. Only locale literals changed; original markup, card count, selectors and ranking logic remain.

Both corrected presentation files were stored under the original `/js/` paths on masterbun.ro and verified by FTPS readback. The current live entry does not reference those source-mirror effects and was deliberately not replaced by an unfinished full frontend. Thus this is a verified preview correction and staged live effect update, not a claim that the complete source-mirror homepage is now active publicly.

## Romanian master registration preview

The original public HU registration form and stylesheet were captured from the current live hashed resources, localized, and made available at the exact asset URLs expected by the source component. Romanian home-country and county data are injected, while original plan identifiers, category limits and method structure stay unchanged.

Clean Romanian registration routes and their hash equivalents use the same alias resolution. Development-only middleware explicitly rejects all requests to the account and onboarding endpoints without forwarding cookies, requests, email sends, media uploads or draft saves. The original no-save preview mode remains available; a visible development notice explains this restriction.

This preview repair does not publish the new frontend, install account handlers, change the live Romanian registration pause or authorize real signup.

The masterbun.ro contact number has subsequently been changed to the Austrian/German +43 650 963 6300 in the Romanian frontend fallback and the live public site-settings data. The local preview header and call link were checked; the live JSON was checked over HTTPS after a single-file FTPS upload. The current live coming-soon frontend does not show a phone field, and no frontend or private/admin data was replaced. Treat the new live data/site-settings.json as mutable production data: do not replace it wholesale from a later static export.
