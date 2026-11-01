---
name: Szakmester static deploy
description: Production uses a static hash-routed bundle on Loopia; protect mutable live data during updates.
---

A weboldal minden részének, funkciójának, megjelenésének és beépített motorjának a Loopia szerverén kell működnie, nem Replit-szerveren.

**Why:** A tulajdonos ezt kifejezetten, ismételten kötelező követelményként adta meg.

**How to apply:** A Replit-előnézet és a fejlesztői szolgáltatás nem helyettesíti az éles megvalósítást. Minden változtatásnak a Loopia-éles oldalon, Replit-futástól függetlenül kell működnie, és ott kell ellenőrizni. Pusztán előnézetben működő funkció nem tekinthető késznek.

Use the static build, not the normal development build, for Loopia. Routine UI/PHP updates must upload only the changed assets, entry page, and changed PHP handlers; do not use a recursive upload that replaces live JSON files.

**Why:** Loopia serves an Apache/PHP site with hash routing. Its admin-managed category catalogue and user listings can be newer than local snapshots, so copying the local data directory can undo live edits or restore old examples.

**How to apply:** Build with the static Vite configuration, check the resulting entry page uses the static JavaScript bundle, upload the entry page last, and compare live category/listing counts before and after. Preserve live admin data unless a deliberate merge or approved migration requires changing it.

The normal app and the Loopia static bundle resolve their API client imports differently. A normal TypeScript check can miss an export that the static bundle needs.

**Why:** A shared profile change passed the normal type check but initially failed only in the Loopia static build because the static client lacked a matching export.

**How to apply:** After adding any API-client import to a shared page, ensure both client implementations provide it and verify the static build before uploading.

The managed development workflow supplies runtime configuration that a standalone shell build does not inherit. A successful preview does not mean a bare shell build command will run without supplying its required environment.

**Why:** A standalone Vite build first failed for missing `PORT`, then for missing `BASE_PATH`, even though the managed preview was healthy.

**How to apply:** For local bundle checks, set the build's required environment explicitly rather than treating those configuration errors as source failures. This does not make a normal build suitable for Loopia; the static build and live-baseline rules above still apply.

Verify the actual deploy output and every known static entry point, not only the root page or the application bundle.

**Why:** A menu journey can use an already-loaded new app while a fresh deep-link request still serves a separate entry page with old assets and obsolete status metadata. Post-build processing can also replace public server-routing files copied by Vite.

**How to apply:** Check generated routing bytes and asset references before preparing a release. Include existing deep entry pages in guarded updates, preserve unrelated content, and verify direct requests and reloads in a fresh document.

Do not add an arbitrary URL fragment merely to scroll a live visual audit to a section. Treat fragments as navigation state until proved otherwise.

**Why:** During a tips audit, the canonical live page rendered normally, while the same path with a section fragment rendered narrow, malformed panels. Comparing those different navigation states led to unnecessary placement changes.

**How to apply:** Use the canonical URL for layout checks. To inspect below-fold content, use a full-page capture or an actual browser scroll rather than inventing an anchor on the hash-routed site.

Validate intentional query-based feature links in both the path-routed preview and hash-routed live site.

**Why:** A direct quiz link worked live but failed in preview because worker-filter URL synchronization discarded its entry parameter after hydration. A successful live check did not prove preview parity.

**How to apply:** Preserve explicitly supported feature-entry parameters when rebuilding filter URLs, and check the final hydrated URL and visible target rather than just the requested URL. Do not preserve arbitrary unknown parameters indiscriminately.