---
name: Loopia upload baseline
description: Compare live PHP and frontend assets to the reviewed release baseline rather than assuming the current workspace is live.
---

## Bound long FTPS sessions

For multi-file Loopia releases, prefer bounded transfer sessions while retaining the reviewed before/after hashes and publishing the dispatcher last.

**Why:** A long-lived session repeatedly timed out on data transfers despite a working control connection; fresh per-file sessions completed the same reviewed files, including the large frontend bundle.

**How to apply:** After a partial failure, identify already completed files by their after-hash and resume only unchanged-baseline files. Do not assume an error means nothing was published or blindly overwrite a concurrent change.

## Megszakított feltöltés nem atomi visszaállítás

Egy shell-időkorlát miatt megszakadt FTPS-feltöltésnél a korábban sikeresen feltöltött fájlok fennmaradhatnak, akkor is, ha az egész parancs hibával zárul.

**Why:** Egy hosszabb függőségfeltöltés időkorlát után részlegesen fennmaradt; a parancs eredménye önmagában nem mondta meg az éles állapotot.

**How to apply:** Folytatás előtt a visszaellenőrzött feltöltési nyugtát és az aktuális éles fájlokat vedd alapul. Ne kezeld a hibás parancsot automatikus visszaállításként. Adatkapcsolati időtúllépés után friss FTPS-kapcsolattal ellenőrizd a bájtokat: a megszakadt kapcsolat ugyanúgy akadályozhatja a visszaellenőrzést és a helyreállítást, miközben az atomi átnevezés már sikerült.

## Az éles admin megelőzheti a helyi példányt

Az éles admin jogosultsági védelmét ne írd felül egy régebbi helyi teljes fájllal. Új funkciót a rögzített éles alapba illesztett, célzott módosítással adj hozzá.

**Why:** Az éles admin tartalmazott újabb, országra kötött és visszavonható munkatársi munkamenet-védelmet, amely még hiányzott a helyi másolatból.

**How to apply:** Adminfrissítés előtt külön hasonlítsd össze az autentikációs és jogosultsági részt is; feltöltés közben az újabb éles védelem maradjon változatlan.

## Külön országos katalógusbelépők

A Loopia PHP-kapujában található első szó szerinti `<head>` lehet idézőjeles hibaválasz, nem a rendes oldal belépője.

**Why:** A magyar éles kapu a normál oldalt külön HTML-ből olvassa; a nyers PHP-ban először egy 503-as sablon szerepel. A HTML-bootstrap beillesztése ide nem gyorsítja a rendes oldalt, és megtörheti a PHP idézőjeleit.

**How to apply:** Feltöltés előtt állapítsd meg, honnan származik a rendes HTML. HTML-t olvasó kapunál a tényleges HTML-belépőt frissítsd, a kaput és hibaválaszait hagyd változatlanul; a közvetlen PHP-sablon jelöltjét mindig linteld.

A központi index betöltőjének frissítése nem feltétlenül érinti az országos
kategóriaoldalt: a román és lengyel katalógus külön könyvtári belépőt szolgálhat ki.

**Why:** Az éles katalógus HTML-je más scriptlistát használt, mint a feltöltött
gyökérindex; a sikeres FTP-ellenőrzés mellett a slider ezért nem jelent meg.

**How to apply:** A céloldal tényleges HTTP-válaszából és renderelt DOM-jából
állapítsd meg a kiszolgált belépőt. Csak a már létező katalógusbelépőt módosítsd,
ne új országos vagy publikus oldalt hozz létre.

Before replacing a live Loopia PHP file, compare its contents with the **reviewed pre-change version**, not automatically with the current Git HEAD.

A workspace restart invalidates assumptions about temporary release manifests, receipts and private audit evidence.

An account endpoint in the workspace is not proof that it exists on the live host. For an additive feature, do not import a whole authentication system to supply a missing endpoint or inadvertently open a paused registration flow.

**Why:** The development app and the deployed legacy site can have different registration implementations. A registration page returning HTTP 200 does not establish that its account-writing endpoint is installed.

**How to apply:** Check the rendered live page, the actual called endpoint and the remote file inventory before claiming that preferences persist live. Bind to the approved live flow, or explicitly leave that integration prepared but inactive.

**Why:** A restart removed temporary publication receipts and background evidence even though the remote release had already completed.

**How to apply:** Verify temporary paths before resuming. If evidence is gone, capture a fresh read-only remote baseline and compare against the approved candidate; never interpret missing local evidence as an unsuccessful release.

**Why:** Replit checkpoints source changes while an agent is working. HEAD may already include the new feature before it is uploaded, while Loopia still correctly serves the earlier version. A HEAD-versus-live mismatch alone is not evidence of unrelated remote edits. Skipping the comparison altogether, however, could overwrite changes made directly on Loopia.

**How to apply:** Identify the exact pre-change revision of the affected file, verify that the live copy matches it byte-for-byte, and only then do a narrow upload with readback. If the live file differs from that verified baseline, stop and reconcile the difference before publishing. Never upload mutable production data as part of this comparison.

