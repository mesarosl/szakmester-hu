## Éles ellenőrzés – 2026-10-02

A közös országos csomag éles Loopia-frissítése csak JS/CSS-t és a meglévő belépő HTML hivatkozásait módosította. Az adminadatok, PHP-jogosultságok és kategóriák nem voltak feltöltési célok. A kiadott fájlok nyilvános letöltési hash-e egyezik a helyi fájlokéval. A horvát árjegyzék/közösségi útmutató és a szerb cirill megfelelőik tényleges footer-kattintással megnyíltak; a cirill írásmód paramétere megmaradt. A jogi szövegek jóváhagyási hiányát nem takartuk el, az adatküldés szünete megmaradt.

# Country footer information routes — focused source correction

## Proven before/after source behavior

- The footer linked information, about, how-it-works, contact, advertising, terms, privacy, cookies and provider details, but omitted the existing dedicated pricing route and the existing localized `pravila`/rules route. The live footer capture at `/tmp/footer-live-navigation-before.json` (lines 864–915) confirms that neither pricing nor rules was present among the Serbian Cyrillic footer links.
- `CountryPage.tsx` already defined a per-country pricing path and `CountryPricingPage`, but mapped `pricing` to the generic information copy and did not expose the route in the footer. The footer now links the dedicated pricing page without adding local rates.
- The `rules` route previously resolved directly to the terms body, without distinguishing its community-guidance purpose. It now reuses only the already translated “appropriate use” section from that locale’s preliminary terms page. The introductory draft-status disclaimer remains, and no approved legal rules or new operator facts are asserted.
- All footer destinations are produced from the locale-aware country route helpers; the Serbian script query is retained for Serbian Latin and Cyrillic variants.

## Content and verification limits

Country-native about, contact, terms, privacy, cookie, advertising and provider-information sections remain sourced from the existing localized content. Their draft/pre-launch wording and paused registration/submission state are unchanged. No prices, verified contacts, or operator identity were added.

The country operator must still verify legal/provider details, contact delivery and any eventual commercial terms before publication. Source and regression tests do not constitute legal approval or a live-site check.