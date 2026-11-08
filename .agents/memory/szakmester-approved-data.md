---
name: Szakmester admin-managed data preservation
description: Protected, live admin edits must survive public feed exports and static frontend deployments.
---

Treat Loopia-approved masters, workers, and jobs as a separate source of truth from Replit database exports. Approval must persist to protected admin-managed storage before a listing is put into the public feed. Never rely only on changing the public JSON.

**Why:** A later FTP export can replace public listings. Without merging protected approvals back, valid listings disappear; without clearing protected or source records, deleted examples return.

**How to apply:** For master and task exports, merge approved records from both sources, and fail closed on approved-job retrieval errors rather than publishing a feed that silently omits them. **Exception: worker profiles must not be exported into the legacy public jobs feed.** That feed cannot safely distinguish old records with private contact data from new explicit-consent approvals; keep it empty and serve only the approved, opted-in public projection from the live PHP endpoint. For a listing purge, inventory the public feed, protected approved/pending lists, and database source; keep a private backup and verify all source counts afterward. Do not put credentials in this memory.

For admin-managed display content such as banners, keep the live, protected records authoritative and serve them at runtime instead of baking a snapshot into the static frontend.

**Why:** Admin edits must appear without rebuilding the site, and a later static FTP deployment must not silently replace the latest live content.

**How to apply:** When deploying frontend code, upload only code and assets. Read back, back up, and merge protected live content before changing it; never replace it with a build-time copy.

Street-level search must use a separately approved, explicitly public street field, not the private address supplied during registration.

**Why:** A registration address may identify a person's home; a request to filter by street is not permission to publish that address.

**How to apply:** Keep private and public location fields separate in each country's profile model. Only index an optional public street after the account owner has chosen to show it and the market admin has approved that appearance.

## Izolált regisztrációpróbák katalógusa

Az elkülönített regisztrációs teszt a jóváhagyott élő, nyilvános kategória- és alkategória-katalógust használja, ne feltételezze, hogy a munkaterületi forrásmásolat tartalmazza az adminból kezelt tartalmat.

**Why:** Egy helyi böngészős próba üres villanyszerelői alkategóriákat mutatott, miközben az éles nyilvános végpont tizenhárom alkategóriát szolgált ki. A tesztadat-hiányt külön kellett választani a termékhibától.

**How to apply:** A nyilvános katalógus olvasási exportját vidd a teszthelyre; valódi felhasználói vagy számlázási adatot ne másolj. A gyökérben lévő natív PHP-belépőket és a szükséges nem PHP-s szolgáltatási adatokat is ellenőrizd a teszt indítása előtt.