Stopping an authorized release worker does not establish that no remote files were written. A missing final receipt or absent workspace process is not a remote-state check.

Keep reviewed manifests and payloads unchanged while their publisher or automatic recovery is running. Let that worker finish before capturing a new baseline or starting another release.

**Why:** Successful individual activation readbacks can still be followed by a late publisher failure and automatic restoration. Changing the candidate or interrupting recovery can prevent a safe comparison and restoration.

**Why:** A later guarded continuation found some newly introduced icon assets already present with the intended bytes, although the previous worker had not returned a publication result. The publisher safely verified and skipped them.

**How to apply:** Preserve the original protected-file guards. Before continuing an interrupted release, inspect actual remote targets and accept already-present assets only when their bytes match the reviewed candidate; never overwrite a different remote file or infer rollback from cancellation. Count both identical skipped assets and committed/readback assets in the verification evidence.

For frontend releases, a current workspace build is not necessarily a safe baseline for Loopia. Reproduce the live JS/CSS byte-for-byte from its original source plus any approved live-only edits before adding the requested change; keep unrelated workspace work out of the release.

**Why:** The live site can contain a small targeted change to a generated bundle while the workspace has many newer, unpublished changes. Uploading the whole workspace build would silently publish those changes or undo the live-only edit.

**How to apply:** Verify the reproduced bundle's bytes against the remote bundle, then build only the new feature on that source. Upload its new versioned assets first, update only the asset references in the existing live HTML, and read back every replaced file. Preserve live-only PHP edits and protected admin data separately.

An identical frontend JavaScript bundle does not guarantee identical Tailwind CSS when recreating a live release in a fresh temporary source tree. One direct build produced additional unused utility rules; rebuilding the prior source state first and then the reviewed live state reproduced the live stylesheet byte-for-byte.

**Why:** The observed generated stylesheet depended on the build sequence even though the final application source and JavaScript matched. Treat CSS byte differences as a failed baseline check, not as harmless noise.

**How to apply:** If JS matches but CSS does not, inspect the CSS diff and reproduce the earlier build sequence before making a narrow release. Do not publish until both assets match the reviewed live baseline.

The live szakmester.hu master, Munkabörze, and worker searches temporarily use narrow compatibility layers to expose filters without replacing the unreproducible live frontend bundle. They stay inert when their native search interfaces exist; they are not substitutes for a verified frontend release.

**Why:** The live bundle could not be recreated byte-for-byte without risking publication of unrelated workspace changes. It lacked the master subcategory selector and displayed only a pause notice in Munkabörze, even though the corresponding interfaces existed in development.

**How to apply:** On a later audited frontend release, verify the native search interfaces, their URL persistence, and continued hiding of paused results on the live pages before removing the compatibility layers. Do not remove them merely because filters exist in local source or the API returns data.

When adding admin-managed visual settings, verify that the **live** frontend actually consumes the new settings; successfully saving them and returning them from the API is not enough. If the live bundle predates the current source and cannot be reproduced safely, use a narrowly scoped compatibility reader that becomes inert when native support arrives rather than releasing unrelated frontend changes.

**Why:** The admin PHP and content API may match live byte-for-byte even while a clean build of the current frontend differs substantially from the reviewed live bundle. A PHP-only update would leave a convincing control that has no visible effect.

**How to apply:** Compare both the server files and the frontend bundle before release. Check the saved setting's complete path from admin form to API to live display, including defaults and rotation/state changes. Remove compatibility code only after auditing a native bundle release against the live baseline.

For static hash-routed country pages, preserve query parameters **before** the fragment when turning a clean URL into a client-side route. Certificate-validated explicit FTPS is available for narrow Loopia uploads; do not rely on the older recursive plain-FTP scripts.

**Why:** A clean country URL with a script-selection query returned HTTP 200 but rendered the app's 404 because the query was appended inside the hash route. The broad upload scripts can also replace protected PHP/admin files and use unencrypted FTP.

**How to apply:** Test direct clean URLs with query parameters in an actual static build and on the live site, not only by HTTP status. Upload only new versioned assets and the verified entry HTML through FTPS, preserving any live-only redirect logic and reading replaced files back.

On a failed multi-file release, newly introduced fixed-name executable endpoints must be withdrawn as well as restoring replaced code. Unreferenced fingerprinted frontend assets can safely remain.

**Why:** A PHP/API endpoint becomes accessible immediately after upload, independently of whether the new frontend entry was activated. Leaving it behind can expose a partially upgraded backend even after the old HTML is restored.

**How to apply:** Track which files this release actually introduced or replaced; restore or remove only those still matching this release's bytes. Never remove or overwrite an externally changed target or mutable production data during recovery.

Preview prefixes and standalone Loopia root deployments are distinct release targets; a successful preview-targeted build is not a valid standalone release.

**Why:** A successful build with the preview prefix still generates the wrong asset and navigation paths for the standalone domain. The checked publisher correctly rejects that build before uploading.

**How to apply:** Validate assets and navigation against the actual publication target and all deep-link entries. Do not change the managed preview prefix to fix a standalone release.

