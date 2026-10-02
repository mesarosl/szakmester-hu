## Éles ellenőrzés – 2026-10-02

A közös országos csomag éles Loopia-frissítése csak JS/CSS-t és a meglévő belépő HTML hivatkozásait módosította. Az adminadatok, PHP-jogosultságok és kategóriák nem voltak feltöltési célok. A kiadott fájlok nyilvános letöltési hash-e egyezik a helyi fájlokéval. Az osztrák és német footer „Preise” hivatkozása tényleges kattintással a saját ország külön árjegyzék/tájékoztató oldalát nyitotta meg, nem a főoldalt. Ez nem jelent közzétett vagy jóváhagyott díjakat; az adatküldés szünete megmaradt.

# Country pricing footer route — focused source correction

## Proven before/after source behavior

- The live footer audit (`/tmp/footer-live-navigation-before.json`, AT lines 334–338 and 382–385; DE lines 480–484 and 528–531) showed both “Werbung & Preise” and “Preise” resolving to the same `/werbung` route.
- Country route configuration also normalized `/preise` to `/werbung`. A dedicated pre-launch price route already existed in `CountryPublicPages.tsx` (`rawSection === "preise"` and the distinct “Preise & Werbemöglichkeiten” title), but the route helper collapsed its footer link into advertising. Country path generation now preserves `/at/preise` and `/de/preise`, and canonical URLs keep that distinct path. Advertising remains separately linked.
- The price page continues to use the existing country-specific advertising information and explicit unavailable-price status. No historic root-page price amounts or package claims are copied into country content.
- The same live audit records country legal navigation resolving to localized usage guidance (DE lines 1009–1040). The existing country sections retain their substantive localized copy; pause notices do not replace those sections.

## Content and verification limits

German country content remains preliminary guidance, not finalized AGB. Existing operator/contact data is still marked unverified or absent. No legal approval, operator identity, address, local prices, or package availability is asserted. The change is source-only; the distinct route has not been checked on a post-change live deployment.