Capture the verified pre-release asset digests before rebuilding.

**Why:** A rebuild overwrites the output folder, and a previously published release may not be represented by Git HEAD. The evidence needed to distinguish a safe update from production/source drift can otherwise disappear.

**How to apply:** First establish the source-to-live byte match and preserve its digests; then require the live files to still match that reviewed baseline before publishing. Never waive a mismatch by simply accepting whatever is currently on the server.

For a multi-site FTPS release, capture each site independently when a full capture exceeds shell execution limits. Combine only authentic, complete site captures and verify every site's media inventory before using the combined baseline.

**Why:** A three-site capture timed out while collecting the last site; partially downloaded directories existed but did not form a valid release baseline. Separate site captures completed within the execution limit.

**How to apply:** Do not accept a partial directory as a successful snapshot or fabricate missing hashes. Preserve completed captures, verify completeness per site, and combine their original records without recapturing unchanged sites unnecessarily.

Verify that temporary release evidence still exists after a session interruption or continuation.

**Why:** Previously validated manifests and captures under `/tmp` were unavailable after an interrupted continuation, even though their paths remained in the conversation.

**How to apply:** An earlier successful validation is not a substitute for available evidence. If the capture is gone, recover authentic records and re-establish the reviewed live baseline before publication; never fabricate hashes or silently accept unexplained live changes.

An isolated source-reproduction build must retain the monorepo's base TypeScript configuration and referenced shared projects, not just the artifact directory.

**Why:** Artifact-only archival caused repeated build failures before any module transformed because the inherited configuration and project references resolved outside the copied tree.

**How to apply:** Prepare the complete configuration/reference scope before building a reviewed historical source. A dependency link alone does not restore TypeScript project references. Accept reproduction only when the resulting bundle hashes match the live baseline.

Keep additive accessibility helpers independent of the primary JS/CSS entry contract.

**Why:** An extra external JavaScript entry would change the dependency count expected by narrow country release validation and baseline discovery, obstructing later otherwise-valid releases.

**How to apply:** Preserve a bounded, reviewed helper in the entry's existing compatibility layer or inline body when CSP permits, and retain it byte-for-byte during later primary-bundle updates. Do not silently treat it as a second primary entry.

Keep entry-only refresh snapshots separate from full release baselines.

**Why:** An entry refresh replaces the manifest with an entry-only structure; using that directory as a full release baseline then fails the full-baseline contract. Complete public-release snapshots also retain the other files needed for guarded comparison.

**How to apply:** Use a separate directory for entry-only checks, and a fresh complete snapshot for a public release. Do not bypass the baseline-format guard or change its version by hand. Keep the explicit route guards, snapshot scope and app route manifest consistent when adding reviewed deep links.

Treat a transfer timeout as potentially partial publication, not proof that no live file changed.

**Why:** A guarded Loopia release can exceed the shell deadline after some entries already reference the new bundle. The approved new payload may therefore coexist with unchanged reviewed entries.

**How to apply:** Check the live state before retrying. Resume only when each target matches either its reviewed original or its exact approved replacement, retain protected-file checks, and verify the complete target set afterward. Keep old assets available while entries are being promoted.

Inactive PHP preparation can target a verified existing PHP environment without a public HTML homepage; missing entry files are part of the baseline, not a reason to create them.

**Why:** A prelaunch domain may already host private PHP modules while its homepage and DNS are not ready. Requiring a public homepage for an unreferenced, disabled module can unnecessarily withdraw correctly verified preparations on other domains.

**How to apply:** Verify the existing PHP environment, preserve both the contents and absence of entry/routing files, and install only the disabled module. Record FTPS byte verification separately from public HTTPS verification; DNS unavailability is a verification blocker, not proof of a bad upload or permission to launch the site.

Audit the actual menu-linked clean URL as well as the homepage: some Loopia pages have independent HTML entries, and a hash URL may silently show the homepage instead.

**Why:** A successful Dutch homepage helper release left the street field unchanged on its separate public master-search page. Testing a guessed hash URL initially missed that page entirely.

**How to apply:** Follow the rendered menu href, verify that page's own HTTPS release marker, and preserve and patch its reviewed entry separately if needed. Wait for asynchronous controls and helper data before classifying a field as missing.

## FTP presence is not public serving

Do not treat a writable domain-named FTP directory as proof that a domain serves it. Verify public asset URLs before claiming a live release.

**Why:** A targeted release verified all FTP hashes while the Italian public asset URLs still returned 404.

**How to apply:** Preserve coming-soon/registration pauses, report unverified targets separately, and establish the actual hosting/document-root mapping before activating or moving a site.

## Stable work queues for resumable releases

Use a fixed, explicitly sorted path list for parallel or resumable releases. Do not assume synchronous and asynchronous recursive directory enumeration return files in the same order.

**Why:** Identical captured files were enumerated differently by the two Node APIs; deriving a continuation index from the other order incorrectly skipped the remaining work.

**How to apply:** Identify completed work by path and hash, not by an index from another enumeration. Share one ordered manifest between the original job and any shard or resumption; validate its ordering before starting workers.
